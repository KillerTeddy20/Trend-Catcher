import React, { useState, useRef, ChangeEvent } from 'react';
import { Mode } from '../types';

interface InputAreaProps {
  onSend: (text: string, mode: Mode, file?: File) => void;
  isLoading: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>(Mode.FAST_SEARCH);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if ((!input.trim() && !selectedFile) || isLoading) return;
    onSend(input, mode, selectedFile || undefined);
    setInput('');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      // Auto-switch to media analysis if media attached, unless already in deep think
      if (mode !== Mode.DEEP_THINK) {
          setMode(Mode.MEDIA_ANALYSIS);
      }
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 p-4 sticky bottom-0 w-full pb-8 sm:pb-4 z-10">
      <div className="max-w-3xl mx-auto space-y-3">
        
        {/* Mode Toggles */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
                onClick={() => setMode(Mode.FAST_SEARCH)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    mode === Mode.FAST_SEARCH ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                Trending Search
            </button>
            <button
                onClick={() => setMode(Mode.DEEP_THINK)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    mode === Mode.DEEP_THINK ? 'bg-indigo-100 text-indigo-700 ring-1 ring-indigo-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                Deep Analysis
            </button>
            <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    selectedFile ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {selectedFile ? 'Media Attached' : 'Analyze Photo/Video'}
            </button>
        </div>

        {/* Input Bar */}
        <div className="relative flex items-end gap-2 bg-gray-50 border border-gray-300 rounded-3xl px-4 py-3 focus-within:ring-2 focus-within:ring-orange-500 focus-within:border-transparent transition-all shadow-sm">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*,video/*"
                onChange={handleFileChange}
            />
            
            <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={selectedFile ? "Ask about this media..." : "Search trends (e.g. 'Viral cafe in Kochi')..."}
                className="w-full bg-transparent border-none focus:ring-0 p-0 resize-none max-h-32 text-gray-800 placeholder-gray-400 leading-6"
                rows={1}
                style={{ minHeight: '1.5rem' }}
            />

            <button
                onClick={handleSend}
                disabled={(!input.trim() && !selectedFile) || isLoading}
                className={`p-2 rounded-full transition-all ${
                    (!input.trim() && !selectedFile) || isLoading
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-orange-500 text-white hover:bg-orange-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                }`}
            >
                {isLoading ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                )}
            </button>
        </div>

        {selectedFile && (
            <div className="flex items-center justify-between text-xs text-gray-500 px-2">
                <span className="truncate max-w-[200px]">Attached: {selectedFile.name}</span>
                <button onClick={() => { setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }} className="text-red-500 hover:text-red-700 font-medium">Remove</button>
            </div>
        )}
      </div>
    </div>
  );
};
