import { useState, useRef, useEffect } from 'react';
import './App.css';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function App() {
  // ── Ingestion State ──
  const [url, setUrl] = useState('');
  const [ingesting, setIngesting] = useState(false);
  const [ingestStatus, setIngestStatus] = useState(null); // { type, message }
  const [ingestedUrls, setIngestedUrls] = useState([]);

  // ── Chat State ──
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // ── Ingestion Handler ──
  const handleIngest = async () => {
    if (!url.trim()) return;

    setIngesting(true);
    setIngestStatus({ type: 'loading', message: 'Scraping and embedding content…' });

    try {
      const res = await fetch(`${API_BASE}/api/rag/ingest/url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setIngestStatus({ type: 'success', message: data.message || 'Ingested successfully!' });
        setIngestedUrls((prev) => [url.trim(), ...prev]);
        setUrl('');
      } else {
        setIngestStatus({ type: 'error', message: data.error || 'Ingestion failed.' });
      }
    } catch (err) {
      setIngestStatus({ type: 'error', message: 'Network error: ' + err.message });
    } finally {
      setIngesting(false);
    }
  };

  // ── Chat Handler ──
  const handleSend = async () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch(`${API_BASE}/api/rag/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();
      const assistantMsg = {
        role: 'assistant',
        content: data.answer || 'Sorry, I could not generate a response.',
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Connection error: ' + err.message },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleHintClick = (text) => {
    setInput(text);
    chatInputRef.current?.focus();
  };

  return (
    <div className="app-container">
      {/* ─── Sidebar: Ingestion Panel ─── */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="brand-icon">🧠</div>
            <span className="brand-title">RAG ChatBot</span>
          </div>
          <p className="brand-subtitle">AI Knowledge Assistant</p>
        </div>

        <div className="ingest-section">
          <div className="section-label">Knowledge Ingestion</div>

          <div className="ingest-card">
            <h3>Add a Web Source</h3>
            <p>Paste any URL to scrape its content, chunk it, and store embeddings for retrieval.</p>

            <div className="url-input-group">
              <input
                id="url-input"
                className="url-input"
                type="url"
                placeholder="https://example.com/article"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleIngest()}
                disabled={ingesting}
              />
              <button
                id="ingest-btn"
                className="ingest-btn"
                onClick={handleIngest}
                disabled={ingesting || !url.trim()}
              >
                {ingesting ? '⏳' : '⚡ Ingest'}
              </button>
            </div>

            {ingestStatus && (
              <div className={`status-message ${ingestStatus.type}`}>
                {ingestStatus.message}
              </div>
            )}
          </div>

          {ingestedUrls.length > 0 && (
            <div className="ingested-list">
              <div className="section-label">Ingested Sources</div>
              {ingestedUrls.map((u, i) => (
                <div className="ingested-item" key={i}>
                  <span className="check-icon">✓</span>
                  <span className="item-url" title={u}>{u}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* ─── Main Chat Area ─── */}
      <main className="chat-area">
        <header className="chat-header">
          <h1 className="chat-header-title">Chat with your Knowledge Base</h1>
          <span className="chat-header-badge">Gemini 3.5 Flash</span>
        </header>

        <div className="messages-container">
          {messages.length === 0 && !isTyping ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h2>Start a Conversation</h2>
              <p>
                Ingest a web URL from the sidebar, then ask questions about its content.
                The AI will retrieve relevant context and generate answers.
              </p>
              <div className="empty-hints">
                <button
                  className="hint-chip"
                  onClick={() => handleHintClick('Summarize the ingested content')}
                >
                  Summarize the content
                </button>
                <button
                  className="hint-chip"
                  onClick={() => handleHintClick('What are the key takeaways?')}
                >
                  Key takeaways
                </button>
                <button
                  className="hint-chip"
                  onClick={() => handleHintClick('Explain the main topic in simple terms')}
                >
                  Explain simply
                </button>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, i) => (
                <div className={`message ${msg.role}`} key={i}>
                  <div className="message-avatar">
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-bubble">
                    {msg.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="message assistant">
                  <div className="message-avatar">🤖</div>
                  <div className="message-bubble">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <textarea
              id="chat-input"
              ref={chatInputRef}
              className="chat-input"
              placeholder="Ask a question about your ingested knowledge…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isTyping}
            />
            <button
              id="send-btn"
              className="send-btn"
              onClick={handleSend}
              disabled={isTyping || !input.trim()}
              title="Send message"
            >
              ➤
            </button>
          </div>
          <p className="input-hint">Press Enter to send · Shift + Enter for new line</p>
        </div>
      </main>
    </div>
  );
}

export default App;
