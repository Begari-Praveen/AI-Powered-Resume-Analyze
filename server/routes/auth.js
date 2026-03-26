const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const getPool = require('../config/db');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const pool = getPool();
    const [existingUser] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, created_at) VALUES (?, ?, ?, NOW())',
      [name, email, hashedPassword]
    );

    const token = jwt.sign(
      { id: result.insertId, email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: result.insertId, name, email }
    });
  } catch (error) {
    console.error('Register error:', error.message);
    if (error.code === 'ER_NO_REFERENCED_TABLE' || error.message.includes('doesn\'t exist')) {
      return res.status(500).json({ message: 'Database tables not found. Run: mysql -u root -p < setup.sql' });
    }
    if (error.code === 'PROTOCOL_CONNECTION_LOST' || error.message.includes('ECONNREFUSED')) {
      return res.status(500).json({ message: 'MySQL not running on localhost:3306' });
    }
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const pool = getPool();
    const [users] = await pool.execute(
      'SELECT id, name, email, password FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error.message);
    if (error.code === 'ER_NO_REFERENCED_TABLE' || error.message.includes('doesn\'t exist')) {
      return res.status(500).json({ message: 'Database tables not found. Run: mysql -u root -p < setup.sql' });
    }
    if (error.code === 'PROTOCOL_CONNECTION_LOST' || error.message.includes('ECONNREFUSED')) {
      return res.status(500).json({ message: 'MySQL not running on localhost:3306' });
    }
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;