const { generateCsrfToken, safeEqual } = require('../utils/security');

function ensureCsrfToken(req, res, next) {
  if (!req.session) return next(new Error('Session middleware is required for CSRF protection.'));
  if (!req.session.csrfToken) {
    req.session.csrfToken = generateCsrfToken();
  }
  res.locals.csrfToken = req.session.csrfToken;
  next();
}

function verifyCsrf(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  const sessionToken = req.session && req.session.csrfToken;
  const submitted =
    (req.body && req.body._csrf) ||
    req.get('x-csrf-token') ||
    (req.query && req.query._csrf);

  if (!sessionToken || !submitted || !safeEqual(sessionToken, submitted)) {
    if (req.accepts('json') && !req.accepts('html')) {
      return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
    }
    return res.status(403).render('pages/error', {
      statusCode: 403,
      title: 'Security Check Failed',
      message: 'Your session security token expired or was invalid. Please go back, refresh the page, and try again.',
      meta: {
        title: '403 Security Check Failed | Pushkar Shoe Haven',
        description: 'CSRF validation error.',
        keywords: '',
        canonicalPath: req.path,
        noindex: true
      }
    });
  }
  next();
}

module.exports = { ensureCsrfToken, verifyCsrf };
