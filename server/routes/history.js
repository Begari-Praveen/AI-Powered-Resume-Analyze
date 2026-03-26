const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const getPool = require('../config/db');

const router = express.Router();

// Get dashboard data
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const pool = getPool();

    // Get all analyses with resume info
    const [analyses] = await pool.execute(`
      SELECT
        a.id,
        a.ats_score,
        a.skills,
        a.missing_keywords,
        a.suggestions,
        a.jd_match_score,
        a.jd_missing_keywords,
        a.created_at,
        r.file_name,
        r.uploaded_at
      FROM analysis a
      JOIN resumes r ON a.resume_id = r.id
      WHERE r.user_id = ?
      ORDER BY a.created_at DESC
    `, [userId]);

    // Calculate stats
    const totalAnalyses = analyses.length;
    const avgScore = totalAnalyses > 0
      ? Math.round(analyses.reduce((sum, a) => sum + a.ats_score, 0) / totalAnalyses)
      : 0;
    const bestScore = totalAnalyses > 0
      ? Math.max(...analyses.map(a => a.ats_score))
      : 0;

    // Prepare chart data
    const scoreOverTime = analyses.map(a => ({
      date: a.created_at.toISOString().split('T')[0],
      score: a.ats_score
    })).reverse();

    // Collect all missing keywords for bar chart
    const allMissingKeywords = analyses.flatMap(a =>
      JSON.parse(a.missing_keywords || '[]')
    );

    const keywordCounts = allMissingKeywords.reduce((acc, keyword) => {
      acc[keyword] = (acc[keyword] || 0) + 1;
      return acc;
    }, {});

    const topMissingKeywords = Object.entries(keywordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([keyword, count]) => ({ keyword, count }));

    // Radar chart data (simplified - in real app, you'd analyze skills categories)
    const skillCategories = {
      technical: 0,
      communication: 0,
      leadership: 0,
      problem_solving: 0,
      tools: 0
    };

    // Simple categorization based on keywords (this could be improved)
    analyses.forEach(analysis => {
      const skills = JSON.parse(analysis.skills || '[]');
      skills.forEach(skill => {
        const lowerSkill = skill.toLowerCase();
        if (lowerSkill.includes('javascript') || lowerSkill.includes('python') || lowerSkill.includes('java')) {
          skillCategories.technical += 1;
        } else if (lowerSkill.includes('communication') || lowerSkill.includes('presentation')) {
          skillCategories.communication += 1;
        } else if (lowerSkill.includes('leadership') || lowerSkill.includes('management')) {
          skillCategories.leadership += 1;
        } else if (lowerSkill.includes('problem') || lowerSkill.includes('solving')) {
          skillCategories.problem_solving += 1;
        } else {
          skillCategories.tools += 1;
        }
      });
    });

    // Normalize to 0-100 scale
    const maxCategory = Math.max(...Object.values(skillCategories));
    if (maxCategory > 0) {
      Object.keys(skillCategories).forEach(key => {
        skillCategories[key] = Math.round((skillCategories[key] / maxCategory) * 100);
      });
    }

    res.json({
      stats: {
        totalAnalyses,
        avgScore,
        bestScore
      },
      scoreOverTime,
      skillCategories,
      topMissingKeywords,
      history: analyses.map(a => ({
        id: a.id,
        fileName: a.file_name,
        atsScore: a.ats_score,
        jdMatchScore: a.jd_match_score,
        createdAt: a.created_at
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching dashboard data' });
  }
});

module.exports = router;