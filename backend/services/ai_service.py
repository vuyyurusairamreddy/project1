import google.generativeai as genai
import os
import base64
import json
from typing import List, Dict, Any, Optional
try:
    # OpenAI Python SDK v1
    from openai import OpenAI  # type: ignore
except Exception:
    OpenAI = None  # Optional dependency for MVP

class AIService:
    def __init__(self):
        """Initialize the AI service with Gemini API (default). OpenAI is used per-call if a key is provided."""
        api_key = os.getenv('GEMINI_API_KEY')
        self.model = None
        if api_key and api_key.startswith('AIza'):
            try:
                genai.configure(api_key=api_key)
                self.model = genai.GenerativeModel('gemini-pro')
                # Smoke test (non-fatal)
                try:
                    _ = self.model.generate_content("hello")
                    print("✅ Gemini API configured")
                except Exception:
                    pass
            except Exception as e:
                print(f"❌ Gemini init failed: {e}")
        else:
            print("WARNING: GEMINI_API_KEY missing or invalid; will use fallbacks unless OpenAI key is provided per request.")

    # --- Provider selection helpers ---
    def _generate_text(self, prompt: str, openai_api_key: Optional[str] = None) -> str:
        """Generate text using OpenAI if key provided; otherwise Gemini if configured; else raise to trigger fallback."""
        # Prefer OpenAI when a key is supplied
        if openai_api_key and OpenAI:
            try:
                client = OpenAI(api_key=openai_api_key)
                resp = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.3,
                )
                return (resp.choices[0].message.content or "").strip()
            except Exception as e:
                print(f"OpenAI generation error: {e}")
                # Fall through to Gemini/fallback
        
        if self.model is not None:
            response = self.model.generate_content(prompt)
            return (getattr(response, 'text', '') or '').strip()
        
        raise RuntimeError("No AI provider available")
        
    def generate_introduction(self, role_title: str, role_description: str, openai_api_key: Optional[str] = None) -> str:
        """Generate a personalized introduction for the interview"""
        prompt = f"""
        You are an AI interviewer. Generate a warm, professional introduction for a {role_title} position interview.
        
        Role Description: {role_description}
        
        Create a 2-3 sentence introduction that:
        1. Welcomes the candidate warmly
        2. Briefly explains the interview process
        3. Mentions the role they're interviewing for
        4. Encourages them to be themselves and speak naturally
        
        Keep it conversational and professional. Don't make it too long.
        """
        
        # If no model available and no OpenAI key, use fallback
        if not self.model and not openai_api_key:
            return f"Welcome! Thank you for joining us today for the {role_title} position interview. We'll be asking you a few questions to better understand your experience and skills. Please speak naturally and take your time with your responses."
            
        try:
            # Add timeout to prevent hanging
            import time
            start_time = time.time()
            response_text = self._generate_text(prompt, openai_api_key)
            
            # If it takes too long, use fallback
            if time.time() - start_time > 10:  # 10 second timeout
                raise Exception("AI response timeout")
                
            return response_text.strip() or f"Welcome! Thank you for joining us today for the {role_title} position interview."
        except Exception as e:
            print(f"AI Introduction Error: {e}")
            return f"Welcome! Thank you for joining us today for the {role_title} position interview. We'll be asking you a few questions to better understand your experience and skills. Please speak naturally and take your time with your responses."
    
    def generate_questions(self, role_title: str, role_description: str, openai_api_key: Optional[str] = None) -> List[str]:
        """Generate 5-7 interview questions based on the role"""
        prompt = f"""
        Generate 6 interview questions for a {role_title} position.
        
        Role Description: {role_description}
        
        Create a mix of:
        - 2-3 technical questions specific to the role
        - 2-3 behavioral/situational questions
        - 1-2 general experience questions
        
        Requirements:
        - Questions should be clear and specific
        - Mix of difficulty levels
        - Focus on skills mentioned in the role description
        - Questions should encourage detailed responses (2-3 minutes each)
        - Make them conversational and engaging
        
        Return only the questions, one per line, without numbering.
        """
        
        # If no model available and no OpenAI key, use fallback
        if not self.model and not openai_api_key:
            return [
                f"Can you tell us about your experience with {role_title} roles?",
                "What technical challenges have you faced in your previous projects?",
                "How do you stay updated with the latest industry trends?",
                "Describe a project where you had to work with a difficult team member.",
                "What are your career goals for the next 2-3 years?",
                "How do you handle tight deadlines and pressure?"
            ]
            
        try:
            # Add timeout to prevent hanging
            import time
            start_time = time.time()
            response_text = self._generate_text(prompt, openai_api_key)
            
            # If it takes too long, use fallback
            if time.time() - start_time > 15:  # 15 second timeout
                raise Exception("AI response timeout")
                
            questions = [q.strip() for q in response_text.split('\n') if q.strip()]
            # Ensure we have 5-7 questions
            return questions[:7] if len(questions) > 7 else questions
        except Exception as e:
            print(f"AI Questions Error: {e}")
            # Fallback questions
            return [
                f"Can you tell us about your experience with {role_title} roles?",
                "What technical challenges have you faced in your previous projects?",
                "How do you stay updated with the latest industry trends?",
                "Describe a project where you had to work with a difficult team member.",
                "What are your career goals for the next 2-3 years?",
                "How do you handle tight deadlines and pressure?"
            ]
    
    def transcribe_video(self, video_data: str) -> str:
        """
        Transcribe audio from base64 video data.
        Strategy:
          1) If Vosk model present (OFFLINE_STT=1), perform real local STT.
          2) Otherwise return a fast mock transcription.
        """
        # OFFLINE STT using Vosk (optional)
        try:
            use_offline = os.getenv('OFFLINE_STT', '0') == '1'
            if use_offline:
                from vosk import Model, KaldiRecognizer  # type: ignore
                import wave
                import io
                import tempfile
                import subprocess

                # Decode base64 to bytes; if empty, just return mock
                if not video_data:
                    raise RuntimeError('no-audio')

                raw = base64.b64decode(video_data)
                with tempfile.NamedTemporaryFile(suffix='.webm', delete=True) as vf, tempfile.NamedTemporaryFile(suffix='.wav', delete=True) as af:
                    vf.write(raw)
                    vf.flush()
                    # Convert to wav mono 16k using ffmpeg (must be installed)
                    cmd = ['ffmpeg', '-y', '-i', vf.name, '-ar', '16000', '-ac', '1', af.name]
                    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
                    model_path = os.getenv('VOSK_MODEL', '')
                    if not model_path or not os.path.isdir(model_path):
                        raise RuntimeError('missing-model')
                    model = Model(model_path)
                    wf = wave.open(af.name, 'rb')
                    rec = KaldiRecognizer(model, wf.getframerate())
                    rec.SetWords(True)
                    result = []
                    while True:
                        data = wf.readframes(4000)
                        if len(data) == 0:
                            break
                        if rec.AcceptWaveform(data):
                            result.append(json.loads(rec.Result()).get('text', ''))
                    result.append(json.loads(rec.FinalResult()).get('text', ''))
                    text = ' '.join([r for r in result if r]).strip()
                    if text:
                        return text
        except Exception as e:
            # fall through to mock
            pass

        # Mock transcription fallback
        mock_transcriptions = [
            "I have been working as a software developer for the past three years, primarily focusing on web development using React and Node.js. I enjoy solving complex problems and collaborating with cross-functional teams.",
            "In my previous role, I led a team of four developers to build a customer portal that improved user engagement by 40%. We used agile methodologies and delivered the project on time and under budget.",
            "I believe in continuous learning and regularly participate in online courses and tech conferences. I'm currently exploring machine learning and cloud technologies to expand my skill set.",
            "When faced with a difficult team member, I try to understand their perspective first. I believe in open communication and finding common ground to work towards our shared goals.",
            "My career goal is to become a technical lead within the next two years. I want to mentor junior developers and contribute to architectural decisions that impact the entire organization.",
            "I handle pressure by breaking down large tasks into smaller, manageable pieces. I also maintain clear communication with stakeholders about progress and potential challenges."
        ]
        import random
        return random.choice(mock_transcriptions)
    
    def analyze_response(self, question: str, transcription: str, role_title: str, openai_api_key: Optional[str] = None) -> Dict[str, Any]:
        """Analyze a candidate's response to a specific question"""
        prompt = f"""
        Analyze this interview response for a {role_title} position.
        
        Question: {question}
        Candidate Response: {transcription}
        
        Provide a structured analysis with the following:
        1. Relevance Score (1-10): How well does the response address the question?
        2. Technical Depth (1-10): How technically detailed and accurate is the response?
        3. Communication (1-10): How clear and articulate is the response?
        4. Key Points: List 2-3 main points from the response
        5. Areas for Improvement: Suggest 1-2 areas where the response could be stronger
        6. Overall Assessment: Brief summary of the response quality
        
        Return the analysis as a JSON object with these exact keys: relevanceScore, technicalDepth, communication, keyPoints, areasForImprovement, overallAssessment
        """
        
        # If no model available and no OpenAI key, use fallback
        if not self.model and not openai_api_key:
            return {
                "relevanceScore": 7,
                "technicalDepth": 6,
                "communication": 8,
                "keyPoints": ["Demonstrated relevant experience", "Showed problem-solving approach"],
                "areasForImprovement": ["Could provide more specific examples", "Technical details could be more specific"],
                "overallAssessment": "Good response that addresses the question with room for improvement in technical depth."
            }
            
        try:
            # Add timeout to prevent hanging
            import time
            start_time = time.time()
            response_text = self._generate_text(prompt, openai_api_key)
            
            # If it takes too long, use fallback
            if time.time() - start_time > 20:  # 20 second timeout
                raise Exception("AI response timeout")
                
            # Try to parse JSON from response
            try:
                analysis = json.loads(response_text)
                return analysis
            except json.JSONDecodeError:
                print(f"JSON Parse Error: {response_text}")
                # Fallback analysis
                return {
                    "relevanceScore": 7,
                    "technicalDepth": 6,
                    "communication": 8,
                    "keyPoints": ["Demonstrated relevant experience", "Showed problem-solving approach"],
                    "areasForImprovement": ["Could provide more specific examples", "Technical details could be more specific"],
                    "overallAssessment": "Good response that addresses the question with room for improvement in technical depth."
                }
        except Exception as e:
            print(f"AI Analysis Error: {e}")
            return {
                "relevanceScore": 6,
                "technicalDepth": 5,
                "communication": 7,
                "keyPoints": ["Answered the question", "Showed some relevant experience"],
                "areasForImprovement": ["Could be more detailed", "More specific examples needed"],
                "overallAssessment": "Adequate response that could benefit from more detail and specific examples."
            }
    
    def generate_evaluation(self, interview: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a comprehensive evaluation of the entire interview"""
        prompt = f"""
        Generate a comprehensive evaluation for a {interview['roleTitle']} interview.
        
        Interview Details:
        - Role: {interview['roleTitle']}
        - Candidate: {interview['candidateName']}
        - Total Questions: {len(interview['questions'])}
        - Responses: {len(interview['responses'])}
        
        Question-Response Analysis:
        {self._format_responses_for_evaluation(interview['responses'])}
        
        Provide a structured evaluation with:
        1. Overall Score (1-10): Overall interview performance
        2. Technical Skills (1-10): Assessment of technical capabilities
        3. Communication Skills (1-10): Assessment of communication abilities
        4. Problem-Solving (1-10): Assessment of analytical thinking
        5. Cultural Fit (1-10): Assessment of team compatibility
        6. Strengths: List 3-4 key strengths demonstrated
        7. Areas for Development: List 2-3 areas needing improvement
        8. Recommendation: "Strong Hire", "Hire", "Consider", "Do Not Hire"
        9. Summary: 2-3 sentence summary of the candidate's performance
        10. Next Steps: Suggested next steps in the hiring process
        
        Return as a JSON object with these exact keys: overallScore, technicalSkills, communicationSkills, problemSolving, culturalFit, strengths, areasForDevelopment, recommendation, summary, nextSteps
        """
        
        try:
            response_text = self._generate_text(prompt, interview.get('openaiApiKey'))
            try:
                evaluation = json.loads(response_text)
                return evaluation
            except json.JSONDecodeError:
                return self._generate_fallback_evaluation(interview)
        except Exception:
            return self._generate_fallback_evaluation(interview)
    
    def _format_responses_for_evaluation(self, responses: List[Dict]) -> str:
        """Format responses for evaluation prompt"""
        formatted = ""
        for i, response in enumerate(responses, 1):
            formatted += f"Q{i}: {response['question']}\n"
            formatted += f"A{i}: {response['transcription']}\n"
            if 'analysis' in response:
                formatted += f"Analysis: {response['analysis'].get('overallAssessment', 'No analysis available')}\n"
            formatted += "\n"
        return formatted
    
    def _generate_fallback_evaluation(self, interview: Dict[str, Any]) -> Dict[str, Any]:
        """Generate a fallback evaluation when AI fails"""
        total_responses = len(interview['responses'])
        if total_responses == 0:
            return {
                "overallScore": 0,
                "technicalSkills": 0,
                "communicationSkills": 0,
                "problemSolving": 0,
                "culturalFit": 0,
                "strengths": ["No responses provided"],
                "areasForDevelopment": ["Complete interview responses"],
                "recommendation": "Do Not Hire",
                "summary": "Candidate did not complete the interview process.",
                "nextSteps": "Follow up with candidate to complete interview or consider alternative candidates."
            }
        
        # Calculate average scores from individual responses
        avg_relevance = sum(r.get('analysis', {}).get('relevanceScore', 6) for r in interview['responses']) / total_responses
        avg_technical = sum(r.get('analysis', {}).get('technicalDepth', 5) for r in interview['responses']) / total_responses
        avg_communication = sum(r.get('analysis', {}).get('communication', 7) for r in interview['responses']) / total_responses
        
        overall_score = (avg_relevance + avg_technical + avg_communication) / 3
        
        if overall_score >= 8:
            recommendation = "Strong Hire"
        elif overall_score >= 6:
            recommendation = "Hire"
        elif overall_score >= 4:
            recommendation = "Consider"
        else:
            recommendation = "Do Not Hire"
        
        return {
            "overallScore": round(overall_score, 1),
            "technicalSkills": round(avg_technical, 1),
            "communicationSkills": round(avg_communication, 1),
            "problemSolving": round(avg_relevance, 1),
            "culturalFit": 7.0,
            "strengths": ["Completed interview process", "Demonstrated relevant experience"],
            "areasForDevelopment": ["Could improve technical depth", "More specific examples needed"],
            "recommendation": recommendation,
            "summary": f"Candidate completed {total_responses} questions with an average score of {overall_score:.1f}/10.",
            "nextSteps": "Schedule follow-up interview or technical assessment based on recommendation."
        }
