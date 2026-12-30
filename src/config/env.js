require('dotenv').config();

const path = require('path');

const rawSiteUrl = (process.env.SITE_URL || 'http://localhost:3000').trim().replace(/\/+$/, '');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  siteUrl: rawSiteUrl,
  sessionSecret: process.env.SESSION_SECRET || 'pushkar-shoe-haven-fallback-secret',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@gmail.com').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'admin@123',
  googleSiteVerification: (process.env.GOOGLE_SITE_VERIFICATION || '').trim(),
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(process.cwd(), 'data', 'shoe_haven.db'),
  brand: {
    name: 'Pushkar Shoe Haven',
    shortName: 'PSH',
    tagline: 'Handpicked Footwear Crafted for Every Indian Step',
    supportEmail: 'support@pushkarshoehaven.in',
    supportPhone: '+91 98290 44120',
    city: 'Jaipur, Rajasthan, India',
    currency: 'INR',
    currencySymbol: '₹'
  }
};
