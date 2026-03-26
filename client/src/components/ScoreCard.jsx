import React from 'react';
import './ScoreCard.css';

const ScoreCard = ({ score }) => {
  const getScoreColor = (score) => {
    if (score >= 75) return '#4CAF50'; // green
    if (score >= 50) return '#FF9800'; // orange
    return '#F44336'; // red
  };

  const getScoreLabel = (score) => {
    if (score >= 75) return 'Excellent';
    if (score >= 50) return 'Good';
    return 'Needs Improvement';
  };

  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="score-card">
      <h3>ATS Score</h3>
      <div className="score-circle">
        <svg width="120" height="120" className="score-svg">
          <circle
            cx="60"
            cy="60"
            r="45"
            stroke="#e0e0e0"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="60"
            cy="60"
            r="45"
            stroke={getScoreColor(score)}
            strokeWidth="8"
            fill="none"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
            className="score-progress"
          />
        </svg>
        <div className="score-text">
          <div className="score-number">{score}</div>
          <div className="score-label">{getScoreLabel(score)}</div>
        </div>
      </div>
      <p className="score-description">
        Your resume's compatibility with Applicant Tracking Systems
      </p>
    </div>
  );
};

export default ScoreCard;