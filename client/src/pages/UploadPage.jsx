import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import './UploadPage.css';

const UploadPage = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
  };

  const handleAnalyze = () => {
    if (!file) {
      alert('Please select a resume file');
      return;
    }

    // Store data in sessionStorage for the result page
    const uploadData = {
      file,
      jobDescription: jobDescription.trim(),
      targetRole: targetRole.trim()
    };
    sessionStorage.setItem('uploadData', JSON.stringify(uploadData));

    navigate('/result');
  };

  return (
    <div className="upload-page">
      <div className="upload-container">
        <h1>AI Resume Analyzer</h1>
        <p>Upload your resume and get instant ATS scoring, skill analysis, and improvement suggestions powered by GPT-4.</p>

        <div className="upload-section">
          <h2>Upload Resume</h2>
          <FileUpload onFileSelect={handleFileSelect} />
        </div>

        <div className="form-section">
          <div className="form-group">
            <label htmlFor="jobDescription">Job Description (Optional)</label>
            <textarea
              id="jobDescription"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to get a match score..."
              rows={6}
            />
          </div>

          <div className="form-group">
            <label htmlFor="targetRole">Target Role (Optional)</label>
            <input
              type="text"
              id="targetRole"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g., Software Engineer, Product Manager"
            />
          </div>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={!file}
          className="analyze-button"
        >
          Analyze Resume
        </button>
      </div>
    </div>
  );
};

export default UploadPage;