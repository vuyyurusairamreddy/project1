from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import json
from datetime import datetime
from dotenv import load_dotenv
from services.ai_service import AIService
from services.interview_service import InterviewService
from models.interview import Interview, Candidate, Response

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize services
ai_service = AIService()
interview_service = InterviewService()

# Mock data storage
INTERVIEWS_FILE = "data/interviews.json"
CANDIDATES_FILE = "data/candidates.json"

# Ensure data directory exists
os.makedirs("data", exist_ok=True)

def load_data():
    """Load mock data from JSON files"""
    try:
        with open(INTERVIEWS_FILE, 'r') as f:
            interviews = json.load(f)
    except FileNotFoundError:
        interviews = []
    
    try:
        with open(CANDIDATES_FILE, 'r') as f:
            candidates = json.load(f)
    except FileNotFoundError:
        candidates = []
    
    return interviews, candidates

def save_data(interviews, candidates):
    """Save data to JSON files"""
    with open(INTERVIEWS_FILE, 'w') as f:
        json.dump(interviews, f, indent=2, default=str)
    
    with open(CANDIDATES_FILE, 'w') as f:
        json.dump(candidates, f, indent=2, default=str)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "AI Interview Bot API is running"})

@app.route('/api/interview/start', methods=['POST'])
def start_interview():
    """Start a new interview with role information"""
    try:
        data = request.get_json()
        role_title = data.get('roleTitle')
        role_description = data.get('roleDescription')
        candidate_name = data.get('candidateName', 'Anonymous')
        candidate_email = data.get('candidateEmail', '')
        openai_api_key = data.get('openaiApiKey')  # optional per-interview key

        if not role_title or not role_description:
            return jsonify({"error": "Role title and description are required"}), 400

        # Generate AI introduction and questions
        introduction = ai_service.generate_introduction(role_title, role_description, openai_api_key)
        questions = ai_service.generate_questions(role_title, role_description, openai_api_key)

        # Create interview session
        interview_id = f"interview_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        interview = {
            "id": interview_id,
            "roleTitle": role_title,
            "roleDescription": role_description,
            "candidateName": candidate_name,
            "candidateEmail": candidate_email,
            "introduction": introduction,
            "questions": questions,
            "responses": [],
            "status": "in_progress",
            "createdAt": datetime.now().isoformat(),
            "completedAt": None,
            "openaiApiKey": openai_api_key
        }

        # Save to mock storage
        interviews, candidates = load_data()
        interviews.append(interview)
        save_data(interviews, candidates)

        return jsonify({
            "interviewId": interview_id,
            "introduction": introduction,
            "questions": questions,
            "totalQuestions": len(questions)
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/interview/<interview_id>/submit-response', methods=['POST'])
def submit_response():
    """Submit a video response for a specific question"""
    try:
        interview_id = request.view_args['interview_id']
        data = request.get_json()
        
        question_index = data.get('questionIndex')
        video_data = data.get('videoData')  # Base64 encoded (optional)
        duration = data.get('duration')

        # For faster MVP, allow submissions without video payload
        if question_index is None:
            return jsonify({"error": "Question index is required"}), 400

        # Load current data
        interviews, candidates = load_data()
        
        # Find the interview
        interview = None
        for inv in interviews:
            if inv['id'] == interview_id:
                interview = inv
                break

        if not interview:
            return jsonify({"error": "Interview not found"}), 404

        # Transcribe using AI (simulate if video missing or very large)
        # Always generate a mock transcription for MVP reliability
        transcription = ai_service.transcribe_video(video_data or "")
        
        # Analyze response
        analysis = ai_service.analyze_response(
            interview['questions'][question_index],
            transcription,
            interview['roleTitle'],
            interview.get('openaiApiKey')
        )

        # Create response object
        response = {
            "questionIndex": question_index,
            "question": interview['questions'][question_index],
            "transcription": transcription,
            "analysis": analysis,
            "duration": duration,
            "submittedAt": datetime.now().isoformat()
        }

        # Add response to interview
        interview['responses'].append(response)

        # Check if all questions are answered
        if len(interview['responses']) >= len(interview['questions']):
            interview['status'] = 'completed'
            interview['completedAt'] = datetime.now().isoformat()
            
            # Generate final evaluation
            evaluation = ai_service.generate_evaluation(interview)
            interview['evaluation'] = evaluation

        save_data(interviews, candidates)

        return jsonify({
            "success": True,
            "transcription": transcription,
            "analysis": analysis,
            "isComplete": interview['status'] == 'completed',
            "evaluation": interview.get('evaluation')
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/interview/<interview_id>', methods=['GET'])
def get_interview(interview_id):
    """Get interview details and progress"""
    try:
        
        interviews, candidates = load_data()
        
        for interview in interviews:
            if interview['id'] == interview_id:
                return jsonify(interview)
        
        return jsonify({"error": "Interview not found"}), 404

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/interviews', methods=['GET'])
def get_all_interviews():
    """Get all interviews (for recruiter view)"""
    try:
        interviews, candidates = load_data()
        
        # Return summary of all interviews
        interview_summaries = []
        for interview in interviews:
            summary = {
                "id": interview['id'],
                "roleTitle": interview['roleTitle'],
                "candidateName": interview['candidateName'],
                "candidateEmail": interview['candidateEmail'],
                "status": interview['status'],
                "progress": f"{len(interview['responses'])}/{len(interview['questions'])}",
                "createdAt": interview['createdAt'],
                "completedAt": interview.get('completedAt'),
                "evaluation": interview.get('evaluation')
            }
            interview_summaries.append(summary)
        
        return jsonify(interview_summaries)

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/roles/sample', methods=['GET'])
def get_sample_roles():
    """Get sample role descriptions for testing"""
    sample_roles = [
        {
            "title": "Frontend Developer",
            "description": "We are looking for a skilled Frontend Developer with 3+ years of experience in React, TypeScript, and modern web technologies. The ideal candidate should have strong UI/UX skills, experience with responsive design, and familiarity with state management libraries like Redux or Zustand."
        },
        {
            "title": "Backend Engineer",
            "description": "Seeking a Backend Engineer with expertise in Python, Node.js, and cloud platforms. The role involves designing and implementing scalable APIs, database optimization, and microservices architecture. Experience with Docker, Kubernetes, and CI/CD pipelines is preferred."
        },
        {
            "title": "Data Scientist",
            "description": "Looking for a Data Scientist with strong statistical analysis skills and experience in machine learning. Proficiency in Python, R, SQL, and tools like TensorFlow or PyTorch is required. The role involves data modeling, predictive analytics, and communicating insights to stakeholders."
        },
        {
            "title": "Product Manager",
            "description": "We need a Product Manager with 5+ years of experience in software product development. The ideal candidate should have strong analytical skills, experience with agile methodologies, and the ability to work with cross-functional teams. Experience with user research and product strategy is essential."
        }
    ]
    
    return jsonify(sample_roles)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
