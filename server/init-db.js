const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: '.env' });

const initializeDatabase = async () => {
  let connection;
  try {
    console.log('🔌 Connecting to MySQL...');
    
    // First, connect without specifying a database to create it
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'PRAVEEN'
    });

    console.log('✅ Connected to MySQL');

    // Create database
    const dbName = process.env.DB_NAME || 'resume_analyzer';
    console.log(`📦 Creating database: ${dbName}`);
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database ${dbName} created/exists`);

    // Connect to the database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || 'PRAVEEN',
      database: dbName
    });

    // Create tables
    console.log('📋 Creating tables...');

    // Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Users table created');

    // Resumes table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS resumes (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        original_text LONGTEXT NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ Resumes table created');

    // Analysis table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS analysis (
        id INT AUTO_INCREMENT PRIMARY KEY,
        resume_id INT NOT NULL,
        ats_score INT,
        skills JSON,
        missing_keywords JSON,
        suggestions JSON,
        jd_match_score INT,
        jd_missing_keywords JSON,
        cover_letter LONGTEXT,
        linkedin_headline TEXT,
        linkedin_about LONGTEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE CASCADE
      );
    `);
    console.log('✅ Analysis table created');

    // Create indexes
    console.log('🔍 Creating indexes...');
    try {
      await connection.execute('CREATE INDEX idx_user_email ON users(email);').catch(() => {});
      await connection.execute('CREATE INDEX idx_resume_user ON resumes(user_id);').catch(() => {});
      await connection.execute('CREATE INDEX idx_analysis_resume ON analysis(resume_id);').catch(() => {});
      await connection.execute('CREATE INDEX idx_analysis_created ON analysis(created_at);').catch(() => {});
      console.log('✅ Indexes created');
    } catch (e) {
      console.log('⚠️  Some indexes may already exist - that\'s okay');
    }

    console.log('\n🎉 Database initialization complete!');
    console.log('   You can now register and login in the app');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.message.includes('Access denied')) {
      console.error('\n⚠️  MySQL password incorrect!');
      console.error('   Update DB_PASS in server/.env with your MySQL password');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.error('\n⚠️  MySQL is not running!');
      console.error('   Make sure MySQL server is started on port 3306');
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

initializeDatabase();