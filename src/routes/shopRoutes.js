const express = require('express');
const config = require('../config/env');
const { getDb } = require('../db/database');
const {
  getFilterOptions,
  searchProducts,
  getFeaturedProducts,
  getProductBySlug,
  getRelatedProducts,
  enrichProductsWithVariants
} = require('../services/catalogService');
const { setFlash, requireUser } = require('../middleware/locals');

const router = express.Router();

// Home Page
router.get('/', (req, res) => {
  const db = getDb();
  const featuredProducts = getFeaturedProducts(8);
  const heroProduct = featuredProducts[0] || searchProducts({})[0];
  const latestBlogs = db
    .prepare('SELECT id, slug, title, excerpt, category, image_url, reading_time, published_at FROM blogs ORDER BY published_at DESC LIMIT 3')
    .all();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: config.brand.name,
      url: config.siteUrl,
      logo: `${config.siteUrl}/images/logo.svg`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: config.brand.supportPhone,
        contactType: 'customer service',
        areaServed: 'IN',
        availableLanguage: ['English', 'Hindi']
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: config.brand.name,
      url: config.siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${config.siteUrl}/shop?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    }
  ];

  res.render('pages/home', {
    heroProduct,
    featuredProducts,
    latestBlogs,
    meta: {
      title: `${config.brand.name} — Footwear E-Commerce Store in India`,
      description: 'Shop sneakers, running shoes, formals, casuals, sandals, heels, and flats for men, women, and kids across India with Cash on Delivery.',
      keywords: 'Pushkar Shoe Haven, shoes India, buy sneakers online India, running shoes, formal shoes, women heels, kids footwear, Cash on Delivery shoes',
      canonicalPath: '/',
      jsonLd
    }
  });
});

// Shop Catalog Page (Search, Filters, Sort)
router.get('/shop', (req, res) => {
  const filters = {
    q: req.query.q || '',
    category: req.query.category || '',
    gender: req.query.gender || '',
    size: req.query.size || '',
    color: req.query.color || '',
    minPrice: req.query.minPrice || '',
    maxPrice: req.query.maxPrice || '',
    sort: req.query.sort || 'featured'
  };

  const products = searchProducts(filters);
  const filterOptions = getFilterOptions();

  const titleParts = [];
  if (filters.gender) titleParts.push(`${filters.gender.charAt(0).toUpperCase() + filters.gender.slice(1)}'s`);
  if (filters.category) titleParts.push(filters.category.charAt(0).toUpperCase() + filters.category.slice(1));
  const heading = titleParts.length ? titleParts.join(' ') : 'All Footwear';

  res.render('pages/shop', {
    products,
    filters,
    filterOptions,
    meta: {
      title: `${heading} | ${config.brand.name}`,
      description: `Browse ${heading.toLowerCase()} in India with live UK/India size and colour stock, transparent INR pricing, and Cash on Delivery.`,
      keywords: `${heading}, footwear India, UK shoe sizes, Pushkar Shoe Haven`,
      canonicalPath: '/shop'
    }
  });
});

// Product Detail Page
router.get('/product/:slug', (req, res) => {
  const product = getProductBySlug(req.params.slug);
  if (!product) {
    return res.status(404).render('pages/error', {
      statusCode: 404,
      title: 'Footwear Not Found',
      message: 'We could not find that shoe in our current catalog.',
      meta: {
        title: `Product Not Found | ${config.brand.name}`,
        description: 'Requested footwear product was not found.',
        canonicalPath: req.path,
        noindex: true
      }
    });
  }

  const relatedProducts = getRelatedProducts(product, 4);
  const inStock = product.totalStock > 0;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: `${config.siteUrl}${product.image_url}`,
      description: product.description,
      brand: {
        '@type': 'Brand',
        name: config.brand.name
      },
      category: `${product.gender} > ${product.category}`,
      material: product.material,
      offers: {
        '@type': 'Offer',
        url: `${config.siteUrl}/product/${product.slug}`,
        priceCurrency: 'INR',
        price: product.price,
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${config.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Shop', item: `${config.siteUrl}/shop` },
        { '@type': 'ListItem', position: 3, name: product.name, item: `${config.siteUrl}/product/${product.slug}` }
      ]
    }
  ];

  res.render('pages/product', {
    product,
    relatedProducts,
    meta: {
      title: `${product.name} (${formatLabel(product.gender)} ${formatLabel(product.category)}) | ${config.brand.name}`,
      description: product.description,
      keywords: `${product.name}, ${product.category}, ${product.gender} shoes India, ${config.brand.name}`,
      canonicalPath: `/product/${product.slug}`,
      ogType: 'product',
      ogImage: product.image_url,
      jsonLd
    }
  });
});

function formatLabel(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

// Wishlist Page
router.get('/wishlist', requireUser, (req, res) => {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT p.* FROM products p
      INNER JOIN wishlist_items w ON w.product_id = p.id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.created_at DESC
    `)
    .all(res.locals.currentUser.id);
  const products = enrichProductsWithVariants(rows);

  res.render('pages/wishlist', {
    products,
    meta: {
      title: `My Wishlist | ${config.brand.name}`,
      description: 'Your saved Pushkar Shoe Haven footwear picks.',
      canonicalPath: '/wishlist',
      noindex: true
    }
  });
});

// Toggle Wishlist Item
router.post('/wishlist/toggle', requireUser, (req, res) => {
  const db = getDb();
  const productId = Number(req.body.productId);
  const redirectTo = (req.body.redirectTo && req.body.redirectTo.startsWith('/')) ? req.body.redirectTo : '/shop';

  if (!Number.isInteger(productId) || productId <= 0) {
    setFlash(req, 'error', 'Invalid product selected.');
    return res.redirect(redirectTo);
  }

  const product = db.prepare('SELECT id, name FROM products WHERE id = ? AND is_active = 1').get(productId);
  if (!product) {
    setFlash(req, 'error', 'Product not found.');
    return res.redirect(redirectTo);
  }

  const existing = db
    .prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
    .get(res.locals.currentUser.id, productId);

  if (existing) {
    db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
    setFlash(req, 'success', `Removed "${product.name}" from your wishlist.`);
  } else {
    db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(res.locals.currentUser.id, productId);
    setFlash(req, 'success', `Saved "${product.name}" to your wishlist.`);
  }

  res.redirect(redirectTo);
});

module.exports = router;
