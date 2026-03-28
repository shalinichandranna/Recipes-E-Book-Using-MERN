const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Comment = require('../models/Comment');
const Rating = require('../models/Rating');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { auth } = require('../middleware/auth');

// ✅ Get all registered users with details
router.get('/', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 });

    const recipeCounts = await Recipe.aggregate([
      { $group: { _id: '$author', count: { $sum: 1 } } }
    ]);

    const recipeCountMap = recipeCounts.reduce((acc, item) => {
      acc[item._id.toString()] = item.count;
      return acc;
    }, {});

    const enrichedUsers = users.map((user) => {
      const userObj = user.toObject();
      return {
        ...userObj,
        recipeCount: recipeCountMap[user._id.toString()] || 0,
        followerCount: user.followers?.length || 0,
        followingCount: user.following?.length || 0
      };
    });

    res.json({ success: true, data: enrichedUsers, count: enrichedUsers.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get user profile
router.get('/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .select('-password')
      .populate('followers', 'username profileImage')
      .populate('following', 'username profileImage');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Count recipes
    const recipeCount = await Recipe.countDocuments({ author: req.params.userId });

    res.json({ success: true, data: { ...user.toObject(), recipeCount } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Update user profile
router.put('/:userId', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this profile' });
    }

    const allowedFields = ['username', 'bio', 'profileImage'];
    const updates = {};

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.params.userId, updates, { new: true })
      .select('-password');

    res.json({ success: true, message: 'Profile updated', data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Follow a user
router.post('/:userId/follow', auth, async (req, res) => {
  try {
    if (req.user.id === req.params.userId) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.userId);
    const currentUser = await User.findById(req.user.id);

    if (!userToFollow) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isFollowing = currentUser.following.includes(req.params.userId);

    if (isFollowing) {
      currentUser.following = currentUser.following.filter(id => id.toString() !== req.params.userId);
      userToFollow.followers = userToFollow.followers.filter(id => id.toString() !== req.user.id);
    } else {
      currentUser.following.push(req.params.userId);
      userToFollow.followers.push(req.user.id);
    }

    await currentUser.save();
    await userToFollow.save();

    res.json({ 
      success: true, 
      message: isFollowing ? 'Unfollowed user' : 'Followed user',
      isFollowing: !isFollowing
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Get user's favorite recipes
router.get('/:userId/favorites', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('favoriteRecipes');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: user.favoriteRecipes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Change password
router.post('/:userId/change-password', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both passwords are required' });
    }

    const user = await User.findById(req.params.userId);
    const isPasswordValid = await bcryptjs.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ✅ Delete user account
router.delete('/:userId', auth, async (req, res) => {
  try {
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this account' });
    }

    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userRecipes = await Recipe.find({ author: req.params.userId }).select('_id');
    const userRecipeIds = userRecipes.map((recipe) => recipe._id);

    if (userRecipeIds.length > 0) {
      await Comment.deleteMany({ recipe: { $in: userRecipeIds } });
      await Rating.deleteMany({ recipe: { $in: userRecipeIds } });
      await Recipe.deleteMany({ _id: { $in: userRecipeIds } });
    }

    const userComments = await Comment.find({ author: req.params.userId }).select('_id recipe');
    const userCommentIds = userComments.map((comment) => comment._id);

    if (userCommentIds.length > 0) {
      await Recipe.updateMany(
        { comments: { $in: userCommentIds } },
        { $pull: { comments: { $in: userCommentIds } } }
      );
      await Comment.deleteMany({ _id: { $in: userCommentIds } });
    }

    await Rating.deleteMany({ author: req.params.userId });

    await Recipe.updateMany(
      { likedBy: req.params.userId },
      { $pull: { likedBy: req.params.userId } }
    );

    await Recipe.updateMany(
      { favoritedBy: req.params.userId },
      { $pull: { favoritedBy: req.params.userId } }
    );

    await User.updateMany(
      { $or: [{ followers: req.params.userId }, { following: req.params.userId }] },
      {
        $pull: {
          followers: req.params.userId,
          following: req.params.userId,
          favoriteRecipes: { $in: userRecipeIds }
        }
      }
    );

    await User.findByIdAndDelete(req.params.userId);

    res.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
