import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Send, Bot, User, RefreshCw, TrendingDown,
  Hotel, Utensils, MapPin, CheckCircle2, ArrowRight, Shield,
  Car, Train
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const SUGGESTION_CHIPS = [
  "How can I reduce my trip cost?",
  "Change hotel to cheaper.",
  "Add more beaches.",
  "Remove nightlife.",
  "Plan for family.",
  "Make the trip ₹15,000.",
  "What is the best transport?"
];

// Simple markdown renderer
const renderText = (text) => {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return <div key={i} style={{ fontWeight: 800, margin: '6px 0 2px 0' }}>{line.slice(2, -2)}</div>;
    }
    if (line.startsWith('• ') || line.startsWith('- ')) {
      return <div key={i} style={{ paddingLeft: 12, marginBottom: 4, color: 'var(--text-secondary)' }}>• {line.slice(2)}</div>;
    }
    if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ')) {
      return <div key={i} style={{ paddingLeft: 8, marginBottom: 4, color: 'var(--text-secondary)' }}>{line}</div>;
    }
    if (line === '') return <div key={i} style={{ height: 6 }} />;
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <div key={i} style={{ marginBottom: 4, lineHeight: 1.7 }}>
        {parts.map((part, j) => j % 2 === 1 ? <strong key={j} style={{ color: 'var(--text-primary)' }}>{part}</strong> : part)}
      </div>
    );
  });
};

export default function AIAdvisor() {
  const {
    researchParams,
    researchData,
    selectedTransport,
    selectedHotel,
    selectedLocalTransport,
    selectedFoodTier,
    budgetCalculations,
    applyAiAdvice
  } = useApp();

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'ai',
      text: `👋 Hi! I'm your **TripMate AI Assistant**.\n\nI have active research on your **${researchParams.from} ➔ ${researchParams.destination}** trip.\n\nAsk me anything! For example:\n• "Change hotel to cheaper"\n• "Make the trip ₹15,000"\n• "Add more beaches"\n• "Remove nightlife"\n• "Plan for family"\n\nI will directly update your options and recalculate your budget in real time! ✨`
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    const userMsg = { id: Date.now(), role: 'user', text: msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    await new Promise(r => setTimeout(r, 700 + Math.random() * 500));

    // Dynamic AI advice execution
    const aiResponse = applyAiAdvice(msg);

    setMessages(prev => [
      ...prev,
      {
        id: Date.now() + 1,
        role: 'ai',
        text: aiResponse
      }
    ]);
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1160 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', background: 'var(--primary-light)', borderRadius: 999, fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>
            <Sparkles size={13} /> Interactive AI Advisor
          </div>
          <h1 style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 26, fontWeight: 800, margin: '0 0 4px 0' }}>
            AI Travel Advisor & Live Planner ✨
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: 0 }}>
            Chat with AI to dynamically modify hotels, transport, itineraries, and adjust your budget in real time.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/research" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            View Full Research <ArrowRight size={14} />
          </Link>
          <button
            onClick={() => setMessages([{ id: Date.now(), role: 'ai', text: "Chat refreshed! How would you like to optimize your travel plan today? 🌟" }])}
            className="btn btn-secondary btn-sm"
          >
            <RefreshCw size={14} /> Reset Chat
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Chat Column */}
        <div>
          {/* Quick Prompts Chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {SUGGESTION_CHIPS.map(chip => (
              <button
                key={chip}
                onClick={() => sendMessage(chip)}
                disabled={loading}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--primary)';
                  e.currentTarget.style.color = 'var(--primary)';
                  e.currentTarget.style.background = 'var(--primary-light)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  e.currentTarget.style.background = 'var(--bg-card)';
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Window */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 18 }}>
            <div style={{ height: 480, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {messages.map(msg => (
                <div key={msg.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: msg.role === 'ai' ? 'var(--primary-light)' : 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: msg.role === 'ai' ? 'var(--primary)' : 'white'
                  }}>
                    {msg.role === 'ai' ? <Sparkles size={16} /> : <User size={16} />}
                  </div>

                  <div style={{
                    maxWidth: '78%',
                    padding: '12px 16px',
                    borderRadius: 14,
                    fontSize: 13,
                    lineHeight: 1.7,
                    background: msg.role === 'ai' ? 'var(--bg-surface)' : 'var(--primary)',
                    color: msg.role === 'ai' ? 'var(--text-primary)' : 'white',
                    border: msg.role === 'ai' ? '1px solid var(--border)' : 'none'
                  }}>
                    {msg.role === 'ai' ? renderText(msg.text) : msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                    <Sparkles size={16} />
                  </div>
                  <div style={{ padding: '12px 18px', borderRadius: 14, background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                    <span>Updating plan parameters & recalculating budget...</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', animation: 'pulse 1.2s ease-in-out infinite', animationDelay: `${i * 0.2}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, background: 'var(--bg)' }}>
              <input
                className="form-control"
                style={{ flex: 1, borderRadius: 999, padding: '10px 18px' }}
                placeholder="Ask e.g. 'Make the trip ₹15,000' or 'Change hotel to cheaper'..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="btn btn-primary"
                style={{ borderRadius: '50%', width: 42, height: 42, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Live Dynamic Plan Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Active Trip Box */}
          <div className="card" style={{ padding: 18, borderTop: '3px solid var(--primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>
              <Sparkles size={14} /> LIVE PLAN STATE
            </div>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}>
              {researchParams.from} ➔ {researchParams.destination}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
              {researchParams.durationDays} Days · {researchParams.travelers} Travelers
            </div>

            <div style={{ padding: '10px 12px', background: 'var(--bg)', borderRadius: 10, marginBottom: 10, fontSize: 12 }}>
              <div style={{ color: 'var(--text-muted)' }}>Live Recommended Budget:</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans'", fontSize: 22, fontWeight: 800, color: 'var(--primary)' }}>
                ₹{budgetCalculations?.recommendedTotal.toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: 11, color: budgetCalculations?.remainingBudget >= 0 ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
                {budgetCalculations?.remainingBudget >= 0 ? `Under target by ₹${budgetCalculations?.remainingBudget.toLocaleString('en-IN')}` : `Exceeds by ₹${Math.abs(budgetCalculations?.remainingBudget).toLocaleString('en-IN')}`}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Stay:</span>
                <strong>{selectedHotel?.name?.slice(0, 16)}...</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Transport:</span>
                <strong>{selectedTransport?.type} ({selectedTransport?.provider?.split(' ')[0]})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Local:</span>
                <strong>{selectedLocalTransport?.type?.split(' ')[0]}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Dining:</span>
                <strong>{selectedFoodTier} Tier</strong>
              </div>
            </div>

            <Link
              to="/research"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', marginTop: 14, textAlign: 'center', textDecoration: 'none', display: 'block' }}
            >
              Open Research Dashboard
            </Link>
          </div>

          {/* Quick Saving Tips */}
          <div className="card" style={{ padding: 18 }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: 14, fontWeight: 700 }}>💡 AI Instant Optimizations</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
              <div style={{ padding: '8px 10px', background: 'rgba(16, 185, 129, 0.08)', borderRadius: 8, border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <strong>Scooter vs Cab:</strong> Save ₹3,100 on local transit in Goa.
              </div>
              <div style={{ padding: '8px 10px', background: 'rgba(59, 130, 246, 0.08)', borderRadius: 8, border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                <strong>Train vs Flight:</strong> Save ₹8,000+ for 2 travelers.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
