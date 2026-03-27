const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Recipe = require('../models/Recipe');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

// ✅ Get all comments for a recipe
router.get('/recipe/:recipeId', async (req, res) => {
  try {
    const comments = await Comment.find({ recipe: req.params.recipeId })
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Create a comment
router.post('/', auth, async (req, res) => {
  try {
    const { text, recipeId } = req.body;

    if (!text || !recipeId) {
      return res.status(400).json({ success: false, message: 'Text and recipeId are required' });
    }

    const user = await User.findById(req.user.id);
    const recipe = await Recipe.findById(recipeId);

    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found' });
    }

    const comment = new Comment({
      text,
      author: req.user.id,
      authorName: user.username,
      authorImage: user.profileImage,
      recipe: recipeId
    });

    await comment.save();
    recipe.comments.push(comment._id);
    await recipe.save();

    const populatedComment = await comment.populate('author', 'username profileImage');
    res.status(201).json({ success: true, message: 'Comment created', data: populatedComment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Update a comment
router.put('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this comment' });
    }

    comment.text = req.body.text || comment.text;
    await comment.save();

    res.json({ success: true, message: 'Comment updated', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Delete a comment
router.delete('/:id', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    await Recipe.findByIdAndUpdate(comment.recipe, { $pull: { comments: comment._id } });
    await Comment.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Like a comment
router.post('/:id/like', auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isLiked = comment.likedBy.includes(req.user.id);

    if (isLiked) {
      comment.likedBy = comment.likedBy.filter(id => id.toString() !== req.user.id);
      comment.likes = Math.max(0, comment.likes - 1);
    } else {
      comment.likedBy.push(req.user.id);
      comment.likes += 1;
    }

    await comment.save();
    res.json({ success: true, message: isLiked ? 'Comment unliked' : 'Comment liked', data: comment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
