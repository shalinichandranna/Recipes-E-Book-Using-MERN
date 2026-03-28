// Import required modules
const express = require('express');
const app = express();
const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const cors = require('cors');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Import routes
const recipeRoutes = require('./routes/recipes');
const commentRoutes = require('./routes/comments');
const ratingRoutes = require('./routes/ratings');
const userRoutes = require('./routes/users');

// Import models
const User = require('./models/User');

// Middleware
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key';

app.use(express.json({ limit: '10mb' })); // allow base64 recipe images
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Allow frontend dev servers on localhost regardless of chosen port.
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
    if (isLocalhost) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  }
}));

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Error connecting to MongoDB:", err));

// Home route
app.get('/get', (req, res) => {
  res.send("<h2 style='color:red' align='center'>Welcome To Recipe Sharing App - MERN Stack Backend</h2>");
});

// ✅ Register route
app.post("/register", async (req, res) => {
  const { username, email, password, profileImage } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email or username already exists" });
    }

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const hashPassword = await bcryptjs.hash(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashPassword,
      profileImage: profileImage || null
    });
    await newUser.save();
    
    console.log("✅ New User Created:", username);
    res.status(201).json({ success: true, message: "User Registered Successfully" });
  } catch (err) {
    console.error("❌ Error creating User:", err);
    res.status(500).json({ success: false, message: "Internal Server Error", error: err.message });
  }
});

// ✅ Login route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ 
      success: true, 
      message: "Login Successful", 
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage
      }
    });
  } catch (err) {
    console.error("❌ Error during login:", err);
    res.status(500).json({ success: false, message: "Server Error", error: err.message });
  }
});

// ✅ API Routes
app.use('/api/recipes', recipeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/users', userRoutes);

// 404 route
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      message: 'Uploaded image is too large. Please use a smaller image (max 10MB).'
    });
  }

  console.error("❌ Error:", err);
  res.status(500).json({ success: false, message: "Internal Server Error", error: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port: ${PORT}`);
});
