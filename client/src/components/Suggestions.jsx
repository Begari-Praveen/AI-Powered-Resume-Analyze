import React from 'react';
import './Suggestions.css';

const Suggestions = ({ suggestions }) => {
  return (
    <div className="suggestions">
      <h3>Improvement Suggestions</h3>
      <div className="suggestions-list">
        {suggestions && suggestions.length > 0 ? (
          suggestions.map((suggestion, index) => (
            <div key={index} className="suggestion-item">
              <div className="suggestion-number">{index + 1}</div>
              <div className="suggestion-text">{suggestion}</div>
            </div>
          ))
        ) : (
          <p className="no-suggestions">No suggestions available</p>
        )}
      </div>
    </div>
  );
};

export default Suggestions;