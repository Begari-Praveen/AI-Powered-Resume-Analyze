import React, { useState } from 'react';
import api from '../utils/api';
import jsPDF from 'jspdf';
import './CoverLetter.css';

const CoverLetter = ({ resumeId }) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [showForm, setShowForm] = useState(false);

  const generateCoverLetter = async () => {
    if (!jobDescription.trim()) {
      alert('Please enter a job description');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/coverLetter/generate', {
        resumeId,
        jobDescription
      });
      setCoverLetter(response.data.coverLetter);
    } catch (error) {
      alert('Failed to generate cover letter');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const pdf = new jsPDF();
    const lines = pdf.splitTextToSize(coverLetter, 180);
    pdf.text(lines, 15, 25);
    pdf.save('cover-letter.pdf');
  };

  const downloadDOCX = () => {
    // For DOCX, we'd need a library like docx, but for simplicity, we'll just download as text
    const blob = new Blob([coverLetter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cover-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="cover-letter">
      <h3>Cover Letter Generator</h3>

      {!showForm && !coverLetter && (
        <button
          onClick={() => setShowForm(true)}
          className="generate-btn"
        >
          Generate Cover Letter
        </button>
      )}

      {showForm && !coverLetter && (
        <div className="cover-letter-form">
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here..."
            rows={6}
          />
          <div className="form-buttons">
            <button onClick={generateCoverLetter} disabled={loading}>
              {loading ? 'Generating...' : 'Generate'}
            </button>
            <button onClick={() => setShowForm(false)} className="cancel-btn">
              Cancel
            </button>
          </div>
        </div>
      )}

      {coverLetter && (
        <div className="cover-letter-result">
          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={15}
            className="cover-letter-text"
          />
          <div className="download-buttons">
            <button onClick={downloadPDF} className="download-btn pdf">
              Download PDF
            </button>
            <button onClick={downloadDOCX} className="download-btn docx">
              Download TXT
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoverLetter;