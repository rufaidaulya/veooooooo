import React from 'react';
import { GenerationStatus } from '../types';

interface DisplayPanelProps {
  status: GenerationStatus;
  videoUrl: string | null;
  error: string | null;
  loadingMessage: string;
  onReset: () => void;
}

const LoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center">
    <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-brand-primary"></div>
  </div>
);

export const DisplayPanel: React.FC<DisplayPanelProps> = ({
  status,
  videoUrl,
  error,
  loadingMessage,
  onReset
}) => {
  const renderContent = () => {
    switch (status) {
      case GenerationStatus.Idle:
        return (
          <div className="text-center text-slate-400">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.55a1 1 0 01.55.89V14a1 1 0 01-1.55.89L15 12M4 6h11a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1V7a1 1 0 011-1z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-300">Ready to Generate</h3>
            <p className="mt-1 text-sm">Enter your prompt and click "Generate Video" to begin.</p>
          </div>
        );
      case GenerationStatus.Generating:
        return (
          <div className="text-center">
            <LoadingSpinner />
            <p className="mt-4 text-lg text-gray-300 font-semibold animate-pulse">{loadingMessage}</p>
            <p className="mt-2 text-sm text-slate-400">Video generation can take several minutes. Please be patient.</p>
          </div>
        );
      case GenerationStatus.Success:
        return videoUrl ? (
          <div className="space-y-4">
             <video src={videoUrl} controls autoPlay loop className="w-full rounded-lg shadow-2xl aspect-video bg-black"></video>
             <div className="flex space-x-4">
                 <a href={videoUrl} download="generated-video.mp4" className="w-1/2 text-center bg-brand-secondary hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                    Download Video
                 </a>
                 <button onClick={onReset} className="w-1/2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                     Create Another
                 </button>
             </div>
          </div>
        ) : null;
      case GenerationStatus.Error:
        return (
          <div className="bg-red-900/50 border border-brand-danger text-red-200 px-4 py-3 rounded-lg relative" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline ml-2">{error}</span>
             <button onClick={onReset} className="mt-4 bg-brand-danger hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-200">
                 Try Again
             </button>
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-800 rounded-lg shadow-2xl border border-slate-700 min-h-[400px] flex items-center justify-center p-6">
      {renderContent()}
    </div>
  );
};
