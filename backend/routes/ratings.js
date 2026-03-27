const express = require('express');
const router = express.Router();
const Rating = require('../models/Rating');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const { auth, optional } = require('../middleware/auth');

// ✅ Get all ratings for a recipe
router.get('/recipe/:recipeId', optional, async (req, res) => {
  try {
    const ratings = await Rating.find({ recipe: req.params.recipeId })
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 });

    const averageRating = ratings.length > 0
      ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
      : 0;

    res.json({ success: true, data: ratings, averageRating, count: ratings.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Create or update a rating/review
router.post('/', auth, async (req, res) => {
  try {
    const { rating, review, recipeId } = req.body;

    if (!rating || !recipeId) {
      return res.status(400).json({ success: false, message: 'Rating and recipeId are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    const user = await User.findById(req.user.id);

    // Check if user already rated this recipe
    let ratingDoc = await Rating.findOne({ author: req.user.id, recipe: recipeId });

    if (ratingDoc) {
      // Update existing rating
      const oldRating = ratingDoc.rating;
      ratingDoc.rating = rating;
      ratingDoc.review = review || ratingDoc.review;
      await ratingDoc.save();

      // Update average rating
      const allRatings = await Rating.find({ recipe: recipeId });
      const avgRating = (allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length).toFixed(1);
      recipe.averageRating = avgRating;
      await recipe.save();

      res.json({ success: true, message: 'Rating updated', data: ratingDoc });
    } else {
      // Create new rating
      const newRating = new Rating({
        rating,
        review: review || '',
        author: req.user.id,
        authorName: user.username,
        recipe: recipeId
      });

      await newRating.save();

      // Update recipe's rating count and average
      recipe.ratingCount += 1;
      const allRatings = await Rating.find({ recipe: recipeId });
      const avgRating = (allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length).toFixed(1);
      recipe.averageRating = avgRating;
      await recipe.save();

      res.status(201).json({ success: true, message: 'Rating created', data: newRating });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Delete a rating
router.delete('/:id', auth, async (req, res) => {
  try {
    const rating = await Rating.findById(req.params.id);

    if (!rating) {
      return res.status(404).json({ success: false, message: 'Rating not found' });
    }

    if (rating.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this rating' });
    }

    await Rating.findByIdAndDelete(req.params.id);

    // Update recipe's average rating
    const recipe = await Recipe.findById(rating.recipe);
    if (recipe) {
      const allRatings = await Rating.find({ recipe: rating.recipe });
      if (allRatings.length > 0) {
        recipe.averageRating = (allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length).toFixed(1);
      } else {
        recipe.averageRating = 0;
      }
      recipe.ratingCount = allRatings.length;
      await recipe.save();
    }

    res.json({ success: true, message: 'Rating deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
