import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import ScoreChart from '../components/ScoreChart';
import SkillsRadar from '../components/SkillsRadar';
import './DashboardPage.css';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/history/dashboard');
      setDashboardData(response.data);
    } catch (error) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const viewAnalysis = (analysisId) => {
    // In a real app, you'd navigate to a detailed view
    alert(`View analysis ${analysisId}`);
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="error-container">
          <h2>Dashboard Error</h2>
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="retry-button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const { stats, scoreOverTime, skillCategories, topMissingKeywords, history } = dashboardData;

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <h1>Resume Analytics Dashboard</h1>

        <div className="stats-row">
          <div className="stat-card">
            <h3>Total Analyses</h3>
            <div className="stat-value">{stats.totalAnalyses}</div>
          </div>
          <div className="stat-card">
            <h3>Average Score</h3>
            <div className="stat-value">{stats.avgScore}</div>
          </div>
          <div className="stat-card">
            <h3>Best Score</h3>
            <div className="stat-value">{stats.bestScore}</div>
          </div>
        </div>

        <div className="charts-row">
          <div className="chart-container">
            <ScoreChart data={scoreOverTime} />
          </div>
          <div className="chart-container">
            <SkillsRadar data={skillCategories} />
          </div>
        </div>

        <div className="keywords-section">
          <h3>Top Missing Keywords</h3>
          <div className="keywords-chart">
            {topMissingKeywords.map((item, index) => (
              <div key={index} className="keyword-bar">
                <div className="keyword-label">{item.keyword}</div>
                <div className="keyword-bar-fill" style={{ width: `${(item.count / Math.max(...topMissingKeywords.map(k => k.count))) * 100}%` }}></div>
                <div className="keyword-count">{item.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="history-section">
          <h3>Analysis History</h3>
          <div className="history-table">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>File Name</th>
                  <th>ATS Score</th>
                  <th>JD Match</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id}>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>{item.fileName}</td>
                    <td>{item.atsScore}</td>
                    <td>{item.jdMatchScore || 'N/A'}</td>
                    <td>
                      <button
                        onClick={() => viewAnalysis(item.id)}
                        className="view-btn"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;