const express = require('express');
const User = require('../models/User');

const router = express.Router();

// POST /users - Add a new user to the database
router.post('/', async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    const user = new User({ name, email });
    const savedUser = await user.save();

    res.status(201).json(savedUser);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A user with this email already exists.' });
    }
    res.status(500).json({ message: 'Failed to create user.', error: error.message });
  }
});

// GET /users - Retrieve all users (helper endpoint for frontend user selection)
router.get('/', async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users.', error: error.message });
  }
});

module.exports = router;
