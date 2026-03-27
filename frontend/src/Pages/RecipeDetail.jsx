import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './RecipeDetail.css';

const RecipeDetail = ({ recipeId }) => {
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comments, setComments] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newReview, setNewReview] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const token = localStorage.getItem('token');
  const currentUserId = localStorage.getItem('userId');

  const recipeAuthorId = recipe?.author?._id || recipe?.author;
  const isOwner = Boolean(currentUserId && recipeAuthorId && recipeAuthorId.toString() === currentUserId);

  useEffect(() => {
    fetchRecipeDetails();
    fetchComments();
    fetchRatings();
  }, [recipeId]);

  const fetchRecipeDetails = async () => {
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await axios.get(`http://localhost:3000/api/recipes/${recipeId}`, { headers });
      setRecipe(response.data.data);
      setIsLiked(response.data.data.likedBy?.includes(localStorage.getItem('userId')));
      setIsFavorited(response.data.data.favoritedBy?.includes(localStorage.getItem('userId')));
    } catch (err) {
      setError('Failed to fetch recipe');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/comments/recipe/${recipeId}`);
      setComments(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/ratings/recipe/${recipeId}`);
      setRatings(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch ratings:', err);
    }
  };

  const handleLike = async () => {
    if (!token) {
      alert('Please login to like recipes');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.post(`http://localhost:3000/api/recipes/${recipeId}/like`, {}, { headers });
      setRecipe(response.data.data);
      setIsLiked(!isLiked);
    } catch (err) {
      console.error('Failed to like recipe:', err);
    }
  };

  const handleFavorite = async () => {
    if (!token) {
      alert('Please login to add to favorites');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.post(`http://localhost:3000/api/recipes/${recipeId}/favorite`, {}, { headers });
      setRecipe(response.data.data);
      setIsFavorited(!isFavorited);
    } catch (err) {
      console.error('Failed to favorite recipe:', err);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!token) {
      alert('Please login to comment');
      return;
    }

    if (!newComment.trim()) {
      alert('Comment cannot be empty');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:3000/api/comments`, {
        text: newComment,
        recipeId
      }, { headers });
      setNewComment('');
      fetchComments();
    } catch (err) {
      console.error('Failed to add comment:', err);
      alert('Failed to add comment');
    }
  };

  const handleAddRating = async (e) => {
    e.preventDefault();
    if (!token) {
      alert('Please login to rate');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:3000/api/ratings`, {
        rating: newRating,
        review: newReview,
        recipeId
      }, { headers });
      setNewRating(5);
      setNewReview('');
      fetchRecipeDetails();
      fetchRatings();
    } catch (err) {
      console.error('Failed to add rating:', err);
      alert('Failed to add rating');
    }
  };

  if (loading) return <div className="loading">Loading recipe...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!recipe) return <div className="error-message">Recipe not found</div>;

  return (
    <div className="recipe-detail-container">
      <div className="recipe-detail-header">
        {recipe.image && <img src={recipe.image} alt={recipe.title} className="recipe-detail-image" />}
        <div className="recipe-detail-info">
          <h1>{recipe.title}</h1>
          <p className="recipe-author">by {recipe.authorName}</p>
          <div className="recipe-actions">
            <button 
              className={`action-btn ${isLiked ? 'active' : ''}`}
              onClick={handleLike}
            >
              ❤️ {recipe.likes} Likes
            </button>
            <button 
              className={`action-btn ${isFavorited ? 'active' : ''}`}
              onClick={handleFavorite}
            >
              ⭐ {recipe.favorites} Favorites
            </button>
            {isOwner && (
              <button
                className="action-btn edit-btn"
                onClick={() => navigate(`/edit-recipe/${recipeId}`)}
              >
                ✏️ Edit Recipe
              </button>
            )}
            <span className="rating">⭐ {recipe.averageRating.toFixed(1)} ({recipe.ratingCount} ratings)</span>
          </div>
        </div>
      </div>

      <div className="recipe-details-grid">
        {/* Recipe Info */}
        <div className="recipe-section">
          <h2>Recipe Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <strong>Category:</strong> {recipe.category}
            </div>
            <div className="info-item">
              <strong>Cuisine:</strong> {recipe.cuisine}
            </div>
            <div className="info-item">
              <strong>Difficulty:</strong> {recipe.difficulty}
            </div>
            <div className="info-item">
              <strong>Servings:</strong> {recipe.servings}
            </div>
            <div className="info-item">
              <strong>Prep Time:</strong> {recipe.prepTime} minutes
            </div>
            <div className="info-item">
              <strong>Cook Time:</strong> {recipe.cookTime} minutes
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="recipe-section ingredients-section">
          <h2>Ingredients</h2>
          <ul className="ingredients-list">
            {recipe.ingredients?.map((ingredient, idx) => (
              <li key={idx}>
                <span className="ingredient-quantity">{ingredient.quantity} {ingredient.unit}</span>
                <span className="ingredient-name">{ingredient.name}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Steps */}
        <div className="recipe-section steps-section">
          <h2>Instructions</h2>
          <ol className="steps-list">
            {recipe.steps?.map((step, idx) => (
              <li key={idx}>{step.description}</li>
            ))}
          </ol>
        </div>

        {/* Description */}
        <div className="recipe-section description-section">
          <h2>Description</h2>
          <p>{recipe.description}</p>
        </div>
      </div>

      {/* Comments Section */}
      <div className="comments-section">
        <h2>Comments ({comments.length})</h2>
        
        {token && (
          <form onSubmit={handleAddComment} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows="3"
            />
            <button type="submit" className="submit-btn">Post Comment</button>
          </form>
        )}

        <div className="comments-list">
          {comments.length === 0 ? (
            <p>No comments yet. Be the first to comment!</p>
          ) : (
            comments.map((comment) => (
              <div key={comment._id} className="comment">
                <div className="comment-header">
                  <strong>{comment.authorName}</strong>
                  <span className="comment-date">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="comment-text">{comment.text}</p>
                <div className="comment-actions">
                  <button className="like-comment">❤️ {comment.likes}</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Ratings Section */}
      <div className="ratings-section">
        <h2>Ratings & Reviews</h2>

        {token && (
          <form onSubmit={handleAddRating} className="rating-form">
            <div className="rating-input">
              <label>Your Rating:</label>
              <select value={newRating} onChange={(e) => setNewRating(parseInt(e.target.value))}>
                <option value="5">⭐⭐⭐⭐⭐ (5 stars)</option>
                <option value="4">⭐⭐⭐⭐ (4 stars)</option>
                <option value="3">⭐⭐⭐ (3 stars)</option>
                <option value="2">⭐⭐ (2 stars)</option>
                <option value="1">⭐ (1 star)</option>
              </select>
            </div>
            <textarea
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              placeholder="Write your review (optional)..."
              rows="3"
            />
            <button type="submit" className="submit-btn">Submit Rating</button>
          </form>
        )}

        <div className="ratings-list">
          {ratings.length === 0 ? (
            <p>No ratings yet. Be the first to rate!</p>
          ) : (
            ratings.map((rating) => (
              <div key={rating._id} className="rating-item">
                <div className="rating-header">
                  <strong>{rating.authorName}</strong>
                  <span className="rating-stars">{'⭐'.repeat(rating.rating)}</span>
                </div>
                {rating.review && <p className="review-text">{rating.review}</p>}
                <span className="rating-date">
                  {new Date(rating.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;
