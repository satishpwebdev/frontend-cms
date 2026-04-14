import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { chatWithAI } from '../../utils/ai';
import { usageApi, chatApi } from '../../utils/apiClient';
import { useStore } from '../../store/useStore';
import { getPlanById } from '../../config/plans';

function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-slate-200">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800">
        <span className="text-xs text-slate-400 font-mono">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          {copied ? (
            <>
              <svg className="h-3.5 w-3.5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
      <pre className="bg-slate-900 p-4 overflow-x-auto">
        <code className={`language-${language || 'text'} text-sm text-slate-200 font-mono`}>{code}</code>
      </pre>
    </div>
  );
}

function MarkdownContent({ content }) {
  return (
    <ReactMarkdown
      components={{
        code({ className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const code = String(children).replace(/\n$/, '');
          if (match) {
            return <CodeBlock code={code} language={match[1]} />;
          }
          return (
            <code className="px-1.5 py-0.5 bg-slate-100 text-indigo-600 rounded text-xs font-mono" {...props}>
              {children}
            </code>
          );
        },
        p({ children }) {
          return <p className="mb-2 last:mb-0">{children}</p>;
        },
        ul({ children }) {
          return <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>;
        },
        li({ children }) {
          return <li className="text-sm">{children}</li>;
        },
        strong({ children }) {
          return <strong className="font-semibold text-slate-900 dark:text-slate-100">{children}</strong>;
        },
        em({ children }) {
          return <em className="italic">{children}</em>;
        },
        h1({ children }) {
          return <h1 className="text-lg font-bold mb-2">{children}</h1>;
        },
        h2({ children }) {
          return <h2 className="text-base font-bold mb-2">{children}</h2>;
        },
        h3({ children }) {
          return <h3 className="text-sm font-semibold mb-1">{children}</h3>;
        },
        blockquote({ children }) {
          return (
            <blockquote className="border-l-4 border-indigo-300 pl-3 py-1 mb-2 text-slate-600 italic">
              {children}
            </blockquote>
          );
        },
        a({ href, children }) {
          return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">
              {children}
            </a>
          );
        },
        hr() {
          return <hr className="my-3 border-slate-200" />;
        },
        table({ children }) {
          return (
            <div className="overflow-x-auto my-3">
              <table className="min-w-full text-sm border border-slate-200 rounded-lg">{children}</table>
            </div>
          );
        },
        th({ children }) {
          return <th className="px-3 py-2 bg-slate-100 font-semibold text-left border-b">{children}</th>;
        },
        td({ children }) {
          return <td className="px-3 py-2 border-b">{children}</td>;
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

export default function AIChat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const [histories, setHistories] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(typeof window !== 'undefined' && window.innerWidth >= 1024);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const addToast = useStore((s) => s.addToast);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const loadHistories = useCallback(async () => {
    try {
      console.log('Loading chat histories...');
      const res = await chatApi.getHistories();
      console.log('Chat histories response:', res.data);
      setHistories(res.data.histories);
    } catch (err) {
      console.error('Failed to load histories:', err);
    }
  }, []);

  const loadChat = useCallback(async (chatId) => {
    try {
      const res = await chatApi.getMessages(chatId);
      setMessages(res.data.messages.map(m => ({ role: m.role, content: m.content })));
      setActiveChatId(chatId);
      setSidebarOpen(false);
    } catch {
      addToast('error', 'Failed to load chat');
    }
  }, [addToast]);

  const startNewChat = useCallback(() => {
    setMessages([]);
    setActiveChatId(null);
    setSidebarOpen(false);
  }, []);

  const deleteChat = useCallback(async (e, chatId) => {
    e.stopPropagation();
    if (!confirm('Delete this chat?')) return;
    try {
      await chatApi.deleteChat(chatId);
      if (activeChatId === chatId) startNewChat();
      loadHistories();
      addToast('success', 'Chat deleted');
    } catch {
      addToast('error', 'Failed to delete chat');
    }
  }, [activeChatId, addToast, loadHistories, startNewChat]);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('accessToken');
      console.log('AIChat mounted, token exists:', !!token);
      if (token) {
        await loadHistories();
        usageApi.getStatus().then((res) => {
          if (res.data.limits.aiCalls !== -1 && res.data.usage.aiCalls >= res.data.limits.aiCalls) {
            setLimitReached(true);
          }
        }).catch(() => {});
      }
    };
    init();
  }, [loadHistories]);

  const handleSend = async () => {
    if (!input.trim() || loading || limitReached) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    const newMessages = [...messages, { role: 'user', content: userMessage }];
    setMessages(newMessages);

    const result = await chatWithAI(newMessages.map(({ role, content }) => ({ role, content })));

    if (result.success) {
      setMessages((prev) => [...prev, { role: 'assistant', content: result.content }]);
      
      const allMessages = [...newMessages, { role: 'assistant', content: result.content }];
      
      if (activeChatId) {
        await chatApi.addMessage(activeChatId, 'assistant', result.content);
      } else {
        const title = userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : '');
        try {
          const res = await chatApi.createChat(title, allMessages);
          setActiveChatId(res.data.chat.id);
          loadHistories();
        } catch (err) {
          console.error('Failed to save chat:', err);
        }
      }

      usageApi.track('aiCalls', 1).then((res) => {
        if (!res.data.allowed) {
          setLimitReached(true);
          addToast('warning', 'AI usage limit reached! Upgrade to Pro for more.');
        }
      }).catch(() => {});
    } else {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${result.error}`, isError: true }]);
    }

    setLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setActiveChatId(null);
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-[calc(100vh-57px)]">
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition md:hidden"
            >
              <svg className="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="h-9 w-9 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
              <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">AI Assistant</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">Ask anything — coding, writing, analysis, and more</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition self-start sm:self-auto"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear Chat
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 sm:px-6">
        {limitReached && (
          <div className="mx-4 sm:mx-0 mt-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <p className="text-sm text-amber-800 dark:text-amber-200 text-center">
              AI usage limit reached.{' '}
              <Link to="/settings" className="font-medium underline">Upgrade to Pro</Link> for {getPlanById('pro').features[2]}.
            </p>
          </div>
        )}
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4 sm:px-6">
            <div className="h-14 w-14 sm:h-16 sm:w-16 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mb-4">
              <svg className="h-7 w-7 sm:h-8 sm:w-8 text-violet-500 dark:text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">How can I help you?</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center max-w-md">
              Ask me anything — from coding questions to creative writing, math problems to general knowledge.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6 max-w-lg w-full">
              {[
                'Explain how React hooks work',
                'Write a Python script to parse CSV',
                'What are the best practices for SEO?',
                'Help me plan a project timeline',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion);
                    inputRef.current?.focus();
                  }}
                  className="text-left px-4 py-2.5 text-sm text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-violet-300 dark:hover:border-violet-700 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-md'
                    : msg.isError
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-bl-md'
                      : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-bl-md shadow-sm'
                }`}>
                  {msg.role === 'assistant' ? (
                    <div className="text-sm prose prose-sm max-w-none prose-p:mb-2 prose-p:last:mb-0 prose-ul:mb-2 prose-ol:mb-2 prose-li:text-sm dark:prose-invert">
                      <MarkdownContent content={msg.content} />
                    </div>
                  ) : (
                    <div className="text-sm whitespace-pre-wrap break-words">{msg.content}</div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 py-4 shrink-0">
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            rows={1}
            disabled={loading}
            className="flex-1 min-w-0 px-3 sm:px-4 py-2.5 text-sm border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none disabled:opacity-50 transition bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            style={{ minHeight: '42px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="shrink-0 p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mt-2 hidden sm:block">Press Enter to send, Shift+Enter for new line</p>
      </div>
</div>

    <div className={`fixed lg:relative inset-y-0 right-0 z-30 ${sidebarOpen ? 'w-64' : 'w-0'} lg:w-64 transition-all duration-200 overflow-hidden bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col`}>
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Chat History</span>
      </div>
      <div className="p-3 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={startNewChat}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {histories.length === 0 ? (
          <p className="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">No chat history</p>
        ) : (
          <div className="p-2 space-y-1">
            {histories.map((chat) => (
              <div
                key={chat.id}
                onClick={() => loadChat(chat.id)}
                className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition ${
                  activeChatId === chat.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <span className="flex-1 text-xs truncate">{chat.title}</span>
                <button
                  onClick={(e) => deleteChat(e, chat.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition"
                >
                  <svg className="h-3 w-3 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </div>
  );
}
