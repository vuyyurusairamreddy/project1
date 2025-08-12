import React from 'react';

interface QuestionDisplayProps {
  question: string;
  questionNumber: number;
  totalQuestions: number;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ question, questionNumber, totalQuestions }) => {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
            {questionNumber}
          </div>
          <span className="text-sm text-gray-600">
            Question {questionNumber} of {totalQuestions}
          </span>
        </div>
        <div className="text-sm text-gray-500">
          Take your time to think before answering
        </div>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-gray-900 leading-relaxed">
          {question}
        </h3>
      </div>
      
      <div className="mt-4 flex items-center space-x-2 text-sm text-gray-600">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Recommended response time: 2-3 minutes</span>
      </div>
    </div>
  );
};

export default QuestionDisplay;
