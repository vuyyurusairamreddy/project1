import axios from 'axios';
import {
  Interview,
  InterviewSummary,
  Role,
  InterviewStartRequest,
  InterviewStartResponse,
  SubmitResponseRequest,
  SubmitResponseResponse
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Health check
export const healthCheck = async (): Promise<{ status: string; message: string }> => {
  const response = await api.get('/health');
  return response.data;
};

// Interview management
export const startInterview = async (data: InterviewStartRequest): Promise<InterviewStartResponse> => {
  const response = await api.post('/interview/start', data);
  return response.data;
};

export const submitResponse = async (
  interviewId: string,
  data: SubmitResponseRequest
): Promise<SubmitResponseResponse> => {
  const response = await api.post(`/interview/${interviewId}/submit-response`, data);
  return response.data;
};

export const getInterview = async (interviewId: string): Promise<Interview> => {
  const response = await api.get(`/interview/${interviewId}`);
  return response.data;
};

export const getAllInterviews = async (): Promise<InterviewSummary[]> => {
  const response = await api.get('/interviews');
  return response.data;
};

// Sample roles
export const getSampleRoles = async (): Promise<Role[]> => {
  const response = await api.get('/roles/sample');
  return response.data;
};

// Error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    
    if (error.response?.status === 404) {
      throw new Error('Resource not found');
    } else if (error.response?.status === 500) {
      throw new Error('Server error occurred');
    } else if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
);

export default api;
