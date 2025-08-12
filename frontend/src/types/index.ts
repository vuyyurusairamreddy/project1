export interface Interview {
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

export interface Response {
  questionIndex: number;
  question: string;
  transcription: string;
  analysis: ResponseAnalysis;
  duration: number;
  submittedAt: string;
}

export interface ResponseAnalysis {
  relevanceScore: number;
  technicalDepth: number;
  communication: number;
  keyPoints: string[];
  areasForImprovement: string[];
  overallAssessment: string;
}

export interface Evaluation {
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

export interface InterviewSummary {
  id: string;
  roleTitle: string;
  candidateName: string;
  candidateEmail: string;
  status: string;
  progress: string;
  createdAt: string;
  completedAt?: string;
  evaluation?: Evaluation;
}

export interface Role {
  title: string;
  description: string;
}

export interface InterviewStartRequest {
  roleTitle: string;
  roleDescription: string;
  candidateName?: string;
  candidateEmail?: string;
  openaiApiKey?: string;
}

export interface InterviewStartResponse {
  interviewId: string;
  introduction: string;
  questions: string[];
  totalQuestions: number;
}

export interface SubmitResponseRequest {
  questionIndex: number;
  videoData: string;
  duration: number;
}

export interface SubmitResponseResponse {
  success: boolean;
  transcription: string;
  analysis: ResponseAnalysis;
  isComplete: boolean;
  evaluation?: Evaluation;
}

export interface VideoRecorderState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  mediaRecorder: MediaRecorder | null;
  stream: MediaStream | null;
  recordedChunks: Blob[];
}
