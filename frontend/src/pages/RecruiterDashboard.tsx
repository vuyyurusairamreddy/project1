import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllInterviews } from '../services/api';
import { InterviewSummary } from '../types';

const RecruiterDashboard: React.FC = () => {
  const [interviews, setInterviews] = useState<InterviewSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'completed' | 'in_progress'>('all');

  useEffect(() => {
    loadInterviews();
  }, []);

  const loadInterviews = async () => {
    try {
      const data = await getAllInterviews();
      setInterviews(data);
    } catch (error) {
      console.error('Failed to load interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInterviews = interviews.filter(interview => {
    if (filter === 'all') return true;
    return interview.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRecommendationColor = (recommendation?: string) => {
    switch (recommendation) {
      case 'Strong Hire':
        return 'text-green-600';
      case 'Hire':
        return 'text-blue-600';
      case 'Consider':
        return 'text-yellow-600';
      case 'Do Not Hire':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="spinner"></div>
        <span className="ml-3 text-gray-600">Loading interviews...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Recruiter Dashboard</h1>
        <p className="text-gray-600">Monitor and evaluate candidate interviews</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card text-center">
          <div className="text-3xl font-bold text-primary-600">{interviews.length}</div>
          <div className="text-gray-600">Total Interviews</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">
            {interviews.filter(i => i.status === 'completed').length}
          </div>
          <div className="text-gray-600">Completed</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-yellow-600">
            {interviews.filter(i => i.status === 'in_progress').length}
          </div>
          <div className="text-gray-600">In Progress</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-blue-600">
            {interviews.filter(i => i.evaluation?.recommendation === 'Strong Hire').length}
          </div>
          <div className="text-gray-600">Strong Hires</div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="flex space-x-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Interviews
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'completed'
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Completed
          </button>
          <button
            onClick={() => setFilter('in_progress')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'in_progress'
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            In Progress
          </button>
        </div>
      </div>

      {/* Interviews List */}
      {filteredInterviews.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-gray-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No interviews found</h3>
          <p className="text-gray-600">No interviews match the current filter criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredInterviews.map((interview) => (
            <div key={interview.id} className="card card-hover">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {interview.roleTitle}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview.status)}`}>
                      {interview.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Candidate:</span> {interview.candidateName}
                    {interview.candidateEmail && (
                      <span className="ml-4">• {interview.candidateEmail}</span>
                    )}
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-3">
                    <span className="font-medium">Progress:</span> {interview.progress} • 
                    <span className="ml-2">Created: {formatDate(interview.createdAt)}</span>
                    {interview.completedAt && (
                      <span className="ml-2">• Completed: {formatDate(interview.completedAt)}</span>
                    )}
                  </div>

                  {interview.evaluation && (
                    <div className="flex items-center space-x-4 text-sm">
                      <div>
                        <span className="font-medium">Overall Score:</span>
                        <span className="ml-1 font-bold text-primary-600">
                          {interview.evaluation.overallScore}/10
                        </span>
                      </div>
                      <div>
                        <span className="font-medium">Recommendation:</span>
                        <span className={`ml-1 font-semibold ${getRecommendationColor(interview.evaluation.recommendation)}`}>
                          {interview.evaluation.recommendation}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {interview.status === 'completed' ? (
                    <Link
                      to={`/results/${interview.id}`}
                      className="btn-primary text-sm"
                    >
                      View Results
                    </Link>
                  ) : (
                    <Link
                      to={`/interview/${interview.id}`}
                      className="btn-secondary text-sm"
                    >
                      Continue Interview
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
