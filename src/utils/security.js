const crypto = require('crypto');

/**
 * Hash password using SHA-1 as specified by the project requirements.
 * @param {string} password
 * @returns {string}
 */
function hashPasswordSha1(password) {
  return crypto.createHash('sha1').update(String(password)).digest('hex');
}

/**
 * Constant-time string comparison helper.
 */
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Escape XML special characters for sitemap/RSS.
 */
function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Format integer INR amount using Indian numbering format.
 */
function formatINR(amount) {
  const num = Number(amount) || 0;
  return '₹' + num.toLocaleString('en-IN');
}

module.exports = {
  hashPasswordSha1,
  safeEqual,
  generateCsrfToken,
  escapeXml,
  formatINR
};
