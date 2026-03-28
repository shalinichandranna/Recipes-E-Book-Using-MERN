import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './UserProfile.css';

const UserProfile = ({ userId }) => {
  const [user, setUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('recipes');
  const [editMode, setEditMode] = useState(false);
  const [bio, setBio] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const token = localStorage.getItem('token');
  const currentUserId = localStorage.getItem('userId');
  const isOwnProfile = currentUserId === userId;

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      // Fetch user profile
      const userResponse = await axios.get(`http://localhost:3000/api/users/${userId}`, { headers });
      setUser(userResponse.data.data);
      setBio(userResponse.data.data.bio || '');
      setProfileImage(userResponse.data.data.profileImage || '');
      setFollowers(userResponse.data.data.followers || []);
      setFollowing(userResponse.data.data.following || []);

      // Check if current user is following this user
      if (token && !isOwnProfile) {
        setIsFollowing(userResponse.data.data.followers?.some(f => f._id === currentUserId));
      }

      // Fetch user's recipes
      const recipesResponse = await axios.get(`http://localhost:3000/api/recipes/author/${userId}`, { headers });
      setRecipes(recipesResponse.data.data || []);

      // Fetch user's favorites
      const favResponse = await axios.get(`http://localhost:3000/api/users/${userId}/favorites`, { headers });
      setFavorites(favResponse.data.data || []);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!token) {
      alert('Please login to follow users');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:3000/api/users/${userId}/follow`, {}, { headers });
      setIsFollowing(!isFollowing);
      fetchUserData();
    } catch (error) {
      console.error('Failed to follow user:', error);
    }
  };

  const handleProfileUpdate = async () => {
    if (!token) return;

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.put(`http://localhost:3000/api/users/${userId}`, {
        bio,
        profileImage
      }, { headers });
      setEditMode(false);
      fetchUserData();
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    if (!token || !isOwnProfile) {
      return;
    }

    const confirmed = window.confirm('Delete this recipe permanently?');
    if (!confirmed) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.delete(`http://localhost:3000/api/recipes/${recipeId}`, { headers });
      setRecipes((prev) => prev.filter((recipe) => recipe._id !== recipeId));
      setFavorites((prev) => prev.filter((recipe) => recipe._id !== recipeId));
    } catch (error) {
      console.error('Failed to delete recipe:', error);
      alert(error.response?.data?.message || 'Failed to delete recipe');
    }
  };

  const handleShareRecipe = async (recipeId) => {
    const recipeUrl = `${window.location.origin}/recipe/${recipeId}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Check out this recipe',
          text: 'I created this recipe on RecipeShare.',
          url: recipeUrl
        });
      } else {
        await navigator.clipboard.writeText(recipeUrl);
        alert('Recipe link copied to clipboard');
      }
    } catch (error) {
      console.error('Failed to share recipe:', error);
    }
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!user) return <div className="error">User not found</div>;

  return (
    <div className="profile-container">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-info">
          {user.profileImage ? (
            <img src={user.profileImage} alt={user.username} className="profile-image" />
          ) : (
            <div className="profile-image-placeholder">
              {user.username?.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="profile-details">
            <h1>{user.username}</h1>
            {editMode ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Write your bio..."
                className="bio-edit"
              />
            ) : (
              <p className="bio">{bio || 'No bio added'}</p>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat">
            <strong>{user.recipeCount}</strong>
            <span>Recipes</span>
          </div>
          <div className="stat">
            <strong>{followers.length}</strong>
            <span>Followers</span>
          </div>
          <div className="stat">
            <strong>{following.length}</strong>
            <span>Following</span>
          </div>
        </div>

        <div className="profile-actions">
          {isOwnProfile ? (
            <>
              {editMode ? (
                <>
                  <button onClick={handleProfileUpdate} className="action-btn primary">
                    Save Profile
                  </button>
                  <button onClick={() => setEditMode(false)} className="action-btn">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setEditMode(true)} className="action-btn primary">
                    Edit Profile
                  </button>
                  <Link to="/add-recipe" className="action-btn primary">
                    Create Recipe
                  </Link>
                </>
              )}
            </>
          ) : (
            <button
              onClick={handleFollowToggle}
              className={`action-btn ${isFollowing ? 'secondary' : 'primary'}`}
            >
              {isFollowing ? 'Unfollow' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Edit Mode - Image Upload */}
      {editMode && isOwnProfile && (
        <div className="edit-image-section">
          <label>Profile Image:</label>
          <input type="file" accept="image/*" onChange={handleImageChange} />
          {profileImage && (
            <img src={profileImage} alt="Preview" className="image-preview" />
          )}
        </div>
      )}

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          className={`tab ${activeTab === 'recipes' ? 'active' : ''}`}
          onClick={() => setActiveTab('recipes')}
        >
          Recipes ({recipes.length})
        </button>
        <button
          className={`tab ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          Favorites ({favorites.length})
        </button>
        <button
          className={`tab ${activeTab === 'followers' ? 'active' : ''}`}
          onClick={() => setActiveTab('followers')}
        >
          Followers ({followers.length})
        </button>
        <button
          className={`tab ${activeTab === 'following' ? 'active' : ''}`}
          onClick={() => setActiveTab('following')}
        >
          Following ({following.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'recipes' && (
          <div className="recipes-section">
            {recipes.length === 0 ? (
              <p className="empty-message">No recipes yet</p>
            ) : (
              <div className="recipes-grid">
                {recipes.map((recipe) => (
                  <div key={recipe._id} className="recipe-card">
                    {recipe.image && <img src={recipe.image} alt={recipe.title} />}
                    <div className="recipe-card-content">
                      <h3>{recipe.title}</h3>
                      <p className="category">{recipe.category}</p>
                      <div className="recipe-meta">
                        <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                        <span>❤️ {recipe.likes}</span>
                      </div>
                      <div className="recipe-links">
                        <Link to={`/recipe/${recipe._id}`} className="view-link">View</Link>
                        {isOwnProfile && (
                          <>
                            <Link to={`/edit-recipe/${recipe._id}`} className="view-link edit-link">Edit</Link>
                            <button className="profile-share-btn" onClick={() => handleShareRecipe(recipe._id)}>
                              Share
                            </button>
                            <button className="profile-delete-btn" onClick={() => handleDeleteRecipe(recipe._id)}>
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="favorites-section">
            {favorites.length === 0 ? (
              <p className="empty-message">No favorite recipes</p>
            ) : (
              <div className="recipes-grid">
                {favorites.map((recipe) => (
                  <div key={recipe._id} className="recipe-card">
                    {recipe.image && <img src={recipe.image} alt={recipe.title} />}
                    <div className="recipe-card-content">
                      <h3>{recipe.title}</h3>
                      <p className="author">by {recipe.authorName}</p>
                      <div className="recipe-meta">
                        <span>⭐ {recipe.averageRating.toFixed(1)}</span>
                      </div>
                      <Link to={`/recipe/${recipe._id}`} className="view-link">View</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'followers' && (
          <div className="users-section">
            {followers.length === 0 ? (
              <p className="empty-message">No followers</p>
            ) : (
              <div className="users-list">
                {followers.map((follower) => (
                  <div key={follower._id} className="user-item">
                    {follower.profileImage ? (
                      <img src={follower.profileImage} alt={follower.username} />
                    ) : (
                      <div className="user-avatar">
                        {follower.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="user-info">
                      <h4>{follower.username}</h4>
                      <Link to={`/profile/${follower._id}`} className="view-profile">View Profile</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'following' && (
          <div className="users-section">
            {following.length === 0 ? (
              <p className="empty-message">Not following anyone</p>
            ) : (
              <div className="users-list">
                {following.map((followingUser) => (
                  <div key={followingUser._id} className="user-item">
                    {followingUser.profileImage ? (
                      <img src={followingUser.profileImage} alt={followingUser.username} />
                    ) : (
                      <div className="user-avatar">
                        {followingUser.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="user-info">
                      <h4>{followingUser.username}</h4>
                      <Link to={`/profile/${followingUser._id}`} className="view-profile">View Profile</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
