import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './RecipeList.css';

const RecipeList = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterCuisine, setFilterCuisine] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [followingAuthors, setFollowingAuthors] = useState({});
  const token = localStorage.getItem('token');
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    fetchRecipes();
  }, [sortBy, filterCategory, filterCuisine, searchQuery]);

  useEffect(() => {
    if (token && currentUserId) {
      fetchFollowingAuthors();
    }
  }, [token, currentUserId]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (sortBy) params.append('sort', sortBy);
      if (filterCategory) params.append('category', filterCategory);
      if (filterCuisine) params.append('cuisine', filterCuisine);
      if (searchQuery) params.append('search', searchQuery);

      const response = await axios.get(`http://localhost:3000/api/recipes?${params}`);
      setRecipes(response.data.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch recipes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowingAuthors = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`http://localhost:3000/api/users/${currentUserId}`, { headers });
      const followingIds = (response.data.data?.following || []).reduce((acc, user) => {
        const id = (user?._id || user)?.toString();
        if (id) {
          acc[id] = true;
        }
        return acc;
      }, {});
      setFollowingAuthors(followingIds);
    } catch (err) {
      console.error('Failed to fetch following users:', err);
    }
  };

  const handleFollowChef = async (authorId) => {
    if (!token) {
      alert('Please login to follow chefs');
      return;
    }

    if (!authorId || authorId.toString() === currentUserId) {
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:3000/api/users/${authorId}/follow`, {}, { headers });
      setFollowingAuthors((prev) => ({
        ...prev,
        [authorId]: !prev[authorId]
      }));
    } catch (err) {
      console.error('Failed to follow chef:', err);
      alert(err.response?.data?.message || 'Failed to follow chef');
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    if (!token) {
      alert('Please login to delete recipes');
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
    } catch (err) {
      console.error('Failed to delete recipe:', err);
      alert(err.response?.data?.message || 'Failed to delete recipe');
    }
  };

  const handleShareRecipe = async (recipeId, recipeTitle) => {
    const recipeUrl = `${window.location.origin}/recipe/${recipeId}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: recipeTitle || 'Recipe',
          text: 'Check out this recipe on RecipeShare',
          url: recipeUrl
        });
      } else {
        await navigator.clipboard.writeText(recipeUrl);
        alert('Recipe link copied to clipboard');
      }
    } catch (err) {
      console.error('Failed to share recipe:', err);
    }
  };

  if (loading) return <div className="loading">Loading recipes...</div>;

  return (
    <div className="recipe-list-container">
      <h1>🍽️ Recipes</h1>

      {/* Search Bar */}
      <div className="search-filter-section">
        <input
          type="text"
          placeholder="Search recipes..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />

        {/* Filters */}
        <div className="filters">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="latest">Latest</option>
            <option value="popular">Popular</option>
            <option value="rating">Top Rated</option>
          </select>

          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="filter-select">
            <option value="">All Categories</option>
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Dessert">Dessert</option>
            <option value="Snack">Snack</option>
          </select>

          <select value={filterCuisine} onChange={(e) => setFilterCuisine(e.target.value)} className="filter-select">
            <option value="">All Cuisines</option>
            <option value="Indian">Indian</option>
            <option value="Italian">Italian</option>
            <option value="Chinese">Chinese</option>
            <option value="Mexican">Mexican</option>
            <option value="American">American</option>
          </select>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {recipes.length === 0 ? (
        <p className="no-recipes">No recipes found</p>
      ) : (
        <div className="recipes-grid">
          {recipes.map((recipe) => (
            <div key={recipe._id} className="recipe-card">
              {(() => {
                const recipeAuthorId = recipe.author?._id || recipe.author;
                const isOwner = Boolean(currentUserId && recipeAuthorId && recipeAuthorId.toString() === currentUserId);

                return (
                  <>
              {recipe.image && <img src={recipe.image} alt={recipe.title} className="recipe-image" />}
              <div className="recipe-info">
                <h3>{recipe.title}</h3>
                <div className="author-row">
                  <p className="author">
                    by{' '}
                    <Link to={`/profile/${recipeAuthorId}`} className="author-link">
                      {recipe.authorName || 'Unknown'}
                    </Link>
                  </p>
                  {!isOwner && token && recipeAuthorId && (
                    <button
                      className={`follow-chef-btn ${followingAuthors[recipeAuthorId] ? 'following' : ''}`}
                      onClick={() => handleFollowChef(recipeAuthorId)}
                    >
                      {followingAuthors[recipeAuthorId] ? 'Following' : 'Follow Chef'}
                    </button>
                  )}
                </div>
                <p className="category">{recipe.category}</p>
                <div className="recipe-meta">
                  <span>⏱️ {recipe.prepTime + recipe.cookTime} min</span>
                  <span>👥 {recipe.servings} servings</span>
                </div>
                <div className="recipe-stats">
                  <span>❤️ {recipe.likes}</span>
                  <span>⭐ {recipe.averageRating.toFixed(1)}</span>
                </div>
                <div className="recipe-action-links">
                  <Link to={`/recipe/${recipe._id}`} className="view-btn">View Recipe</Link>
                  {isOwner && (
                    <>
                      <Link to={`/edit-recipe/${recipe._id}`} className="edit-btn">Edit</Link>
                      <button className="share-btn" onClick={() => handleShareRecipe(recipe._id, recipe.title)}>
                        Share
                      </button>
                      <button className="delete-btn" onClick={() => handleDeleteRecipe(recipe._id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
                  </>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecipeList;
