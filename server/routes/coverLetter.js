const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const getPool = require('../config/db');
const { generateCoverLetter } = require('../utils/openai');

const router = express.Router();

// Generate cover letter
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    const userId = req.user.id;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'Resume ID and job description are required' });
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

    // Generate cover letter
    const coverLetter = await generateCoverLetter(resumeText, jobDescription);

    // Update analysis with cover letter
    await pool.execute(
      'UPDATE analysis SET cover_letter = ? WHERE resume_id = ?',
      [coverLetter, resumeId]
    );

    res.json({ coverLetter });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error generating cover letter' });
  }
});

module.exports = router;