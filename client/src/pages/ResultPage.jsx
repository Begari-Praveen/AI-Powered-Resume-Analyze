import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import ScoreCard from '../components/ScoreCard';
import SkillsList from '../components/SkillsList';
import Suggestions from '../components/Suggestions';
import JDMatcher from '../components/JDMatcher';
import CoverLetter from '../components/CoverLetter';
import LinkedInTips from '../components/LinkedInTips';
import './ResultPage.css';

const ResultPage = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentResumeId, setCurrentResumeId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const uploadData = sessionStorage.getItem('uploadData');
    if (!uploadData) {
      navigate('/upload');
      return;
    }

    const { file, jobDescription, targetRole } = JSON.parse(uploadData);
    analyzeResume(file, jobDescription, targetRole);
  }, [navigate]);

  const analyzeResume = async (file, jobDescription, targetRole) => {
    const formData = new FormData();
    formData.append('file', file);
    if (jobDescription) {
      formData.append('jobDescription', jobDescription);
    }
    if (targetRole) {
      formData.append('targetRole', targetRole);
    }

    try {
      const response = await api.post('/resume/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setAnalysis(response.data);
      setCurrentResumeId(response.data.resumeId);
      sessionStorage.removeItem('uploadData'); // Clean up
    } catch (error) {
      setError(error.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="result-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Analyzing your resume with AI...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="result-page">
        <div className="error-container">
          <h2>Analysis Failed</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/upload')} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  return (
    <div className="result-page">
      <div className="result-container">
        <h1>Resume Analysis Results</h1>

        <div className="results-grid">
          <div className="main-results">
            <ScoreCard score={analysis.ats_score} />
            <SkillsList skills={analysis.skills} />
            <Suggestions suggestions={analysis.suggestions} />
          </div>

          <div className="side-results">
            {analysis.jd_match_score && (
              <JDMatcher
                matchScore={analysis.jd_match_score}
                matchedKeywords={analysis.jd_matched_keywords}
                missingKeywords={analysis.jd_missing_keywords}
                gapAnalysis={analysis.gap_analysis}
              />
            )}

            <CoverLetter resumeId={currentResumeId} />

            <LinkedInTips resumeId={currentResumeId} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;