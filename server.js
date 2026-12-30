const path = require('path');
const express = require('express');
const session = require('express-session');
const config = require('./src/config/env');
const { getDb } = require('./src/db/database');
const { ensureCsrfToken, verifyCsrf } = require('./src/middleware/csrf');
const { attachLocals } = require('./src/middleware/locals');

const shopRoutes = require('./src/routes/shopRoutes');
const authRoutes = require('./src/routes/authRoutes');
const cartRoutes = require('./src/routes/cartRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const contentRoutes = require('./src/routes/contentRoutes');

// Initialize SQLite database & seed demo catalog on startup
getDb();

const app = express();
app.set('trust proxy', 1);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

app.use(express.static(path.join(__dirname, 'public'), { maxAge: config.nodeEnv === 'production' ? '7d' : 0 }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(
  session({
    name: 'psh.sid',
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.nodeEnv === 'production' ? 'auto' : false,
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use(ensureCsrfToken);
app.use(attachLocals);
app.use(verifyCsrf);

// Health check for Render
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: config.brand.name });
});

app.use('/', shopRoutes);
app.use('/', authRoutes);
app.use('/', cartRoutes);
app.use('/admin', adminRoutes);
app.use('/', contentRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).render('pages/error', {
    statusCode: 404,
    title: 'Page Not Found',
    message: 'The page you are looking for could not be found.',
    meta: {
      title: `404 Page Not Found | ${config.brand.name}`,
      description: 'Requested page not found.',
      canonicalPath: req.path,
      noindex: true
    }
  });
});

// Global Error Handler
app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).render('pages/error', {
    statusCode: 500,
    title: 'Something Went Wrong',
    message: err.message || 'An unexpected server error occurred. Please try again.',
    meta: {
      title: `Server Error | ${config.brand.name}`,
      description: 'Internal server error.',
      canonicalPath: req.path,
      noindex: true
    }
  });
});

app.listen(config.port, () => {
  console.log(`${config.brand.name} listening on port ${config.port} (${config.siteUrl})`);
});
