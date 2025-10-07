import React, { useState, useEffect } from 'react';
import { VideoGenerator } from './components/VideoGenerator';
import { validateApiKey } from './services/geminiService';

type KeyValidationStatus = 'idle' | 'checking' | 'valid' | 'invalid';

function App() {
  const [apiKey, setApiKey] = useState<string | null>(() => localStorage.getItem('gemini-api-key'));
  const [keyInput, setKeyInput] = useState<string>('');
  const [isKeyEditing, setIsKeyEditing] = useState<boolean>(!apiKey);
  const [keyValidationStatus, setKeyValidationStatus] = useState<KeyValidationStatus>('idle');

  useEffect(() => {
    if (apiKey) {
      localStorage.setItem('gemini-api-key', apiKey);
      setKeyInput(apiKey);
      setIsKeyEditing(false);
    } else {
      localStorage.removeItem('gemini-api-key');
    }
  }, [apiKey]);

  const handleSaveKey = () => {
    if (keyInput.trim()) {
      setApiKey(keyInput.trim());
      setKeyValidationStatus('idle');
    }
  };
  
  const handleEditKey = () => {
      setKeyInput(apiKey || '');
      setIsKeyEditing(true);
      setKeyValidationStatus('idle');
  }

  const handleClearKey = () => {
      setApiKey(null);
      setKeyInput('');
      setKeyValidationStatus('idle');
      setIsKeyEditing(true);
  }

  const handleCheckKey = async (keyToValidate: string | null) => {
    if (!keyToValidate || !keyToValidate.trim()) {
      setKeyValidationStatus('invalid');
      return;
    }
    setKeyValidationStatus('checking');
    const isValid = await validateApiKey(keyToValidate.trim());
    setKeyValidationStatus(isValid ? 'valid' : 'invalid');
  }

  const handleKeyInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyInput(e.target.value);
    setKeyValidationStatus('idle');
  }

  return (
    <div className="min-h-screen bg-slate-900 text-gray-200 font-sans">
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
               <svg className="w-8 h-8 text-brand-primary" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM10.25 16.5L6.5 12.75L7.91 11.34L10.25 13.68L16.09 7.84L17.5 9.25L10.25 16.5Z" fill="currentColor"/>
                <path d="M16.5 10.5L15 9L10.5 13.5L12 15L16.5 10.5Z" fill="currentColor" fillOpacity="0.5"/>
              </svg>
              <h1 className="text-2xl font-bold text-gray-100 tracking-tight">Veo Video Generator</h1>
            </div>
            <div className="flex items-center gap-2">
              {isKeyEditing ? (
                <>
                  <input
                    type="password"
                    value={keyInput}
                    onChange={handleKeyInputChange}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveKey()}
                    placeholder="Enter Gemini API Key"
                    className="bg-slate-700 border border-slate-600 rounded-md px-2 py-1 text-sm text-gray-200 focus:ring-1 focus:ring-brand-primary focus:border-brand-primary w-48 md:w-64 transition-all"
                    aria-label="Gemini API Key Input"
                  />
                  <button onClick={() => handleCheckKey(keyInput)} disabled={keyValidationStatus === 'checking' || !keyInput.trim()} className="px-3 py-1 text-sm font-medium rounded-md bg-slate-600 hover:bg-slate-500 text-white transition-colors w-16 disabled:opacity-50 disabled:cursor-not-allowed">
                    {keyValidationStatus === 'checking' ? (
                       <svg className="animate-spin h-4 w-4 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                    ) : 'Check'}
                  </button>
                  <button onClick={handleSaveKey} className="px-3 py-1 text-sm font-medium rounded-md bg-brand-primary text-white hover:bg-blue-600 transition-colors">
                    Save
                  </button>
                  <div className="w-16 text-sm text-center">
                    {keyValidationStatus === 'valid' && <p className="text-green-400 font-medium">Valid</p>}
                    {keyValidationStatus === 'invalid' && <p className="text-red-400 font-medium">Invalid</p>}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-sm w-36">
                    {keyValidationStatus === 'checking' && (
                        <div className="flex items-center gap-2 text-slate-400">
                           <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           <span>Checking...</span>
                        </div>
                    )}
                    {keyValidationStatus === 'valid' && (
                        <p className="font-medium flex items-center gap-1.5 text-green-400">
                           <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                           </svg>
                           API Key Valid
                        </p>
                    )}
                    {keyValidationStatus === 'invalid' && (
                        <p className="font-medium flex items-center gap-1.5 text-red-400">
                           <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                           </svg>
                           API Key Invalid
                        </p>
                    )}
                    {keyValidationStatus === 'idle' && (
                        <p className="font-medium flex items-center gap-1.5 text-green-400">
                           <svg className="w-4 h-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                           </svg>
                           API Key Set
                        </p>
                    )}
                  </div>
                   <button onClick={() => handleCheckKey(apiKey)} disabled={keyValidationStatus === 'checking'} className="px-3 py-1 text-sm font-medium rounded-md bg-slate-600 hover:bg-slate-500 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Check
                  </button>
                  <button onClick={handleEditKey} className="px-3 py-1 text-sm font-medium rounded-md bg-slate-600 hover:bg-slate-500 text-white transition-colors">
                    Edit
                  </button>
                   <button onClick={handleClearKey} className="px-3 py-1 text-sm font-medium rounded-md bg-brand-danger hover:bg-red-700 text-white transition-colors">
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <VideoGenerator apiKey={apiKey} />
      </main>
      <footer className="text-center p-4 mt-8 text-slate-500 text-sm">
        <p>Built with React, TypeScript, Tailwind CSS, and the Gemini API.</p>
      </footer>
    </div>
  );
}

export default App;