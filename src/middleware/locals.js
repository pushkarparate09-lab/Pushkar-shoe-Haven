const fs = require('fs');
const path = require('path');
const { getDb } = require('../db/database');
const config = require('../config/env');
const { formatINR } = require('../utils/security');

function productImageExists(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return false;
  if (!imageUrl.startsWith('/')) return false;
  const normalized = imageUrl.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', normalized);
  return fs.existsSync(fullPath);
}

function attachLocals(req, res, next) {
  const db = getDb();

  let currentUser = null;
  if (req.session && req.session.userId) {
    const user = db.prepare('SELECT id, name, email, contact, address, is_blocked, created_at FROM users WHERE id = ?').get(req.session.userId);
    if (user && !user.is_blocked) {
      currentUser = user;
    } else {
      req.session.userId = null;
    }
  }

  const cart = Array.isArray(req.session?.cart) ? req.session.cart : [];
  const cartCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  let wishlistIds = [];
  if (currentUser) {
    wishlistIds = db
      .prepare('SELECT product_id FROM wishlist_items WHERE user_id = ?')
      .all(currentUser.id)
      .map((r) => r.product_id);
  }

  const flash = req.session?.flash || null;
  if (req.session) {
    delete req.session.flash;
  }

  res.locals.currentUser = currentUser;
  res.locals.isAdmin = Boolean(req.session && req.session.isAdmin === true);
  res.locals.adminEmail = config.adminEmail;
  res.locals.cartCount = cartCount;
  res.locals.wishlistIds = wishlistIds;
  res.locals.flash = flash;
  res.locals.siteUrl = config.siteUrl;
  res.locals.brand = config.brand;
  res.locals.googleSiteVerification = config.googleSiteVerification;
  res.locals.formatINR = formatINR;
  res.locals.productImageExists = productImageExists;
  res.locals.currentPath = req.path;
  res.locals.categories = ['sneakers', 'running', 'formal', 'casual', 'sandals', 'heels', 'flats'];
  res.locals.genders = ['men', 'women', 'kids'];

  next();
}

function setFlash(req, type, message) {
  if (req.session) {
    req.session.flash = { type, message };
  }
}

function requireUser(req, res, next) {
  if (!res.locals.currentUser) {
    setFlash(req, 'error', 'Please sign in to your Pushkar Shoe Haven account to continue.');
    return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || req.session.isAdmin !== true) {
    setFlash(req, 'error', 'Administrator login is required to access that page.');
    return res.redirect('/admin/login');
  }
  next();
}

module.exports = {
  attachLocals,
  setFlash,
  requireUser,
  requireAdmin
};
