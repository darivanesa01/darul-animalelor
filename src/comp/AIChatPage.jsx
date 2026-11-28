import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  addDoc,
  doc,
  updateDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../firebase';
import { sendChatMessage } from '../services/chatService';
import { useLang } from '../i18n/LanguageContext';
import LanguageSwitcher from '../i18n/LanguageSwitcher';

const TITLE_LENGTH = 25;

const buildTitle = (text) => (text.length > TITLE_LENGTH ? `${text.slice(0, TITLE_LENGTH)}...` : text);

const persistable = (messages) =>
  messages.filter((m) => !m.isError).map(({ role, content }) => ({ role, content }));

const AIChatPage = () => {
  const { lang, ui } = useLang();
  const t = ui.chat;
  const WELCOME_MESSAGE = { role: 'assistant', content: t.welcome };
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && !activeChatId ? [{ role: 'assistant', content: t.welcome }] : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setChatHistory([]);
        setLoadingHistory(false);
      }
    });
    return unsubscribe;
  }, []);

  const fetchHistory = useCallback(async (userId) => {
    setLoadingHistory(true);
    try {
      const q = query(collection(db, 'chats'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      setChatHistory(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error('Failed to load chat history:', error);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) fetchHistory(currentUser.uid);
  }, [currentUser, fetchHistory]);

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSelectChat = async (chatId) => {
    try {
      const snapshot = await getDoc(doc(db, 'chats', chatId));
      if (!snapshot.exists()) return;

      const data = snapshot.data();
      if (data.userId !== currentUser?.uid) return;

      setMessages(data.messages?.length ? data.messages : [WELCOME_MESSAGE]);
      setActiveChatId(chatId);
    } catch (error) {
      console.error('Failed to open chat:', error);
    }
  };

  const saveChat = async (chatId, chatMessages, title) => {
    try {
      if (chatId) {
        await updateDoc(doc(db, 'chats', chatId), { messages: persistable(chatMessages) });
        return chatId;
      }
      const ref = await addDoc(collection(db, 'chats'), {
        userId: currentUser.uid,
        title,
        messages: persistable(chatMessages),
        createdAt: serverTimestamp(),
      });
      setActiveChatId(ref.id);
      fetchHistory(currentUser.uid);
      return ref.id;
    } catch (error) {
      console.error('Failed to save chat:', error);
      return chatId;
    }
  };

  const sendText = async (rawText) => {
    const text = rawText.trim();
    if (!text || !currentUser || isTyping) return;

    const updatedMessages = [...messages, { role: 'user', content: text }];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    const title = buildTitle(text);
    const pendingChatId = saveChat(activeChatId, updatedMessages, title);

    try {
      const reply = await sendChatMessage(updatedMessages, lang);
      const finalMessages = [...updatedMessages, { role: 'assistant', content: reply }];
      setMessages(finalMessages);

      const chatId = await pendingChatId;
      if (chatId) await saveChat(chatId, finalMessages, title);
    } catch (error) {
      setMessages([...updatedMessages, { role: 'assistant', content: error.message, isError: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    sendText(inputValue);
  };

  const isFresh = messages.length === 1;
  const canChat = Boolean(currentUser);

  const closeAnd = (fn) => (...args) => { setSidebarOpen(false); return fn(...args); };

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#F9F8F6] font-sans text-gray-900">
      {sidebarOpen && (
        <button type="button" aria-label={ui.closeMenu} onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/40 md:hidden" />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-col border-r border-gray-200 bg-[#F9F8F6] px-6 py-8 transition-transform md:static md:w-64 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-8">
          <Link to="/" className="flex items-center">
            <img src="/img/logo.png" alt={ui.logoAlt} className="h-14 w-auto object-contain" />
          </Link>
        </div>

        <div className="mb-8 space-y-3">
          <button
            type="button"
            onClick={closeAnd(handleNewChat)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-bold text-gray-700 shadow-sm transition hover:border-[#5C8D38] hover:text-[#5C8D38]"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t.newChat}
          </button>
          <LanguageSwitcher tone="light" />
        </div>

        <div className="flex-1 overflow-y-auto">
          <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-gray-400">{t.history}</h3>
          <ul className="space-y-2">
            {!currentUser ? (
              <li className="px-2 text-xs italic text-amber-700">{t.loginNeeded} <Link to="/login" className="font-semibold underline">{t.loginLink}</Link></li>
            ) : loadingHistory ? (
              <li className="animate-pulse px-2 text-xs italic text-gray-400">{t.loadingHistory}</li>
            ) : chatHistory.map((chat) => (
              <li key={chat.id}>
                <button
                  type="button"
                  onClick={closeAnd(() => handleSelectChat(chat.id))}
                  className={`w-full cursor-pointer truncate rounded-lg p-2 text-left text-sm font-medium transition ${
                    activeChatId === chat.id ? 'bg-[#5C8D38] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:text-customGreen hover:shadow-sm'
                  }`}
                >
                  {chat.title}
                </button>
              </li>
            ))}
            {currentUser && !loadingHistory && chatHistory.length === 0 && (
              <li className="px-2 text-xs italic text-gray-400">{t.noChats}</li>
            )}
          </ul>
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col p-3 md:p-10">
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 md:hidden">
            <button type="button" onClick={() => setSidebarOpen(true)} aria-label={ui.menu} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-gray-50 text-gray-700">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <Link to="/"><img src="/img/logo.png" alt={ui.logoAlt} className="h-9 w-auto" /></Link>
            <span className="w-10" />
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-10">
            {isFresh && (
              <div className="mx-auto mb-4 mt-4 w-full max-w-3xl text-center md:mt-8">
                <h1 className="text-3xl font-extrabold tracking-tight text-[#3A2D46] md:text-5xl">{t.headline}</h1>
                <p className="mt-3 text-gray-500">{t.sub}</p>
                <p className="mb-3 mt-8 text-xs font-bold uppercase tracking-wider text-gray-400">{t.quickTitle}</p>
                <div className="grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  {t.quick.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      disabled={!canChat || isTyping}
                      onClick={() => sendText(q.prompt)}
                      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#5C8D38] hover:bg-green-50/40 hover:text-[#3f6a24] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="text-xl" aria-hidden="true">{q.icon}</span>
                      <span>{q.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl p-4 text-sm leading-relaxed md:max-w-[75%] ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-customGreen text-white shadow-md shadow-customGreen/20'
                    : msg.isError
                      ? 'rounded-bl-sm border border-red-100 bg-red-50 text-red-700'
                      : 'rounded-bl-sm border border-gray-100 bg-gray-50 text-gray-800'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start" role="status" aria-label={t.thinking}>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-gray-100 bg-gray-50 p-4">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '0ms' }}></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '150ms' }}></div>
                  <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-gray-50 bg-white p-4 md:p-6">
            <form onSubmit={handleSendMessage} className="relative mx-auto flex w-full max-w-4xl items-center rounded-2xl border border-gray-300 bg-white p-1.5 shadow-sm transition-shadow focus-within:border-customGreen focus-within:ring-2 focus-within:ring-[#5C8D38]/50">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={!canChat || isTyping}
                maxLength={2000}
                placeholder={canChat ? t.placeholder : t.placeholderLogin}
                aria-label={t.placeholder}
                className="w-full bg-transparent px-4 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                aria-label={t.send}
                disabled={!inputValue.trim() || isTyping || !canChat}
                className="ml-2 mr-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#5C8D38] text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              </button>
            </form>
            <p className="mx-auto mt-3 max-w-4xl text-center text-[11px] leading-snug text-gray-400">{t.disclaimer}</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AIChatPage;
