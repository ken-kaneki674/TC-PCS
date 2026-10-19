const express = require('express');
const cors = require('cors');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { valid: false, message: 'Trop de tentatives. Veuillez réessayer plus tard.' }
});

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Trop de tentatives admin. Veuillez réessayer plus tard.' }
});

app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(limiter);
app.use(express.static(path.join(__dirname, '../frontend')));

console.log('Middlewares registered');

const db = new sqlite3.Database(path.join(__dirname, 'test.sqlite'));
const supportedCards = ['Transcash', 'Google Play'];

function authenticateAdmin(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ success: false, message: 'Missing token' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ success: false, message: 'Invalid token format' });
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, 'secret');
    if (decoded && decoded.admin === 1) return next();
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  } catch (e) {
    return res.status(401).json({ success: false, message: 'Token invalide ou expiré' });
  }
}

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cardType TEXT,
    code TEXT,
    valid INTEGER,
    date TEXT
  )`);
  console.log('DB table created');
});

app.post('/api/verify', (req, res) => {});
console.log('Route /api/verify registered');

app.post('/api/admin/login', adminLimiter, (req, res) => {});
console.log('Route /api/admin/login registered');

app.get('/api/admin/codes', adminLimiter, authenticateAdmin, (req, res) => {});
console.log('Route /api/admin/codes registered');

app.delete('/api/admin/codes/:index', adminLimiter, authenticateAdmin, (req, res) => {});
console.log('Route DELETE /api/admin/codes/:index registered');

app.get('/api/admin/codes/csv', adminLimiter, authenticateAdmin, (req, res) => {});
console.log('Route /api/admin/codes/csv registered');

app.post('/api/admin/password', adminLimiter, authenticateAdmin, (req, res) => {});
console.log('Route /api/admin/password registered');

app.get('/admin', (req, res) => {});
console.log('Route /admin registered');

console.log('About to register SPA fallback route...');
app.get('/:path*', (req, res) => {});
console.log('Route /:path* registered');
