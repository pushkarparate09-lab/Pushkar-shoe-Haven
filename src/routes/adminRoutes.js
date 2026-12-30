const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const config = require('../config/env');
const { getDb } = require('../db/database');
const { safeEqual } = require('../utils/security');
const { setFlash, requireAdmin } = require('../middleware/locals');
const {
  ALLOWED_CATEGORIES,
  ALLOWED_GENDERS,
  enrichProductsWithVariants,
  getProductById
} = require('../services/catalogService');

const router = express.Router();

// Configure Multer for admin shoe image uploads
const uploadDir = path.join(process.cwd(), 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'shoe';
    cb(null, `${safeBase}-${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
    }
    cb(null, true);
  }
});

// Admin Login
router.get('/login', (req, res) => {
  if (req.session && req.session.isAdmin === true) {
    return res.redirect('/admin');
  }
  res.render('admin/login', {
    email: '',
    meta: {
      title: `Admin Sign In | ${config.brand.name}`,
      description: 'Store administrator login for Pushkar Shoe Haven.',
      canonicalPath: '/admin/login',
      noindex: true
    }
  });
});

router.post('/login', (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (safeEqual(email, config.adminEmail) && safeEqual(password, config.adminPassword)) {
    req.session.isAdmin = true;
    setFlash(req, 'success', 'Signed in to Pushkar Shoe Haven Admin.');
    return res.redirect('/admin');
  }

  setFlash(req, 'error', 'Invalid administrator credentials.');
  res.status(401).render('admin/login', {
    email,
    meta: {
      title: `Admin Sign In | ${config.brand.name}`,
      description: 'Admin login error.',
      canonicalPath: '/admin/login',
      noindex: true
    }
  });
});

router.post('/logout', requireAdmin, (req, res) => {
  req.session.isAdmin = false;
  setFlash(req, 'success', 'Signed out from Admin panel.');
  res.redirect('/admin/login');
});

// Admin Dashboard
router.get('/', requireAdmin, (req, res) => {
  const db = getDb();
  const stats = {
    totalProducts: db.prepare('SELECT COUNT(*) AS c FROM products WHERE is_active = 1').get().c,
    totalUsers: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
    totalOrders: db.prepare('SELECT COUNT(*) AS c FROM orders').get().c,
    pendingOrders: db.prepare("SELECT COUNT(*) AS c FROM orders WHERE status IN ('Pending', 'Confirmed')").get().c,
    totalRevenue: db.prepare("SELECT COALESCE(SUM(total_amount), 0) AS s FROM orders WHERE status != 'Cancelled'").get().s
  };

  const lowStockVariants = db
    .prepare(`
      SELECT pv.*, p.name AS product_name, p.slug AS product_slug
      FROM product_variants pv
      INNER JOIN products p ON p.id = pv.product_id
      WHERE p.is_active = 1 AND pv.stock <= 5
      ORDER BY pv.stock ASC, p.name ASC
      LIMIT 15
    `)
    .all();

  const recentOrders = db
    .prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 8')
    .all();

  res.render('admin/dashboard', {
    stats,
    lowStockVariants,
    recentOrders,
    meta: {
      title: `Admin Dashboard | ${config.brand.name}`,
      description: 'Pushkar Shoe Haven store administration dashboard.',
      canonicalPath: '/admin',
      noindex: true
    }
  });
});

// Manage Products List
router.get('/products', requireAdmin, (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM products ORDER BY id DESC').all();
  const products = enrichProductsWithVariants(rows);
  res.render('admin/products', {
    products,
    meta: {
      title: `Manage Products | Admin | ${config.brand.name}`,
      description: 'Manage footwear catalog, images, sizes, colours, and stock.',
      canonicalPath: '/admin/products',
      noindex: true
    }
  });
});

// New Product Form
router.get('/products/new', requireAdmin, (req, res) => {
  res.render('admin/product-form', {
    product: null,
    categories: ALLOWED_CATEGORIES,
    genders: ALLOWED_GENDERS,
    meta: {
      title: `Add New Footwear | Admin | ${config.brand.name}`,
      description: 'Create a new footwear product.',
      canonicalPath: '/admin/products/new',
      noindex: true
    }
  });
});

// Create Product
router.post('/products', requireAdmin, upload.single('imageFile'), (req, res) => {
  const db = getDb();
  const name = (req.body.name || '').trim();
  const category = (req.body.category || '').trim().toLowerCase();
  const gender = (req.body.gender || '').trim().toLowerCase();
  const price = Math.max(1, Number(req.body.price) || 0);
  const description = (req.body.description || '').trim();
  const material = (req.body.material || '').trim() || 'Premium footwear upper';
  const sole = (req.body.sole || '').trim() || 'Durable rubber outsole';
  const featured = req.body.featured === '1' ? 1 : 0;

  let slug = (req.body.slug || name)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!slug) slug = 'shoe-' + Date.now();

  if (!name || !ALLOWED_CATEGORIES.includes(category) || !ALLOWED_GENDERS.includes(gender) || price <= 0 || !description) {
    setFlash(req, 'error', 'Please fill in all required product fields with valid values.');
    return res.redirect('/admin/products/new');
  }

  const existingSlug = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
  if (existingSlug) slug = `${slug}-${Date.now().toString().slice(-4)}`;

  const imageUrl = req.file
    ? `/uploads/${req.file.filename}`
    : ((req.body.image_url || '').trim() || `/images/shoes/${slug}.jpg`);

  const result = db
    .prepare(`
      INSERT INTO products (slug, name, category, gender, price, description, material, sole, image_url, featured, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `)
    .run(slug, name, category, gender, Math.round(price), description, material, sole, imageUrl, featured);

  const productId = Number(result.lastInsertRowid);

  // Optional initial variant
  const initSize = (req.body.initial_size || 'UK 7').trim();
  const initColor = (req.body.initial_color || 'Classic Black').trim();
  const initHex = /^#[0-9a-fA-F]{6}$/.test(req.body.initial_hex || '') ? req.body.initial_hex : '#141413';
  const initStock = Math.max(0, Number(req.body.initial_stock) || 10);

  db.prepare('INSERT INTO product_variants (product_id, size, color_name, color_hex, stock) VALUES (?, ?, ?, ?, ?)')
    .run(productId, initSize, initColor, initHex, initStock);

  setFlash(req, 'success', `Product "${name}" created. Manage additional sizes and colours below.`);
  res.redirect(`/admin/products/${productId}/edit`);
});

// Edit Product & Variants
router.get('/products/:id/edit', requireAdmin, (req, res) => {
  const product = getProductById(Number(req.params.id));
  if (!product) {
    setFlash(req, 'error', 'Product not found.');
    return res.redirect('/admin/products');
  }
  res.render('admin/product-form', {
    product,
    categories: ALLOWED_CATEGORIES,
    genders: ALLOWED_GENDERS,
    meta: {
      title: `Edit ${product.name} | Admin | ${config.brand.name}`,
      description: 'Edit product details, images, sizes, colours, and stock.',
      canonicalPath: `/admin/products/${product.id}/edit`,
      noindex: true
    }
  });
});

// Update Product Details & Image
router.post('/products/:id', requireAdmin, upload.single('imageFile'), (req, res) => {
  const db = getDb();
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!existing) {
    setFlash(req, 'error', 'Product not found.');
    return res.redirect('/admin/products');
  }

  const name = (req.body.name || '').trim();
  const category = (req.body.category || '').trim().toLowerCase();
  const gender = (req.body.gender || '').trim().toLowerCase();
  const price = Math.max(1, Number(req.body.price) || 0);
  const description = (req.body.description || '').trim();
  const material = (req.body.material || '').trim();
  const sole = (req.body.sole || '').trim();
  const featured = req.body.featured === '1' ? 1 : 0;
  const isActive = req.body.is_active === '0' ? 0 : 1;
  const imageUrl = req.file
    ? `/uploads/${req.file.filename}`
    : ((req.body.image_url || '').trim() || existing.image_url);

  if (!name || !ALLOWED_CATEGORIES.includes(category) || !ALLOWED_GENDERS.includes(gender) || price <= 0 || !description) {
    setFlash(req, 'error', 'Invalid product fields provided.');
    return res.redirect(`/admin/products/${productId}/edit`);
  }

  db.prepare(`
    UPDATE products
    SET name = ?, category = ?, gender = ?, price = ?, description = ?, material = ?, sole = ?, image_url = ?, featured = ?, is_active = ?
    WHERE id = ?
  `).run(name, category, gender, Math.round(price), description, material, sole, imageUrl, featured, isActive, productId);

  setFlash(req, 'success', `Updated "${name}".`);
  res.redirect(`/admin/products/${productId}/edit`);
});

// Delete Product
router.post('/products/:id/delete', requireAdmin, (req, res) => {
  const db = getDb();
  const productId = Number(req.params.id);
  const usedInOrders = db.prepare('SELECT COUNT(*) AS c FROM order_items WHERE product_id = ?').get(productId).c;
  if (usedInOrders > 0) {
    db.prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(productId);
    setFlash(req, 'success', 'Product archived (hidden from storefront because existing orders reference it).');
  } else {
    db.prepare('DELETE FROM products WHERE id = ?').run(productId);
    setFlash(req, 'success', 'Product permanently deleted.');
  }
  res.redirect('/admin/products');
});

// Add or Update Variant (Size + Colour + Stock)
router.post('/products/:id/variants', requireAdmin, (req, res) => {
  const db = getDb();
  const productId = Number(req.params.id);
  const size = (req.body.size || '').trim();
  const colorName = (req.body.color_name || '').trim();
  const colorHex = /^#[0-9a-fA-F]{6}$/.test(req.body.color_hex || '') ? req.body.color_hex : '#141413';
  const stock = Math.max(0, Math.floor(Number(req.body.stock) || 0));

  if (!size || !colorName) {
    setFlash(req, 'error', 'Size and colour name are required.');
    return res.redirect(`/admin/products/${productId}/edit`);
  }

  db.prepare(`
    INSERT INTO product_variants (product_id, size, color_name, color_hex, stock)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(product_id, size, color_name)
    DO UPDATE SET color_hex = excluded.color_hex, stock = excluded.stock
  `).run(productId, size, colorName, colorHex, stock);

  setFlash(req, 'success', `Saved variant ${size} · ${colorName} (stock: ${stock}).`);
  res.redirect(`/admin/products/${productId}/edit`);
});

// Update Single Variant Stock
router.post('/variants/:variantId/stock', requireAdmin, (req, res) => {
  const db = getDb();
  const variantId = Number(req.params.variantId);
  const stock = Math.max(0, Math.floor(Number(req.body.stock) || 0));
  const variant = db.prepare('SELECT product_id FROM product_variants WHERE id = ?').get(variantId);
  if (!variant) {
    setFlash(req, 'error', 'Variant not found.');
    return res.redirect('/admin/products');
  }
  db.prepare('UPDATE product_variants SET stock = ? WHERE id = ?').run(stock, variantId);
  setFlash(req, 'success', 'Variant stock updated.');
  res.redirect(`/admin/products/${variant.product_id}/edit`);
});

// Delete Variant
router.post('/variants/:variantId/delete', requireAdmin, (req, res) => {
  const db = getDb();
  const variantId = Number(req.params.variantId);
  const variant = db.prepare('SELECT product_id FROM product_variants WHERE id = ?').get(variantId);
  if (variant) {
    db.prepare('DELETE FROM product_variants WHERE id = ?').run(variantId);
    setFlash(req, 'success', 'Variant removed.');
    return res.redirect(`/admin/products/${variant.product_id}/edit`);
  }
  res.redirect('/admin/products');
});

// Manage Orders
router.get('/orders', requireAdmin, (req, res) => {
  const db = getDb();
  const statusFilter = (req.query.status || '').trim();
  const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  const orders = validStatuses.includes(statusFilter)
    ? db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(statusFilter)
    : db.prepare('SELECT * FROM orders ORDER BY id DESC').all();

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  const enriched = orders.map((o) => ({ ...o, items: itemsStmt.all(o.id) }));

  res.render('admin/orders', {
    orders: enriched,
    statusFilter,
    validStatuses,
    meta: {
      title: `Manage Orders | Admin | ${config.brand.name}`,
      description: 'Review and update customer order statuses.',
      canonicalPath: '/admin/orders',
      noindex: true
    }
  });
});

// Update Order Status
router.post('/orders/:id/status', requireAdmin, (req, res) => {
  const db = getDb();
  const orderId = Number(req.params.id);
  const nextStatus = (req.body.status || '').trim();
  const validStatuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

  if (!validStatuses.includes(nextStatus)) {
    setFlash(req, 'error', 'Invalid order status.');
    return res.redirect('/admin/orders');
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    setFlash(req, 'error', 'Order not found.');
    return res.redirect('/admin/orders');
  }

  if (order.status === nextStatus) {
    return res.redirect('/admin/orders');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    const items = db.prepare('SELECT variant_id, quantity FROM order_items WHERE order_id = ?').all(orderId);

    // Restore stock when transitioning into Cancelled from active state
    if (order.status !== 'Cancelled' && nextStatus === 'Cancelled') {
      const restore = db.prepare('UPDATE product_variants SET stock = stock + ? WHERE id = ?');
      for (const it of items) {
        if (it.variant_id) restore.run(it.quantity, it.variant_id);
      }
    }

    // Re-deduct stock if Admin un-cancels an order
    if (order.status === 'Cancelled' && nextStatus !== 'Cancelled') {
      const deduct = db.prepare('UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?');
      for (const it of items) {
        if (it.variant_id) {
          const r = deduct.run(it.quantity, it.variant_id, it.quantity);
          if (r.changes !== 1) throw new Error('Insufficient stock to reopen cancelled order.');
        }
      }
    }

    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, orderId);
    db.exec('COMMIT');
    setFlash(req, 'success', `Order ${order.order_number} marked as ${nextStatus}.`);
  } catch (err) {
    db.exec('ROLLBACK');
    setFlash(req, 'error', err.message || 'Could not update order status.');
  }

  res.redirect('/admin/orders');
});

// Manage Users
router.get('/users', requireAdmin, (req, res) => {
  const db = getDb();
  const users = db
    .prepare(`
      SELECT u.id, u.name, u.email, u.contact, u.address, u.is_blocked, u.created_at,
             COUNT(o.id) AS order_count
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.id DESC
    `)
    .all();

  res.render('admin/users', {
    users,
    meta: {
      title: `Manage Users | Admin | ${config.brand.name}`,
      description: 'Manage registered Pushkar Shoe Haven customers.',
      canonicalPath: '/admin/users',
      noindex: true
    }
  });
});

router.post('/users/:id/toggle-block', requireAdmin, (req, res) => {
  const db = getDb();
  const userId = Number(req.params.id);
  const user = db.prepare('SELECT id, name, is_blocked FROM users WHERE id = ?').get(userId);
  if (!user) {
    setFlash(req, 'error', 'User not found.');
    return res.redirect('/admin/users');
  }
  const nextState = user.is_blocked ? 0 : 1;
  db.prepare('UPDATE users SET is_blocked = ? WHERE id = ?').run(nextState, userId);
  setFlash(req, 'success', `${user.name} has been ${nextState ? 'blocked' : 'unblocked'}.`);
  res.redirect('/admin/users');
});

router.post('/users/:id/delete', requireAdmin, (req, res) => {
  const db = getDb();
  const userId = Number(req.params.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  setFlash(req, 'success', 'User removed.');
  res.redirect('/admin/users');
});

module.exports = router;
