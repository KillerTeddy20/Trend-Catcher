import React from 'react';
import { Message, Role, GroundingChunk } from '../types';
import ReactMarkdown from 'react-markdown';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  const renderGroundingSource = (chunk: GroundingChunk, index: number) => {
    if (chunk.web) {
      return (
        <a
          key={`web-${index}`}
          href={chunk.web.uri}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full hover:bg-blue-100 transition-colors border border-blue-200"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
          <span className="truncate max-w-[150px]">{chunk.web.title}</span>
        </a>
      );
    }
    if (chunk.maps) {
      return (
        <a
          key={`map-${index}`}
          href={chunk.maps.uri}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full hover:bg-green-100 transition-colors border border-green-200"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <span className="truncate max-w-[150px]">{chunk.maps.title}</span>
        </a>
      );
    }
    return null;
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div
        className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 sm:p-5 shadow-sm ${
          isUser
            ? 'bg-orange-500 text-white rounded-br-none'
            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
        }`}
      >
        {/* Media Preview */}
        {(message.image || message.video) && (
          <div className="mb-3 rounded-lg overflow-hidden border border-white/20">
             {message.image && <img src={message.image} alt="User upload" className="max-h-64 object-cover w-full" />}
             {message.video && <div className="bg-black/80 text-white p-4 text-center text-sm flex items-center justify-center gap-2 h-32"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg> Video Attached</div>}
          </div>
        )}

        {/* Text Content */}
        <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : 'text-gray-800'}`}>
          {message.isLoading ? (
            <div className="flex items-center space-x-2 h-6">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          ) : (
            <ReactMarkdown>{message.text}</ReactMarkdown>
          )}
        </div>

        {/* Grounding Sources (Only for Model) */}
        {!isUser && message.groundingChunks && message.groundingChunks.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-100">
            <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-2">Sources & Locations</p>
            <div className="flex flex-wrap gap-2">
              {message.groundingChunks.map((chunk, idx) => renderGroundingSource(chunk, idx))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
