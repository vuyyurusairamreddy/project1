# AI Interview Bot API Documentation

## Overview

The AI Interview Bot API is a Flask-based REST API that provides endpoints for managing video interviews, generating AI-powered questions, transcribing responses, and evaluating candidates.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Currently, the API does not require authentication for the MVP. In production, you should implement proper authentication and authorization.

## Endpoints

### Health Check

**GET** `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "message": "AI Interview Bot API is running"
}
```

### Start Interview

**POST** `/interview/start`

Start a new interview session with role information.

**Request Body:**
```json
{
  "roleTitle": "Frontend Developer",
  "roleDescription": "We are looking for a skilled Frontend Developer...",
  "candidateName": "John Doe",
  "candidateEmail": "john@example.com"
}
```

**Response:**
```json
{
  "interviewId": "interview_20231201_143022",
  "introduction": "Welcome! Thank you for joining us today...",
  "questions": [
    "Can you tell us about your experience with React?",
    "What technical challenges have you faced...",
    "..."
  ],
  "totalQuestions": 6
}
```

### Submit Response

**POST** `/interview/{interview_id}/submit-response`

Submit a video response for a specific question.

**Request Body:**
```json
{
  "questionIndex": 0,
  "videoData": "base64_encoded_video_data",
  "duration": 120
}
```

**Response:**
```json
{
  "success": true,
  "transcription": "I have been working as a software developer...",
  "analysis": {
    "relevanceScore": 8,
    "technicalDepth": 7,
    "communication": 9,
    "keyPoints": ["Demonstrated relevant experience", "Showed problem-solving approach"],
    "areasForImprovement": ["Could provide more specific examples"],
    "overallAssessment": "Good response that addresses the question..."
  },
  "isComplete": false,
  "evaluation": null
}
```

### Get Interview

**GET** `/interview/{interview_id}`

Get interview details and progress.

**Response:**
```json
{
  "id": "interview_20231201_143022",
  "roleTitle": "Frontend Developer",
  "roleDescription": "We are looking for...",
  "candidateName": "John Doe",
  "candidateEmail": "john@example.com",
  "introduction": "Welcome! Thank you for joining us...",
  "questions": ["Question 1", "Question 2", "..."],
  "responses": [
    {
      "questionIndex": 0,
      "question": "Can you tell us about your experience with React?",
      "transcription": "I have been working...",
      "analysis": {
        "relevanceScore": 8,
        "technicalDepth": 7,
        "communication": 9,
        "keyPoints": ["..."],
        "areasForImprovement": ["..."],
        "overallAssessment": "..."
      },
      "duration": 120,
      "submittedAt": "2023-12-01T14:30:22"
    }
  ],
  "status": "in_progress",
  "createdAt": "2023-12-01T14:30:22",
  "completedAt": null,
  "evaluation": null
}
```

### Get All Interviews

**GET** `/interviews`

Get all interviews (for recruiter view).

**Response:**
```json
[
  {
    "id": "interview_20231201_143022",
    "roleTitle": "Frontend Developer",
    "candidateName": "John Doe",
    "candidateEmail": "john@example.com",
    "status": "completed",
    "progress": "6/6",
    "createdAt": "2023-12-01T14:30:22",
    "completedAt": "2023-12-01T14:45:30",
    "evaluation": {
      "overallScore": 7.5,
      "technicalSkills": 8.0,
      "communicationSkills": 7.0,
      "problemSolving": 7.5,
      "culturalFit": 8.0,
      "strengths": ["Strong technical background", "Good communication"],
      "areasForDevelopment": ["Could improve problem-solving examples"],
      "recommendation": "Hire",
      "summary": "Candidate shows strong potential...",
      "nextSteps": "Schedule follow-up technical interview"
    }
  }
]
```

### Get Sample Roles

**GET** `/roles/sample`

Get sample role descriptions for testing.

**Response:**
```json
[
  {
    "title": "Frontend Developer",
    "description": "We are looking for a skilled Frontend Developer..."
  },
  {
    "title": "Backend Engineer",
    "description": "Seeking a Backend Engineer with expertise..."
  }
]
```

## Data Models

### Interview

```typescript
interface Interview {
  id: string;
  roleTitle: string;
  roleDescription: string;
  candidateName: string;
  candidateEmail: string;
  introduction: string;
  questions: string[];
  responses: Response[];
  status: 'created' | 'ready' | 'in_progress' | 'completed';
  createdAt: string;
  completedAt?: string;
  evaluation?: Evaluation;
}
```

### Response

```typescript
interface Response {
  questionIndex: number;
  question: string;
  transcription: string;
  analysis: ResponseAnalysis;
  duration: number;
  submittedAt: string;
}
```

### ResponseAnalysis

```typescript
interface ResponseAnalysis {
  relevanceScore: number;
  technicalDepth: number;
  communication: number;
  keyPoints: string[];
  areasForImprovement: string[];
  overallAssessment: string;
}
```

### Evaluation

```typescript
interface Evaluation {
  overallScore: number;
  technicalSkills: number;
  communicationSkills: number;
  problemSolving: number;
  culturalFit: number;
  strengths: string[];
  areasForDevelopment: string[];
  recommendation: 'Strong Hire' | 'Hire' | 'Consider' | 'Do Not Hire';
  summary: string;
  nextSteps: string;
}
```

## Error Handling

The API returns appropriate HTTP status codes and error messages:

- **400 Bad Request**: Invalid request data
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

Error response format:
```json
{
  "error": "Error message description"
}
```

## AI Integration

The API integrates with Google Gemini AI for:

1. **Question Generation**: Creates role-specific interview questions
2. **Transcription**: Converts video audio to text (simulated in MVP)
3. **Response Analysis**: Evaluates candidate responses
4. **Final Evaluation**: Provides comprehensive candidate assessment

## Rate Limiting

Currently, no rate limiting is implemented for the MVP. In production, implement appropriate rate limiting to prevent abuse.

## CORS

The API supports CORS for cross-origin requests from the frontend application.

## Environment Variables

Required environment variables:

- `GEMINI_API_KEY`: Your Google Gemini API key
- `FLASK_ENV`: Environment (development/production)
- `FLASK_DEBUG`: Debug mode (True/False)

## Development

To run the API in development mode:

1. Set up environment variables
2. Install dependencies: `pip install -r requirements.txt`
3. Run the server: `python app.py`

The API will be available at `http://localhost:5000`.
