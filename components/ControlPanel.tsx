import React from 'react';
import type { AspectRatio, VeoModel, Resolution } from '../types';

interface ControlPanelProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  image: { file: File; base64: string; mimeType: string } | null;
  setImage: (image: { file: File; base64: string; mimeType: string } | null) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (aspectRatio: AspectRatio) => void;
  model: VeoModel;
  setModel: (model: VeoModel) => void;
  negativePrompt: string;
  setNegativePrompt: (prompt: string) => void;
  resolution: Resolution;
  setResolution: (resolution: Resolution) => void;
  isGenerating: boolean;
  onGenerate: () => void;
  apiKey: string | null;
}

const OptionButton = <T extends string>({ value, current, setter, children, disabled = false }: { value: T, current: T, setter: (val: T) => void, children: React.ReactNode, disabled?: boolean }) => (
    <button
        onClick={() => setter(value)}
        disabled={disabled}
        className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
            current === value 
                ? 'bg-brand-primary text-white shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600 text-gray-300'
        }`}
    >
        {children}
    </button>
);

export const ControlPanel: React.FC<ControlPanelProps> = ({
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
  isGenerating,
  onGenerate,
  apiKey
}) => {
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        if (base64String) {
          setImage({ file, base64: base64String, mimeType: file.type });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const isVeo3 = model.startsWith('veo-3');

  return (
    <div className="bg-slate-800 rounded-lg p-6 space-y-6 shadow-2xl border border-slate-700">
      <fieldset disabled={isGenerating}>
        <div className="space-y-6">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Video Prompt
            </label>
            <textarea
              id="prompt"
              rows={5}
              className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200 resize-none"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A cinematic shot of a majestic lion..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Initial Image (Optional)
            </label>
            <div className="mt-1 flex items-center space-x-4">
              <label htmlFor="file-upload" className="cursor-pointer bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-md transition duration-200">
                {image ? 'Change Image' : 'Upload Image'}
              </label>
              <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
              {image && (
                <button onClick={() => setImage(null)} className="text-sm text-brand-danger hover:underline">Remove</button>
              )}
            </div>
            {image && (
                <div className="mt-4 p-2 border border-slate-600 rounded-md bg-slate-900">
                    <img src={URL.createObjectURL(image.file)} alt="Preview" className="max-h-32 w-auto rounded-md" />
                </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Model</label>
            <div className="flex flex-wrap gap-2">
              <OptionButton value="veo-2.0-generate-001" current={model} setter={setModel}>Veo 2</OptionButton>
              <OptionButton value="veo-3.0-generate-001" current={model} setter={setModel}>Veo 3</OptionButton>
              <OptionButton value="veo-3.0-fast-generate-001" current={model} setter={setModel}>Veo 3 Fast</OptionButton>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
            <div className="flex space-x-2">
              <OptionButton value="16:9" current={aspectRatio} setter={setAspectRatio}>16:9</OptionButton>
              <OptionButton value="9:16" current={aspectRatio} setter={setAspectRatio}>9:16</OptionButton>
            </div>
          </div>

          {isVeo3 && (
            <div className="border-t border-slate-700 pt-6 space-y-6">
              <div>
                <label htmlFor="negative-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                  Negative Prompt (Optional)
                </label>
                <input
                  id="negative-prompt"
                  type="text"
                  className="w-full bg-slate-900 border border-slate-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition duration-200"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="e.g., cartoon, drawing, low quality"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Resolution</label>
                <div className="flex space-x-2">
                  <OptionButton value="720p" current={resolution} setter={setResolution}>720p</OptionButton>
                  <OptionButton value="1080p" current={resolution} setter={setResolution} disabled={aspectRatio !== '16:9'}>1080p</OptionButton>
                </div>
                {aspectRatio !== '16:9' && <p className="text-xs text-slate-400 mt-2">1080p is only available for 16:9 aspect ratio.</p>}
              </div>
            </div>
          )}
        </div>
      </fieldset>
      
      <button
        onClick={onGenerate}
        disabled={isGenerating || !prompt || !apiKey}
        className="w-full bg-brand-primary hover:bg-blue-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg flex items-center justify-center"
      >
        {isGenerating ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Generating...
          </>
        ) : 'Generate Video'}
      </button>
      {!apiKey && (
        <p className="text-center text-xs text-brand-accent mt-2">
          Please set your Gemini API key in the header to enable generation.
        </p>
      )}
    </div>
  );
};