import React, { useState, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { InputArea } from './components/InputArea';
import { ChatMessage } from './components/ChatMessage';
import { Message, Role, Mode, LocationData } from './types';
import { generateTrendResponse } from './services/geminiService';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: Role.MODEL,
      text: "Namaskaram! 🙏 I'm your Kerala Food Trends Explorer. \n\nAsk me about:\n- 🥘 Viral Mandi/Al-Faham spots\n- ☕ Trending cafes in Fort Kochi\n- 🍩 New dessert spots in Calicut\n- 📸 Upload a food pic to identify it!",
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<LocationData | undefined>(undefined);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Request location on mount for better map grounding
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => console.warn("Location access denied or error:", error)
      );
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
          const result = reader.result as string;
          // Extract the base64 part for Gemini API (remove data:image/png;base64, prefix if needed by service, but here we keep full for display and strip in service if needed)
          resolve(result); 
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSend = async (text: string, mode: Mode, file?: File) => {
    const messageId = uuidv4();
    let imageBase64: string | undefined;
    let videoBase64: string | undefined;
    let apiMediaBase64: string | undefined; // Stripped base64 for API
    let mimeType: string | undefined;

    if (file) {
      const base64Full = await fileToBase64(file);
      apiMediaBase64 = base64Full.split(',')[1];
      mimeType = file.type;

      if (file.type.startsWith('image/')) {
        imageBase64 = base64Full;
      } else if (file.type.startsWith('video/')) {
        videoBase64 = base64Full; // Just storing for local preview if needed, typically video preview needs URL
      }
    }

    const newUserMessage: Message = {
      id: messageId,
      role: Role.USER,
      text,
      image: imageBase64,
      video: videoBase64,
    };

    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);

    // Create a placeholder for the bot response
    const botMessageId = uuidv4();
    setMessages(prev => [...prev, { id: botMessageId, role: Role.MODEL, text: '', isLoading: true }]);

    try {
      const result = await generateTrendResponse(text, mode, location, apiMediaBase64, mimeType);
      
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, text: result.text, groundingChunks: result.groundingChunks, isLoading: false }
          : msg
      ));

    } catch (error) {
      setMessages(prev => prev.map(msg => 
        msg.id === botMessageId 
          ? { ...msg, text: "Something went wrong. Please check your connection.", isLoading: false }
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md sticky top-0 z-20 border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <div>
                    <h1 className="text-lg font-bold text-gray-900 leading-tight">Kerala Food Explorer</h1>
                    <p className="text-xs text-gray-500 font-medium">Powered by Gemini 2.5 & 3 Pro</p>
                </div>
            </div>
            
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
        <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-end">
          {messages.map(msg => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <InputArea onSend={handleSend} isLoading={isLoading} />
    </div>
  );
};

export default App;
