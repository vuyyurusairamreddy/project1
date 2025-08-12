import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getInterview, submitResponse } from '../services/api';
import { Interview, Response } from '../types';
import VideoRecorder from '../components/VideoRecorder';
import QuestionDisplay from '../components/QuestionDisplay';
import ProgressBar from '../components/ProgressBar';
import ResponseAnalysis from '../components/ResponseAnalysis';

const InterviewPage: React.FC = () => {
  const { interviewId } = useParams<{ interviewId: string }>();
  const navigate = useNavigate();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [lastResponse, setLastResponse] = useState<Response | null>(null);

  const loadInterview = useCallback(async () => {
    try {
      const data = await getInterview(interviewId!);
      setInterview(data);
      
      // If no responses yet, start with question 0 (show introduction)
      // Otherwise, find the next unanswered question
      if (data.responses.length === 0) {
        setCurrentQuestionIndex(0);
      } else {
        const answeredIndices = data.responses.map(r => r.questionIndex);
        const nextIndex = data.questions.findIndex((_, index) => !answeredIndices.includes(index));
        setCurrentQuestionIndex(nextIndex >= 0 ? nextIndex : data.questions.length - 1);
      }
    } catch (error) {
      console.error('Failed to load interview:', error);
      alert('Failed to load interview. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [interviewId]);

  useEffect(() => {
    if (interviewId) {
      loadInterview();
    }
  }, [interviewId, loadInterview]);

  const handleVideoSubmit = async (videoData: string, duration: number) => {
    if (!interview) return;

    try {
      setSubmitting(true);
      const response = await submitResponse(interviewId!, {
        questionIndex: currentQuestionIndex,
        videoData,
        duration
      });

      // Update interview with new response
      const newResponse: Response = {
        questionIndex: currentQuestionIndex,
        question: interview.questions[currentQuestionIndex],
        transcription: response.transcription,
        analysis: response.analysis,
        duration,
        submittedAt: new Date().toISOString()
      };

      setInterview(prev => prev ? {
        ...prev,
        responses: [...prev.responses, newResponse],
        status: response.isComplete ? 'completed' : 'in_progress',
        evaluation: response.evaluation || prev.evaluation
      } : null);

      setLastResponse(newResponse);
      setShowAnalysis(true);

      if (response.isComplete) {
        // Interview is complete, redirect to results
        setTimeout(() => {
          navigate(`/results/${interviewId}`);
        }, 3000);
      } else {
        // Move to next question
        const nextIndex = currentQuestionIndex + 1;
        if (nextIndex < interview.questions.length) {
          setCurrentQuestionIndex(nextIndex);
        }
      }
    } catch (error) {
      console.error('Failed to submit response:', error);
      alert('Failed to submit response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = () => {
    setShowAnalysis(false);
    setLastResponse(null);
  };

  const handleSkipQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < (interview?.questions.length || 0)) {
      setCurrentQuestionIndex(nextIndex);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="spinner"></div>
        <span className="ml-3 text-gray-600">Loading interview...</span>
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Interview Not Found</h2>
        <p className="text-gray-600 mb-6">The interview you're looking for doesn't exist or has been removed.</p>
        <button onClick={() => navigate('/')} className="btn-primary">
          Back to Home
        </button>
      </div>
    );
  }

  const progress = (interview.responses.length / interview.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === interview.questions.length - 1;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{interview.roleTitle}</h1>
            <p className="text-gray-600">Candidate: {interview.candidateName || 'Anonymous'}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {interview.questions.length}
            </div>
            <div className="text-lg font-semibold text-primary-600">
              {Math.round(progress)}% Complete
            </div>
          </div>
        </div>
        
        <ProgressBar progress={progress} />
      </div>

      {/* Introduction */}
      {interview.responses.length === 0 && (
        <div className="card mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Welcome!</h2>
          <p className="text-gray-700 leading-relaxed">{interview.introduction}</p>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">Instructions:</h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Each question will be displayed one at a time</li>
              <li>• Click "Start Recording" when you're ready to answer</li>
              <li>• Speak clearly and take your time with your responses</li>
              <li>• Click "Stop Recording" when you're finished</li>
              <li>• You can review and re-record if needed</li>
            </ul>
          </div>
        </div>
      )}

      {/* Question Display */}
      {!showAnalysis && (
        <div className="mb-8">
          <QuestionDisplay
            question={interview.questions[currentQuestionIndex]}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={interview.questions.length}
          />
        </div>
      )}

      {/* Video Recorder or Analysis */}
      {!showAnalysis ? (
        <div className="card">
          <VideoRecorder
            onSubmit={handleVideoSubmit}
            onSkip={handleSkipQuestion}
            loading={submitting}
            isLastQuestion={isLastQuestion}
          />
        </div>
      ) : (
        <div className="card">
          <ResponseAnalysis
            response={lastResponse!}
            onNext={handleNextQuestion}
            isComplete={interview.status === 'completed'}
          />
        </div>
      )}

      {/* Progress Summary */}
      {interview.responses.length > 0 && (
        <div className="mt-8 card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Progress</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interview.responses.map((response, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-900">
                  Q{response.questionIndex + 1}: {response.question.substring(0, 50)}...
                </div>
                <div className="text-xs text-gray-600 mt-1">
                  Score: {response.analysis.relevanceScore}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewPage;
