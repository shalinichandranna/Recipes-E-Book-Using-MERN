# 🚀 Quick Start Guide

Welcome to RecipeShare! Follow these steps to get your app running in minutes.

## Prerequisites Check

Before you start, ensure you have:
- ✅ Node.js installed (v14+)
- ✅ MongoDB installed locally OR MongoDB Atlas account
- ✅ npm (comes with Node.js)

## 5-Minute Setup

### Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Install packages
npm install

# Create .env file with:
# MONGO_URI=mongodb://localhost:27017/recipe-app
# JWT_SECRET=your_secret_key_12345
# PORT=3000

# Start server
npm start
```

✅ You should see: `🚀 Server is running on port: 3000`

### Step 2: Frontend Setup (2 minutes)

```bash
# Open NEW terminal, navigate to frontend
cd frontend

# Install packages
npm install

# Start app
npm start
```

✅ App opens automatically at `http://localhost:3001`

### Step 3: Test (1 minute)

1. Click "Register" button
2. Create an account (any email works, e.g., test@example.com)
3. Click "Explore Recipes" (it's empty now)
4. Click "Create Recipe" to share your first recipe
5. Fill in the form and submit

**Done! 🎉**

## Common Issues

| Issue | Solution |
|-------|----------|
| MongoDB connection error | Make sure `mongod` is running in another terminal |
| CORS error | Restart both servers |
| "npm ERR" | Run `npm install --legacy-peer-deps` |
| Port already in use | Change PORT in .env to 3002 |

## Next Steps

1. 📖 Read [README.md](./README.md) for full documentation
2. 🔍 Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed setup
3. ✅ See [FEATURES_CHECKLIST.md](./FEATURES_CHECKLIST.md) for all features
4. 🎨 Customize colors and styling in CSS files
5. 🚀 Deploy to production (Heroku, Netlify, Vercel)

## Key Features to Try

- 🔐 Register and login system
- 📖 Browse recipes with search and filters
- ✍️ Create your own recipes
- ⭐ Rate and review recipes
- 💬 Comment on recipes
- ❤️ Like and save favorite recipes
- 👤 View user profiles
- 👥 Follow other users

## API Endpoints (Quick Reference)

```
POST   /register                 - Create account
POST   /login                    - Login
GET    /api/recipes              - Browse recipes
POST   /api/recipes              - Create recipe (auth)
POST   /api/recipes/:id/like     - Like recipe (auth)
POST   /api/recipes/:id/favorite - Save favorite (auth)
POST   /api/comments             - Add comment (auth)
POST   /api/ratings              - Rate recipe (auth)
GET    /api/users/:id            - View profile
```

## Project Files Location

```
Recipe App
├── backend/              ← Node.js server (port 3000)
│   └── server.js
├── frontend/             ← React app (port 3001)
│   └── src/App.js
└── Documentation files
    ├── README.md
    ├── SETUP_GUIDE.md
    └── FEATURES_CHECKLIST.md
```

## Useful Commands

```bash
# Backend
npm start              # Start server
npm run dev           # Start with auto-reload

# Frontend
npm start             # Start dev server
npm run build         # Build for production
```

## First Recipe Template

Try creating this recipe to test:

**Title:** Simple Pasta Carbonara
**Category:** Lunch
**Cuisine:** Italian
**Servings:** 2
**Prep Time:** 5 min
**Cook Time:** 20 min
**Difficulty:** Easy

**Ingredients:**
- 200g Pasta (quantity)
- 100g Bacon (quantity)
- 2 Eggs (quantity)
- 50g Parmesan cheese (grams)

**Steps:**
1. Cook pasta according to package instructions
2. Fry bacon until crispy
3. Mix eggs with grated parmesan
4. Combine cooked pasta with bacon and egg mixture
5. Add salt and pepper to taste
6. Serve immediately

## Common Feature Tests

```
✅ Registration: 
   - Use any email format
   - Password must be 6+ characters
   
✅ Login:
   - Use registered email and password
   
✅ Recipe Creation:
   - All fields except image are required
   - Can add multiple ingredients and steps
   
✅ Search:
   - Type in search box on recipe list page
   
✅ Filters:
   - Select category, cuisine, difficulty
   - Works with search
   
✅ Like/Favorite:
   - Must be logged in
   - Click button to toggle
   
✅ Comments:
   - Must be logged in
   - Text appears immediately
   
✅ Ratings:
   - Must be logged in
   - 1-5 stars
   - Only one rating per user per recipe
```

## Troubleshooting

### Backend won't start
```bash
npm install  # Reinstall packages
npm start    # Try again
```

### Frontend won't load
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install
npm start
```

### MongoDB connection fails
```bash
# Start MongoDB (Windows)
mongod.exe

# Start MongoDB (Mac)
brew services start mongodb-community

# Start MongoDB (Linux)
sudo systemctl start mongod
```

## Video Tutorial (Simulated Steps)

1. Register → Use any email, password 6+ chars
2. Check login → Redirects to home with navbar showing your username
3. Click "Explore Recipes" → See recipe grid (empty at first)
4. Click "Create Recipe" → Fill form, submit
5. See your recipe on home page → Click to view details
6. Try features → Like, comment, rate
7. View profile → See your recipes and stats

## Need Help?

- 📖 See [SETUP_GUIDE.md](./SETUP_GUIDE.md)
- 📚 Check [README.md](./README.md)
- 📋 Review [FEATURES_CHECKLIST.md](./FEATURES_CHECKLIST.md)

## Environment Setup Checklist

```
✅ Node.js installed
✅ MongoDB installed/running
✅ Backend dependencies installed (npm install)
✅ Frontend dependencies installed (npm install)
✅ .env file created with MONGO_URI
✅ Backend running on port 3000
✅ Frontend running on port 3001
✅ Can access http://localhost:3001
✅ Can register and login
✅ Can create recipe
```

---

**Let's Cook! 🍳**

Start the backend, start the frontend, register, and begin sharing recipes!
