import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiUrl } from '../../lib/api';

const prompts = ['How does a SIP work?', 'What is an emergency fund?', 'What does NAV mean?'];

export default function AskGenie() {
  const { session } = useAuth();
  return <Tutor key={session?.user?.id || 'guest'} token={session?.access_token} />;
}

function Tutor({ token }) {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('checking');
  const log = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(apiUrl('/api/ai/status'), { signal: controller.signal })
      .then(res => res.json())
      .then(data => setStatus(data.isConfigured ? 'ready' : 'unconfigured'))
      .catch(() => { if (!controller.signal.aborted) setStatus('offline'); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function ask(event) {
    event.preventDefault();
    const message = question.trim();
    if (!message || busy || !token || status !== 'ready') return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/ai/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify({ message, history: messages.slice(-8) }),
        signal: AbortSignal.timeout(55000),
      });
      const data = await res.json();
      if (res.status === 401) return setError('Please sign in again to continue.');
      if (data.status === 'unconfigured') return setStatus('unconfigured');
      if (!res.ok || !data.reply) throw new Error();
      setMessages([...messages, { role: 'user', content: message }, { role: 'assistant', content: data.reply }]);
      setQuestion('');
    } catch {
      setError('Could not get an answer. Please try again or check the connection.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl bg-navy-900 p-5 text-white sm:p-6" aria-labelledby="tutor-heading">
      <div className="flex items-center gap-2">
        <Sparkles size={20} className="text-genie-300" />
        <h2 id="tutor-heading" className="text-lg font-bold">Ask WealthGenie</h2>
        {!!messages.length && <button disabled={busy} onClick={() => { setMessages([]); setError(''); setQuestion(''); }} className="ml-auto text-xs underline">Clear chat</button>}
      </div>
      <p className="mt-1 text-sm text-slate-300">Learn about money in plain English. For education only.</p>
      {status !== 'ready' || !token ? (
        <p role="status" className="mt-3 text-sm text-amber-200">
          {status === 'checking' ? 'Checking tutor availability…' :
           status === 'unconfigured' ? 'The tutor needs a Gemini API key on the server. You can still explore lessons in Learn.' :
           status === 'offline' ? 'The tutor is offline. Refresh to reconnect.' : 'Sign in to ask a question.'}
        </p>
      ) : (
        <>
          <div ref={log} role="log" aria-label="Tutor conversation" className="mt-4 max-h-80 space-y-3 overflow-y-auto">
            {messages.map((turn, i) => (
              <div key={i} className={'whitespace-pre-wrap break-words rounded-xl p-3 text-sm ' + (turn.role === 'user' ? 'ml-8 bg-genie-600' : 'mr-4 bg-white/10')}>
                <strong className="block text-xs mb-1">{turn.role === 'user' ? 'You' : 'WealthGenie'}</strong>
                {turn.content}
              </div>
            ))}
          </div>
          {!messages.length && <div className="flex flex-wrap gap-2">
            {prompts.map(text => <button key={text} disabled={busy} className="rounded-full border border-white/30 px-3 py-2 text-xs hover:bg-white/10" onClick={() => setQuestion(text)}>{text}</button>)}
          </div>}
          <form onSubmit={ask} className="mt-4 flex gap-2">
            <input aria-label="Your financial question" placeholder="Ask a question…" maxLength={1500} value={question} disabled={busy} onChange={e => setQuestion(e.target.value)} className="min-w-0 flex-1 rounded-xl px-3 py-3 text-sm text-slate-900 bg-white" />
            <button disabled={busy || !question.trim()} className="flex items-center gap-2 rounded-xl bg-genie-600 px-4 text-sm font-semibold disabled:opacity-60"><Send size={16}/>{busy ? 'Asking…' : 'Send'}</button>
          </form>
          {error && <p role="alert" className="mt-2 text-sm text-amber-200">{error}</p>}
          <p className="mt-2 text-xs text-slate-300">Gemini receives your question and up to four previous exchanges. Leave out personal details, account numbers and PINs.</p>
        </>
      )}
    </section>
  );
}
