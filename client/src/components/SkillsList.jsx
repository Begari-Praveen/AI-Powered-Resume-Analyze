import React from 'react';
import './SkillsList.css';

const SkillsList = ({ skills }) => {
  return (
    <div className="skills-list">
      <h3>Detected Skills</h3>
      <div className="skills-container">
        {skills && skills.length > 0 ? (
          skills.map((skill, index) => (
            <span key={index} className="skill-tag">
              {skill}
            </span>
          ))
        ) : (
          <p className="no-skills">No skills detected</p>
        )}
      </div>
    </div>
  );
};

export default SkillsList;