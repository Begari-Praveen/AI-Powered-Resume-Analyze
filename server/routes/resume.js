const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const authMiddleware = require('../middleware/authMiddleware');
const getPool = require('../config/db');
const extractText = require('../utils/extractText');
const { analyzeResume, matchJobDescription } = require('../utils/openai');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and DOCX files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Analyze resume
router.post('/analyze', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    const { jobDescription } = req.body;
    const userId = req.user.id;
    const filePath = req.file.path;
    const fileName = req.file.originalname;

    // Extract text from file
    const resumeText = await extractText(filePath);

    // Analyze with OpenAI
    const analysis = await analyzeResume(resumeText);

    let jdAnalysis = null;
    if (jobDescription && jobDescription.trim()) {
      jdAnalysis = await matchJobDescription(resumeText, jobDescription);
    }

    // Save to database
    const pool = getPool();

    // Insert resume
    const [resumeResult] = await pool.execute(
      'INSERT INTO resumes (user_id, file_name, original_text, uploaded_at) VALUES (?, ?, ?, NOW())',
      [userId, fileName, resumeText]
    );

    const resumeId = resumeResult.insertId;

    // Insert analysis
    const analysisData = {
      ats_score: analysis.ats_score,
      skills: JSON.stringify(analysis.skills),
      missing_keywords: JSON.stringify(analysis.missing_keywords),
      suggestions: JSON.stringify(analysis.suggestions),
      jd_match_score: jdAnalysis ? jdAnalysis.match_score : null,
      jd_missing_keywords: jdAnalysis ? JSON.stringify(jdAnalysis.missing_keywords) : null,
      created_at: new Date()
    };

    await pool.execute(
      `INSERT INTO analysis (resume_id, ats_score, skills, missing_keywords, suggestions, jd_match_score, jd_missing_keywords, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [resumeId, analysisData.ats_score, analysisData.skills, analysisData.missing_keywords, analysisData.suggestions, analysisData.jd_match_score, analysisData.jd_missing_keywords, analysisData.created_at]
    );

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    // Return response
    const response = {
      resumeId,
      ats_score: analysis.ats_score,
      skills: analysis.skills,
      missing_keywords: analysis.missing_keywords,
      suggestions: analysis.suggestions,
      ...(jdAnalysis && {
        jd_match_score: jdAnalysis.match_score,
        jd_matched_keywords: jdAnalysis.matched_keywords,
        jd_missing_keywords: jdAnalysis.missing_keywords,
        gap_analysis: jdAnalysis.gap_analysis
      })
    };

    res.json(response);
  } catch (error) {
    console.error(error);
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: 'Error analyzing resume', error: error.message });
  }
});

module.exports = router;