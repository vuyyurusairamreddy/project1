import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getInterview } from '../services/api';
import { Interview } from '../types';

const InterviewResults: React.FC = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(true);

  const loadInterview = useCallback(async () => {
    try {
      const data = await getInterview(interviewId!);
      setInterview(data);
    } catch (error) {
      console.error('Failed to load interview results:', error);
    } finally {
      setLoading(false);
    }
  }, [interviewId]);

  useEffect(() => {
    if (interviewId) {
      loadInterview();
    }
  }, [interviewId, loadInterview]);

  const getScoreColor = (score: number): string => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'Strong Hire':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Hire':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'Consider':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'Do Not Hire':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="spinner"></div>
        <span className="ml-3 text-gray-600">Loading results...</span>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Results Not Found</h2>
        <p className="text-gray-600 mb-6">The interview results you're looking for don't exist.</p>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </div>
    );
  }

  if (!interview.evaluation) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Interview Not Complete</h2>
        <p className="text-gray-600 mb-6">This interview hasn't been completed yet.</p>
        <Link to={`/interview/${interviewId}`} className="btn-primary">
          Continue Interview
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Interview Results</h1>
            <p className="text-gray-600">
              {interview.roleTitle} • {interview.candidateName || 'Anonymous'}
            </p>
          </div>
          <Link to="/dashboard" className="btn-secondary">
            Back to Dashboard
          </Link>
        </div>
        
        <div className="text-sm text-gray-600">
          Completed on {formatDate(interview.completedAt!)}
        </div>
      </div>

      {/* Overall Evaluation */}
      <div className="card mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Final Evaluation</h2>
          <div className={`px-4 py-2 rounded-lg border ${getRecommendationColor(interview.evaluation.recommendation)}`}>
            <span className="font-semibold">{interview.evaluation.recommendation}</span>
          </div>
        </div>

        {/* Score Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${getScoreColor(interview.evaluation.overallScore)}`}>
              {interview.evaluation.overallScore}/10
            </div>
            <div className="text-sm text-gray-600">Overall Score</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${getScoreColor(interview.evaluation.technicalSkills)}`}>
              {interview.evaluation.technicalSkills}/10
            </div>
            <div className="text-sm text-gray-600">Technical Skills</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${getScoreColor(interview.evaluation.communicationSkills)}`}>
              {interview.evaluation.communicationSkills}/10
            </div>
            <div className="text-sm text-gray-600">Communication</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${getScoreColor(interview.evaluation.problemSolving)}`}>
              {interview.evaluation.problemSolving}/10
            </div>
            <div className="text-sm text-gray-600">Problem Solving</div>
          </div>
          
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-2xl font-bold ${getScoreColor(interview.evaluation.culturalFit)}`}>
              {interview.evaluation.culturalFit}/10
            </div>
            <div className="text-sm text-gray-600">Cultural Fit</div>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">Summary</h3>
          <p className="text-blue-800 leading-relaxed">{interview.evaluation.summary}</p>
        </div>

        {/* Strengths and Areas for Development */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">Key Strengths</h3>
            <ul className="space-y-1">
              {interview.evaluation.strengths.map((strength, index) => (
                <li key={index} className="text-green-800 text-sm flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-yellow-50 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-900 mb-2">Areas for Development</h3>
            <ul className="space-y-1">
              {interview.evaluation.areasForDevelopment.map((area, index) => (
                <li key={index} className="text-yellow-800 text-sm flex items-start">
                  <span className="text-yellow-600 mr-2">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Next Steps */}
        <div className="mt-6 bg-gray-50 rounded-lg p-4">
          <h3 className="font-semibold text-gray-900 mb-2">Recommended Next Steps</h3>
          <p className="text-gray-700">{interview.evaluation.nextSteps}</p>
        </div>
      </div>

      {/* Individual Responses */}
      <div className="card">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Question-by-Question Analysis</h2>
        
        <div className="space-y-6">
          {interview.responses.map((response, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Question {response.questionIndex + 1}
                </h3>
                <div className="text-sm text-gray-500">
                  Duration: {Math.floor(response.duration / 60)}:{(response.duration % 60).toString().padStart(2, '0')}
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Question:</h4>
                <p className="text-gray-700 bg-gray-50 rounded p-3">{response.question}</p>
              </div>
              
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">Response:</h4>
                <p className="text-gray-700 bg-gray-50 rounded p-3">{response.transcription}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-white border border-gray-200 rounded">
                  <div className={`text-lg font-bold ${getScoreColor(response.analysis.relevanceScore)}`}>
                    {response.analysis.relevanceScore}/10
                  </div>
                  <div className="text-xs text-gray-600">Relevance</div>
                </div>
                
                <div className="text-center p-3 bg-white border border-gray-200 rounded">
                  <div className={`text-lg font-bold ${getScoreColor(response.analysis.technicalDepth)}`}>
                    {response.analysis.technicalDepth}/10
                  </div>
                  <div className="text-xs text-gray-600">Technical Depth</div>
                </div>
                
                <div className="text-center p-3 bg-white border border-gray-200 rounded">
                  <div className={`text-lg font-bold ${getScoreColor(response.analysis.communication)}`}>
                    {response.analysis.communication}/10
                  </div>
                  <div className="text-xs text-gray-600">Communication</div>
                </div>
              </div>
              
              <div className="bg-blue-50 rounded p-3">
                <h4 className="font-medium text-blue-900 mb-1">Analysis:</h4>
                <p className="text-blue-800 text-sm">{response.analysis.overallAssessment}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InterviewResults;
