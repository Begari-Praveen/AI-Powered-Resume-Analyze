const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const getPool = require('../config/db');
const { optimizeLinkedIn } = require('../utils/openai');

const router = express.Router();

// Optimize LinkedIn profile
router.post('/optimize', authMiddleware, async (req, res) => {
  try {
    const { resumeId, targetRole } = req.body;
    const userId = req.user.id;

    if (!resumeId || !targetRole) {
      return res.status(400).json({ message: 'Resume ID and target role are required' });
    }

    const pool = getPool();

    // Get resume text
    const [resumes] = await pool.execute(
      'SELECT original_text FROM resumes WHERE id = ? AND user_id = ?',
      [resumeId, userId]
    );

    if (resumes.length === 0) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    const resumeText = resumes[0].original_text;

    // Generate LinkedIn optimization
    const linkedinData = await optimizeLinkedIn(resumeText, targetRole);

    // Update analysis with LinkedIn data
    await pool.execute(
      'UPDATE analysis SET linkedin_headline = ?, linkedin_about = ? WHERE resume_id = ?',
      [linkedinData.headline, linkedinData.about, resumeId]
    );

    res.json(linkedinData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error optimizing LinkedIn profile' });
  }
});

module.exports = router;