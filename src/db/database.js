const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const config = require('../config/env');
const { hashPasswordSha1 } = require('../utils/security');
const { PRODUCTS, BLOGS } = require('./seedData');

let dbInstance = null;

function getDb() {
  if (!dbInstance) {
    const dir = path.dirname(config.dbPath);
    fs.mkdirSync(dir, { recursive: true });
    dbInstance = new DatabaseSync(config.dbPath);
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    initSchema(dbInstance);
    seedDatabase(dbInstance);
  }
  return dbInstance;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      contact TEXT NOT NULL,
      address TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_blocked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      gender TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL,
      material TEXT NOT NULL,
      sole TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      size TEXT NOT NULL,
      color_name TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      UNIQUE(product_id, size, color_name)
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_contact TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'COD',
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_slug TEXT NOT NULL,
      image_url TEXT NOT NULL,
      size TEXT NOT NULL,
      color_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blogs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      keywords TEXT NOT NULL,
      author TEXT NOT NULL,
      image_url TEXT NOT NULL,
      reading_time TEXT NOT NULL,
      published_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_cat_gender ON products(category, gender);
    CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  `);
}

function seedDatabase(db) {
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;

  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (slug, name, category, gender, price, description, material, sole, image_url, featured, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const insertVariant = db.prepare(`
      INSERT INTO product_variants (product_id, size, color_name, color_hex, stock)
      VALUES (?, ?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const p of PRODUCTS) {
        const result = insertProduct.run(
          p.slug,
          p.name,
          p.category,
          p.gender,
          p.price,
          p.description,
          p.material,
          p.sole,
          p.image_url,
          p.featured ? 1 : 0
        );
        const productId = Number(result.lastInsertRowid);
        for (const color of p.colors) {
          for (const size of p.sizes) {
            const stock = color.stockBySize && color.stockBySize[size] !== undefined
              ? color.stockBySize[size]
              : p.defaultStock;
            insertVariant.run(productId, size, color.name, color.hex, stock);
          }
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const blogCount = db.prepare('SELECT COUNT(*) AS count FROM blogs').get().count;
  if (blogCount === 0) {
    const insertBlog = db.prepare(`
      INSERT INTO blogs (slug, title, excerpt, content, category, keywords, author, image_url, reading_time, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    db.exec('BEGIN');
    try {
      for (const b of BLOGS) {
        insertBlog.run(
          b.slug,
          b.title,
          b.excerpt,
          b.content,
          b.category,
          b.keywords,
          b.author,
          b.image_url,
          b.reading_time,
          b.published_at
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Seed one demo customer account if no users exist so testing/demo login is effortless
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    db.prepare(`
      INSERT INTO users (name, email, contact, address, password_hash)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      'Aarav Sharma',
      'aarav@example.in',
      '9876543210',
      '42 Johari Bazaar Road, Jaipur, Rajasthan 302003',
      hashPasswordSha1('Demo@1234')
    );
  }
}

module.exports = { getDb };
