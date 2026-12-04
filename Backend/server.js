require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
});

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ==================== AUTH ROUTES ====================

// Student Registration
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, identifier, email, password, role = 'Student' } = req.body;
    const hash = await bcrypt.hash(password, 10);
    const userCode = `USR-${Math.floor(100 + Math.random() * 900)}`;

    await pool.query(
      'INSERT INTO users (user_code, identifier, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
      [userCode, identifier.trim().toUpperCase(), fullName.trim(), email.trim().toLowerCase(), hash, role]
    );
    res.status(201).json({ message: 'Account created successfully!' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Student ID or Email is already registered.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login (Student & Admin)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, password, role } = req.body;
    const queryField = role === 'admin' ? 'email' : 'identifier';
    const [rows] = await pool.query(`SELECT * FROM users WHERE ${queryField} = ?`, [identifier.trim()]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const user = rows[0];
    if (user.status === 'Suspended') {
      return res.status(403).json({ error: 'Your account has been suspended. Contact Student Affairs.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const frontendRole = user.role === 'Student' ? 'student' : 'admin';
    if (role === 'admin' && frontendRole !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin or Security staff only.' });
    }

    const token = jwt.sign({ id: user.id, identifier: user.identifier, role: frontendRole }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.json({
      token,
      user: {
        id: user.id,
        identifier: user.identifier,
        fullName: user.full_name,
        email: user.email,
        role: frontendRole,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== ITEMS ROUTES ====================

// Get All Items
app.get('/api/items', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM items ORDER BY created_at DESC');
    const formatted = rows.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      location: item.location,
      date: item.item_date.toISOString().split('T')[0],
      status: item.status,
      claimedBy: item.claimed_by,
      reportedBy: item.reported_by,
      claimProof: item.claim_proof,
      image: item.image_url ? `http://localhost:5000${item.image_url}` : null,
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Log Found Item (Admin) or Report Lost Item (Student)
app.post('/api/items', upload.single('image'), async (req, res) => {
  try {
    const { title, description, location, date, status, claimedBy, reportedBy } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      'INSERT INTO items (title, description, location, item_date, status, claimed_by, reported_by, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description, location, date, status || 'Available', claimedBy || null, reportedBy || null, imageUrl]
    );

    res.status(201).json({
      id: result.insertId,
      title,
      description,
      location,
      date,
      status: status || 'Available',
      claimedBy: claimedBy || null,
      reportedBy: reportedBy || null,
      claimProof: null,
      image: imageUrl ? `http://localhost:5000${imageUrl}` : null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student Submits Ownership Claim
app.put('/api/items/:id/claim', async (req, res) => {
  try {
    const { claimedBy, claimProof } = req.body;
    await pool.query(
      'UPDATE items SET status = "Claim Pending", claimed_by = ?, claim_proof = ? WHERE id = ?',
      [claimedBy, claimProof, req.params.id]
    );
    res.json({ message: 'Claim submitted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Updates Item Status (Approve Claim, Reject Claim, Mark Lost Item Found)
app.put('/api/items/:id/status', async (req, res) => {
  try {
    const { action } = req.body;
    const { id } = req.params;

    if (action === 'approve') {
      await pool.query('UPDATE items SET status = "Claimed / Returned" WHERE id = ?', [id]);
    } else if (action === 'reject') {
      await pool.query('UPDATE items SET status = "Available", claimed_by = NULL, claim_proof = NULL WHERE id = ?', [id]);
    } else if (action === 'mark-found') {
      await pool.query(
        'UPDATE items SET status = "Available", claimed_by = NULL, title = REPLACE(title, " (Lost Report)", "") WHERE id = ?',
        [id]
      );
    }
    res.json({ message: 'Item status updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Item
app.delete('/api/items/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
    res.json({ message: 'Item deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== USER MANAGEMENT ROUTES (ADMIN) ====================

// Get All Users + Claims Count
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT u.id, u.user_code, u.identifier, u.full_name, u.email, u.role, u.status, u.joined_date,
      (SELECT COUNT(*) FROM items i WHERE i.claimed_by = u.identifier) AS claimsCount
      FROM users u ORDER BY u.id DESC
    `);
    const formatted = rows.map((u) => ({
      id: u.id,
      userCode: u.user_code,
      identifier: u.identifier,
      fullName: u.full_name,
      email: u.email,
      role: u.role,
      status: u.status,
      claimsCount: u.claimsCount,
      joinedDate: u.joined_date.toISOString().split('T')[0],
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Toggle User Status (Active / Suspended)
app.put('/api/users/:id/status', async (req, res) => {
  try {
    await pool.query(
      'UPDATE users SET status = IF(status = "Active", "Suspended", "Active") WHERE id = ?',
      [req.params.id]
    );
    res.json({ message: 'User status updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update User Role
app.put('/api/users/:id/role', async (req, res) => {
  try {
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [req.body.role, req.params.id]);
    res.json({ message: 'User role updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete User
app.delete('/api/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User removed.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`UCU Lost & Found API running on http://localhost:${PORT}`));
