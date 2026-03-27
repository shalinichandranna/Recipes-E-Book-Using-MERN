# 🚀 Recipe Sharing App - Setup Guide

This guide will help you set up the Recipe Sharing App on your local machine.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)
- **Git** (optional)

## Step-by-Step Installation

### 1. Clone or Download the Project

```bash
# If cloning from Git
git clone <repository-url>
cd recipe-app

# Or if you have a ZIP file, extract it first
```

### 2. Backend Setup

#### 2.1 Navigate to backend folder
```bash
cd backend
```

#### 2.2 Install dependencies
```bash
npm install
```

#### 2.3 Create `.env` file
Create a new file named `.env` in the backend folder:

```
MONGO_URI=mongodb://localhost:27017/recipe-app
JWT_SECRET=your_super_secret_key_here_change_this_in_production
PORT=3000
NODE_ENV=development
```

**Important**: 
- Change `JWT_SECRET` to something unique and secure
- Replace `localhost` with your MongoDB server address if not local

#### 2.4 Start MongoDB
Open a new terminal and run:

```bash
# On Windows (if MongoDB is installed as a service, it should auto-start)
# Or run mongod.exe from MongoDB bin folder

# On Mac
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

Verify MongoDB is running:
```bash
mongosh
# You should see a connection
```

#### 2.5 Start Backend Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

You should see: `🚀 Server is running on port: 3000`

### 3. Frontend Setup

#### 3.1 Open a new terminal and navigate to frontend folder
```bash
cd frontend
```

#### 3.2 Install dependencies
```bash
npm install
```

#### 3.3 Start React Application
```bash
npm start
```

The app will automatically open in your browser at `http://localhost:3001`

## 4. Verify Everything is Working

1. **Backend is running**: Can you access `http://localhost:3000/get`?
2. **Frontend is running**: Can you see the Recipe App interface?
3. **MongoDB is running**: No connection errors in backend console?

## 5. First Use

### Create Your First Account
1. Click "Register" in the top navigation
2. Fill in username, email, and password
3. Click "Register" button
4. You'll be redirected to login page
5. Login with your new credentials

### Create Your First Recipe
1. After logging in, click "Create Recipe" button
2. Fill in all the recipe details:
   - Title (required)
   - Description (required)
   - Category (required)
   - Cuisine
   - Servings, prep time, cook time
   - Add ingredients and steps
   - Upload an image (optional)
3. Click "Create Recipe"

### Explore Recipes
1. Click "Explore Recipes" to see all recipes
2. Use search and filters to find recipes
3. Click on a recipe to view details
4. Like, comment, rate, or save to favorites

## Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"
**Solution**: 
- Make sure MongoDB is running: `mongod`
- Check MONGO_URI in .env file
- Verify MongoDB is installed correctly

### Issue: "CORS error" or "Connection refused"
**Solution**:
- Make sure backend is running on port 3000
- Check that frontend URL is in CORS config
- Restart both servers

### Issue: "npm ERR! ... peer dependencies"
**Solution**:
```bash
npm install --legacy-peer-deps
```

### Issue: "Port 3000 or 3001 already in use"
**Solution**:
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or run on different port:
PORT=3002 npm start
```

### Issue: "Module not found" errors
**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Environment Variables Explained

### Backend `.env`

| Variable | Purpose | Example |
|----------|---------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/recipe-app` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_secret_key_123` |
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment type | `development` or `production` |

## Database Sample Data

To populate sample data (optional):

1. Open MongoDB Compass or mongosh
2. Connect to `mongodb://localhost:27017`
3. Create database: `recipe-app`
4. Create collections: `users`, `recipes`, `comments`, `ratings`

Or use the API to create data through the app interface.

## Project Structure

```
recipe-app/
├── backend/
│   ├── models/          # Database schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Authentication, etc.
│   ├── server.js        # Main server file
│   ├── package.json
│   ├── .env
│   └── .gitignore
├── frontend/
│   ├── public/          # Static files
│   ├── src/
│   │   ├── Component/   # React components
│   │   ├── Pages/       # Page components
│   │   ├── App.js       # Main app component
│   │   └── index.js     # Entry point
│   ├── package.json
│   └── .gitignore
└── README.md            # Project documentation
```

## Running in Production

### Backend
1. Update `.env` for production
2. Deploy to Heroku, AWS, or similar
3. Update MongoDB to cloud MongoDB Atlas
4. Set secure JWT_SECRET

### Frontend
1. Build the app: `npm run build`
2. Deploy to Netlify, Vercel, or similar
3. Update API endpoints to production server

## Useful Commands

```bash
# Backend
npm install              # Install dependencies
npm start               # Start server
npm run dev             # Start with nodemon (auto-reload)

# Frontend
npm install             # Install dependencies
npm start               # Start development server
npm run build           # Build for production
npm test                # Run tests

# MongoDB
mongod                  # Start MongoDB server
mongosh                 # Connect to MongoDB shell
```

## Support & Troubleshooting

- Check backend console for errors
- Check browser console (F12) for frontend errors
- Verify all environment variables are set correctly
- Make sure all ports are available
- Try restarting servers if issues persist

## Next Steps

1. ✅ Complete initial setup
2. 📖 Read the main README.md for feature documentation
3. 🔧 Explore the code and make it your own
4. 🚀 Deploy to production
5. 📝 Customize and add new features

---

Happy Cooking! 👨‍🍳👩‍🍳
