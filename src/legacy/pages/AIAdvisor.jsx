import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Send, Bot, User, RefreshCw,
  Hotel, Utensils, MapPin, CheckCircle2, ArrowRight,
  Car, Train, Plane, Compass, Lightbulb, Wallet
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const SUGGESTION_CHIPS = [
  "How can I reduce my trip cost?",
  "Change hotel to cheaper",
  "Add more beaches & scenic spots",
  "Remove nightlife activities",
  "Optimize plan for family",
  "Cap the total budget at ₹15,000",
  "What is the best transport option?"
];

// Simple markdown renderer
const renderText = (text) => {
  return text.split('\n').map((line, i) => {
    if (line.startsWith('**') && line.endsWith('**')) {
      return (
        <div key={i} style={{ fontWeight: 800, fontFamily: 'var(--font-display)', margin: '8px 0 3px 0', color: 'var(--ink)' }}>
          {line.slice(2, -2)}
        </div>
      );
    }
    if (line.startsWith('• ') || line.startsWith('- ')) {
      return (
        <div key={i} style={{ paddingLeft: 12, marginBottom: 4, color: 'var(--text-muted)' }}>
          • {line.slice(2)}
        </div>
      );
    }
    if (/^\d+\.\s/.test(line)) {
      return (
        <div key={i} style={{ paddingLeft: 10, marginBottom: 4, color: 'var(--text-muted)' }}>
          {line}
        </div>
      );
    }
    if (line === '') return <div key={i} style={{ height: 6 }} />;
    const parts = line.split(/\*\*(.*?)\*\*/g);
    return (
      <div key={i} style={{ marginBottom: 4, lineHeight: 1.7 }}>
        {parts.map((part, j) => j % 2 === 1 ? <strong key={j} style={{ color: 'var(--ink)' }}>{part}</strong> : part)}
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
      text: `Welcome aboard! I am your **TripMate AI Co-Pilot**.\n\nI have synchronized telemetry for your **${researchParams.from} ➔ ${researchParams.destination}** journey (${researchParams.durationDays} Days, ${researchParams.travelers} Travelers).\n\nYou can command adjustments in real time:\n• "Change hotel to cheaper"\n• "Cap the budget at ₹15,000"\n• "Optimize transit for speed"\n• "Add cultural landmarks"\n\nI will instantly recalibrate your itinerary inventory and budget ledger.`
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

    await new Promise(r => setTimeout(r, 650 + Math.random() * 400));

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

  const remaining = budgetCalculations?.remainingBudget ?? 0;
  const isOverBudget = remaining < 0;

  return (
    <div className="page-content" style={{ paddingTop: 'calc(var(--header-height) + 24px)', maxWidth: 1180 }}>
      {/* Header */}
      <PageHeader
        eyebrow="AI DISPATCH & CO-PILOT"
        title="AI Travel Advisor"
        subtitle="Live conversational optimization of routes, lodging, dining, and ledger allocation"
        actions={
          <>
            <Link to="/research" style={{ textDecoration: 'none' }}>
              <Button variant="secondary" icon={ArrowRight}>
                View Full Research
              </Button>
            </Link>
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={() => setMessages([{
                id: Date.now(),
                role: 'ai',
                text: `Session re-initialized for **${researchParams.from} ➔ ${researchParams.destination}**. How would you like to tune your itinerary or expenditure parameters today?`
              }])}
            >
              Reset Session
            </Button>
          </>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, alignItems: 'start' }}>
        {/* Left Column: Chat Console */}
        <div style={{ minWidth: 0, flex: 1 }}>
          {/* Quick Prompts Chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            {SUGGESTION_CHIPS.map(chip => (
              <button
                key={chip}
                onClick={() => sendMessage(chip)}
                disabled={loading}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: 12,
                  fontFamily: 'var(--font-mono)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  minHeight: 34
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--accent-teal)';
                  e.currentTarget.style.color = 'var(--accent-teal)';
                  e.currentTarget.style.background = 'var(--soft-teal)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.color = 'var(--text-muted)';
                  e.currentTarget.style.background = 'var(--bg-surface)';
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Window Card */}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {/* Console header */}
            <div style={{
              padding: '14px 20px',
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg-card-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--accent-teal)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF'
                }}>
                  <Sparkles size={14} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>TripMate Gemini Copilot</div>
                  <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--accent-teal)' }}>ACTIVE TELEMETRY SYNC</div>
                </div>
              </div>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                padding: '3px 8px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--soft-teal)',
                color: 'var(--accent-teal)',
                fontWeight: 700
              }}>
                MODEL 2.5
              </span>
            </div>

            {/* Message log */}
            <div style={{ height: 480, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'flex-start',
                    flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
                  }}
                >
                  <div style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-pill)',
                    background: msg.role === 'ai' ? 'var(--soft-teal)' : 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: msg.role === 'ai' ? 'var(--accent-teal)' : '#FFFFFF'
                  }}>
                    {msg.role === 'ai' ? <Sparkles size={16} /> : <User size={16} />}
                  </div>

                  <div style={{
                    maxWidth: '82%',
                    padding: '14px 18px',
                    borderRadius: 16,
                    fontSize: 13,
                    lineHeight: 1.7,
                    background: msg.role === 'ai' ? 'var(--bg-surface)' : 'var(--ink)',
                    color: msg.role === 'ai' ? 'var(--ink)' : '#FFFFFF',
                    border: msg.role === 'ai' ? '1px solid var(--border)' : 'none',
                    boxShadow: msg.role === 'ai' ? 'var(--shadow-sm)' : 'none'
                  }}>
                    {msg.role === 'ai' ? renderText(msg.text) : msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--soft-teal)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-teal)'
                  }}>
                    <Sparkles size={16} />
                  </div>
                  <div style={{
                    padding: '12px 18px',
                    borderRadius: 16,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 12,
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)'
                  }}>
                    <span>Recalculating itinerary parameters & budget rates...</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {[0, 1, 2].map(i => (
                        <div
                          key={i}
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: 'var(--accent-teal)',
                            animation: 'pulse 1.2s ease-in-out infinite',
                            animationDelay: `${i * 0.2}s`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <div style={{
              padding: '14px 16px',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              gap: 10,
              background: 'var(--bg-surface)'
            }}>
              <input
                className="input-field"
                style={{
                  flex: 1,
                  borderRadius: 'var(--radius-pill)',
                  padding: '10px 18px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-card-dark)',
                  color: 'var(--ink)'
                }}
                placeholder="Ask e.g. 'Cap total at ₹15,000' or 'Change hotel to cheaper'..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                style={{
                  borderRadius: 'var(--radius-pill)',
                  width: 44,
                  height: 44,
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  background: 'var(--accent-teal)',
                  color: '#FFFFFF',
                  border: 'none',
                  cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                  opacity: loading || !input.trim() ? 0.6 : 1,
                  transition: 'transform 0.15s ease'
                }}
                onMouseEnter={e => { if (!loading && input.trim()) e.currentTarget.style.transform = 'scale(1.05)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </Card>
        </div>

        {/* Right Column: Live Dynamic Plan Boarding Pass */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%', maxWidth: 360 }}>
          {/* Active Boarding Pass Card */}
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            <div className="legacy-on-dark" style={{
              background: 'var(--accent-dark-teal)',
              color: '#FFFFFF',
              padding: '18px 20px',
              borderBottom: '1px dashed rgba(255,255,255,0.2)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.08em', color: 'var(--accent-teal-mid)', textTransform: 'uppercase' }}>
                  TELEMETRY DISPATCH
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, padding: '2px 8px', borderRadius: 'var(--radius-pill)', background: 'rgba(255,255,255,0.1)' }}>
                  LIVE STATE
                </span>
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{researchParams.from}</span>
                <ArrowRight size={16} color="var(--saffron)" />
                <span>{researchParams.destination}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--dark-section-body)', fontFamily: 'var(--font-mono)', marginTop: 4 }}>
                {researchParams.durationDays} Days · {researchParams.travelers} Travelers
              </div>
            </div>

            <div style={{ padding: '20px' }}>
              {/* Budget Ledger Box */}
              <div style={{
                padding: '14px 16px',
                background: 'var(--bg-card-dark)',
                borderRadius: 'var(--radius)',
                border: '1px solid var(--border)',
                marginBottom: 16
              }}>
                <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  LIVE RECOMMENDED EXPENDITURE
                </div>
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 26,
                  fontWeight: 800,
                  color: 'var(--accent-teal)',
                  fontVariantNumeric: 'tabular-nums',
                  marginTop: 2
                }}>
                  ₹{budgetCalculations?.recommendedTotal ? budgetCalculations.recommendedTotal.toLocaleString('en-IN') : '0'}
                </div>
                <div style={{
                  fontSize: 11,
                  fontFamily: 'var(--font-mono)',
                  color: isOverBudget ? 'var(--saffron-text)' : 'var(--accent-teal)',
                  fontWeight: 700,
                  marginTop: 4
                }}>
                  {isOverBudget
                    ? `Exceeds target by ₹${Math.abs(remaining).toLocaleString('en-IN')}`
                    : `Under target by ₹${remaining.toLocaleString('en-IN')}`}
                </div>
              </div>

              {/* Selections ledger */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, borderBottom: '1px solid var(--border)', paddingBottom: 16, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Hotel size={14} /> Lodging:
                  </span>
                  <strong style={{ color: 'var(--ink)' }}>{selectedHotel?.name ? selectedHotel.name.slice(0, 16) + '...' : 'Default'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Plane size={14} /> Transit:
                  </span>
                  <strong style={{ color: 'var(--ink)' }}>{selectedTransport?.type || 'Transit'} ({selectedTransport?.provider?.split(' ')[0] || 'Standard'})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Car size={14} /> Local:
                  </span>
                  <strong style={{ color: 'var(--ink)' }}>{selectedLocalTransport?.type?.split(' ')[0] || 'Auto / Cab'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Utensils size={14} /> Dining:
                  </span>
                  <strong style={{ color: 'var(--ink)' }}>{selectedFoodTier} Tier</strong>
                </div>
              </div>

              <Link to="/research" style={{ textDecoration: 'none', display: 'block' }}>
                <Button variant="dark" style={{ width: '100%', justifyContent: 'center' }} icon={ArrowRight}>
                  Open Research Ledger
                </Button>
              </Link>
            </div>
          </Card>

          {/* Quick Saving Opportunities */}
          <Card style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Lightbulb size={16} color="var(--accent-teal)" />
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>
                Ledger Optimizations
              </h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
              <div style={{
                padding: '10px 12px',
                background: 'var(--soft-teal)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(14, 107, 92, 0.15)',
                color: 'var(--accent-dark-teal)'
              }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>Auto-rickshaw vs Private Cab</div>
                <div>Save ₹1,800+ on city transfers in {researchParams.destination}.</div>
              </div>
              <div style={{
                padding: '10px 12px',
                background: 'var(--soft-saffron)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(232, 150, 30, 0.2)',
                color: 'var(--saffron-text)'
              }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>Express Train vs Flight</div>
                <div>Save ₹8,000+ for {researchParams.travelers} travelers on select routes.</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

