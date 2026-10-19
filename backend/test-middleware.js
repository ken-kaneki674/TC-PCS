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

app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(limiter);

console.log('Middlewares registered');

app.get('/api/verify', () => {});
console.log('Route 1 registered');
