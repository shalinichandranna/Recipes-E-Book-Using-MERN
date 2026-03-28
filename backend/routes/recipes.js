const express = require('express');
const router = express.Router();
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Rating = require('../models/Rating');
const { auth, optional } = require('../middleware/auth');

// ✅ Get all recipes with optional filters
router.get('/', optional, async (req, res) => {
  try {
    const { category, cuisine, difficulty, search, sort } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (cuisine) filter.cuisine = cuisine;
    if (difficulty) filter.difficulty = difficulty;

    let query = Recipe.find(filter).populate('author', 'username profileImage');

    // Search functionality
    if (search) {
      query = Recipe.find({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      }).populate('author', 'username profileImage');
    }

    // Sorting
    if (sort === 'latest') query = query.sort({ createdAt: -1 });
    if (sort === 'popular') query = query.sort({ likes: -1 });
    if (sort === 'rating') query = query.sort({ averageRating: -1 });

    const recipes = await query.limit(50);
    res.json({ success: true, data: recipes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get user's recipes
router.get('/author/:userId', async (req, res) => {
  try {
    const recipes = await Recipe.find({ author: req.params.userId })
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: recipes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get single recipe with all details
router.get('/:id', optional, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'username profileImage bio')
      .populate('comments');

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    res.json({ success: true, data: recipe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Create a new recipe (authenticated)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, cuisine, servings, prepTime, cookTime, difficulty, ingredients, steps, image } = req.body;

    if (!title || !description || !category || !servings || !prepTime || !cookTime) {
      return res.status(400).json({ success: false, message: 'Please fill all required fields' });
    }

    const user = await User.findById(req.user.id);
    const recipe = new Recipe({
      title,
      description,
      category,
      cuisine,
      servings,
      prepTime,
      cookTime,
      difficulty,
      ingredients: ingredients || [],
      steps: steps || [],
      image,
      author: req.user.id,
      authorName: user.username
    });

    await recipe.save();
    res.status(201).json({ success: true, message: 'Recipe created successfully', data: recipe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Update recipe (only author can update)
router.put('/:id', auth, async (req, res) => {
  try {
    let recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    if (recipe.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this recipe' });
    }

    const allowedFields = ['title', 'description', 'category', 'cuisine', 'servings', 'prepTime', 'cookTime', 'difficulty', 'ingredients', 'steps', 'image'];
    const updates = {};

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    recipe = await Recipe.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json({ success: true, message: 'Recipe updated successfully', data: recipe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Delete recipe (only author can delete)
router.delete('/:id', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    if (recipe.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this recipe' });
    }

    await Recipe.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ recipe: req.params.id });
    await Rating.deleteMany({ recipe: req.params.id });
    await User.updateMany(
      { favoriteRecipes: req.params.id },
      { $pull: { favoriteRecipes: req.params.id } }
    );

    res.json({ success: true, message: 'Recipe deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Like/Unlike a recipe
router.post('/:id/like', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    const isLiked = recipe.likedBy.includes(req.user.id);

    if (isLiked) {
      recipe.likedBy = recipe.likedBy.filter(id => id.toString() !== req.user.id);
      recipe.likes = Math.max(0, recipe.likes - 1);
    } else {
      recipe.likedBy.push(req.user.id);
      recipe.likes += 1;
    }

    await recipe.save();
    res.json({ success: true, message: isLiked ? 'Recipe unliked' : 'Recipe liked', data: recipe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Add recipe to favorites
router.post('/:id/favorite', auth, async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    const user = await User.findById(req.user.id);

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    const isFavorited = recipe.favoritedBy.includes(req.user.id);

    if (isFavorited) {
      recipe.favoritedBy = recipe.favoritedBy.filter(id => id.toString() !== req.user.id);
      recipe.favorites = Math.max(0, recipe.favorites - 1);
      user.favoriteRecipes = user.favoriteRecipes.filter(id => id.toString() !== req.params.id);
    } else {
      recipe.favoritedBy.push(req.user.id);
      recipe.favorites += 1;
      user.favoriteRecipes.push(req.params.id);
    }

    await recipe.save();
    await user.save();
    res.json({ success: true, message: isFavorited ? 'Removed from favorites' : 'Added to favorites', data: recipe });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
