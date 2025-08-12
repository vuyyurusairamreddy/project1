# AI-Powered Video Interview Bot (MVP)

A browser-based video interview bot that streamlines the first-round interview process for high-volume hiring. The bot personalizes interviews for each role, records candidate responses, transcribes them using AI, and provides comprehensive evaluations.

## 🚀 Features

- **AI-Generated Introductions**: Role-specific greetings and context
- **Dynamic Question Generation**: 5-7 tailored questions based on role descriptions
- **Browser Video Recording**: Seamless video capture using MediaRecorder API
- **AI Speech-to-Text**: Accurate transcription of candidate responses
- **AI-Powered Evaluation**: Comprehensive skill assessment and performance summary
- **Responsive UI**: Modern, intuitive interface for candidates and recruiters

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **MediaRecorder API** for video recording
- **Axios** for API communication

### Backend
- **Python Flask** for REST API
- **Google Gemini API** for AI services
- **Flask-CORS** for cross-origin requests
- **JSON** for data storage (MVP)

### AI Services
- **Question Generation**: Dynamic interview questions based on role descriptions
- **Speech-to-Text**: Transcription of video responses
- **Evaluation & Summary**: AI-powered candidate assessment

## 📁 Project Structure

```
ai-interview-bot/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
├── backend/                 # Flask backend API
│   ├── app.py              # Main Flask application
│   ├── services/           # AI and business logic services
│   ├── models/             # Data models
│   └── data/               # Mock data storage
└── docs/                   # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- Google Gemini API key

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:
   ```bash
   # Create .env file
   GEMINI_API_KEY=your_gemini_api_key_here
   FLASK_ENV=development
   ```

5. Run the Flask server:
   ```bash
   python app.py
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📋 Usage

### For Candidates
1. Enter role title and description
2. Review AI-generated introduction
3. Answer questions one by one with video recordings
4. Submit responses for evaluation

### For Recruiters
1. View candidate submissions
2. Review AI-generated transcriptions
3. Analyze skill evaluations and summaries
4. Make informed hiring decisions

## 🔧 Configuration

### AI Prompt Design
The system uses carefully crafted prompts for:
- **Question Generation**: Role-specific technical and behavioral questions
- **Transcription**: Accurate speech-to-text conversion
- **Evaluation**: Structured skill assessment with specific criteria

### Mock Data
Sample role descriptions and candidate data are included for testing:
- Frontend Developer
- Backend Engineer
- Data Scientist
- Product Manager

## 🎯 Evaluation Criteria

- **LLM Integration (25%)**: AI-generated questions, summaries, and evaluations
- **Functionality (25%)**: Smooth interview flow and accurate transcription
- **User Experience (15%)**: Intuitive interface and clear navigation
- **Code Quality (15%)**: Modular, clean, and well-documented code
- **Scalability (10%)**: Easy to extend with new features
- **Creativity (10%)**: Innovative features and improvements

## 🔮 Future Enhancements

- Multi-language interview support
- Advanced recruiter dashboard
- AI scoring rubric customization
- Integration with ATS systems
- Real-time interview monitoring
- Candidate feedback collection

## 📝 License

MIT License - feel free to use this project for educational and commercial purposes.
