'use client';
import React, { useState, useEffect, useRef } from 'react';
import { knowledgeBase, friendlyResponses } from './KnowledgeBase';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';

function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeQuestion, setActiveQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const chatRef = useRef(null);
  const { t } = useTranslation();

  const [questionIndex, setQuestionIndex] = useState(0);
  const QUESTIONS_PER_PAGE = 4;

  // Separate friendly questions and filter them out of the main questions list
  const friendlyQuestions = Object.keys(friendlyResponses);
  const questions = Object.keys(knowledgeBase).filter(
    (q) => !friendlyQuestions.includes(q)
  );

  useEffect(() => {
    const saved = localStorage.getItem('chat-history');
    if (saved) {
      setMessages(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('chat-history', JSON.stringify(messages));
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setQuestionIndex((prevIndex) => (prevIndex + QUESTIONS_PER_PAGE) % questions.length);
    }, 8000); // 8 seconds

    return () => clearInterval(interval);
  }, [isOpen, questions.length]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setActiveQuestion(null);
    setSearchTerm('');
  };

  const handleQuestionClick = (question) => {
    if (!question.trim()) return;
    setTyping(true);
    setActiveQuestion(question);
    setMessages(prev => [...prev, { type: 'user', text: question }]);

    setTimeout(() => {
      // First check friendlyResponses
      if (friendlyResponses[question]) {
        setMessages(prev => [
          ...prev,
          {
            type: 'bot',
            text: friendlyResponses[question]
          }
        ]);
      } else {
        const response = knowledgeBase[question];
        if (response) {
          setMessages(prev => [
            ...prev,
            {
              type: 'bot',
              text: response.text,
              link: response.link,
              linkText: response.linkText,
            }
          ]);
        } else {
          setMessages(prev => [
            ...prev,
            {
              type: 'bot',
              text: "Thank you for your question! While I don’t have a precise answer at the moment, please submit this inquiry via our Contact page and our team will get back to you promptly.",
              link: 'https://rentprompts.com/about',
              linkText: 'Contact Us'
            }
          ]);
        }
      }
      setTyping(false);
    }, 800);
  };

  const handleSearchSubmit = () => {
    if (!searchTerm.trim()) return;
    const userInput = searchTerm.trim().toLowerCase();

    // Try to match in friendlyQuestions or normal questions
    const matchedKey =
      friendlyQuestions.find(k => k.toLowerCase() === userInput) ||
      questions.find(k => k.toLowerCase() === userInput);

    const finalQuestion = matchedKey || searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1);
    handleQuestionClick(finalQuestion);
    setSearchTerm('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  const handleFeedback = async (feedback, message) => {
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback, message })
      });
    } catch (error) {
      console.error('Feedback error:', error);
    }
  };

  const exportChat = () => {
    const text = messages.map(m => `${m.type === 'user' ? 'You' : 'Bot'}: ${m.text}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'chat-history.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Display matching questions if user types, otherwise rotate questions (excluding friendly)
  let displayedQuestions = [];

  if (searchTerm.trim()) {
    const lowerSearch = searchTerm.toLowerCase();
    displayedQuestions = questions.filter(q => q.toLowerCase().includes(lowerSearch)).slice(0, QUESTIONS_PER_PAGE);
  } else {
    displayedQuestions = questions.slice(questionIndex, questionIndex + QUESTIONS_PER_PAGE);
    if (displayedQuestions.length < QUESTIONS_PER_PAGE) {
      displayedQuestions = displayedQuestions.concat(questions.slice(0, QUESTIONS_PER_PAGE - displayedQuestions.length));
    }
  }

  const renderMessage = (msg, index) => (
    <div key={index} className={`flex items-start gap-2 my-2 ${msg.type === 'bot' ? 'justify-start' : 'justify-end'}`}>
      {msg.type === 'bot' && (
        <img
          src="/logo1.png"
          alt="Bot Logo"
          className="h-8 w-8 object-contain rounded-full"
        />
      )}
      <div className={`rounded-xl px-2 py-2 max-w-xs text-sm shadow-md ${msg.type === 'bot' ? 'bg-white text-gray-800' : 'bg-indigo-600 text-white'}`}>
        <div>
          <ReactMarkdown>{msg.text}</ReactMarkdown>
          {msg.type === 'bot' && msg.link && msg.linkText && (
            <a
              href={msg.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-xs text-white bg-indigo-500 hover:bg-indigo-600 px-2 py-1 rounded transition"
            >
              🔗 {msg.linkText}
            </a>
          )}
        </div>
      </div>
      {msg.type === 'user' && <div className="text-xl">🙋‍♂️</div>}
    </div>
  );

  return (
    <div className="fixed bottom-5 right-5 z-50 text-white">
      {!isOpen && (
        <div className="relative group w-12 h-12">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-indigo-500 to-blue-500 shadow-[inset_0_3px_6px_rgba(255,255,255,0.2),_0_8px_20px_rgba(80,0,200,0.5)] group-hover:scale-110 transition-transform duration-300 ease-out"></div>
          <button
            onClick={handleToggle}
            className="relative z-10 w-full h-full rounded-full bg-gradient-to-tr from-white via-white to-white shadow-[0_4px_10px_rgba(0,0,0,0.3),_inset_0_-4px_8px_rgba(255,255,255,0.5)] transform active:scale-95 focus:outline-none transition-all duration-300 hover:shadow-[0_6px_20px_rgba(0,0,0,2)]"
            aria-label="Open Chat"
          >
            <img
              src="/logo12.png"
              alt="Chat Assistant Logo"
              className="w-10 h-10 mx-auto my-auto object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]"
            />
          </button>
        </div>
      )}

      {isOpen && (
        <div className="rounded-2xl mt-4 bg-gradient-to-br from-indigo-800 to-purple-800 shadow-[0_0_25px_rgba(139,92,246,0.6)] w-[360px] h-[490px] overflow-hidden flex flex-col">
          <div className="px-2 pr-3 py-1 border-b border-indigo-600 flex items-center justify-between h-10">
            <div className="flex items-center gap-0">
              <img src="/logo1.png" alt="RentPrompts Assistant" className="h-10 object-contain" />
              <span className="text-white font-bold text-sm">RentPrompts Assistant</span>
            </div>
            <button
              onClick={() => setMessages([])}
              className="text-xs text-white hover:text-red-500 transition"
              title="Clear chat"
            >
              🧹 {t('Clear')}
            </button>
          </div>

          <div
            ref={chatRef}
            aria-live="polite"
            className="flex-1 px-2 py-2 overflow-y-auto no-scrollbar text-sm space-y-2"
          >
            {messages.length === 0 && !typing && (
              <div className="text-center text-l text-indigo-100 Georgia mt-10 px-5">
                <p className="animate-wave text-4xl">👋</p>{' '}
                <span className='text-lg font-semibold'><p className='text-xl'>Welcome to RentPrompts.</p> 
                 <span className='text-sm font-normal'>I’m here to help you with any questions or information you need. Feel free to ask anything!</span> </span>
              </div>
            )}

            {messages.map(renderMessage)}

            {typing && (
              <div className="flex items-start gap-2 my-2 justify-start">
                <img
                  src="/logo1.png"
                  alt="Bot Logo"
                  className="h-8 w-8 object-contain rounded-full"
                />
                <div className="rounded-xl px-3 py-1 max-w-xs text-sm shadow-md bg-white text-gray-800">
                  {t('Typing')}…
                </div>
              </div>
            )}
          </div>

          <div className="p-2 border-t border-indigo-600">
            <div className="flex flex-wrap gap-2">
              {displayedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleQuestionClick(q)}
                  className="bg-white text-indigo-900 rounded px-2 py-1 text-xs hover:bg-indigo-100"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                placeholder={t('Ask a question…')}
                className="flex-1 p-2 rounded bg-indigo-500 text-white placeholder-indigo-200 text-sm focus:outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={handleSearchSubmit}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-semibold rounded-lg shadow-md hover:from-purple-600 hover:to-indigo-700 transition duration-300"
              >
                {t('Send')}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-1 border-t border-indigo-600 text-xs">
            <button onClick={exportChat} className="text-xs text-white hover:underline">
              📤 {t('Export Chat')}
            </button>
            <button
              onClick={handleToggle}
              className="text-red-400 text-lg hover:text-red-600 focus:outline-none"
              aria-label="Close Chat"
            >
              ❌
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chatbot;