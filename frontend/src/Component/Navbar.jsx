import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [username, setUsername] = useState('')
  const [userId, setUserId] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const syncAuthState = () => {
      const token = localStorage.getItem('token')
      const user = localStorage.getItem('username')
      const id = localStorage.getItem('userId')

      if (token && user) {
        setIsLoggedIn(true)
        setUsername(user)
        setUserId(id)
      } else {
        setIsLoggedIn(false)
        setUsername('')
        setUserId('')
      }
    }

    syncAuthState()
    window.addEventListener('storage', syncAuthState)
    window.addEventListener('authChanged', syncAuthState)

    return () => {
      window.removeEventListener('storage', syncAuthState)
      window.removeEventListener('authChanged', syncAuthState)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    localStorage.removeItem('userId')
    window.dispatchEvent(new Event('authChanged'))
    setIsLoggedIn(false)
    setUsername('')
    setUserId('')
    setMenuOpen(false)
    navigate('/home')
  }

  return (
    <nav className="navbar-custom">
      <div className="navbar-container">
        <Link to="/home" className="navbar-logo">
          🍽️ RecipeShare
        </Link>

        <div className="menu-icon" onClick={() => setMenuOpen(!menuOpen)}>
          <span className={menuOpen ? 'active' : ''}></span>
          <span className={menuOpen ? 'active' : ''}></span>
          <span className={menuOpen ? 'active' : ''}></span>
        </div>

        <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/home" className="nav-link" onClick={() => setMenuOpen(false)}>
              🏠 Home
            </Link>
          </li>

          <li className="nav-item">
            <Link to="/recipes" className="nav-link" onClick={() => setMenuOpen(false)}>
              📖 Explore Recipes
            </Link>
          </li>

          {isLoggedIn ? (
            <>
              <li className="nav-item">
                <Link to="/add-recipe" className="nav-link create-btn" onClick={() => setMenuOpen(false)}>
                  ➕ Create Recipe
                </Link>
              </li>

              <li className="nav-item">
                <button className="nav-link" onClick={handleLogout}>
                  🚪 Logout
                </button>
              </li>

              <li className="nav-item dropdown">
                <button className="nav-link dropdown-toggle" onClick={() => setMenuOpen(!menuOpen)}>
                  👤 {username}
                </button>
                <div className="dropdown-menu">
                  <Link to={`/profile/${userId}`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    My Profile
                  </Link>
                  <Link to={`/my-favorites`} className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    My Favorites
                  </Link>
                  <button className="dropdown-item logout-btn" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </li>
            </>
          ) : (
            <>
              <li className="nav-item">
                <Link to="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                  🔐 Login
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/register" className="nav-link register-btn" onClick={() => setMenuOpen(false)}>
                  📝 Register
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar