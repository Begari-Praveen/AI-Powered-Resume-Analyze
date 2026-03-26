import React from 'react';
import './JDMatcher.css';

const JDMatcher = ({ matchScore, matchedKeywords, missingKeywords, gapAnalysis }) => {
  return (
    <div className="jd-matcher">
      <h3>Job Description Match</h3>

      <div className="match-score">
        <div className="match-bar">
          <div
            className="match-fill"
            style={{ width: `${matchScore}%` }}
          ></div>
        </div>
        <div className="match-text">{matchScore}% Match</div>
      </div>

      {matchedKeywords && matchedKeywords.length > 0 && (
        <div className="matched-keywords">
          <h4>Matched Keywords</h4>
          <div className="keywords-list">
            {matchedKeywords.map((keyword, index) => (
              <span key={index} className="keyword-tag matched">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {missingKeywords && missingKeywords.length > 0 && (
        <div className="missing-keywords">
          <h4>Missing Keywords</h4>
          <div className="keywords-list">
            {missingKeywords.map((keyword, index) => (
              <span key={index} className="keyword-tag missing">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      )}

      {gapAnalysis && gapAnalysis.length > 0 && (
        <div className="gap-analysis">
          <h4>Gaps to Address</h4>
          <ul className="gap-list">
            {gapAnalysis.map((gap, index) => (
              <li key={index} className="gap-item">
                {gap}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default JDMatcher;