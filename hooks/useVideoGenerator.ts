import { useState, useCallback, useRef, useEffect } from 'react';
import { GenerationStatus, AspectRatio, VeoModel, Resolution } from '../types';
import { generateVideo, pollOperationStatus, fetchVideoFromUri } from '../services/geminiService';
import type { GenerateVideosOperation } from '@google/genai';

const POLLING_INTERVAL = 10000; // 10 seconds

const loadingMessages = [
  "Warming up the digital director's chair...",
  "Consulting with the muse of cinematography...",
  "Rendering pixels into motion...",
  "Adjusting the lighting on the virtual set...",
  "Choreographing the dance of electrons...",
  "The AI is dreaming up your video...",
  "Assembling frames one by one...",
  "Finalizing the digital masterpiece...",
  "This might take a few minutes, hang tight!",
];

export const useVideoGenerator = (apiKey: string | null) => {
  const [prompt, setPrompt] = useState<string>('A neon hologram of a cat driving a sports car at top speed on a rainy night.');
  const [image, setImage] = useState<{ file: File; base64: string; mimeType: string } | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [model, setModel] = useState<VeoModel>('veo-3.0-generate-001');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [resolution, setResolution] = useState<Resolution>('720p');

  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.Idle);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string>('');

  const pollingRef = useRef<number | null>(null);
  const loadingMessageRef = useRef<number | null>(null);
  
  useEffect(() => {
    if (aspectRatio !== '16:9' && resolution === '1080p') {
      setResolution('720p');
    }
  }, [aspectRatio, resolution]);

  const cleanup = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (loadingMessageRef.current) {
        clearInterval(loadingMessageRef.current);
        loadingMessageRef.current = null;
    }
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
  }, [videoUrl]);

  useEffect(() => {
    // Cleanup on unmount
    return () => cleanup();
  }, [cleanup]);

  const handleGeneration = useCallback(async () => {
    cleanup();
    setError(null);

    if (!apiKey) {
      setError("API Key is not set. Please add your Gemini API key in the header.");
      setStatus(GenerationStatus.Error);
      return;
    }

    setStatus(GenerationStatus.Generating);
    setLoadingMessage(loadingMessages[0]);

    let messageIndex = 1;
    loadingMessageRef.current = window.setInterval(() => {
        setLoadingMessage(loadingMessages[messageIndex % loadingMessages.length]);
        messageIndex++;
    }, 5000);

    try {
      const initialOperation = await generateVideo(
          apiKey,
          prompt, 
          aspectRatio, 
          model,
          negativePrompt,
          resolution,
          image ? { base64: image.base64, mimeType: image.mimeType } : undefined
      );
      
      const poll = async (operation: GenerateVideosOperation) => {
        try {
          const updatedOperation = await pollOperationStatus(apiKey, operation);

          if (updatedOperation.done) {
            cleanup();
            if (updatedOperation.response?.generatedVideos?.[0]?.video?.uri) {
                const videoUri = updatedOperation.response.generatedVideos[0].video.uri;
                setLoadingMessage("Almost there! Downloading your video...");
                const videoBlob = await fetchVideoFromUri(apiKey, videoUri);
                const objectUrl = URL.createObjectURL(videoBlob);
                setVideoUrl(objectUrl);
                setStatus(GenerationStatus.Success);
            } else {
              throw new Error("Video generation completed, but no video was returned.");
            }
          } else {
            // Schedule next poll
            pollingRef.current = window.setTimeout(() => poll(updatedOperation), POLLING_INTERVAL);
          }
        } catch (err) {
          cleanup();
          setError(err instanceof Error ? err.message : "An unknown polling error occurred.");
          setStatus(GenerationStatus.Error);
        }
      };

      pollingRef.current = window.setTimeout(() => poll(initialOperation), POLLING_INTERVAL);

    } catch (err) {
      cleanup();
      setError(err instanceof Error ? err.message : "An unknown error occurred during generation.");
      setStatus(GenerationStatus.Error);
    }
  }, [apiKey, prompt, aspectRatio, image, cleanup, model, negativePrompt, resolution]);
  
  const reset = useCallback(() => {
    cleanup();
    setStatus(GenerationStatus.Idle);
    setError(null);
  }, [cleanup]);

  return {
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
  };
};