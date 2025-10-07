import React from 'react';
import { useVideoGenerator } from '../hooks/useVideoGenerator';
import { GenerationStatus } from '../types';
import { ControlPanel } from './ControlPanel';
import { DisplayPanel } from './DisplayPanel';

interface VideoGeneratorProps {
  apiKey: string | null;
}

export const VideoGenerator: React.FC<VideoGeneratorProps> = ({ apiKey }) => {
  const {
    prompt,
    setPrompt,
    image,
    setImage,
    aspectRatio,
    setAspectRatio,
    model,
    setModel,
    negativePrompt,
    setNegativePrompt,
    resolution,
    setResolution,
    status,
    videoUrl,
    error,
    loadingMessage,
    handleGeneration,
    reset,
  } = useVideoGenerator(apiKey);

  const isGenerating = status === GenerationStatus.Generating;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2">
        <ControlPanel
          prompt={prompt}
          setPrompt={setPrompt}
          image={image}
          setImage={setImage}
          aspectRatio={aspectRatio}
          setAspectRatio={setAspectRatio}
          model={model}
          setModel={setModel}
          negativePrompt={negativePrompt}
          setNegativePrompt={setNegativePrompt}
          resolution={resolution}
          setResolution={setResolution}
          isGenerating={isGenerating}
          onGenerate={handleGeneration}
          apiKey={apiKey}
        />
      </div>
      <div className="lg:col-span-3">
        <DisplayPanel
          status={status}
          videoUrl={videoUrl}
          error={error}
          loadingMessage={loadingMessage}
          onReset={reset}
        />
      </div>
    </div>
  );
};