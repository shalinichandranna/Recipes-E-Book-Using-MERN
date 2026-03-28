import React from 'react'
import { Link } from 'react-router-dom'
import './Home.css'

export const Home = () => {
  const isLoggedIn = localStorage.getItem('token')

  return (
    <div className="home-container">
      <Link to="/feedback" className="top-feedback-btn">
        Feedback
      </Link>

      <div className="floating-bg floating-bg-1"></div>
      <div className="floating-bg floating-bg-2"></div>
      <div className="floating-bg floating-bg-3"></div>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">🍽️ Share Your Culinary Creations</h1>
          <p className="hero-subtitle">
            Discover, Share, and Explore Delicious Recipes from Around the World
          </p>
          <div className="hero-buttons">
            {isLoggedIn ? (
              <>
                <Link to="/recipes" className="btn btn-primary">
                  Explore Recipes
                </Link>
                <Link to="/add-recipe" className="btn btn-secondary">
                  Create Recipe
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary">
                  Get Started
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="chef-actions-section">
        <h2>Chef Hub</h2>
        <p>Become a chef, explore talented cooks, follow them, and share your feedback with us.</p>
        <div className="chef-actions-grid">
          <Link to="/create-chef" className="chef-action-btn chef-create-btn">
            Create New Chef
          </Link>
          <Link to="/users" className="chef-action-btn chef-explore-btn">
            Explore Chefs
          </Link>
          <Link to={isLoggedIn ? "/users" : "/login"} className="chef-action-btn chef-follow-btn">
            Follow Chef
          </Link>
          <Link to="/feedback" className="chef-action-btn chef-feedback-btn">
            Add Feedback
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2>Why Choose RecipeShare?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📖</div>
            <h3>Browse Recipes</h3>
            <p>Explore thousands of recipes from home cooks worldwide</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">✍️</div>
            <h3>Share Recipes</h3>
            <p>Create and share your own recipes with detailed instructions</p>
            <Link to={isLoggedIn ? "/add-recipe" : "/login"} className="feature-action-btn">
              Share Recipe
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⭐</div>
            <h3>Rate & Review</h3>
            <p>Share your thoughts with ratings and detailed reviews</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">❤️</div>
            <h3>Save Favorites</h3>
            <p>Build your personal collection of favorite recipes</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Follow Chefs</h3>
            <p>Follow your favorite cooks and stay updated on their new recipes</p>
            <Link to={isLoggedIn ? "/users" : "/login"} className="feature-action-btn">
              Follow Chefs
            </Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💬</div>
            <h3>Engage Community</h3>
            <p>Comment on recipes and interact with the cooking community</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Register</h3>
            <p>Create your RecipeShare account in seconds</p>
          </div>

          <div className="step">
            <div className="step-number">2</div>
            <h3>Explore</h3>
            <p>Browse and search recipes by category, cuisine, or ingredient</p>
          </div>

          <div className="step">
            <div className="step-number">3</div>
            <h3>Create</h3>
            <p>Share your favorite recipes with detailed instructions and photos</p>
          </div>

          <div className="step">
            <div className="step-number">4</div>
            <h3>Interact</h3>
            <p>Rate, comment, save recipes, and connect with other food lovers</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stat-item">
          <h3>10K+</h3>
          <p>Active Users</p>
        </div>

        <div className="stat-item">
          <h3>50K+</h3>
          <p>Recipes Shared</p>
        </div>

        <div className="stat-item">
          <h3>100K+</h3>
          <p>Reviews & Ratings</p>
        </div>

        <div className="stat-item">
          <h3>24/7</h3>
          <p>Community Support</p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <h2>Ready to Start Cooking?</h2>
        <p>Join our community of food enthusiasts and share your culinary creativity</p>
        {!isLoggedIn && (
          <Link to="/register" className="btn btn-large">
            Sign Up Now
          </Link>
        )}
      </section>

      {/* Footer Section */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>About</h4>
            <p>RecipeShare is a community-driven platform for sharing and discovering recipes from around the world.</p>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/recipes">Explore Recipes</Link></li>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Support</h4>
            <ul>
              <li><a href="#about">About Us</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 RecipeShare. All rights reserved. | Built with ❤️ by Food Lovers</p>
        </div>
      </footer>
    </div>
  )
}

export default Home

