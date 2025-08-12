from dataclasses import dataclass
from typing import List, Optional, Dict, Any
from datetime import datetime

@dataclass
class Candidate:
    """Candidate data model"""
    name: str
    email: str
    phone: Optional[str] = None
    resume_url: Optional[str] = None

@dataclass
class Response:
    """Interview response data model"""
    question_index: int
    question: str
    transcription: str
    analysis: Dict[str, Any]
    duration: float
    submitted_at: datetime

@dataclass
class Interview:
    """Interview data model"""
    id: str
    role_title: str
    role_description: str
    candidate: Candidate
    introduction: str
    questions: List[str]
    responses: List[Response]
    status: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    evaluation: Optional[Dict[str, Any]] = None

@dataclass
class Evaluation:
    """Interview evaluation data model"""
    overall_score: float
    technical_skills: float
    communication_skills: float
    problem_solving: float
    cultural_fit: float
    strengths: List[str]
    areas_for_development: List[str]
    recommendation: str
    summary: str
    next_steps: str
