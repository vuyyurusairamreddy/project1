import React, { useState, useRef, useEffect } from 'react';
import { VideoRecorderState } from '../types';

interface VideoRecorderProps {
  onSubmit: (videoData: string, duration: number) => void;
  onSkip: () => void;
  loading: boolean;
  isLastQuestion: boolean;
}

const VideoRecorder: React.FC<VideoRecorderProps> = ({ onSubmit, onSkip, loading, isLastQuestion }) => {
  const [state, setState] = useState<VideoRecorderState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    mediaRecorder: null,
    stream: null,
    recordedChunks: []
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [state.stream]);

  const startTimer = () => {
    timerRef.current = setInterval(() => {
      setState(prev => ({ ...prev, duration: prev.duration + 1 }));
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // Prefer lower resolution to make chunks smaller and faster to encode
        video: { width: { ideal: 640 }, height: { ideal: 360 } },
        audio: true
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8'
      });

      const recordedChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        onSubmit('', state.duration);
      };

      // Collect data in short timeslices to avoid building up huge buffers
      mediaRecorder.start(1000);
      setState(prev => ({
        ...prev,
        isRecording: true,
        mediaRecorder,
        stream,
        recordedChunks,
        duration: 0
      }));

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      startTimer();
    } catch (error) {
      console.error('Error accessing media devices:', error);
      alert('Unable to access camera and microphone. Please check your permissions.');
    }
  };

  const stopRecording = () => {
    if (state.mediaRecorder && state.isRecording) {
      state.mediaRecorder.stop();
      stopTimer();
      setState(prev => ({ ...prev, isRecording: false }));
    }
  };

  const pauseRecording = () => {
    if (state.mediaRecorder && state.isRecording) {
      state.mediaRecorder.pause();
      stopTimer();
      setState(prev => ({ ...prev, isPaused: true }));
    }
  };

  const resumeRecording = () => {
    if (state.mediaRecorder && state.isPaused) {
      state.mediaRecorder.resume();
      startTimer();
      setState(prev => ({ ...prev, isPaused: false }));
    }
  };

  const resetRecording = () => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }
    stopTimer();
    setState({
      isRecording: false,
      isPaused: false,
      duration: 0,
      mediaRecorder: null,
      stream: null,
      recordedChunks: []
    });
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Video Preview */}
      <div className="video-container">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-64 bg-gray-900 rounded-lg object-cover"
        />
        
        {/* Recording Indicator */}
        {state.isRecording && (
          <div className="absolute top-4 right-4 flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full recording-indicator"></div>
            <span className="text-white text-sm font-medium">
              {formatTime(state.duration)}
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {!state.isRecording ? (
          <button
            onClick={startRecording}
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
            <span>Start</span>
          </button>
        ) : (
          <>
            {state.isPaused ? (
              <button
                onClick={resumeRecording}
                className="btn-primary flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                <span>Resume</span>
              </button>
            ) : (
              <button
                onClick={pauseRecording}
                className="btn-secondary flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <span>Pause</span>
              </button>
            )}
            
            <button
              onClick={stopRecording}
              disabled={loading}
              className="btn-danger flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
              </svg>
              <span>Stop & Submit</span>
            </button>
            
            <button
              onClick={resetRecording}
              className="btn-secondary flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              <span>Restart</span>
            </button>
          </>
        )}
      </div>

      {/* Skip Button */}
      <div className="text-center">
        <button
          onClick={onSkip}
          disabled={loading || state.isRecording}
          className="text-gray-500 hover:text-gray-700 text-sm underline disabled:opacity-50"
        >
          Skip this question
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-4">
          <div className="spinner mx-auto mb-2"></div>
          <p className="text-gray-600">Processing your response...</p>
        </div>
      )}

      {/* Instructions */}
      <div className="text-center text-sm text-gray-600">
        <p>Make sure your camera and microphone are working properly.</p>
        <p>Speak clearly and take your time with your response.</p>
      </div>
    </div>
  );
};

export default VideoRecorder;
