import React from 'react'
import Navbar from './Component/Navbar'
import Home from './Pages/Home'
import Login from './Pages/Login'
import Register from './Pages/Register'
import RecipeList from './Pages/RecipeList'
import RecipeDetail from './Pages/RecipeDetail'
import AddRecipe from './Pages/AddRecipe'
import UserProfile from './Pages/UserProfile'
import { BrowserRouter as Router, Route, Routes, useParams } from "react-router-dom"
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

const App = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/recipes" element={<RecipeList />} />
        <Route path="/recipe/:id" element={<RecipeDetailWrapper />} />
        <Route path="/add-recipe" element={<AddRecipe />} />
        <Route path="/edit-recipe/:id" element={<EditRecipeWrapper />} />
        <Route path="/profile/:userId" element={<UserProfileWrapper />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  )
}

export default App