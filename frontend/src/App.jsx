import { useEffect, useState } from 'react';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000');

export default function App() {
  // User form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [userStatus, setUserStatus] = useState(null);
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  // Post form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [postStatus, setPostStatus] = useState(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);

  // Data state
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) {
        throw new Error('Failed to load users.');
      }
      const data = await response.json();
      setUsers(data);
      if (data.length > 0 && !selectedUserId) {
        setSelectedUserId(data[0]._id);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchPosts = async () => {
    setIsLoadingPosts(true);
    setFetchError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/posts`);
      if (!response.ok) {
        throw new Error('Failed to fetch posts.');
      }
      const data = await response.json();
      setPosts(data);
    } catch (error) {
      setFetchError(error.message || 'Could not load posts.');
    } finally {
      setIsLoadingPosts(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchPosts();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserStatus(null);
    setIsCreatingUser(true);

    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create user.');
      }

      setUserStatus({
        type: 'success',
        message: `User "${data.name}" created (ID: ${data._id}).`,
      });
      setName('');
      setEmail('');

      // Refresh users list and select the newly created user
      setUsers((prev) => [data, ...prev]);
      setSelectedUserId(data._id);
    } catch (error) {
      setUserStatus({
        type: 'error',
        message: error.message || 'Error creating user.',
      });
    } finally {
      setIsCreatingUser(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setPostStatus(null);

    if (!selectedUserId) {
      setPostStatus({
        type: 'error',
        message: 'Please create or select a user first.',
      });
      return;
    }

    setIsCreatingPost(true);
    try {
      const response = await fetch(`${API_BASE_URL}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          content,
          user: selectedUserId,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create post.');
      }

      setPostStatus({
        type: 'success',
        message: `Post "${data.title}" created successfully.`,
      });
      setTitle('');
      setContent('');

      // Refresh posts list so populated data is displayed
      await fetchPosts();
    } catch (error) {
      setPostStatus({
        type: 'error',
        message: error.message || 'Error creating post.',
      });
    } finally {
      setIsCreatingPost(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Users &amp; Posts (Mongoose Reference Demo)</h1>
        <p>Create users, link posts to users via ObjectId, and view populated posts.</p>
      </header>

      <div className="grid">
        {/* User Form */}
        <section className="card">
          <h2>Create User</h2>
          <form onSubmit={handleCreateUser}>
            <div className="form-group">
              <label htmlFor="user-name">Name</label>
              <input
                id="user-name"
                type="text"
                placeholder="e.g. Alice Johnson"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="user-email">Email</label>
              <input
                id="user-email"
                type="email"
                placeholder="e.g. alice@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isCreatingUser}
            >
              {isCreatingUser ? 'Creating User...' : 'Add User'}
            </button>
          </form>

          {userStatus && (
            <div className={`status ${userStatus.type}`}>{userStatus.message}</div>
          )}
        </section>

        {/* Post Form */}
        <section className="card">
          <h2>Create Post</h2>
          <form onSubmit={handleCreatePost}>
            <div className="form-group">
              <label htmlFor="post-user">Author (User)</label>
              <select
                id="post-user"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                {users.length === 0 ? (
                  <option value="">-- Create a user first --</option>
                ) : (
                  users.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="post-title">Title</label>
              <input
                id="post-title"
                type="text"
                placeholder="e.g. Getting Started with Mongoose"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="post-content">Content</label>
              <textarea
                id="post-content"
                placeholder="Write your post content here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isCreatingPost || users.length === 0}
            >
              {isCreatingPost ? 'Creating Post...' : 'Add Post'}
            </button>
          </form>

          {postStatus && (
            <div className={`status ${postStatus.type}`}>{postStatus.message}</div>
          )}
        </section>
      </div>

      {/* Posts Display */}
      <section className="card">
        <div className="posts-header">
          <h2>All Posts (with Populated User)</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchPosts}
            disabled={isLoadingPosts}
          >
            {isLoadingPosts ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {fetchError && <div className="status error">{fetchError}</div>}

        {isLoadingPosts && posts.length === 0 ? (
          <p className="empty-state">Loading posts...</p>
        ) : posts.length === 0 ? (
          <p className="empty-state">
            No posts yet. Create a user and publish your first post!
          </p>
        ) : (
          <div className="posts-list">
            {posts.map((post) => (
              <article key={post._id} className="post-item">
                <h3>{post.title}</h3>
                <p className="post-content">{post.content}</p>
                <div className="post-meta">
                  <span className="badge">
                    Author: {post.user ? post.user.name : 'Unknown User'}
                  </span>
                  {post.user?.email && <span>Email: {post.user.email}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
