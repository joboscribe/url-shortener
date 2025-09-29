const express = require('express');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const initSqlJs = require('sql.js');

const app = express();
const PORT = 3000;

let db;

// Initialize SQLite database
async function initDatabase() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  if (fs.existsSync('urls.db')) {
    const buffer = fs.readFileSync('urls.db');
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  // Create table if it doesn't exist
  db.run(`
    CREATE TABLE IF NOT EXISTS urls (
      short_code TEXT PRIMARY KEY,
      original_url TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    )
  `);

  saveDatabase();
}

// Save database to disk
function saveDatabase() {
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync('urls.db', buffer);
}

app.use(express.json());
app.use(express.static('public'));

// Generate short code
function generateShortCode() {
  return crypto.randomBytes(3).toString('base64url').substring(0, 6);
}

// API endpoint to shorten URL
app.post('/api/shorten', (req, res) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  // Generate unique short code
  let shortCode = generateShortCode();
  let result = db.exec('SELECT short_code FROM urls WHERE short_code = ?', [shortCode]);

  while (result.length > 0 && result[0].values.length > 0) {
    shortCode = generateShortCode();
    result = db.exec('SELECT short_code FROM urls WHERE short_code = ?', [shortCode]);
  }

  // Insert into database
  db.run('INSERT INTO urls (short_code, original_url) VALUES (?, ?)', [shortCode, url]);
  saveDatabase();

  const shortUrl = `http://localhost:${PORT}/${shortCode}`;
  res.json({ shortUrl, shortCode });
});

// Redirect endpoint
app.get('/:shortCode', (req, res) => {
  const { shortCode } = req.params;

  const result = db.exec('SELECT original_url FROM urls WHERE short_code = ?', [shortCode]);

  if (result.length === 0 || result[0].values.length === 0) {
    return res.status(404).send('Short URL not found');
  }

  const originalUrl = result[0].values[0][0];
  res.redirect(originalUrl);
});

// Start server after database is initialized
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`URL Shortener running at http://localhost:${PORT}`);
  });
});