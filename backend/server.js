const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mongoose_reference_db';

// Middleware
app.use(cors());
app.use(express.json());

let connectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(MONGO_URI).catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

// Mount routes at both root and /api so local dev and Vercel Services rewrites both work
const apiRouter = express.Router();

apiRouter.get('/', (_req, res) => {
  res.json({ message: 'Express + Mongoose Reference API is running.' });
});

// Ensure MongoDB is connected in serverless environments before handling API routes
async function ensureDBConnection(_req, res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({
      message: 'Database connection failed.',
      error: error.message,
    });
  }
}

apiRouter.use('/users', ensureDBConnection, userRoutes);
apiRouter.use('/posts', ensureDBConnection, postRoutes);

app.use('/api', apiRouter);
app.use('/', apiRouter);

// Connect to MongoDB and start server
async function startServer() {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
