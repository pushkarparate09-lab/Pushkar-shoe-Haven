const express = require('express');
const config = require('../config/env');
const { getDb } = require('../db/database');
const { escapeXml } = require('../utils/security');

const router = express.Router();

// Blog Index
router.get('/blog', (req, res) => {
  const db = getDb();
  const posts = db.prepare('SELECT * FROM blogs ORDER BY published_at DESC').all();

  res.render('pages/blog-list', {
    posts,
    meta: {
      title: `Footwear Journal & Care Guides | ${config.brand.name}`,
      description: 'Read original guides on Indian monsoon shoe care, UK/India sizing, urban running shoes, wedding styling, and kids footwear.',
      keywords: 'footwear blog India, shoe care guide, UK India shoe sizing, Pushkar Shoe Haven journal',
      canonicalPath: '/blog'
    }
  });
});

// Blog Detail
router.get('/blog/:slug', (req, res) => {
  const db = getDb();
  const post = db.prepare('SELECT * FROM blogs WHERE slug = ?').get(req.params.slug);
  if (!post) {
    return res.status(404).render('pages/error', {
      statusCode: 404,
      title: 'Article Not Found',
      message: 'We could not find that journal article.',
      meta: {
        title: `Article Not Found | ${config.brand.name}`,
        description: 'Requested blog article was not found.',
        canonicalPath: req.path,
        noindex: true
      }
    });
  }

  const otherPosts = db
    .prepare('SELECT slug, title, category, reading_time FROM blogs WHERE id != ? ORDER BY published_at DESC LIMIT 3')
    .all(post.id);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt,
      image: `${config.siteUrl}${post.image_url}`,
      datePublished: post.published_at,
      dateModified: post.published_at,
      author: {
        '@type': 'Organization',
        name: post.author
      },
      publisher: {
        '@type': 'Organization',
        name: config.brand.name,
        logo: {
          '@type': 'ImageObject',
          url: `${config.siteUrl}/images/logo.svg`
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${config.siteUrl}/blog/${post.slug}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${config.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Journal', item: `${config.siteUrl}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: `${config.siteUrl}/blog/${post.slug}` }
      ]
    }
  ];

  res.render('pages/blog-detail', {
    post,
    otherPosts,
    meta: {
      title: `${post.title} | ${config.brand.name}`,
      description: post.excerpt,
      keywords: post.keywords,
      canonicalPath: `/blog/${post.slug}`,
      ogType: 'article',
      ogImage: post.image_url,
      jsonLd
    }
  });
});

// Legal Pages
const LEGAL_PAGES = {
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Pushkar Shoe Haven — India E-Commerce Terms of Use',
    description: 'Terms and conditions governing orders, Cash on Delivery, cancellations, and website usage at Pushkar Shoe Haven.'
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Pushkar Shoe Haven Protects Your Personal Information',
    description: 'Learn how Pushkar Shoe Haven collects, stores, and secures customer contact and delivery information.'
  },
  cookies: {
    title: 'Cookie Policy',
    subtitle: 'Essential & Preference Cookies Used on Pushkar Shoe Haven',
    description: 'Details on session cookies, consent choices, and how to accept or reject non-essential cookies.'
  },
  gdpr: {
    title: 'GDPR & Data Protection Rights',
    subtitle: 'Transparency, Consent, Access, and Erasure Rights',
    description: 'Information on data processing principles, lawful bases, and user rights under GDPR and Indian privacy standards.'
  }
};

router.get('/legal/:doc', (req, res) => {
  const key = req.params.doc;
  const page = LEGAL_PAGES[key];
  if (!page) {
    return res.status(404).render('pages/error', {
      statusCode: 404,
      title: 'Page Not Found',
      message: 'That legal page does not exist.',
      meta: { title: `Not Found | ${config.brand.name}`, description: 'Page not found.', canonicalPath: req.path, noindex: true }
    });
  }

  res.render('pages/legal', {
    docKey: key,
    page,
    meta: {
      title: `${page.title} | ${config.brand.name}`,
      description: page.description,
      keywords: `${page.title}, Pushkar Shoe Haven legal, India footwear store`,
      canonicalPath: `/legal/${key}`
    }
  });
});

// robots.txt (Allow all bots per Google & Bing SEO guidelines)
router.get('/robots.txt', (_req, res) => {
  res.type('text/plain');
  res.send([
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /cart',
    'Disallow: /checkout',
    'Disallow: /account',
    '',
    `Sitemap: ${config.siteUrl}/sitemap.xml`
  ].join('\n'));
});

// Dynamic XML Sitemap
router.get('/sitemap.xml', (_req, res) => {
  const db = getDb();
  const products = db.prepare('SELECT slug, created_at FROM products WHERE is_active = 1 ORDER BY id ASC').all();
  const blogs = db.prepare('SELECT slug, published_at FROM blogs ORDER BY published_at DESC').all();

  const urls = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/shop', changefreq: 'daily', priority: '0.9' },
    { loc: '/shop?gender=men', changefreq: 'weekly', priority: '0.8' },
    { loc: '/shop?gender=women', changefreq: 'weekly', priority: '0.8' },
    { loc: '/shop?gender=kids', changefreq: 'weekly', priority: '0.8' },
    { loc: '/blog', changefreq: 'weekly', priority: '0.8' },
    { loc: '/legal/terms', changefreq: 'monthly', priority: '0.4' },
    { loc: '/legal/privacy', changefreq: 'monthly', priority: '0.4' },
    { loc: '/legal/cookies', changefreq: 'monthly', priority: '0.4' },
    { loc: '/legal/gdpr', changefreq: 'monthly', priority: '0.4' }
  ];

  for (const p of products) {
    urls.push({
      loc: `/product/${p.slug}`,
      lastmod: (p.created_at || '').slice(0, 10),
      changefreq: 'weekly',
      priority: '0.8'
    });
  }

  for (const b of blogs) {
    urls.push({
      loc: `/blog/${b.slug}`,
      lastmod: b.published_at,
      changefreq: 'monthly',
      priority: '0.7'
    });
  }

  const xmlItems = urls
    .map((u) => {
      const lastmodTag = u.lastmod ? `<lastmod>${escapeXml(u.lastmod)}</lastmod>` : '';
      return `<url><loc>${escapeXml(config.siteUrl + u.loc)}</loc>${lastmodTag}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`;
    })
    .join('\n  ');

  res.type('application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${xmlItems}\n</urlset>`);
});

module.exports = router;
