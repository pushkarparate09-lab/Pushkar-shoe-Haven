const express = require('express');
const config = require('../config/env');
const { getDb } = require('../db/database');
const { hashPasswordSha1, safeEqual } = require('../utils/security');
const { setFlash, requireUser } = require('../middleware/locals');

const router = express.Router();

// Register Page
router.get('/register', (req, res) => {
  if (res.locals.currentUser) return res.redirect('/account');
  res.render('pages/register', {
    form: {},
    errors: {},
    meta: {
      title: `Create Account | ${config.brand.name}`,
      description: 'Register for a Pushkar Shoe Haven account to save wishlists, place Cash on Delivery orders, and track shipments.',
      canonicalPath: '/register'
    }
  });
});

// Handle Register
router.post('/register', (req, res) => {
  const db = getDb();
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const contact = (req.body.contact || '').trim();
  const address = (req.body.address || '').trim();
  const password = String(req.body.password || '');

  const errors = {};
  if (name.length < 2 || name.length > 100) errors.name = 'Please enter your full name (2–100 characters).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Please enter a valid email address.';
  if (!/^[0-9+\-\s]{10,15}$/.test(contact)) errors.contact = 'Please enter a valid 10–15 digit Indian mobile or contact number.';
  if (address.length < 10 || address.length > 350) errors.address = 'Please enter a complete delivery address (at least 10 characters).';
  if (password.length < 6) errors.password = 'Password must be at least 6 characters long.';

  if (email === config.adminEmail) {
    errors.email = 'This email is reserved. Please use a different email address.';
  }

  if (Object.keys(errors).length === 0) {
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      errors.email = 'An account with this email already exists. Please sign in instead.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('pages/register', {
      form: { name, email, contact, address },
      errors,
      meta: {
        title: `Create Account | ${config.brand.name}`,
        description: 'Create your Pushkar Shoe Haven customer account.',
        canonicalPath: '/register',
        noindex: true
      }
    });
  }

  const passwordHash = hashPasswordSha1(password);
  const result = db
    .prepare('INSERT INTO users (name, email, contact, address, password_hash) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, contact, address, passwordHash);

  req.session.userId = Number(result.lastInsertRowid);
  setFlash(req, 'success', `Welcome to Pushkar Shoe Haven, ${name}!`);
  res.redirect('/shop');
});

// Login Page
router.get('/login', (req, res) => {
  if (res.locals.currentUser) return res.redirect('/account');
  res.render('pages/login', {
    nextUrl: req.query.next || '',
    email: '',
    meta: {
      title: `Sign In | ${config.brand.name}`,
      description: 'Sign in to Pushkar Shoe Haven with your email and password.',
      canonicalPath: '/login'
    }
  });
});

// Handle Login
router.post('/login', (req, res) => {
  const db = getDb();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const nextUrl = (req.body.next && req.body.next.startsWith('/')) ? req.body.next : '/account';

  // If someone uses the admin email + password on the regular login form, route cleanly to admin
  if (safeEqual(email, config.adminEmail) && safeEqual(password, config.adminPassword)) {
    req.session.isAdmin = true;
    setFlash(req, 'success', 'Signed in as Store Administrator.');
    return res.redirect('/admin');
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    setFlash(req, 'error', 'Invalid email or password.');
    return res.status(401).render('pages/login', {
      nextUrl,
      email,
      meta: { title: `Sign In | ${config.brand.name}`, description: 'Sign in to Pushkar Shoe Haven.', canonicalPath: '/login', noindex: true }
    });
  }

  if (user.is_blocked) {
    setFlash(req, 'error', 'Your account has been suspended by the store administrator.');
    return res.status(403).render('pages/login', {
      nextUrl,
      email,
      meta: { title: `Sign In | ${config.brand.name}`, description: 'Account suspended.', canonicalPath: '/login', noindex: true }
    });
  }

  const incomingSha1 = hashPasswordSha1(password);
  if (!safeEqual(user.password_hash, incomingSha1)) {
    setFlash(req, 'error', 'Invalid email or password.');
    return res.status(401).render('pages/login', {
      nextUrl,
      email,
      meta: { title: `Sign In | ${config.brand.name}`, description: 'Sign in to Pushkar Shoe Haven.', canonicalPath: '/login', noindex: true }
    });
  }

  req.session.userId = user.id;
  setFlash(req, 'success', `Welcome back, ${user.name}!`);
  res.redirect(nextUrl);
});

// Logout
router.post('/logout', (req, res) => {
  req.session.userId = null;
  req.session.isAdmin = false;
  setFlash(req, 'success', 'You have been signed out.');
  res.redirect('/');
});

// Account Profile
router.get('/account', requireUser, (req, res) => {
  const db = getDb();
  const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders WHERE user_id = ?').get(res.locals.currentUser.id).count;
  res.render('pages/account', {
    orderCount,
    meta: {
      title: `My Account | ${config.brand.name}`,
      description: 'Manage your Pushkar Shoe Haven profile and delivery address.',
      canonicalPath: '/account',
      noindex: true
    }
  });
});

// Update Account Profile
router.post('/account/update', requireUser, (req, res) => {
  const db = getDb();
  const name = (req.body.name || '').trim();
  const contact = (req.body.contact || '').trim();
  const address = (req.body.address || '').trim();

  if (name.length < 2 || !/^[0-9+\-\s]{10,15}$/.test(contact) || address.length < 10) {
    setFlash(req, 'error', 'Please provide a valid name, 10–15 digit contact number, and full delivery address.');
    return res.redirect('/account');
  }

  db.prepare('UPDATE users SET name = ?, contact = ?, address = ? WHERE id = ?')
    .run(name, contact, address, res.locals.currentUser.id);
  setFlash(req, 'success', 'Profile details updated.');
  res.redirect('/account');
});

module.exports = router;
