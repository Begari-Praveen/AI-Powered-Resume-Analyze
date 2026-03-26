# AI-Powered Resume Analyzer

A full-stack web application that analyzes resumes using OpenAI's GPT-4, providing ATS scores, skill detection, job matching, and personalized improvement suggestions.

## Features

- **Resume Upload**: Support for PDF and DOCX files
- **ATS Scoring**: AI-powered Applicant Tracking System compatibility analysis
- **Skill Detection**: Automatic extraction of skills from resume text
- **Job Description Matching**: Compare resume against job requirements
- **Cover Letter Generation**: AI-generated tailored cover letters
- **LinkedIn Optimization**: Suggestions for LinkedIn profile improvement
- **Analytics Dashboard**: Track resume performance over time with charts
- **User Authentication**: Secure JWT-based authentication

## Tech Stack

### Frontend
- React.js
- React Router
- Axios
- Chart.js
- CSS

### Backend
- Node.js
- Express.js
- MySQL
- JWT Authentication
- OpenAI API
- Multer (file uploads)
- PDF-parse & Mammoth (text extraction)

## Project Structure

```
resume-analyzer/
├── client/                        # React frontend
│   ├── src/
│   │   ├── components/            # Reusable components
│   │   ├── pages/                 # Page components
│   │   ├── context/               # React context
│   │   ├── utils/                 # Utility functions
│   │   └── App.jsx
│   ├── package.json
│   └── .env
├── server/                        # Node.js backend
│   ├── routes/                    # API routes
│   ├── middleware/                # Express middleware
│   ├── config/                    # Database config
│   ├── utils/                     # Utility functions
│   ├── uploads/                   # Temp file storage
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## Database Schema

### users
- id (INT, PRIMARY KEY)
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- password (VARCHAR, hashed)
- created_at (TIMESTAMP)

### resumes
- id (INT, PRIMARY KEY)
- user_id (INT, FK)
- file_name (VARCHAR)
- original_text (LONGTEXT)
- uploaded_at (TIMESTAMP)

### analysis
- id (INT, PRIMARY KEY)
- resume_id (INT, FK)
- ats_score (INT)
- skills (JSON)
- missing_keywords (JSON)
- suggestions (JSON)
- jd_match_score (INT)
- jd_missing_keywords (JSON)
- cover_letter (LONGTEXT)
- linkedin_headline (TEXT)
- linkedin_about (LONGTEXT)
- created_at (TIMESTAMP)

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MySQL
- OpenAI API key

### Backend Setup
1. Navigate to server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up MySQL database and update `.env`:
   ```env
   DB_HOST=localhost
   DB_USER=your_username
   DB_PASS=your_password
   DB_NAME=resume_analyzer
   OPENAI_API_KEY=your_openai_key
   JWT_SECRET=your_jwt_secret
   ```

4. Create database tables (run the SQL schema)

5. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update `.env` if needed:
   ```env
   REACT_APP_API_URL=http://localhost:5000
   ```

4. Start the development server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Resume Analysis
- `POST /api/resume/analyze` - Upload and analyze resume

### Dashboard
- `GET /api/history/dashboard` - Get dashboard data

### Cover Letter
- `POST /api/coverLetter/generate` - Generate cover letter

### LinkedIn
- `POST /api/linkedin/optimize` - Generate LinkedIn tips

## Deployment

### Backend (Render)
1. Connect GitHub repository
2. Set environment variables
3. Set build command: `npm install`
4. Set start command: `node server.js`

### Frontend (Vercel)
1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set environment variables

### Database
Use PlanetScale, Railway, or any MySQL hosting service.

## Usage

1. Register/Login to create an account
2. Upload your resume (PDF or DOCX)
3. Optionally paste a job description
4. View AI-generated analysis including:
   - ATS compatibility score
   - Detected skills
   - Improvement suggestions
   - Job match percentage (if JD provided)
5. Generate cover letters and LinkedIn optimization tips
6. Track progress on the analytics dashboard

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.