const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
const historyRoutes = require('./routes/history');
const coverLetterRoutes = require('./routes/coverLetter');
const linkedinRoutes = require('./routes/linkedin');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/coverLetter', coverLetterRoutes);
app.use('/api/linkedin', linkedinRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Resume Analyzer API is running' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Resume Analyzer Backend Server`);
  console.log(`📍 Running on http://localhost:${PORT}`);
  console.log(`\n📝 Configuration Status:`);
  console.log(`   ✓ MySQL: ${process.env.DB_NAME}`);
  console.log(`   ✓ OpenAI API: ${process.env.OPENAI_API_KEY ? 'Configured' : '⚠️ Not configured'}`);
  console.log(`   ✓ JWT Secret: ${process.env.JWT_SECRET ? 'Configured' : '⚠️ Not configured'}`);
  console.log(`\n💡 SETUP STEPS:`);
  console.log(`   1. Update server/.env with your OpenAI API key`);
  console.log(`   2. Ensure MySQL server is running`);
  console.log(`   3. Run: mysql -u root -p < setup.sql`);
  console.log(`\n✅ Server ready to accept requests!\n`);
});

module.exports = app;