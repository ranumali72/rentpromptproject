'use client';
import React, { useState, useEffect, useRef, useMemo } from 'react'; // Added useMemo
import Fuse from 'fuse.js'; // Fuse.js ko import karein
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

  const QUESTIONS_PER_PAGE = 4;

  const friendlyQuestionsKeys = Object.keys(friendlyResponses);
  const mainKnowledgeBaseKeys = Object.keys(knowledgeBase).filter(
    (q) => !friendlyQuestionsKeys.includes(q)
  );

  // Helper function to normalize strings (pehle jaisa hi)
  const normalizeString = (str) => {
    if (typeof str !== 'string') return '';
    let normalized = str.toLowerCase();
    normalized = normalized.replace(/[$@#&*]/g, '');
    normalized = normalized.replace(/[?.!,]+$/, '').trim();
    normalized = normalized.trim().replace(/\s+/g, ' ');
    return normalized;
  };

  // Fuse.js ke liye searchable list prepare karna
  const searchableList = useMemo(() => {
    const list = [];

    // Friendly responses ko list mein add karein
    for (const key in friendlyResponses) {
      list.push({
        canonicalKey: key, // Original key, jawab retrieve karne ke liye
        normalizedText: normalizeString(key), // Search iske basis par hoga
        type: 'friendly', // Type of response
        answerText: friendlyResponses[key] // Direct answer text
      });
    }

    // Knowledge base questions ko list mein add karein
    for (const key in knowledgeBase) {
      const entry = knowledgeBase[key];
      // Primary question
      list.push({
        canonicalKey: key,
        normalizedText: normalizeString(key),
        type: 'kb',
        answerData: entry // Poora answer object (text, link, linkText)
      });
      // Alternate questions
      if (entry.alternateQuestions && Array.isArray(entry.alternateQuestions)) {
        entry.alternateQuestions.forEach(altQ => {
          list.push({
            canonicalKey: key, // Alternate question bhi original key ko point karega
            normalizedText: normalizeString(altQ),
            type: 'kb',
            answerData: entry
          });
        });
      }
    }
    return list;
  }, []); // Empty dependency array, yeh list ek baar banegi

  // Fuse instance ko initialize karein
  const fuse = useMemo(() => new Fuse(searchableList, {
    keys: ['normalizedText'], // 'normalizedText' field mein search karega
    includeScore: true,       // Score include karega (0 accha match, 1 bura)
    threshold: 0.4,           // Matching ki strictness (0.0 = exact match, 1.0 = koi bhi match)
                               // 0.3 se 0.4 accha starting point hai. Aap ise adjust kar sakte hain.
    // minMatchCharLength: 2, // Chhote search terms ko ignore karne ke liye (optional)
    // distance: 100, // Match kitni door tak ho sakta hai (advanced option)
  }), [searchableList]);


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

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setSearchTerm('');
  };

  // handleQuestionClick ab seedha canonicalKey lega (agar Fuse se mila hai)
  const handleQuestionClick = (questionText, lookupKey = null) => {
    if (!questionText.trim()) return;
    setTyping(true);

    const keyToUse = lookupKey || normalizeString(questionText); // Agar Fuse se key nahi aayi, toh input ko normalize karo
    setActiveQuestion(keyToUse);

    setMessages(prev => [...prev, { type: 'user', text: questionText }]);

    setTimeout(() => {
      let responseFound = false;
      let botResponse = {
        text: "Thank you for your question! While I don’t have a precise answer at the moment, please submit this inquiry via our Contact page and our team will get back to you promptly.",
        link: 'https://rentprompts.com/aboutus',
        linkText: 'Contact Us'
      };

      // Pehle friendlyResponses mein check karo (original key se)
      if (friendlyResponses.hasOwnProperty(keyToUse)) {
        botResponse = { 
          text: friendlyResponses[keyToUse], 
          link: '', 
          linkText: '' 
        };
        responseFound = true;
      } 
      // Fir knowledgeBase mein check karo (original key se)
      else if (knowledgeBase.hasOwnProperty(keyToUse)) {
        const kbEntry = knowledgeBase[keyToUse];
        botResponse = { 
            text: kbEntry.text, 
            link: kbEntry.link, 
            linkText: kbEntry.linkText 
        };
        responseFound = true;
      }

      setMessages(prev => [
        ...prev,
        {
          type: 'bot',
          text: botResponse.text,
          link: botResponse.link,
          linkText: botResponse.linkText,
        }
      ]);
      setTyping(false);
    }, 800);
  };

  // handleSearchSubmit ab Fuse.js ka istemal karega
  const handleSearchSubmit = () => {
    if (!searchTerm.trim()) return;
    const originalUserInput = searchTerm.trim();
    const normalizedUserInput = normalizeString(originalUserInput);

    if (!normalizedUserInput) {
        setSearchTerm('');
        return;
    }

    const results = fuse.search(normalizedUserInput);
    let resolvedCanonicalKey = null;

    if (results.length > 0) {
      const topResult = results[0];
      // Fuse.js ka threshold option pehle hi filter kar dega,
      // lekin aap score ke basis par aur filter kar sakte hain.
      // Score 0 ke kareeb matlab accha match.
      // if (topResult.score < 0.45) { // Example: threshold se thoda zyada flexible
        resolvedCanonicalKey = topResult.item.canonicalKey;
      // }
    }
    
    // handleQuestionClick ko original user input (display ke liye) aur
    // Fuse se mila hua canonicalKey (jawab dhoondne ke liye) pass karein.
    // Agar Fuse ko koi accha match nahi mila (resolvedCanonicalKey is null),
    // toh handleQuestionClick normalizedUserInput se exact match try karega.
    handleQuestionClick(originalUserInput, resolvedCanonicalKey);
    setSearchTerm('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearchSubmit();
    }
  };

  // Baki functions (handleFeedback, exportChat) waise hi rahenge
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

  let displayedQuestions = [];
  const questionsForSuggestions = mainKnowledgeBaseKeys;

  if (searchTerm.trim()) {
    const normalizedSearch = normalizeString(searchTerm);
    displayedQuestions = questionsForSuggestions
      .filter(q => normalizeString(q).includes(normalizedSearch))
      .slice(0, QUESTIONS_PER_PAGE);
  } else {
    displayedQuestions = questionsForSuggestions.slice(0, QUESTIONS_PER_PAGE);
  }

  const renderMessage = (msg, index) => (
    <div key={index} className={`flex items-start gap-2 my-2 ${msg.type === 'bot' ? 'justify-start' : 'justify-end'}`}>
      {msg.type === 'bot' && (
        <img
          src="/logo1.png"
          alt="Bot Logo"
          className="h-8 w-8 object-contain rounded-full flex-shrink-0"
        />
      )}
      <div className={`rounded-xl px-3 py-2 max-w-[80%] text-sm shadow-md ${msg.type === 'bot' ? 'bg-white text-gray-800' : 'bg-indigo-600 text-white'}`}>
        <ReactMarkdown
            components={{
              a: ({node, ...props}) => <a {...props} target="_blank" rel="noopener noreferrer" />
            }}
          >
            {msg.text}
        </ReactMarkdown>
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
      {msg.type === 'user' && <div className="text-xl self-end flex-shrink-0">🙋‍♂️</div>}
    </div>
  );

  return (
    // JSX structure (UI part) waise hi rahega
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
       <div className="rounded-2xl mt-4 bg-gradient-to-br from-indigo-800 to-purple-800 shadow-[0_0_25px_rgba(139,92,246,0.6)] w-[90vw] max-w-[340px] h-[80vh] max-h-[490px] overflow-hidden flex flex-col">
          <div className="px-2 pr-3 py-1 border-b border-indigo-600 flex items-center justify-between h-10 flex-shrink-0">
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
              <div className="text-center text-indigo-100 Georgia mt-10 px-5">
                <p className="animate-wave text-4xl">👋</p>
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
                  className="h-8 w-8 object-contain rounded-full flex-shrink-0"
                />
                <div className="rounded-xl px-3 py-1 max-w-xs text-sm shadow-md bg-white text-gray-800">
                  {t('Typing')}…
                </div>
              </div>
            )}
          </div>

          <div className="p-2 border-t border-indigo-600 flex-shrink-0">
            <div className="flex flex-wrap gap-1 mb-2">
              {displayedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => {
                    handleQuestionClick(q, q); // Yahan 'q' original primary key hai
                  }}
                  className="bg-white/90 text-indigo-900 rounded-md px-2 py-0.5 text-[11px] hover:bg-indigo-100 transition-colors shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={t('Ask a question…')}
                className="flex-1 p-2 rounded bg-indigo-600 text-white placeholder-indigo-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#e2e1e1]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button
                onClick={handleSearchSubmit}
                className="px-4 py-2 bg-gradient-to-r from-[#5C27FE] to-[#AE48FF] text-white text-xs font-semibold rounded-lg shadow-md hover:from-[#AE48FF] hover:to-[#5C27FE] transition duration-300 focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                
                {t('Send')}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-1 border-t border-indigo-600 text-xs flex-shrink-0">
            <button onClick={exportChat} className="text-white hover:underline">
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