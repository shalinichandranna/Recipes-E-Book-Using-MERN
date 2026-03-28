import React, { useEffect, useState } from 'react';
import './Feedback.css';

const Feedback = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [success, setSuccess] = useState('');
  const [feedbackList, setFeedbackList] = useState([]);

  useEffect(() => {
    const existingFeedback = JSON.parse(localStorage.getItem('feedbackList') || '[]');
    setFeedbackList(existingFeedback);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      setSuccess('Please fill all fields before submitting feedback.');
      return;
    }

    const existingFeedback = JSON.parse(localStorage.getItem('feedbackList') || '[]');
    const updatedFeedback = [
      ...existingFeedback,
      {
        ...formData,
        createdAt: new Date().toISOString()
      }
    ];

    localStorage.setItem('feedbackList', JSON.stringify(updatedFeedback));
    setFeedbackList(updatedFeedback);
    setSuccess('Thanks for your feedback! We have saved your message.');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="feedback-page">
      <div className="feedback-card">
        <h1>Share Your Feedback</h1>
        <p>Your ideas help us improve RecipeShare for every chef.</p>

        <form onSubmit={handleSubmit} className="feedback-form">
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your name"
          />
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Your email"
          />
          <textarea
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Tell us what you think..."
            rows="6"
          />
          <button type="submit">Send Feedback</button>
        </form>

        {success && <p className="feedback-status">{success}</p>}

        <div className="feedback-list-section">
          <h2>Recent Feedback</h2>
          {feedbackList.length === 0 ? (
            <p className="no-feedback">No feedback yet. Be the first to share.</p>
          ) : (
            <div className="feedback-list">
              {[...feedbackList].reverse().map((item, index) => (
                <div className="feedback-item" key={`${item.email}-${item.createdAt}-${index}`}>
                  <div className="feedback-item-header">
                    <strong>{item.name}</strong>
                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p>{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Feedback;
