import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AddRecipe.css';

const AddRecipe = ({ editRecipeId }) => {
  const navigate = useNavigate();
  const isEditMode = Boolean(editRecipeId);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Dinner',
    cuisine: 'Other',
    servings: 1,
    prepTime: 0,
    cookTime: 0,
    difficulty: 'Medium',
    ingredients: [{ name: '', quantity: '', unit: '' }],
    steps: [{ stepNumber: 1, description: '' }],
    image: ''
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');
  const currentUserId = localStorage.getItem('userId');

  useEffect(() => {
    if (!isEditMode || !token) return;

    const fetchRecipeForEdit = async () => {
      try {
        setLoading(true);
        const headers = { Authorization: `Bearer ${token}` };
        const response = await axios.get(`http://localhost:3000/api/recipes/${editRecipeId}`, { headers });
        const recipe = response.data.data;

        const recipeAuthorId = recipe?.author?._id || recipe?.author;
        if (recipeAuthorId !== currentUserId) {
          setMessage('You can only edit your own recipe');
          setTimeout(() => navigate(`/recipe/${editRecipeId}`), 1200);
          return;
        }

        setFormData({
          title: recipe.title || '',
          description: recipe.description || '',
          category: recipe.category || 'Dinner',
          cuisine: recipe.cuisine || 'Other',
          servings: recipe.servings || 1,
          prepTime: recipe.prepTime || 0,
          cookTime: recipe.cookTime || 0,
          difficulty: recipe.difficulty || 'Medium',
          ingredients: recipe.ingredients?.length ? recipe.ingredients : [{ name: '', quantity: '', unit: '' }],
          steps: recipe.steps?.length
            ? recipe.steps.map((step, index) => ({
                stepNumber: index + 1,
                description: step.description || ''
              }))
            : [{ stepNumber: 1, description: '' }],
          image: recipe.image || ''
        });
      } catch (error) {
        console.error('Error loading recipe for edit:', error);
        setMessage(error.response?.data?.message || 'Failed to load recipe for editing');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeForEdit();
  }, [isEditMode, token, editRecipeId, currentUserId, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'servings' || name === 'prepTime' || name === 'cookTime' 
        ? parseInt(value) 
        : value
    });
  };

  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...formData.ingredients];
    newIngredients[index] = { ...newIngredients[index], [field]: value };
    setFormData({ ...formData, ingredients: newIngredients });
  };

  const handleStepChange = (index, value) => {
    const newSteps = [...formData.steps];
    newSteps[index] = { stepNumber: index + 1, description: value };
    setFormData({ ...formData, steps: newSteps });
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      ingredients: [...formData.ingredients, { name: '', quantity: '', unit: '' }]
    });
  };

  const removeIngredient = (index) => {
    setFormData({
      ...formData,
      ingredients: formData.ingredients.filter((_, i) => i !== index)
    });
  };

  const addStep = () => {
    setFormData({
      ...formData,
      steps: [...formData.steps, { stepNumber: formData.steps.length + 1, description: '' }]
    });
  };

  const removeStep = (index) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index)
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!token) {
      setMessage('Please login to create a recipe');
      return;
    }

    if (!formData.title || !formData.description || formData.ingredients.length === 0 || formData.steps.length === 0) {
      setMessage('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const response = isEditMode
        ? await axios.put(`http://localhost:3000/api/recipes/${editRecipeId}`, formData, { headers })
        : await axios.post('http://localhost:3000/api/recipes', formData, { headers });
      
      if (response.data.success) {
        setMessage(isEditMode ? 'Recipe updated successfully!' : 'Recipe created successfully!');
        setTimeout(() => {
          window.location.href = `/recipe/${response.data.data._id}`;
        }, 1500);
      }
    } catch (error) {
      console.error('Error creating recipe:', error);
      setMessage(error.response?.data?.message || 'Failed to create recipe');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="add-recipe-container">
        <div className="alert">Please login to create a recipe</div>
      </div>
    );
  }

  return (
    <div className="add-recipe-container">
      <h1>{isEditMode ? '✏️ Edit Your Recipe' : '🍳 Create a New Recipe'}</h1>

      {message && (
        <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="recipe-form">
        {/* Basic Info */}
        <section className="form-section">
          <h2>Recipe Information</h2>
          
          <div className="form-group">
            <label>Recipe Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter recipe title"
              required
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Write a brief description of your recipe"
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleInputChange} required>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Dessert">Dessert</option>
                <option value="Snack">Snack</option>
                <option value="Beverage">Beverage</option>
              </select>
            </div>

            <div className="form-group">
              <label>Cuisine</label>
              <select name="cuisine" value={formData.cuisine} onChange={handleInputChange}>
                <option value="Indian">Indian</option>
                <option value="Italian">Italian</option>
                <option value="Chinese">Chinese</option>
                <option value="Mexican">Mexican</option>
                <option value="American">American</option>
                <option value="French">French</option>
                <option value="Thai">Thai</option>
                <option value="Japanese">Japanese</option>
                <option value="Middle Eastern">Middle Eastern</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Servings *</label>
              <input
                type="number"
                name="servings"
                value={formData.servings}
                onChange={handleInputChange}
                min="1"
                required
              />
            </div>

            <div className="form-group">
              <label>Preparation Time (minutes) *</label>
              <input
                type="number"
                name="prepTime"
                value={formData.prepTime}
                onChange={handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Cooking Time (minutes) *</label>
              <input
                type="number"
                name="cookTime"
                value={formData.cookTime}
                onChange={handleInputChange}
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Difficulty</label>
              <select name="difficulty" value={formData.difficulty} onChange={handleInputChange}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Recipe Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {formData.image && (
              <img src={formData.image} alt="Preview" className="image-preview" />
            )}
          </div>
        </section>

        {/* Ingredients */}
        <section className="form-section">
          <h2>Ingredients *</h2>
          <div className="ingredients-form">
            {formData.ingredients.map((ingredient, index) => (
              <div key={index} className="ingredient-row">
                <input
                  type="text"
                  placeholder="Ingredient name"
                  value={ingredient.name}
                  onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Quantity"
                  value={ingredient.quantity}
                  onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)}
                />
                <select
                  value={ingredient.unit}
                  onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                >
                  <option value="">Select unit</option>
                  <option value="cup">Cup</option>
                  <option value="tbsp">Tablespoon</option>
                  <option value="tsp">Teaspoon</option>
                  <option value="ml">Milliliter</option>
                  <option value="g">Gram</option>
                  <option value="kg">Kilogram</option>
                  <option value="oz">Ounce</option>
                  <option value="lb">Pound</option>
                  <option value="pcs">Pieces</option>
                </select>
                {formData.ingredients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeIngredient(index)}
                    className="remove-btn"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addIngredient} className="add-btn">
              + Add Ingredient
            </button>
          </div>
        </section>

        {/* Steps */}
        <section className="form-section">
          <h2>Cooking Steps *</h2>
          <div className="steps-form">
            {formData.steps.map((step, index) => (
              <div key={index} className="step-row">
                <label>Step {index + 1}</label>
                <textarea
                  placeholder={`Describe step ${index + 1}`}
                  value={step.description}
                  onChange={(e) => handleStepChange(index, e.target.value)}
                  rows="3"
                />
                {formData.steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    className="remove-btn"
                  >
                    Remove Step
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addStep} className="add-btn">
              + Add Step
            </button>
          </div>
        </section>

        <div className="form-actions">
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Recipe' : 'Create Recipe')}
          </button>
          <button type="button" className="cancel-btn" onClick={() => window.history.back()}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddRecipe;
