import React from 'react';
import { Response } from '../types';

interface ResponseAnalysisProps {
  response: Response;
  onNext: () => void;
  isComplete: boolean;
}

const ResponseAnalysis: React.FC<ResponseAnalysisProps> = ({ response, onNext, isComplete }) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score: number): string => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 8) return 'Excellent';
    if (score >= 6) return 'Good';
    if (score >= 4) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Response Analysis
        </h2>
        <p className="text-gray-600">
          Your response has been analyzed by our AI system
        </p>
      </div>

      {/* Transcription */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-2">Your Response</h3>
        <p className="text-gray-700 leading-relaxed">{response.transcription}</p>
        <div className="mt-2 text-sm text-gray-500">
          Duration: {formatTime(response.duration)}
        </div>
      </div>

      {/* Scores */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
          <div className={`text-2xl font-bold ${getScoreColor(response.analysis.relevanceScore)}`}>
            {response.analysis.relevanceScore}/10
          </div>
          <div className="text-sm text-gray-600">Relevance</div>
          <div className="text-xs text-gray-500">{getScoreLabel(response.analysis.relevanceScore)}</div>
        </div>
        
        <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
          <div className={`text-2xl font-bold ${getScoreColor(response.analysis.technicalDepth)}`}>
            {response.analysis.technicalDepth}/10
          </div>
          <div className="text-sm text-gray-600">Technical Depth</div>
          <div className="text-xs text-gray-500">{getScoreLabel(response.analysis.technicalDepth)}</div>
        </div>
        
        <div className="text-center p-4 bg-white border border-gray-200 rounded-lg">
          <div className={`text-2xl font-bold ${getScoreColor(response.analysis.communication)}`}>
            {response.analysis.communication}/10
          </div>
          <div className="text-sm text-gray-600">Communication</div>
          <div className="text-xs text-gray-500">{getScoreLabel(response.analysis.communication)}</div>
        </div>
      </div>

      {/* Key Points */}
      <div className="bg-green-50 rounded-lg p-4">
        <h3 className="font-semibold text-green-900 mb-2">Key Points Identified</h3>
        <ul className="space-y-1">
          {response.analysis.keyPoints.map((point, index) => (
            <li key={index} className="text-green-800 text-sm flex items-start">
              <span className="text-green-600 mr-2">•</span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for Improvement */}
      <div className="bg-yellow-50 rounded-lg p-4">
        <h3 className="font-semibold text-yellow-900 mb-2">Areas for Improvement</h3>
        <ul className="space-y-1">
          {response.analysis.areasForImprovement.map((area, index) => (
            <li key={index} className="text-yellow-800 text-sm flex items-start">
              <span className="text-yellow-600 mr-2">•</span>
              {area}
            </li>
          ))}
        </ul>
      </div>

      {/* Overall Assessment */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Overall Assessment</h3>
        <p className="text-blue-800 leading-relaxed">{response.analysis.overallAssessment}</p>
      </div>

      {/* Next Button */}
      <div className="text-center">
        {isComplete ? (
          <div className="space-y-4">
            <div className="text-green-600 font-semibold">
              🎉 Interview Complete! Redirecting to results...
            </div>
            <div className="spinner mx-auto"></div>
          </div>
        ) : (
          <button
            onClick={onNext}
            className="btn-primary text-lg px-8 py-3"
          >
            Continue to Next Question
          </button>
        )}
      </div>
    </div>
  );
};

export default ResponseAnalysis;
