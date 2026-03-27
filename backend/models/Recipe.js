const mongoose = require('mongoose');

const RecipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a recipe title'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a recipe description'],
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  authorName: String,
  category: {
    type: String,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Dessert', 'Snack', 'Beverage'],
    required: true
  },
  cuisine: {
    type: String,
    enum: ['Indian', 'Italian', 'Chinese', 'Mexican', 'American', 'French', 'Thai', 'Japanese', 'Middle Eastern', 'Other'],
    default: 'Other'
  },
  servings: {
    type: Number,
    required: true,
    min: 1
  },
  prepTime: {
    type: Number,
    required: true, // in minutes
    min: 0
  },
  cookTime: {
    type: Number,
    required: true, // in minutes
    min: 0
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  ingredients: [{
    name: String,
    quantity: String,
    unit: String // cups, tbsp, tsp, grams, etc.
  }],
  steps: [{
    stepNumber: Number,
    description: String
  }],
  image: {
    type: String,
    default: null // URL to image
  },
  likes: {
    type: Number,
    default: 0
  },
  likedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  favorites: {
    type: Number,
    default: 0
  },
  favoritedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  ratingCount: {
    type: Number,
    default: 0
  },
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for search
RecipeSchema.index({ title: 'text', description: 'text', category: 1, cuisine: 1 });

module.exports = mongoose.models.Recipe || mongoose.model('Recipe', RecipeSchema);
