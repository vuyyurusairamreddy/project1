import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startInterview } from '../services/api';

interface InterviewFormData {
  roleTitle: string;
  roleDescription: string;
  candidateName: string;
  candidateEmail: string;
  candidateMobile: string;
  openaiApiKey?: string;
}

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<InterviewFormData>({
    roleTitle: '',
    roleDescription: '',
    candidateName: '',
    candidateEmail: '',
    candidateMobile: '',
    openaiApiKey: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roleTitle.trim() || !formData.roleDescription.trim()) {
      setError('Please provide both job role and description');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await startInterview({
        roleTitle: formData.roleTitle,
        roleDescription: formData.roleDescription,
        candidateName: formData.candidateName,
        candidateEmail: formData.candidateEmail,
        openaiApiKey: formData.openaiApiKey?.trim() ? formData.openaiApiKey : undefined
      });

      if (response.interviewId) {
        navigate(`/interview/${response.interviewId}`);
      } else {
        setError('Failed to start interview. Please try again.');
      }
    } catch (err) {
      console.error('Error starting interview:', err);
      setError('Failed to start interview. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          AI-Powered Video Interview Bot
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Streamline your hiring process with intelligent video interviews
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Start New Interview
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Job Role */}
          <div>
            <label htmlFor="roleTitle" className="block text-sm font-medium text-gray-700 mb-2">
              Job Role *
            </label>
            <input
              type="text"
              id="roleTitle"
              name="roleTitle"
              value={formData.roleTitle}
              onChange={handleInputChange}
              placeholder="e.g., Frontend Developer, Data Scientist, Product Manager"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Job Description */}
          <div>
            <label htmlFor="roleDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Job Description *
            </label>
            <textarea
              id="roleDescription"
              name="roleDescription"
              value={formData.roleDescription}
              onChange={handleInputChange}
              placeholder="Paste the complete job description here..."
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
              required
            />
          </div>

          {/* Candidate Information */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="candidateName" className="block text-sm font-medium text-gray-700 mb-2">
                Candidate Name
              </label>
              <input
                type="text"
                id="candidateName"
                name="candidateName"
                value={formData.candidateName}
                onChange={handleInputChange}
                placeholder="Full name"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="candidateEmail" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="candidateEmail"
                name="candidateEmail"
                value={formData.candidateEmail}
                onChange={handleInputChange}
                placeholder="email@example.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="candidateMobile" className="block text-sm font-medium text-gray-700 mb-2">
                Mobile Number
              </label>
              <input
                type="tel"
                id="candidateMobile"
                name="candidateMobile"
                value={formData.candidateMobile}
                onChange={handleInputChange}
                placeholder="+1 (555) 123-4567"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Optional OpenAI API Key for faster responses */}
          <div>
            <label htmlFor="openaiApiKey" className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key (optional)
            </label>
            <input
              type="password"
              id="openaiApiKey"
              name="openaiApiKey"
              value={formData.openaiApiKey}
              onChange={handleInputChange}
              placeholder="sk-..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">If provided, the interview will use OpenAI for faster responses. Otherwise Gemini/fallback is used.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary px-8 py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Generating AI Questions...
                </div>
              ) : (
                'Start Interview'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Feature Highlights */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <div className="text-3xl mb-4">🤖</div>
          <h3 className="text-lg font-semibold mb-2">AI-Generated Questions</h3>
          <p className="text-gray-600">Dynamic questions tailored to your specific role requirements</p>
        </div>
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <div className="text-3xl mb-4">📹</div>
          <h3 className="text-lg font-semibold mb-2">Video Recording</h3>
          <p className="text-gray-600">Record responses directly in the browser with professional quality</p>
        </div>
        <div className="text-center p-6 bg-white rounded-lg shadow-md">
          <div className="text-3xl mb-4">📊</div>
          <h3 className="text-lg font-semibold mb-2">Smart Analysis</h3>
          <p className="text-gray-600">AI-powered evaluation with detailed performance insights</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
