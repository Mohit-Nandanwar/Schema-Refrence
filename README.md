# Express.js + Mongoose Schema Referencing & React Frontend

This project demonstrates referencing one Mongoose schema (`Post`) to another (`User`) in an Express.js backend, paired with a React frontend to create users, create posts linked to users, and display posts with populated user details.

## Folder Structure

```
.
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (name, email)
│   │   └── Post.js          # Post schema (title, content, user ObjectId ref)
│   ├── routes/
│   │   ├── userRoutes.js    # POST /users, GET /users
│   │   └── postRoutes.js    # POST /posts, GET /posts (populated)
│   ├── .env                 # PORT and MONGO_URI
│   ├── package.json
│   └── server.js            # Express app + MongoDB connection
└── frontend/
    ├── src/
    │   ├── App.jsx          # User form, Post form, and populated Posts list
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env`)

## Running the Backend

```bash
cd backend
npm install
npm start
```

The API server runs on `http://localhost:5000`:
- `POST /users` — Create a user (`{ name, email }`)
- `GET /users` — List all users
- `POST /posts` — Create a post linked to a user (`{ title, content, user }`)
- `GET /posts` — Retrieve all posts with `user` (`name`, `email`) populated

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

The React app runs on `http://localhost:5173`.
