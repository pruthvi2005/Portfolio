import React, { useState } from 'react';
import { Check, Copy, Github, Linkedin, Loader2, Mail, Phone, Send } from 'lucide-react';
import { ContactEnvelopeAvatar } from './Avatars';
import { RoughHighlight } from './RoughHighlight';
import { saveInboxMessage } from '../utils/portfolioStore';

export function ContactSection({ profile, currentBlock, onOpenDayModal }) {
  const [formOpen, setFormOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [deliveryState, setDeliveryState] = useState(null); // null | 'delivered' | 'gmail-handoff'
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.links.email}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !email || !message) return;

    setSending(true);
    setDeliveryState(null);

    const web3Key = (profile.links.web3formsKey || '').trim();
    const customEndpoint = (profile.links.formEndpoint || '').trim();

    let deliveredRemotely = false;

    try {
      if (web3Key) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3Key,
            name,
            email,
            message,
            subject: `Portfolio message from ${name}`,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) deliveredRemotely = true;
      } else if (customEndpoint) {
        const res = await fetch(customEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name,
            email,
            message,
            _replyto: email,
            _subject: `Portfolio message from ${name}`,
          }),
        });
        if (res.ok) deliveredRemotely = true;
      }
    } catch {
      deliveredRemotely = false;
    }

    saveInboxMessage({
      name,
      email,
      message,
      deliveredViaRelay: deliveredRemotely,
    });

    setSending(false);
    setDeliveryState(deliveredRemotely ? 'delivered' : 'gmail-handoff');
  };

  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    profile.links.email
  )}&su=${encodeURIComponent(`Hello from ${form.name || 'Portfolio Visitor'}`)}&body=${encodeURIComponent(
    `From: ${form.name} (${form.email})\n\n${form.message}`
  )}`;

  const mailtoHref = `mailto:${profile.links.email}?subject=${encodeURIComponent(
    `Hello from ${form.name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(`From: ${form.name} (${form.email})\n\n${form.message}`)}`;

  return (
    <section id="contact" style={{ paddingTop: '5.5rem', paddingBottom: '4rem' }}>
      <div
        style={{
          backgroundColor: 'var(--contact-surface)',
          border: '1px solid var(--contact-border)',
          borderRadius: 24,
          padding: '2.75rem 1.5rem',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
          <ContactEnvelopeAvatar size={136} />
        </div>

        <h2
          className="display"
          style={{
            margin: '0 auto',
            fontSize: 'clamp(1.85rem, 4.5vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.08,
            color: 'var(--fg)',
            maxWidth: 560,
          }}
        >
          Have an idea worth{' '}
          <RoughHighlight type="highlight" strokeWidth={3} padding={4} delay={200}>
            building?
          </RoughHighlight>
        </h2>

        <p
          style={{
            margin: '0.9rem auto 0',
            maxWidth: 520,
            fontSize: '0.96rem',
            lineHeight: 1.65,
            color: 'var(--fg-muted)',
          }}
        >
          {profile.contactSubtitle ||
            "I'm actively looking for Software & AI Engineering job opportunities — drop me a message if you're hiring, have an interesting problem, or want to collaborate."}
        </p>

        {/* Action buttons */}
        <div
          style={{
            marginTop: '1.6rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setFormOpen((v) => !v);
              setDeliveryState(null);
            }}
            className="btn-contrast"
          >
            <span>{formOpen ? 'Hide message form' : 'Get in touch →'}</span>
          </button>

          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
            style={{ backgroundColor: 'var(--bg-elev)' }}
          >
            <Github size={15} />
            <span>GitHub</span>
          </a>

          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
            style={{ backgroundColor: 'var(--bg-elev)' }}
          >
            <Linkedin size={15} />
            <span>LinkedIn</span>
          </a>
        </div>

        {/* Email + Phone + Real-time reply status row */}
        <div
          style={{
            marginTop: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.84rem',
            color: 'var(--fg-muted)',
          }}
        >
          <button
            type="button"
            onClick={handleCopyEmail}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              cursor: 'pointer',
              fontSize: '0.84rem',
              padding: 0,
            }}
            title="Copy email address"
          >
            <Mail size={14} style={{ color: 'var(--accent)' }} />
            <span>{profile.links.email}</span>
            {copied ? (
              <Check size={13} style={{ color: 'var(--status-available)' }} />
            ) : (
              <Copy size={12} style={{ opacity: 0.7 }} />
            )}
          </button>

          {profile.links.phone && (
            <a
              href={`tel:${profile.links.phone}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                textDecoration: 'none',
                color: 'var(--fg-muted)',
              }}
            >
              <Phone size={13} style={{ color: 'var(--accent)' }} />
              <span>{profile.links.phone}</span>
            </a>
          )}

          <button
            type="button"
            onClick={onOpenDayModal}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              cursor: 'pointer',
              fontSize: '0.84rem',
              padding: 0,
            }}
            title="Check my real-time schedule"
          >
            <span className={`status-dot status-${currentBlock.status}`} />
            <span>{currentBlock.replyHint}</span>
          </button>
        </div>

        {/* Expandable Contact Me Form */}
        {formOpen && (
          <div
            style={{
              margin: '2rem auto 0',
              maxWidth: 480,
              textAlign: 'left',
              backgroundColor: 'var(--bg)',
              border: '1px solid var(--border-strong)',
              borderRadius: 18,
              padding: '1.4rem',
            }}
          >
            {deliveryState === 'delivered' ? (
              <div style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 9999,
                    backgroundColor: 'rgba(74, 222, 128, 0.14)',
                    color: 'var(--status-available)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Check size={20} />
                </div>
                <h3 className="display" style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
                  Sent to {profile.brandName}&apos;s Gmail!
                </h3>
                <p style={{ margin: '0.5rem 0 1.1rem', fontSize: '0.88rem', color: 'var(--fg-muted)' }}>
                  Thanks, {form.name}. Your message has been delivered to{' '}
                  <strong>{profile.links.email}</strong>.
                </p>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setDeliveryState(null);
                    setForm({ name: '', email: '', message: '' });
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : deliveryState === 'gmail-handoff' ? (
              <div style={{ textAlign: 'center', padding: '0.9rem 0.5rem' }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 9999,
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Mail size={20} />
                </div>
                <h3 className="display" style={{ margin: 0, fontSize: '1.22rem', fontWeight: 700 }}>
                  Saved! Send directly via Gmail
                </h3>
                <p style={{ margin: '0.5rem 0 1.1rem', fontSize: '0.86rem', color: 'var(--fg-muted)', lineHeight: 1.55 }}>
                  Your note is saved in the portfolio inbox. Click below to dispatch it straight to{' '}
                  <strong>{profile.links.email}</strong> in Gmail with your message pre-filled.
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <a href={gmailComposeHref} target="_blank" rel="noreferrer" className="btn-contrast">
                    <Mail size={14} />
                    <span>Send in Gmail</span>
                  </a>
                  <a href={mailtoHref} className="btn-outline">
                    <span>Email App</span>
                  </a>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setDeliveryState(null);
                      setForm({ name: '', email: '', message: '' });
                    }}
                  >
                    New message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div>
                  <label
                    htmlFor="contact-name"
                    style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Let the words flow..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 100 }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="btn-contrast"
                  style={{ width: '100%', marginTop: 4, opacity: sending ? 0.75 : 1 }}
                >
                  {sending ? (
                    <>
                      <Loader2 size={14} className="spin-icon" />
                      <span>Sending to inbox...</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} />
                      <span>Send message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

const inputStyle = {
  width: '100%',
  padding: '0.68rem 0.85rem',
  borderRadius: 10,
  border: '1px solid var(--border-strong)',
  backgroundColor: 'var(--bg-elev)',
  color: 'var(--fg)',
  fontSize: '0.9rem',
  outline: 'none',
  fontFamily: 'inherit',
};
