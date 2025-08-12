from typing import Dict, List, Any
from datetime import datetime

class InterviewService:
    def __init__(self):
        """Initialize the interview service"""
        pass
    
    def create_interview_session(self, role_title: str, role_description: str, 
                                candidate_name: str = "Anonymous", 
                                candidate_email: str = "") -> Dict[str, Any]:
        """Create a new interview session"""
        interview_id = f"interview_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        return {
            "id": interview_id,
            "roleTitle": role_title,
            "roleDescription": role_description,
            "candidateName": candidate_name,
            "candidateEmail": candidate_email,
            "status": "created",
            "createdAt": datetime.now().isoformat(),
            "questions": [],
            "responses": [],
            "evaluation": None
        }
    
    def add_questions_to_interview(self, interview: Dict[str, Any], questions: List[str]) -> Dict[str, Any]:
        """Add generated questions to an interview session"""
        interview["questions"] = questions
        interview["status"] = "ready"
        return interview
    
    def add_response_to_interview(self, interview: Dict[str, Any], 
                                 question_index: int, transcription: str, 
                                 analysis: Dict[str, Any], duration: float) -> Dict[str, Any]:
        """Add a response to an interview session"""
        response = {
            "questionIndex": question_index,
            "question": interview["questions"][question_index],
            "transcription": transcription,
            "analysis": analysis,
            "duration": duration,
            "submittedAt": datetime.now().isoformat()
        }
        
        interview["responses"].append(response)
        
        # Check if interview is complete
        if len(interview["responses"]) >= len(interview["questions"]):
            interview["status"] = "completed"
            interview["completedAt"] = datetime.now().isoformat()
        
        return interview
    
    def get_interview_progress(self, interview: Dict[str, Any]) -> Dict[str, Any]:
        """Get the progress of an interview"""
        total_questions = len(interview.get("questions", []))
        answered_questions = len(interview.get("responses", []))
        
        return {
            "totalQuestions": total_questions,
            "answeredQuestions": answered_questions,
            "progress": answered_questions / total_questions if total_questions > 0 else 0,
            "status": interview.get("status", "unknown"),
            "isComplete": interview.get("status") == "completed"
        }
    
    def validate_interview_data(self, interview_data: Dict[str, Any]) -> bool:
        """Validate interview data"""
        required_fields = ["roleTitle", "roleDescription"]
        
        for field in required_fields:
            if not interview_data.get(field):
                return False
        
        return True
    
    def get_next_question_index(self, interview: Dict[str, Any]) -> int:
        """Get the index of the next unanswered question"""
        answered_indices = [r["questionIndex"] for r in interview.get("responses", [])]
        all_indices = list(range(len(interview.get("questions", []))))
        
        for index in all_indices:
            if index not in answered_indices:
                return index
        
        return -1  # All questions answered
    
    def format_interview_summary(self, interview: Dict[str, Any]) -> Dict[str, Any]:
        """Format interview data for summary view"""
        progress = self.get_interview_progress(interview)
        
        return {
            "id": interview["id"],
            "roleTitle": interview["roleTitle"],
            "candidateName": interview["candidateName"],
            "candidateEmail": interview["candidateEmail"],
            "status": interview["status"],
            "progress": f"{progress['answeredQuestions']}/{progress['totalQuestions']}",
            "createdAt": interview["createdAt"],
            "completedAt": interview.get("completedAt"),
            "evaluation": interview.get("evaluation")
        }
