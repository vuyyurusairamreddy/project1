import React, { useState } from 'react';
import { InterviewStartRequest } from '../types';

interface InterviewSetupFormProps {
  onSubmit: (data: InterviewStartRequest) => void;
  onBack: () => void;
  loading: boolean;
}

const InterviewSetupForm: React.FC<InterviewSetupFormProps> = ({ onSubmit, onBack, loading }) => {
  const [formData, setFormData] = useState<InterviewStartRequest>({
    roleTitle: '',
    roleDescription: '',
    candidateName: '',
    candidateEmail: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.roleTitle && formData.roleDescription) {
      onSubmit(formData);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="mr-4 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-2xl font-semibold text-gray-900">Create Custom Interview</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Information */}
          <div>
            <label htmlFor="roleTitle" className="block text-sm font-medium text-gray-700 mb-2">
              Role Title *
            </label>
            <input
              type="text"
              id="roleTitle"
              name="roleTitle"
              value={formData.roleTitle}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Senior Frontend Developer"
            />
          </div>

          <div>
            <label htmlFor="roleDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Role Description *
            </label>
            <textarea
              id="roleDescription"
              name="roleDescription"
              value={formData.roleDescription}
              onChange={handleInputChange}
              required
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Describe the role requirements, responsibilities, and required skills..."
            />
          </div>

          {/* Candidate Information (Optional) */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Candidate Information (Optional)</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter candidate name"
                />
              </div>

              <div>
                <label htmlFor="candidateEmail" className="block text-sm font-medium text-gray-700 mb-2">
                  Candidate Email
                </label>
                <input
                  type="email"
                  id="candidateEmail"
                  name="candidateEmail"
                  value={formData.candidateEmail}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Enter candidate email"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onBack}
              className="btn-secondary"
              disabled={loading}
            >
              Back to Roles
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !formData.roleTitle || !formData.roleDescription}
            >
              {loading ? (
                <>
                  <div className="spinner w-4 h-4 mr-2"></div>
                  Starting Interview...
                </>
              ) : (
                'Start Interview'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InterviewSetupForm;
