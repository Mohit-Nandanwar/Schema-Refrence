const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');

const router = express.Router();

// POST /posts - Add a new post linked to a user
router.post('/', async (req, res) => {
  try {
    const { title, content, user } = req.body;

    if (!title || !content || !user) {
      return res
        .status(400)
        .json({ message: 'Title, content, and user ID are required.' });
    }

    if (!mongoose.Types.ObjectId.isValid(user)) {
      return res.status(400).json({ message: 'Invalid user ID format.' });
    }

    const existingUser = await User.findById(user);
    if (!existingUser) {
      return res.status(404).json({ message: 'Referenced user not found.' });
    }

    const post = new Post({ title, content, user });
    const savedPost = await post.save();
    const populatedPost = await savedPost.populate('user', 'name email');

    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create post.', error: error.message });
  }
});

// GET /posts - Retrieve all posts with user information populated
router.get('/', async (_req, res) => {
  try {
    const posts = await Post.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch posts.', error: error.message });
  }
});

module.exports = router;
