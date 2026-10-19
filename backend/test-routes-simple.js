const express = require('express');
const app = express();
console.log('App created');
app.get('/api/verify', () => {});
console.log('Route 1 registered');
app.post('/api/admin/login', () => {});
console.log('Route 2 registered');
