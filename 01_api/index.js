// notes2/01_api/index.js
require('dotenv').config({ path: './.env.local' });
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const PORT = Number(process.env.PORT || 3001);

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'notes2_db',
  waitForConnections: true,
  connectionLimit: 10,
});

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/health', async (req, res) => {
  try {
    const [r] = await pool.query('SELECT 1 AS ok');
    res.json({ status: 'ok', db: r[0].ok === 1 });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

/**
 * Notes endpoints (no auth)
 * GET    /notes       - list notes
 * POST   /notes       - create { title, content }
 * PUT    /notes/:id   - update { title, content }
 * DELETE /notes/:id   - delete
 */

// list notes (most recent first)
app.get('/notes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, title, content, created_at FROM notes ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to fetch notes' });
  }
});

// create
app.post('/notes', async (req, res) => {
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  try {
    const [result] = await pool.query('INSERT INTO notes (title, content) VALUES (?, ?)', [title, content || '']);
    const [rows] = await pool.query('SELECT id, title, content, created_at FROM notes WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to create note' });
  }
});

// update
app.put('/notes/:id', async (req, res) => {
  const id = req.params.id;
  const { title, content } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  try {
    await pool.query('UPDATE notes SET title = ?, content = ? WHERE id = ?', [title, content || '', id]);
    const [rows] = await pool.query('SELECT id, title, content, created_at FROM notes WHERE id = ?', [id]);
    res.json(rows[0] || {});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to update note' });
  }
});

// delete
app.delete('/notes/:id', async (req, res) => {
  const id = req.params.id;
  try {
    await pool.query('DELETE FROM notes WHERE id = ?', [id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to delete note' });
  }
});

app.listen(PORT, () => console.log(`notes2 API listening on http://localhost:${PORT}`));