import { GoogleGenAI } from "@google/genai";
import type { GenerateVideosOperation, Image } from "@google/genai";
import type { AspectRatio, VeoModel, Resolution } from '../types';

export const generateVideo = async (
  apiKey: string,
  prompt: string,
  aspectRatio: AspectRatio,
  model: VeoModel,
  negativePrompt: string,
  resolution: Resolution,
  image?: { base64: string; mimeType: string }
): Promise<GenerateVideosOperation> => {
  const ai = new GoogleGenAI({ apiKey });

  let imageInput: Image | undefined;
  if (image) {
    imageInput = {
      imageBytes: image.base64,
      mimeType: image.mimeType,
    };
  }
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const config: any = {
      aspectRatio,
      numberOfVideos: 1,
  };

  if (model.startsWith('veo-3')) {
      if (negativePrompt) {
          config.negativePrompt = negativePrompt;
      }
      config.resolution = resolution;
  }

  const operation: GenerateVideosOperation = await ai.models.generateVideos({
    model,
    prompt,
    image: imageInput,
    config,
  });

  return operation;
};

export const pollOperationStatus = async (
  apiKey: string,
  operation: GenerateVideosOperation
): Promise<GenerateVideosOperation> => {
  const ai = new GoogleGenAI({ apiKey });
  const updatedOperation = await ai.operations.getVideosOperation({ operation });
  return updatedOperation;
};

export const fetchVideoFromUri = async (apiKey: string, uri: string): Promise<Blob> => {
    const response = await fetch(`${uri}&key=${apiKey}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch video: ${response.statusText}`);
    }
    return response.blob();
};

export const validateApiKey = async (apiKey: string): Promise<boolean> => {
  if (!apiKey) return false;
  try {
    const ai = new GoogleGenAI({ apiKey });
    // Panggilan model yang sangat sederhana dan cepat untuk memeriksa otentikasi
    await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'hello',
    });
    return true;
  } catch (error) {
    console.error("Validasi Kunci API gagal:", error);
    return false;
  }
};