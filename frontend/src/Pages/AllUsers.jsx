import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './AllUsers.css';

const AllUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [followingUsers, setFollowingUsers] = useState({});
  const [searchQuery, setSearchQuery] = useState('');

  const token = localStorage.getItem('token');
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    fetchUsers();
    if (token && currentUserId) {
      fetchFollowingStatus();
    }
  }, [token, currentUserId]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3000/api/users');
      setUsers(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setError('Failed to load registered users');
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowingStatus = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`http://localhost:3000/api/users/${currentUserId}`, { headers });
      const followingMap = (response.data.data?.following || []).reduce((acc, user) => {
        const id = (user?._id || user)?.toString();
        if (id) {
          acc[id] = true;
        }
        return acc;
      }, {});
      setFollowingUsers(followingMap);
    } catch (err) {
      console.error('Failed to fetch following status:', err);
    }
  };

  const handleFollowToggle = async (targetUserId) => {
    if (!token) {
      alert('Please login to follow users');
      return;
    }

    if (!targetUserId || targetUserId === currentUserId) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:3000/api/users/${targetUserId}/follow`, {}, { headers });
      setFollowingUsers((prev) => ({
        ...prev,
        [targetUserId]: !prev[targetUserId]
      }));
      fetchUsers();
    } catch (err) {
      console.error('Failed to follow user:', err);
      alert(err.response?.data?.message || 'Failed to follow user');
    }
  };

  const handleDeleteUser = async (targetUserId) => {
    if (!token) {
      alert('Please login first');
      return;
    }

    if (targetUserId !== currentUserId) {
      alert('You can only delete your own account');
      return;
    }

    const confirmed = window.confirm('Delete your account permanently? This action cannot be undone.');
    if (!confirmed) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`http://localhost:3000/api/users/${targetUserId}`, { headers });

      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('userId');
      window.dispatchEvent(new Event('authChanged'));

      alert('Your account has been deleted');
      navigate('/register');
    } catch (err) {
      console.error('Failed to delete account:', err);
      alert(err.response?.data?.message || 'Failed to delete account');
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const byName = user.username?.toLowerCase().includes(query);
    const byEmail = user.email?.toLowerCase().includes(query);
    const byBio = user.bio?.toLowerCase().includes(query);

    return byName || byEmail || byBio;
  });

  if (loading) return <div className="users-loading">Loading registered users...</div>;

  return (
    <div className="all-users-page">
      <h1>Registered Users</h1>
      <p className="users-subtitle">Explore all chefs and community members on RecipeShare.</p>

      <div className="users-search-wrap">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search chefs by name, email, or bio..."
          className="users-search-input"
        />
      </div>

      {error && <div className="users-error">{error}</div>}

      <div className="users-grid">
        {filteredUsers.length === 0 ? (
          <p className="users-empty">No chefs found for your search.</p>
        ) : (
          filteredUsers.map((user) => {
            const isSelf = currentUserId === user._id;
            return (
              <div key={user._id} className="user-card">
                <div className="user-top">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.username} className="user-avatar" />
                  ) : (
                    <div className="user-avatar placeholder">{user.username?.charAt(0)?.toUpperCase() || 'U'}</div>
                  )}
                  <div>
                    <h3>{user.username}</h3>
                    <p className="user-email">{user.email}</p>
                  </div>
                </div>

                <p className="user-bio">{user.bio || 'No bio added yet.'}</p>

                <div className="user-details">
                  <span>Recipes: {user.recipeCount || 0}</span>
                  <span>Followers: {user.followerCount || 0}</span>
                  <span>Following: {user.followingCount || 0}</span>
                  <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="user-actions">
                  <Link to={`/profile/${user._id}`} className="user-action view-profile">View Profile</Link>
                  {isSelf && token && (
                    <button
                      className="user-action delete-user"
                      onClick={() => handleDeleteUser(user._id)}
                    >
                      Delete Account
                    </button>
                  )}
                  {!isSelf && token && (
                    <button
                      className={`user-action follow-toggle ${followingUsers[user._id] ? 'following' : ''}`}
                      onClick={() => handleFollowToggle(user._id)}
                    >
                      {followingUsers[user._id] ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AllUsers;
