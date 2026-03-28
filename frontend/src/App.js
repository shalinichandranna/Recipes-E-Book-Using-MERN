import React from 'react'
import Navbar from './Component/Navbar'
import Home from './Pages/Home'
import Login from './Pages/Login'
import Register from './Pages/Register'
import RecipeList from './Pages/RecipeList'
import RecipeDetail from './Pages/RecipeDetail'
import AddRecipe from './Pages/AddRecipe'
import UserProfile from './Pages/UserProfile'
import Feedback from './Pages/Feedback'
import AllUsers from './Pages/AllUsers'
import { BrowserRouter as Router, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom"
import './App.css'

// Wrapper components to pass params to components
const RecipeDetailWrapper = () => {
  const { id } = useParams()
  return <RecipeDetail recipeId={id} />
}

const EditRecipeWrapper = () => {
  const { id } = useParams()
  return <AddRecipe editRecipeId={id} />
}

const UserProfileWrapper = () => {
  const { userId } = useParams()
  return <UserProfile userId={userId} />
}

const MyFavoritesWrapper = () => {
  const currentUserId = localStorage.getItem('userId')

  if (!currentUserId) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={`/profile/${currentUserId}`} replace />
}

const GlobalNavArrows = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const orderedRoutes = ['/home', '/recipes', '/users', '/add-recipe', '/feedback']
  const currentPath = location.pathname === '/' ? '/home' : location.pathname
  const currentIndex = orderedRoutes.indexOf(currentPath)
  const nextRoute = currentIndex === -1
    ? '/recipes'
    : orderedRoutes[(currentIndex + 1) % orderedRoutes.length]

  return (
    <>
      <button
        className="global-nav-btn global-back-btn"
        onClick={() => navigate(-1)}
        aria-label="Go back"
      >
        ←
      </button>
      <button
        className="global-nav-btn global-next-btn"
        onClick={() => navigate(nextRoute)}
        aria-label="Go to next page"
      >
        →
      </button>
    </>
  )
}

const App = () => {
  return (
    <Router>
      <Navbar />
      <GlobalNavArrows />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/recipes" element={<RecipeList />} />
        <Route path="/users" element={<AllUsers />} />
        <Route path="/recipe/:id" element={<RecipeDetailWrapper />} />
        <Route path="/add-recipe" element={<AddRecipe />} />
        <Route path="/edit-recipe/:id" element={<EditRecipeWrapper />} />
        <Route path="/profile/:userId" element={<UserProfileWrapper />} />
        <Route path="/my-favorites" element={<MyFavoritesWrapper />} />
        <Route path="/create-chef" element={<Register />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  )
}

export default App