import React, { useState } from 'react';
import api from '../utils/api';
import './LinkedInTips.css';

const LinkedInTips = ({ resumeId }) => {
  const [linkedinData, setLinkedinData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [showForm, setShowForm] = useState(false);

  const generateLinkedInTips = async () => {
    if (!targetRole.trim()) {
      alert('Please enter a target role');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/linkedin/optimize', {
        resumeId,
        targetRole
      });
      setLinkedinData(response.data);
    } catch (error) {
      alert('Failed to generate LinkedIn tips');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="linkedin-tips">
      <h3>LinkedIn Optimizer</h3>

      {!showForm && !linkedinData && (
        <button
          onClick={() => setShowForm(true)}
          className="generate-btn"
        >
          Optimize LinkedIn Profile
        </button>
      )}

      {showForm && !linkedinData && (
        <div className="linkedin-form">
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Enter target role (e.g., Software Engineer)"
          />
          <div className="form-buttons">
            <button onClick={generateLinkedInTips} disabled={loading}>
              {loading ? 'Generating...' : 'Generate'}
            </button>
            <button onClick={() => setShowForm(false)} className="cancel-btn">
              Cancel
            </button>
          </div>
        </div>
      )}

      {linkedinData && (
        <div className="linkedin-result">
          <div className="linkedin-section">
            <h4>Headline</h4>
            <div className="copy-section">
              <p>{linkedinData.headline}</p>
              <button
                onClick={() => copyToClipboard(linkedinData.headline)}
                className="copy-btn"
              >
                Copy
              </button>
            </div>
          </div>

          <div className="linkedin-section">
            <h4>About Section</h4>
            <div className="copy-section">
              <p className="about-text">{linkedinData.about}</p>
              <button
                onClick={() => copyToClipboard(linkedinData.about)}
                className="copy-btn"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LinkedInTips;