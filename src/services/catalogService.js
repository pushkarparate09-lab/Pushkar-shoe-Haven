const { getDb } = require('../db/database');

const ALLOWED_CATEGORIES = ['sneakers', 'running', 'formal', 'casual', 'sandals', 'heels', 'flats'];
const ALLOWED_GENDERS = ['men', 'women', 'kids'];

function getFilterOptions() {
  const db = getDb();
  const sizes = db
    .prepare('SELECT DISTINCT size FROM product_variants WHERE stock > 0 ORDER BY size')
    .all()
    .map((r) => r.size);
  const colors = db
    .prepare('SELECT DISTINCT color_name, color_hex FROM product_variants ORDER BY color_name')
    .all();
  const priceBounds = db
    .prepare('SELECT MIN(price) AS minPrice, MAX(price) AS maxPrice FROM products WHERE is_active = 1')
    .get();
  return {
    categories: ALLOWED_CATEGORIES,
    genders: ALLOWED_GENDERS,
    sizes,
    colors,
    minPrice: priceBounds?.minPrice || 0,
    maxPrice: priceBounds?.maxPrice || 10000
  };
}

function enrichProductsWithVariants(products) {
  if (!products.length) return [];
  const db = getDb();
  const ids = products.map((p) => p.id);
  const placeholders = ids.map(() => '?').join(',');
  const variants = db
    .prepare(`SELECT * FROM product_variants WHERE product_id IN (${placeholders}) ORDER BY id ASC`)
    .all(...ids);

  const byProduct = new Map();
  for (const v of variants) {
    if (!byProduct.has(v.product_id)) byProduct.set(v.product_id, []);
    byProduct.get(v.product_id).push(v);
  }

  return products.map((p) => {
    const pVariants = byProduct.get(p.id) || [];
    const totalStock = pVariants.reduce((sum, v) => sum + v.stock, 0);
    const uniqueColors = [];
    const seenColors = new Set();
    for (const v of pVariants) {
      if (!seenColors.has(v.color_name)) {
        seenColors.add(v.color_name);
        uniqueColors.push({ name: v.color_name, hex: v.color_hex });
      }
    }
    const uniqueSizes = [...new Set(pVariants.map((v) => v.size))];
    return {
      ...p,
      variants: pVariants,
      totalStock,
      colors: uniqueColors,
      sizes: uniqueSizes
    };
  });
}

function searchProducts(filters = {}) {
  const db = getDb();
  const where = ['p.is_active = 1'];
  const params = [];

  if (filters.q && filters.q.trim()) {
    const term = `%${filters.q.trim()}%`;
    where.push('(p.name LIKE ? OR p.description LIKE ? OR p.category LIKE ? OR p.material LIKE ?)');
    params.push(term, term, term, term);
  }

  if (filters.category && ALLOWED_CATEGORIES.includes(filters.category)) {
    where.push('p.category = ?');
    params.push(filters.category);
  }

  if (filters.gender && ALLOWED_GENDERS.includes(filters.gender)) {
    where.push('p.gender = ?');
    params.push(filters.gender);
  }

  if (filters.minPrice !== undefined && filters.minPrice !== '' && !Number.isNaN(Number(filters.minPrice))) {
    where.push('p.price >= ?');
    params.push(Number(filters.minPrice));
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== '' && !Number.isNaN(Number(filters.maxPrice))) {
    where.push('p.price <= ?');
    params.push(Number(filters.maxPrice));
  }

  if (filters.size && filters.size.trim()) {
    where.push('EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.size = ? AND pv.stock > 0)');
    params.push(filters.size.trim());
  }

  if (filters.color && filters.color.trim()) {
    where.push('EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.color_name = ? AND pv.stock > 0)');
    params.push(filters.color.trim());
  }

  let orderBy = 'p.featured DESC, p.id ASC';
  switch (filters.sort) {
    case 'price_asc':
      orderBy = 'p.price ASC, p.id ASC';
      break;
    case 'price_desc':
      orderBy = 'p.price DESC, p.id ASC';
      break;
    case 'newest':
      orderBy = 'p.id DESC';
      break;
    case 'name_asc':
      orderBy = 'p.name ASC';
      break;
    default:
      orderBy = 'p.featured DESC, p.id ASC';
  }

  const sql = `SELECT p.* FROM products p WHERE ${where.join(' AND ')} ORDER BY ${orderBy}`;
  const rows = db.prepare(sql).all(...params);
  return enrichProductsWithVariants(rows);
}

function getFeaturedProducts(limit = 8) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM products WHERE is_active = 1 AND featured = 1 ORDER BY id ASC LIMIT ?')
    .all(limit);
  return enrichProductsWithVariants(rows);
}

function getProductBySlug(slug) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE slug = ? AND is_active = 1').get(slug);
  if (!row) return null;
  return enrichProductsWithVariants([row])[0];
}

function getProductById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!row) return null;
  return enrichProductsWithVariants([row])[0];
}

function getRelatedProducts(product, limit = 4) {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM products WHERE is_active = 1 AND id != ? AND (category = ? OR gender = ?) ORDER BY CASE WHEN category = ? AND gender = ? THEN 0 ELSE 1 END, featured DESC LIMIT ?')
    .all(product.id, product.category, product.gender, product.category, product.gender, limit);
  return enrichProductsWithVariants(rows);
}

module.exports = {
  ALLOWED_CATEGORIES,
  ALLOWED_GENDERS,
  getFilterOptions,
  enrichProductsWithVariants,
  searchProducts,
  getFeaturedProducts,
  getProductBySlug,
  getProductById,
  getRelatedProducts
};
