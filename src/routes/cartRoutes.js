const express = require('express');
const crypto = require('crypto');
const config = require('../config/env');
const { getDb } = require('../db/database');
const { setFlash, requireUser } = require('../middleware/locals');

const router = express.Router();

function resolveCart(session) {
  const db = getDb();
  const rawCart = Array.isArray(session.cart) ? session.cart : [];
  const items = [];
  let subtotal = 0;

  for (const entry of rawCart) {
    const row = db
      .prepare(`
        SELECT pv.id AS variant_id, pv.size, pv.color_name, pv.color_hex, pv.stock,
               p.id AS product_id, p.name, p.slug, p.price, p.image_url, p.category, p.gender
        FROM product_variants pv
        INNER JOIN products p ON p.id = pv.product_id
        WHERE pv.id = ? AND p.is_active = 1
      `)
      .get(entry.variantId);

    if (!row) continue;
    const qty = Math.max(1, Math.min(Number(entry.quantity) || 1, Math.max(1, row.stock)));
    const lineTotal = row.price * qty;
    subtotal += lineTotal;
    items.push({
      ...row,
      quantity: qty,
      lineTotal,
      outOfStock: row.stock <= 0
    });
  }

  const shippingFee = items.length === 0 ? 0 : (subtotal >= 1999 ? 0 : 99);
  const totalAmount = subtotal + shippingFee;
  return { items, subtotal, shippingFee, totalAmount };
}

// Cart Page
router.get('/cart', (req, res) => {
  const cartData = resolveCart(req.session);
  res.render('pages/cart', {
    cart: cartData,
    meta: {
      title: `Shopping Bag | ${config.brand.name}`,
      description: 'Review your selected footwear, sizes, and Cash on Delivery total.',
      canonicalPath: '/cart',
      noindex: true
    }
  });
});

// Add to Cart
router.post('/cart/add', (req, res) => {
  const db = getDb();
  const productId = Number(req.body.productId);
  const size = (req.body.size || '').trim();
  const colorName = (req.body.colorName || '').trim();
  const quantity = Math.max(1, Math.min(10, Number(req.body.quantity) || 1));

  const product = db.prepare('SELECT id, slug, name FROM products WHERE id = ? AND is_active = 1').get(productId);
  if (!product) {
    setFlash(req, 'error', 'Selected product is unavailable.');
    return res.redirect('/shop');
  }

  const variant = db
    .prepare('SELECT * FROM product_variants WHERE product_id = ? AND size = ? AND color_name = ?')
    .get(productId, size, colorName);

  if (!variant || variant.stock <= 0) {
    setFlash(req, 'error', `Sorry, ${product.name} (${size}, ${colorName}) is currently out of stock.`);
    return res.redirect(`/product/${product.slug}`);
  }

  if (!Array.isArray(req.session.cart)) req.session.cart = [];
  const existing = req.session.cart.find((c) => c.variantId === variant.id);
  const desiredQty = (existing ? existing.quantity : 0) + quantity;

  if (desiredQty > variant.stock) {
    setFlash(req, 'error', `Only ${variant.stock} pair(s) available for ${size} in ${colorName}.`);
    return res.redirect(`/product/${product.slug}`);
  }

  if (existing) {
    existing.quantity = desiredQty;
  } else {
    req.session.cart.push({
      variantId: variant.id,
      productId: product.id,
      quantity
    });
  }

  setFlash(req, 'success', `Added ${product.name} (${size}, ${colorName}) to your shopping bag.`);
  res.redirect('/cart');
});

// Update / Remove Cart Item
router.post('/cart/update', (req, res) => {
  const variantId = Number(req.body.variantId);
  const action = req.body.action || 'update';
  if (!Array.isArray(req.session.cart)) req.session.cart = [];

  if (action === 'remove') {
    req.session.cart = req.session.cart.filter((item) => item.variantId !== variantId);
    setFlash(req, 'success', 'Item removed from your shopping bag.');
    return res.redirect('/cart');
  }

  const newQty = Number(req.body.quantity);
  if (!Number.isInteger(newQty) || newQty <= 0) {
    req.session.cart = req.session.cart.filter((item) => item.variantId !== variantId);
    return res.redirect('/cart');
  }

  const db = getDb();
  const variant = db.prepare('SELECT stock FROM product_variants WHERE id = ?').get(variantId);
  if (!variant || variant.stock <= 0) {
    req.session.cart = req.session.cart.filter((item) => item.variantId !== variantId);
    setFlash(req, 'error', 'That variant went out of stock and was removed.');
    return res.redirect('/cart');
  }

  const clampedQty = Math.min(newQty, variant.stock, 10);
  const entry = req.session.cart.find((item) => item.variantId === variantId);
  if (entry) entry.quantity = clampedQty;
  if (newQty > variant.stock) {
    setFlash(req, 'error', `Quantity adjusted to available stock (${variant.stock}).`);
  } else {
    setFlash(req, 'success', 'Shopping bag updated.');
  }
  res.redirect('/cart');
});

// Checkout Page (COD)
router.get('/checkout', requireUser, (req, res) => {
  const cartData = resolveCart(req.session);
  if (cartData.items.length === 0) {
    setFlash(req, 'error', 'Your shopping bag is empty.');
    return res.redirect('/shop');
  }
  res.render('pages/checkout', {
    cart: cartData,
    form: {
      customer_name: res.locals.currentUser.name,
      customer_email: res.locals.currentUser.email,
      customer_contact: res.locals.currentUser.contact,
      shipping_address: res.locals.currentUser.address,
      city: '',
      state: '',
      pincode: '',
      notes: ''
    },
    meta: {
      title: `Cash on Delivery Checkout | ${config.brand.name}`,
      description: 'Complete your Cash on Delivery footwear order in India.',
      canonicalPath: '/checkout',
      noindex: true
    }
  });
});

// Place Cash on Delivery Order
router.post('/checkout', requireUser, (req, res) => {
  const db = getDb();
  const cartData = resolveCart(req.session);
  if (cartData.items.length === 0) {
    setFlash(req, 'error', 'Your shopping bag is empty.');
    return res.redirect('/shop');
  }

  const customer_name = (req.body.customer_name || '').trim();
  const customer_email = (req.body.customer_email || '').trim();
  const customer_contact = (req.body.customer_contact || '').trim();
  const shipping_address = (req.body.shipping_address || '').trim();
  const city = (req.body.city || '').trim();
  const state = (req.body.state || '').trim();
  const pincode = (req.body.pincode || '').trim();
  const notes = (req.body.notes || '').trim().slice(0, 300);

  if (
    customer_name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email) ||
    !/^[0-9+\-\s]{10,15}$/.test(customer_contact) ||
    shipping_address.length < 8 ||
    city.length < 2 ||
    state.length < 2 ||
    !/^[1-9][0-9]{5}$/.test(pincode)
  ) {
    setFlash(req, 'error', 'Please fill in all delivery fields accurately, including a valid 6-digit Indian PIN code.');
    return res.status(400).render('pages/checkout', {
      cart: cartData,
      form: { customer_name, customer_email, customer_contact, shipping_address, city, state, pincode, notes },
      meta: {
        title: `Cash on Delivery Checkout | ${config.brand.name}`,
        description: 'Checkout validation error.',
        canonicalPath: '/checkout',
        noindex: true
      }
    });
  }

  const orderNumber = 'PSH-' + Date.now().toString().slice(-6) + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();

  db.exec('BEGIN IMMEDIATE');
  try {
    let subtotal = 0;
    const verifiedItems = [];

    for (const item of cartData.items) {
      const freshVariant = db
        .prepare(`
          SELECT pv.id, pv.stock, pv.size, pv.color_name, p.id AS product_id, p.name, p.slug, p.price, p.image_url
          FROM product_variants pv
          INNER JOIN products p ON p.id = pv.product_id
          WHERE pv.id = ? AND p.is_active = 1
        `)
        .get(item.variant_id);

      if (!freshVariant || freshVariant.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${item.name} (${item.size}, ${item.color_name}).`);
      }

      const deduct = db
        .prepare('UPDATE product_variants SET stock = stock - ? WHERE id = ? AND stock >= ?')
        .run(item.quantity, freshVariant.id, item.quantity);

      if (deduct.changes !== 1) {
        throw new Error(`Stock changed while checking out ${item.name}. Please review your bag.`);
      }

      subtotal += freshVariant.price * item.quantity;
      verifiedItems.push({ ...freshVariant, quantity: item.quantity });
    }

    const shippingFee = subtotal >= 1999 ? 0 : 99;
    const totalAmount = subtotal + shippingFee;

    const orderInsert = db
      .prepare(`
        INSERT INTO orders (
          order_number, user_id, customer_name, customer_email, customer_contact,
          shipping_address, city, state, pincode, payment_method, subtotal, shipping_fee, total_amount, status, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'COD', ?, ?, ?, 'Pending', ?)
      `)
      .run(
        orderNumber,
        res.locals.currentUser.id,
        customer_name,
        customer_email,
        customer_contact,
        shipping_address,
        city,
        state,
        pincode,
        subtotal,
        shippingFee,
        totalAmount,
        notes
      );

    const orderId = Number(orderInsert.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, variant_id, product_name, product_slug, image_url, size, color_name, unit_price, quantity
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const vi of verifiedItems) {
      insertItem.run(
        orderId,
        vi.product_id,
        vi.id,
        vi.name,
        vi.slug,
        vi.image_url,
        vi.size,
        vi.color_name,
        vi.price,
        vi.quantity
      );
    }

    db.exec('COMMIT');
    req.session.cart = [];
    setFlash(req, 'success', `Order ${orderNumber} placed via Cash on Delivery!`);
    return res.redirect('/orders');
  } catch (err) {
    db.exec('ROLLBACK');
    setFlash(req, 'error', err.message || 'Could not complete your order.');
    return res.redirect('/cart');
  }
});

// Order History
router.get('/orders', requireUser, (req, res) => {
  const db = getDb();
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC')
    .all(res.locals.currentUser.id);

  const itemsStmt = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC');
  const enrichedOrders = orders.map((order) => ({
    ...order,
    items: itemsStmt.all(order.id),
    canCancel: order.status === 'Pending' || order.status === 'Confirmed'
  }));

  res.render('pages/orders', {
    orders: enrichedOrders,
    meta: {
      title: `My Orders | ${config.brand.name}`,
      description: 'View your Pushkar Shoe Haven order history and cancel orders before shipping.',
      canonicalPath: '/orders',
      noindex: true
    }
  });
});

// Cancel Order Before Shipping
router.post('/orders/:id/cancel', requireUser, (req, res) => {
  const db = getDb();
  const orderId = Number(req.params.id);

  const order = db
    .prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?')
    .get(orderId, res.locals.currentUser.id);

  if (!order) {
    setFlash(req, 'error', 'Order not found.');
    return res.redirect('/orders');
  }

  if (order.status !== 'Pending' && order.status !== 'Confirmed') {
    setFlash(req, 'error', `Order ${order.order_number} is already ${order.status} and cannot be cancelled.`);
    return res.redirect('/orders');
  }

  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare("UPDATE orders SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?").run(orderId);
    const items = db.prepare('SELECT variant_id, quantity FROM order_items WHERE order_id = ?').all(orderId);
    const restoreStmt = db.prepare('UPDATE product_variants SET stock = stock + ? WHERE id = ?');
    for (const item of items) {
      if (item.variant_id) {
        restoreStmt.run(item.quantity, item.variant_id);
      }
    }
    db.exec('COMMIT');
    setFlash(req, 'success', `Order ${order.order_number} has been cancelled and stock has been restored.`);
  } catch (err) {
    db.exec('ROLLBACK');
    setFlash(req, 'error', 'Unable to cancel order right now.');
  }

  res.redirect('/orders');
});

module.exports = router;
