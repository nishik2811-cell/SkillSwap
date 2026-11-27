import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorText } from '../api.js';
import { rupees } from '../lib.js';
import { Alert } from './UI.jsx';

const ERR = { not_a_mentor_skill: 'Add a skill you mentor in Settings first.', too_many_sessions: 'You have too many open sessions and requests. Close some first.' };

/** "₹ Request payment" in a direct chat: just an amount (and an optional note). The server stores it as a private paid
 *  "payment request" session (no time, no room) so checkout, fees, receipts and payouts work as usual; the link is valid 7 days. */
export default function PaymentRequest({ to, onSend, onClose }) {
  const [skills, setSkills] = useState(null); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ skillId: '', title: '', rupees: '' });
  useEffect(() => { api('/me/profile').then((p) => { setSkills(p.mentorSkills); if (p.mentorSkills[0]) setF((x) => ({ ...x, skillId: String(p.mentorSkills[0].skillId) })); }).catch(() => setSkills([])); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const price = Math.round(Number(f.rupees) * 100);
  const skillName = skills?.find((s) => String(s.skillId) === f.skillId)?.skill || 'Session'; // the request is filed under your first mentor skill

  async function submit(e) {
    e.preventDefault(); setErr(''); if (!(price >= 100)) return setErr('Enter an amount of at least ₹1.');
    setBusy(true);
    try {
      const title = f.title.trim() || `${skillName} payment`;
      const r = await api('/sessions', { method: 'POST', body: { title, skillId: Number(f.skillId), pricePaise: price, invite: [to], paymentRequest: true } });
      await onSend(`₹ Payment request: ${title}\nAmount: ${rupees(price)} + fees\nPay: ${window.location.origin}/sessions/${r.id}`);
      onClose();
    } catch (x) { setErr(ERR[x.message] || errorText(x)); } finally { setBusy(false); }
  }

  if (skills && !skills.length) return <div className="panel stack"><b>Request a payment</b>
    <p className="hint" style={{ margin: 0 }}>Payments are for sessions you teach. Add a skill you mentor in <Link to="/settings">Settings</Link> first.</p>
    <div><button type="button" className="btn small ghost" onClick={onClose}>Close</button></div></div>;
  return <form className="panel stack" onSubmit={submit}><b>Request a payment</b>
    <div className="pay-req-grid">
      <label className="field" style={{ margin: 0 }}>Amount (₹)<input type="number" inputMode="decimal" min="1" step="1" placeholder="e.g. 500" autoFocus value={f.rupees} onChange={set('rupees')} /></label>
      <label className="field" style={{ margin: 0 }}>What it's for (optional)<input maxLength={120} placeholder={`${skillName} payment`} value={f.title} onChange={set('title')} /></label>
    </div>
    <Alert>{err}</Alert>
    <div className="row"><button className="btn small accent" disabled={busy || !skills}>{busy ? 'Sending…' : 'Send payment request'}</button><button type="button" className="btn small ghost" onClick={onClose}>Cancel</button></div>
  </form>;
}
