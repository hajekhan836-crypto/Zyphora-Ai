import { useState, useEffect, useRef, useCallback } from "react";

// ── Zyphora AI · Powered by Larkana Intelligence Labs ──────────────────────
// Designed & Developed by Haji Khan (Naveed Ali Chandio)
// Contact: 03190139872 | https://facebook.com/NaveedKhanMarfani
// ──────────────────────────────────────────────────────────────────────────

const ANTHROPIC_MODEL = "claude-sonnet-4-20250514";

// ─── Utility helpers ──────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Styles ───────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #060811;
    --surface: #0d1117;
    --surface2: #13192a;
    --surface3: #1a2236;
    --border: rgba(99,179,255,0.10);
    --border2: rgba(99,179,255,0.18);
    --accent: #3b82f6;
    --accent2: #60a5fa;
    --accent3: #93c5fd;
    --gold: #f59e0b;
    --teal: #14b8a6;
    --pink: #ec4899;
    --text: #e8edf8;
    --text2: #8b9bbf;
    --text3: #4a5878;
    --radius: 16px;
    --shadow: 0 8px 32px rgba(0,0,0,0.6);
    --glow: 0 0 40px rgba(59,130,246,0.2);
    --font-head: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-body); overflow-x: hidden; }
  html { scroll-behavior: smooth; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--surface); }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 4px; }

  /* ── Splash ── */
  .splash {
    position: fixed; inset: 0; z-index: 9999;
    background: var(--bg);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    transition: opacity 0.6s ease, visibility 0.6s;
  }
  .splash.hidden { opacity: 0; visibility: hidden; pointer-events: none; }
  .splash-logo { font-family: var(--font-head); font-size: 2.4rem; font-weight: 800; letter-spacing: -1px; margin-bottom: 12px; }
  .splash-logo span { background: linear-gradient(135deg, #60a5fa, #14b8a6, #ec4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .splash-sub { color: var(--text2); font-size: 0.82rem; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 40px; }
  .splash-bar { width: 200px; height: 2px; background: var(--surface3); border-radius: 2px; overflow: hidden; }
  .splash-bar-fill { height: 100%; background: linear-gradient(90deg, #3b82f6, #14b8a6); border-radius: 2px; animation: barFill 1.8s ease forwards; }
  @keyframes barFill { from { width: 0; } to { width: 100%; } }
  .splash-orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; }
  .splash-orb1 { width: 300px; height: 300px; background: rgba(59,130,246,0.15); top: 20%; left: 15%; }
  .splash-orb2 { width: 250px; height: 250px; background: rgba(20,184,166,0.12); bottom: 20%; right: 15%; }
  .splash-orb3 { width: 180px; height: 180px; background: rgba(236,72,153,0.10); top: 60%; left: 40%; }

  /* ── Layout ── */
  .app { display: flex; height: 100vh; width: 100vw; overflow: hidden; }

  /* ── Sidebar ── */
  .sidebar {
    width: 280px; min-width: 280px; background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    transition: transform 0.3s ease, width 0.3s ease;
    position: relative; z-index: 10;
  }
  .sidebar.collapsed { width: 0; min-width: 0; overflow: hidden; transform: translateX(-280px); }
  @media (max-width: 768px) {
    .sidebar { position: fixed; top: 0; left: 0; height: 100%; z-index: 100; transform: translateX(-280px); }
    .sidebar.open { transform: translateX(0); }
  }
  .sidebar-header { padding: 20px 16px 12px; border-bottom: 1px solid var(--border); }
  .sidebar-logo { font-family: var(--font-head); font-size: 1.2rem; font-weight: 800; letter-spacing: -0.5px; display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
  .sidebar-logo-icon { width: 30px; height: 30px; border-radius: 8px; background: linear-gradient(135deg, #3b82f6, #14b8a6); display: flex; align-items: center; justify-content: center; font-size: 15px; }
  .sidebar-logo span { background: linear-gradient(135deg, #60a5fa, #14b8a6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .new-chat-btn {
    width: 100%; padding: 10px 14px; border-radius: 10px;
    background: linear-gradient(135deg, rgba(59,130,246,0.15), rgba(20,184,166,0.1));
    border: 1px solid var(--border2); color: var(--accent2);
    font-family: var(--font-body); font-size: 0.875rem; font-weight: 500;
    cursor: pointer; display: flex; align-items: center; gap: 8px;
    transition: all 0.2s; letter-spacing: 0.2px;
  }
  .new-chat-btn:hover { background: linear-gradient(135deg, rgba(59,130,246,0.25), rgba(20,184,166,0.18)); border-color: var(--accent); box-shadow: 0 0 20px rgba(59,130,246,0.15); transform: translateY(-1px); }
  .sidebar-search { padding: 10px 16px; }
  .sidebar-search input { width: 100%; padding: 8px 12px; background: var(--surface2); border: 1px solid var(--border); border-radius: 8px; color: var(--text); font-family: var(--font-body); font-size: 0.82rem; outline: none; transition: border 0.2s; }
  .sidebar-search input:focus { border-color: var(--border2); }
  .sidebar-search input::placeholder { color: var(--text3); }
  .sidebar-section { padding: 6px 16px 4px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; color: var(--text3); }
  .sidebar-chats { flex: 1; overflow-y: auto; padding: 0 8px; }
  .chat-item { padding: 9px 10px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; margin-bottom: 2px; transition: background 0.15s; position: relative; group: true; }
  .chat-item:hover, .chat-item.active { background: var(--surface2); }
  .chat-item.active { background: linear-gradient(135deg, rgba(59,130,246,0.12), rgba(20,184,166,0.08)); border: 1px solid rgba(59,130,246,0.12); }
  .chat-item-icon { font-size: 14px; opacity: 0.7; flex-shrink: 0; }
  .chat-item-name { font-size: 0.83rem; color: var(--text2); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .chat-item.active .chat-item-name { color: var(--text); }
  .chat-item-del { opacity: 0; font-size: 11px; color: var(--text3); cursor: pointer; padding: 2px 4px; border-radius: 4px; transition: all 0.15s; flex-shrink: 0; }
  .chat-item:hover .chat-item-del { opacity: 1; }
  .chat-item-del:hover { color: #ef4444; background: rgba(239,68,68,0.1); }
  .sidebar-footer { padding: 12px; border-top: 1px solid var(--border); }
  .sidebar-nav { display: flex; flex-direction: column; gap: 2px; }
  .sidebar-nav-item { padding: 9px 10px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 9px; font-size: 0.84rem; color: var(--text2); transition: all 0.15s; }
  .sidebar-nav-item:hover { background: var(--surface2); color: var(--text); }
  .sidebar-nav-item.active { background: var(--surface2); color: var(--accent2); }
  .sidebar-nav-item .icon { font-size: 16px; }
  .user-card { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 10px; background: var(--surface2); border: 1px solid var(--border); cursor: pointer; transition: all 0.2s; }
  .user-card:hover { border-color: var(--border2); }
  .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #14b8a6); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: white; flex-shrink: 0; }
  .user-info { flex: 1; min-width: 0; }
  .user-name { font-size: 0.84rem; font-weight: 500; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .user-plan { font-size: 0.7rem; color: var(--gold); }

  /* ── Main ── */
  .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; position: relative; }

  /* ── Topbar ── */
  .topbar { height: 56px; display: flex; align-items: center; gap: 12px; padding: 0 20px; border-bottom: 1px solid var(--border); background: rgba(6,8,17,0.8); backdrop-filter: blur(20px); flex-shrink: 0; }
  .topbar-toggle { width: 34px; height: 34px; border-radius: 8px; background: transparent; border: 1px solid var(--border); color: var(--text2); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: all 0.2s; }
  .topbar-toggle:hover { background: var(--surface2); color: var(--text); }
  .topbar-model { display: flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 8px; background: var(--surface2); border: 1px solid var(--border); cursor: pointer; font-size: 0.82rem; color: var(--text2); transition: all 0.2s; }
  .topbar-model:hover { border-color: var(--border2); color: var(--text); }
  .model-dot { width: 6px; height: 6px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 6px #22c55e; animation: pulse 2s infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
  .topbar-right { margin-left: auto; display: flex; align-items: center; gap: 8px; }
  .icon-btn { width: 34px; height: 34px; border-radius: 8px; background: transparent; border: 1px solid var(--border); color: var(--text2); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 15px; transition: all 0.2s; }
  .icon-btn:hover { background: var(--surface2); color: var(--text); border-color: var(--border2); }

  /* ── Pages ── */
  .page { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

  /* ── Landing ── */
  .landing { flex: 1; overflow-y: auto; }
  .hero { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 80px 24px; position: relative; overflow: hidden; }
  .hero-orb { position: absolute; border-radius: 50%; filter: blur(100px); pointer-events: none; animation: float 8s ease-in-out infinite; }
  .hero-orb1 { width: 500px; height: 500px; background: rgba(59,130,246,0.08); top: -100px; left: -100px; }
  .hero-orb2 { width: 400px; height: 400px; background: rgba(20,184,166,0.07); bottom: -50px; right: -50px; animation-delay: -3s; }
  .hero-orb3 { width: 300px; height: 300px; background: rgba(236,72,153,0.05); top: 40%; left: 40%; animation-delay: -5s; }
  @keyframes float { 0%,100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-20px) scale(1.03); } }
  .hero-badge { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 100px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.25); font-size: 0.75rem; color: var(--accent3); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 28px; }
  .hero-badge-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent2); box-shadow: 0 0 8px var(--accent2); }
  .hero-title { font-family: var(--font-head); font-size: clamp(2.8rem, 7vw, 5.5rem); font-weight: 800; line-height: 1.05; letter-spacing: -2px; margin-bottom: 24px; }
  .hero-title .grad { background: linear-gradient(135deg, #60a5fa 0%, #34d399 40%, #a78bfa 80%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .hero-sub { font-size: clamp(1rem, 2vw, 1.25rem); color: var(--text2); max-width: 600px; line-height: 1.7; margin-bottom: 40px; }
  .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; margin-bottom: 60px; }
  .btn-primary { padding: 14px 28px; border-radius: 12px; background: linear-gradient(135deg, #3b82f6, #14b8a6); border: none; color: white; font-family: var(--font-body); font-size: 0.95rem; font-weight: 600; cursor: pointer; transition: all 0.2s; box-shadow: 0 8px 32px rgba(59,130,246,0.3); letter-spacing: 0.2px; }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 40px rgba(59,130,246,0.45); }
  .btn-secondary { padding: 14px 28px; border-radius: 12px; background: transparent; border: 1px solid var(--border2); color: var(--text); font-family: var(--font-body); font-size: 0.95rem; font-weight: 500; cursor: pointer; transition: all 0.2s; }
  .btn-secondary:hover { background: var(--surface2); border-color: var(--accent); }
  .hero-demo { width: 100%; max-width: 720px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 20px; text-align: left; box-shadow: var(--shadow), var(--glow); position: relative; overflow: hidden; }
  .hero-demo::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(59,130,246,0.05), transparent 50%); pointer-events: none; }
  .demo-bar { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; }
  .demo-dot { width: 10px; height: 10px; border-radius: 50%; }
  .demo-msg { padding: 10px 14px; border-radius: 10px; margin-bottom: 8px; font-size: 0.875rem; line-height: 1.6; }
  .demo-msg.user { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .demo-msg.ai { background: linear-gradient(135deg, rgba(59,130,246,0.08), rgba(20,184,166,0.05)); border: 1px solid rgba(59,130,246,0.15); color: var(--text); }
  .typing-dots { display: inline-flex; gap: 4px; align-items: center; }
  .typing-dots span { width: 6px; height: 6px; border-radius: 50%; background: var(--accent2); animation: typingDot 1.4s infinite; }
  .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
  .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes typingDot { 0%,60%,100% { opacity: 0.3; transform: scale(1); } 30% { opacity: 1; transform: scale(1.2); } }

  /* features */
  .section { padding: 80px 24px; max-width: 1100px; margin: 0 auto; }
  .section-title { font-family: var(--font-head); font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800; letter-spacing: -1px; margin-bottom: 12px; }
  .section-sub { color: var(--text2); font-size: 1rem; line-height: 1.7; max-width: 560px; margin-bottom: 48px; }
  .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .feature-card { padding: 24px; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); transition: all 0.25s; position: relative; overflow: hidden; }
  .feature-card::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(59,130,246,0.04), transparent); pointer-events: none; opacity: 0; transition: opacity 0.3s; }
  .feature-card:hover { border-color: var(--border2); transform: translateY(-4px); box-shadow: 0 16px 48px rgba(0,0,0,0.4); }
  .feature-card:hover::before { opacity: 1; }
  .feature-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, rgba(59,130,246,0.15), rgba(20,184,166,0.1)); display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 16px; }
  .feature-title { font-family: var(--font-head); font-size: 1rem; font-weight: 700; margin-bottom: 8px; }
  .feature-desc { font-size: 0.855rem; color: var(--text2); line-height: 1.65; }

  /* pricing */
  .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
  .pricing-card { padding: 28px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); position: relative; transition: all 0.25s; }
  .pricing-card.featured { border-color: rgba(59,130,246,0.4); background: linear-gradient(135deg, rgba(59,130,246,0.08), rgba(20,184,166,0.05)); box-shadow: 0 0 60px rgba(59,130,246,0.1); }
  .pricing-badge { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); padding: 4px 14px; border-radius: 100px; background: linear-gradient(135deg, #3b82f6, #14b8a6); font-size: 0.72rem; font-weight: 700; color: white; letter-spacing: 1px; text-transform: uppercase; white-space: nowrap; }
  .pricing-name { font-family: var(--font-head); font-size: 1.1rem; font-weight: 700; margin-bottom: 6px; }
  .pricing-price { font-family: var(--font-head); font-size: 2.5rem; font-weight: 800; line-height: 1; margin-bottom: 4px; }
  .pricing-price span { font-size: 1rem; font-weight: 400; color: var(--text2); }
  .pricing-desc { font-size: 0.82rem; color: var(--text2); margin-bottom: 20px; }
  .pricing-features { list-style: none; display: flex; flex-direction: column; gap: 8px; margin-bottom: 24px; }
  .pricing-features li { font-size: 0.84rem; color: var(--text2); display: flex; align-items: center; gap: 8px; }
  .pricing-features li::before { content: '✓'; color: var(--teal); font-weight: 700; flex-shrink: 0; }

  /* testimonials */
  .testimonials-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  .testimonial-card { padding: 24px; border-radius: 16px; background: var(--surface); border: 1px solid var(--border); }
  .testimonial-stars { color: var(--gold); font-size: 0.9rem; margin-bottom: 12px; letter-spacing: 2px; }
  .testimonial-text { font-size: 0.875rem; color: var(--text2); line-height: 1.7; margin-bottom: 16px; font-style: italic; }
  .testimonial-author { display: flex; align-items: center; gap: 10px; }
  .testimonial-avatar { width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; color: white; }
  .testimonial-name { font-size: 0.84rem; font-weight: 600; }
  .testimonial-role { font-size: 0.75rem; color: var(--text3); }

  /* faq */
  .faq-list { display: flex; flex-direction: column; gap: 10px; }
  .faq-item { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
  .faq-q { padding: 16px 20px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; font-size: 0.9rem; font-weight: 500; transition: background 0.2s; }
  .faq-q:hover { background: var(--surface2); }
  .faq-a { padding: 0 20px 16px; font-size: 0.85rem; color: var(--text2); line-height: 1.7; }

  /* footer */
  .footer { padding: 48px 24px 32px; border-top: 1px solid var(--border); max-width: 1100px; margin: 0 auto; }
  .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 40px; margin-bottom: 40px; }
  @media (max-width: 768px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
  .footer-brand { font-family: var(--font-head); font-size: 1.3rem; font-weight: 800; margin-bottom: 10px; }
  .footer-brand span { background: linear-gradient(135deg, #60a5fa, #14b8a6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .footer-desc { font-size: 0.84rem; color: var(--text2); line-height: 1.7; max-width: 280px; margin-bottom: 16px; }
  .footer-social a { display: inline-flex; align-items: center; gap: 6px; color: var(--accent2); font-size: 0.82rem; text-decoration: none; padding: 6px 12px; border-radius: 8px; background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2); transition: all 0.2s; }
  .footer-social a:hover { background: rgba(59,130,246,0.2); }
  .footer-col h4 { font-family: var(--font-head); font-size: 0.875rem; font-weight: 700; margin-bottom: 14px; color: var(--text); }
  .footer-col a { display: block; font-size: 0.84rem; color: var(--text2); text-decoration: none; margin-bottom: 8px; transition: color 0.2s; cursor: pointer; }
  .footer-col a:hover { color: var(--accent2); }
  .footer-bottom { padding-top: 24px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; flex-wrap: gap; gap: 12px; }
  .footer-copy { font-size: 0.78rem; color: var(--text3); }
  .footer-copy a { color: var(--accent3); text-decoration: none; }

  /* ── Chat ── */
  .chat-page { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .chat-messages { flex: 1; overflow-y: auto; padding: 24px 0; }
  .chat-welcome { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 40px 24px; text-align: center; }
  .chat-welcome-logo { width: 64px; height: 64px; border-radius: 18px; background: linear-gradient(135deg, #3b82f6, #14b8a6); display: flex; align-items: center; justify-content: center; font-size: 32px; margin-bottom: 20px; box-shadow: 0 0 40px rgba(59,130,246,0.3); }
  .chat-welcome h2 { font-family: var(--font-head); font-size: 1.8rem; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 8px; }
  .chat-welcome p { color: var(--text2); font-size: 0.95rem; line-height: 1.7; max-width: 480px; margin-bottom: 32px; }
  .suggestions-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; width: 100%; max-width: 560px; }
  @media (max-width: 500px) { .suggestions-grid { grid-template-columns: 1fr; } }
  .suggestion { padding: 12px 16px; border-radius: 12px; background: var(--surface); border: 1px solid var(--border); cursor: pointer; text-align: left; transition: all 0.2s; }
  .suggestion:hover { border-color: var(--border2); background: var(--surface2); transform: translateY(-1px); }
  .suggestion-icon { font-size: 18px; margin-bottom: 6px; }
  .suggestion-title { font-size: 0.82rem; font-weight: 600; color: var(--text); margin-bottom: 2px; }
  .suggestion-desc { font-size: 0.75rem; color: var(--text2); }
  .message-group { padding: 0 24px; max-width: 800px; margin: 0 auto; width: 100%; }
  .msg { margin-bottom: 20px; }
  .msg.user { display: flex; justify-content: flex-end; }
  .msg.ai { display: flex; justify-content: flex-start; }
  .msg-bubble { max-width: 75%; padding: 14px 18px; border-radius: 16px; font-size: 0.9rem; line-height: 1.75; position: relative; }
  .msg-bubble.user { background: linear-gradient(135deg, rgba(59,130,246,0.2), rgba(20,184,166,0.12)); border: 1px solid rgba(59,130,246,0.2); border-bottom-right-radius: 4px; }
  .msg-bubble.ai { background: var(--surface); border: 1px solid var(--border); border-bottom-left-radius: 4px; }
  .msg-avatar { width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; flex-shrink: 0; margin-top: 2px; }
  .msg-avatar.ai-avatar { background: linear-gradient(135deg, #3b82f6, #14b8a6); color: white; }
  .msg-avatar.user-avatar { background: var(--surface3); color: var(--text2); }
  .msg.ai { gap: 10px; }
  .msg.user { gap: 10px; }
  .msg-actions { display: flex; gap: 4px; margin-top: 6px; padding-left: 40px; opacity: 0; transition: opacity 0.2s; }
  .msg:hover .msg-actions { opacity: 1; }
  .msg-action-btn { padding: 4px 8px; border-radius: 6px; background: transparent; border: 1px solid var(--border); color: var(--text3); font-size: 11px; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; gap: 4px; }
  .msg-action-btn:hover { background: var(--surface2); color: var(--text); border-color: var(--border2); }
  .thinking { display: flex; align-items: center; gap: 8px; padding: 12px 18px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; border-bottom-left-radius: 4px; font-size: 0.84rem; color: var(--text2); }
  .code-block { margin: 10px 0; border-radius: 10px; overflow: hidden; background: #0a0e1a; border: 1px solid var(--border); }
  .code-header { padding: 8px 14px; background: var(--surface2); display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; color: var(--text3); }
  .code-copy { cursor: pointer; padding: 3px 8px; border-radius: 5px; background: var(--surface3); border: none; color: var(--text2); font-size: 0.72rem; transition: all 0.15s; }
  .code-copy:hover { background: var(--border2); color: var(--text); }
  pre { padding: 14px; overflow-x: auto; font-size: 0.82rem; line-height: 1.6; color: #93c5fd; }
  code { font-family: 'Menlo', 'Monaco', monospace; }

  /* ── Chat Input ── */
  .chat-input-area { padding: 16px 24px; border-top: 1px solid var(--border); background: rgba(6,8,17,0.9); backdrop-filter: blur(20px); flex-shrink: 0; }
  .chat-input-box { max-width: 800px; margin: 0 auto; }
  .input-toolbar { display: flex; gap: 6px; margin-bottom: 8px; }
  .toolbar-btn { padding: 5px 10px; border-radius: 7px; background: var(--surface2); border: 1px solid var(--border); color: var(--text2); font-size: 0.75rem; cursor: pointer; display: flex; align-items: center; gap: 5px; transition: all 0.15s; }
  .toolbar-btn:hover { border-color: var(--border2); color: var(--text); }
  .input-wrapper { display: flex; gap: 10px; align-items: flex-end; background: var(--surface); border: 1px solid var(--border2); border-radius: 14px; padding: 10px 10px 10px 16px; transition: all 0.2s; box-shadow: 0 4px 24px rgba(0,0,0,0.3); }
  .input-wrapper:focus-within { border-color: rgba(59,130,246,0.4); box-shadow: 0 4px 24px rgba(0,0,0,0.3), 0 0 0 3px rgba(59,130,246,0.08); }
  .chat-textarea { flex: 1; background: transparent; border: none; outline: none; color: var(--text); font-family: var(--font-body); font-size: 0.9rem; line-height: 1.5; resize: none; min-height: 24px; max-height: 200px; }
  .chat-textarea::placeholder { color: var(--text3); }
  .send-btn { width: 36px; height: 36px; border-radius: 9px; background: linear-gradient(135deg, #3b82f6, #14b8a6); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 16px; transition: all 0.2s; flex-shrink: 0; }
  .send-btn:hover { transform: scale(1.05); box-shadow: 0 4px 16px rgba(59,130,246,0.4); }
  .send-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .stop-btn { width: 36px; height: 36px; border-radius: 9px; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); color: #ef4444; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 14px; transition: all 0.2s; flex-shrink: 0; }
  .stop-btn:hover { background: rgba(239,68,68,0.25); }
  .input-hint { text-align: center; font-size: 0.72rem; color: var(--text3); margin-top: 8px; }

  /* ── Auth ── */
  .auth-page { flex: 1; display: flex; align-items: center; justify-content: center; padding: 40px 24px; position: relative; overflow: hidden; }
  .auth-orb { position: absolute; border-radius: 50%; filter: blur(80px); pointer-events: none; }
  .auth-orb1 { width: 400px; height: 400px; background: rgba(59,130,246,0.08); top: -100px; left: -100px; }
  .auth-orb2 { width: 300px; height: 300px; background: rgba(20,184,166,0.07); bottom: -50px; right: -50px; }
  .auth-card { width: 100%; max-width: 420px; background: var(--surface); border: 1px solid var(--border); border-radius: 24px; padding: 36px; box-shadow: var(--shadow); position: relative; }
  .auth-logo { text-align: center; margin-bottom: 28px; }
  .auth-logo-icon { width: 52px; height: 52px; border-radius: 14px; background: linear-gradient(135deg, #3b82f6, #14b8a6); display: inline-flex; align-items: center; justify-content: center; font-size: 26px; margin-bottom: 10px; }
  .auth-logo-name { font-family: var(--font-head); font-size: 1.4rem; font-weight: 800; }
  .auth-logo-name span { background: linear-gradient(135deg, #60a5fa, #14b8a6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .auth-title { font-family: var(--font-head); font-size: 1.4rem; font-weight: 700; margin-bottom: 6px; text-align: center; }
  .auth-subtitle { font-size: 0.85rem; color: var(--text2); text-align: center; margin-bottom: 28px; }
  .form-group { margin-bottom: 14px; }
  .form-label { display: block; font-size: 0.82rem; font-weight: 500; color: var(--text2); margin-bottom: 6px; }
  .form-input { width: 100%; padding: 11px 14px; background: var(--surface2); border: 1px solid var(--border); border-radius: 10px; color: var(--text); font-family: var(--font-body); font-size: 0.9rem; outline: none; transition: border 0.2s; }
  .form-input:focus { border-color: rgba(59,130,246,0.4); box-shadow: 0 0 0 3px rgba(59,130,246,0.08); }
  .form-input::placeholder { color: var(--text3); }
  .auth-btn { width: 100%; padding: 12px; border-radius: 10px; background: linear-gradient(135deg, #3b82f6, #14b8a6); border: none; color: white; font-family: var(--font-body); font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: all 0.2s; margin-top: 4px; letter-spacing: 0.3px; }
  .auth-btn:hover { box-shadow: 0 8px 24px rgba(59,130,246,0.35); transform: translateY(-1px); }
  .auth-divider { display: flex; align-items: center; gap: 10px; margin: 18px 0; }
  .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .auth-divider span { font-size: 0.78rem; color: var(--text3); }
  .google-btn { width: 100%; padding: 11px; border-radius: 10px; background: var(--surface2); border: 1px solid var(--border); color: var(--text); font-family: var(--font-body); font-size: 0.88rem; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s; }
  .google-btn:hover { border-color: var(--border2); background: var(--surface3); }
  .auth-switch { text-align: center; margin-top: 20px; font-size: 0.84rem; color: var(--text2); }
  .auth-switch a { color: var(--accent2); cursor: pointer; font-weight: 500; }
  .auth-switch a:hover { text-decoration: underline; }
  .auth-forgot { font-size: 0.8rem; color: var(--accent2); cursor: pointer; float: right; margin-top: 6px; }
  .auth-forgot:hover { text-decoration: underline; }

  /* ── Settings ── */
  .settings-page { flex: 1; overflow-y: auto; padding: 32px 24px; }
  .settings-inner { max-width: 720px; margin: 0 auto; }
  .settings-title { font-family: var(--font-head); font-size: 1.8rem; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 28px; }
  .settings-tabs { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 4px; margin-bottom: 24px; flex-wrap: wrap; }
  .settings-tab { padding: 8px 14px; border-radius: 8px; font-size: 0.82rem; font-weight: 500; cursor: pointer; color: var(--text2); transition: all 0.2s; }
  .settings-tab.active { background: var(--surface2); color: var(--text); }
  .settings-section { margin-bottom: 28px; }
  .settings-section h3 { font-family: var(--font-head); font-size: 0.95rem; font-weight: 700; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .settings-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--border); gap: 16px; }
  .settings-row:last-child { border-bottom: none; }
  .settings-row-label h4 { font-size: 0.88rem; font-weight: 500; margin-bottom: 2px; }
  .settings-row-label p { font-size: 0.78rem; color: var(--text2); line-height: 1.5; }
  .toggle { position: relative; width: 44px; height: 24px; flex-shrink: 0; }
  .toggle input { opacity: 0; width: 0; height: 0; }
  .toggle-slider { position: absolute; inset: 0; background: var(--surface3); border-radius: 24px; cursor: pointer; transition: 0.3s; }
  .toggle input:checked + .toggle-slider { background: linear-gradient(135deg, #3b82f6, #14b8a6); }
  .toggle-slider::before { content: ''; position: absolute; width: 18px; height: 18px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.3s; box-shadow: 0 2px 6px rgba(0,0,0,0.3); }
  .toggle input:checked + .toggle-slider::before { transform: translateX(20px); }
  .settings-select { padding: 7px 28px 7px 10px; background: var(--surface2); border: 1px solid var(--border); border-radius: 8px; color: var(--text); font-family: var(--font-body); font-size: 0.82rem; outline: none; cursor: pointer; appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238b9bbf' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; }
  .color-picker-row { display: flex; gap: 8px; flex-wrap: wrap; }
  .color-swatch { width: 28px; height: 28px; border-radius: 50%; cursor: pointer; border: 2px solid transparent; transition: all 0.2s; }
  .color-swatch.active, .color-swatch:hover { border-color: white; transform: scale(1.15); }
  .range-input { width: 160px; accent-color: var(--accent); }
  .settings-btn { padding: 8px 16px; border-radius: 8px; font-family: var(--font-body); font-size: 0.82rem; font-weight: 500; cursor: pointer; transition: all 0.2s; }
  .settings-btn.danger { background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); color: #ef4444; }
  .settings-btn.danger:hover { background: rgba(239,68,68,0.2); }

  /* ── Dashboard ── */
  .dashboard-page { flex: 1; overflow-y: auto; padding: 32px 24px; }
  .dashboard-inner { max-width: 900px; margin: 0 auto; }
  .dashboard-title { font-family: var(--font-head); font-size: 1.8rem; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
  .dashboard-sub { font-size: 0.9rem; color: var(--text2); margin-bottom: 28px; }
  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 28px; }
  .stat-card { padding: 20px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border); }
  .stat-label { font-size: 0.75rem; color: var(--text2); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
  .stat-value { font-family: var(--font-head); font-size: 2rem; font-weight: 800; line-height: 1; margin-bottom: 4px; }
  .stat-change { font-size: 0.75rem; color: #22c55e; }
  .dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
  @media (max-width: 640px) { .dashboard-grid { grid-template-columns: 1fr; } }
  .dash-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; }
  .dash-card h3 { font-family: var(--font-head); font-size: 0.95rem; font-weight: 700; margin-bottom: 16px; }
  .activity-item { display: flex; align-items: center; gap: 10px; padding: 9px 0; border-bottom: 1px solid var(--border); }
  .activity-item:last-child { border-bottom: none; }
  .activity-icon { width: 32px; height: 32px; border-radius: 8px; background: var(--surface2); display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
  .activity-info { flex: 1; min-width: 0; }
  .activity-name { font-size: 0.84rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .activity-time { font-size: 0.72rem; color: var(--text3); }
  .usage-bar-row { margin-bottom: 12px; }
  .usage-bar-label { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 0.78rem; color: var(--text2); }
  .usage-bar { height: 6px; background: var(--surface2); border-radius: 6px; overflow: hidden; }
  .usage-bar-fill { height: 100%; border-radius: 6px; background: linear-gradient(90deg, #3b82f6, #14b8a6); }

  /* ── Toast ── */
  .toasts { position: fixed; bottom: 24px; right: 24px; z-index: 9000; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
  .toast { padding: 12px 18px; border-radius: 12px; background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow); font-size: 0.84rem; pointer-events: all; animation: toastIn 0.3s ease; display: flex; align-items: center; gap: 8px; }
  .toast.success { border-color: rgba(34,197,94,0.3); }
  .toast.error { border-color: rgba(239,68,68,0.3); }
  @keyframes toastIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

  /* ── Mobile overlay ── */
  .sidebar-overlay { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; backdrop-filter: blur(4px); }
  @media (max-width: 768px) { .sidebar-overlay.show { display: block; } }

  /* ── Tools page ── */
  .tools-page { flex: 1; overflow-y: auto; padding: 32px 24px; }
  .tools-inner { max-width: 800px; margin: 0 auto; }
  .tools-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 14px; }
  .tool-card { padding: 20px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border); cursor: pointer; transition: all 0.22s; text-align: center; }
  .tool-card:hover { border-color: var(--border2); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.35); }
  .tool-card-icon { font-size: 28px; margin-bottom: 10px; }
  .tool-card-name { font-family: var(--font-head); font-size: 0.9rem; font-weight: 700; margin-bottom: 4px; }
  .tool-card-desc { font-size: 0.75rem; color: var(--text2); line-height: 1.5; }
  .tool-badge { display: inline-block; padding: 2px 7px; border-radius: 5px; font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 8px; }
  .tool-badge.pro { background: rgba(245,158,11,0.15); color: var(--gold); border: 1px solid rgba(245,158,11,0.25); }
  .tool-badge.new { background: rgba(20,184,166,0.15); color: var(--teal); border: 1px solid rgba(20,184,166,0.25); }

  /* markdown in messages */
  .msg-bubble h1, .msg-bubble h2, .msg-bubble h3 { font-family: var(--font-head); font-weight: 700; margin: 12px 0 6px; }
  .msg-bubble h1 { font-size: 1.1rem; }
  .msg-bubble h2 { font-size: 1rem; }
  .msg-bubble h3 { font-size: 0.92rem; }
  .msg-bubble p { margin-bottom: 8px; }
  .msg-bubble p:last-child { margin-bottom: 0; }
  .msg-bubble ul, .msg-bubble ol { padding-left: 18px; margin-bottom: 8px; }
  .msg-bubble li { margin-bottom: 3px; }
  .msg-bubble strong { font-weight: 600; color: var(--text); }
  .msg-bubble em { font-style: italic; color: var(--text2); }
  .inline-code { background: var(--surface2); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 0.85em; color: var(--accent3); border: 1px solid var(--border); }

  /* admin page */
  .admin-page { flex: 1; overflow-y: auto; padding: 32px 24px; }
  .admin-inner { max-width: 900px; margin: 0 auto; }
  .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 24px; }
  .admin-stat { padding: 16px; border-radius: 12px; background: var(--surface); border: 1px solid var(--border); }
  .admin-stat-label { font-size: 0.72rem; color: var(--text2); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
  .admin-stat-val { font-family: var(--font-head); font-size: 1.8rem; font-weight: 800; }
  .admin-table { width: 100%; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow: hidden; }
  .admin-table table { width: 100%; border-collapse: collapse; }
  .admin-table th { padding: 12px 16px; text-align: left; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text2); background: var(--surface2); }
  .admin-table td { padding: 12px 16px; font-size: 0.84rem; border-top: 1px solid var(--border); }
  .status-badge { padding: 3px 8px; border-radius: 5px; font-size: 0.7rem; font-weight: 600; }
  .status-badge.active { background: rgba(34,197,94,0.12); color: #22c55e; }
  .status-badge.inactive { background: rgba(239,68,68,0.12); color: #ef4444; }

  /* Spinner */
  .spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

// ─── Data ─────────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: "⚡", title: "Real-Time Streaming", desc: "Word-by-word AI responses with human-like typing animation and zero latency feel." },
  { icon: "🧠", title: "Advanced Intelligence", desc: "Powered by state-of-the-art language models with long context handling and memory." },
  { icon: "📁", title: "Multimodal Input", desc: "Upload images, PDFs, documents, audio and let Zyphora analyze everything." },
  { icon: "💻", title: "Code Assistant", desc: "Syntax highlighting, code execution context, multi-language support, and intelligent debugging." },
  { icon: "🔒", title: "Enterprise Security", desc: "End-to-end encryption, two-factor auth, session management, and privacy controls." },
  { icon: "🌐", title: "Web Research", desc: "Live web search integration to provide real-time, cited, accurate answers." },
  { icon: "🎨", title: "Image Generation", desc: "Create stunning visuals, illustrations, and artwork from natural language prompts." },
  { icon: "📊", title: "Analytics Dashboard", desc: "Full usage stats, chat history insights, prompt library, and subscription tracking." },
  { icon: "🔄", title: "Cloud Sync", desc: "All your chats, settings and prompts synced across all your devices instantly." },
];

const TOOLS = [
  { icon: "🖼️", name: "Image Generator", desc: "Create AI art from prompts", badge: "pro" },
  { icon: "💻", name: "Code Assistant", desc: "Debug, write, and explain code", badge: null },
  { icon: "✍️", name: "Writing AI", desc: "Essays, blogs, emails", badge: null },
  { icon: "📋", name: "Summarizer", desc: "Condense any content instantly", badge: null },
  { icon: "🌐", name: "Translator", desc: "100+ languages supported", badge: null },
  { icon: "🔍", name: "Research AI", desc: "Deep research with citations", badge: "new" },
  { icon: "🔢", name: "Math Solver", desc: "Step-by-step solutions", badge: null },
  { icon: "📧", name: "Email Writer", desc: "Professional emails in seconds", badge: null },
  { icon: "📄", name: "Resume Builder", desc: "ATS-optimized resumes", badge: "pro" },
  { icon: "💡", name: "Brainstorm AI", desc: "Ideas & creative thinking", badge: null },
  { icon: "📝", name: "Note Assistant", desc: "Smart notes & organization", badge: null },
  { icon: "🧮", name: "Data Analyst", desc: "Analyze CSVs and datasets", badge: "new" },
];

const TESTIMONIALS = [
  { stars: "★★★★★", text: "Zyphora AI completely changed how I work. The intelligence and speed are unmatched by anything I've used before.", name: "Sarah Chen", role: "Product Designer at Stripe", color: "#3b82f6" },
  { stars: "★★★★★", text: "The code assistant alone is worth it. I've reduced my debugging time by 60% since switching to Zyphora.", name: "Marcus Rivera", role: "Senior Engineer at Shopify", color: "#14b8a6" },
  { stars: "★★★★★", text: "This is what AI was supposed to feel like. Beautiful, fast, intelligent, and actually helpful for real work.", name: "Aisha Patel", role: "Startup Founder", color: "#ec4899" },
];

const FAQS = [
  { q: "How is Zyphora AI different from ChatGPT?", a: "Zyphora AI offers a significantly more refined interface, advanced multimodal capabilities, deeper context handling, enterprise-grade security, and integrated tools not found in standard ChatGPT — all built on cutting-edge model infrastructure." },
  { q: "Is my data safe and private?", a: "Absolutely. All conversations are encrypted end-to-end. We never train on your data without explicit consent, and you can delete everything at any time. Enterprise plans include data residency options." },
  { q: "Can I use Zyphora for my business?", a: "Yes — Zyphora AI offers Team and Enterprise plans with custom API access, admin dashboards, SSO, compliance features, and dedicated support for organizations of any size." },
  { q: "Does it support file uploads?", a: "Yes. You can upload images, PDFs, Word documents, spreadsheets, audio files, and more. Zyphora's AI will read, analyze, summarize, and answer questions about any file you share." },
  { q: "Is there a free tier?", a: "Yes! The Free plan gives you 50 messages per day with access to core AI features. Upgrade to Pro or Ultra for unlimited usage, advanced models, image generation, and priority processing." },
];

const PRICING = [
  { name: "Free", price: "$0", per: "/month", desc: "Great for personal exploration", featured: false, badge: null, features: ["50 messages / day", "Standard AI model", "3 file uploads / day", "Basic tools access", "Chat history (7 days)"] },
  { name: "Pro", price: "$19", per: "/month", desc: "For power users & professionals", featured: true, badge: "Most Popular", features: ["Unlimited messages", "Advanced AI model", "Unlimited file uploads", "All AI tools included", "Priority processing", "Chat history (unlimited)", "API access (10K calls)"] },
  { name: "Ultra", price: "$49", per: "/month", desc: "Maximum power for teams", featured: false, badge: null, features: ["Everything in Pro", "Fastest AI model", "Image generation (500/mo)", "Team workspace", "Admin dashboard", "Priority support", "Custom AI personas", "Unlimited API access"] },
];

const SUGGESTIONS = [
  { icon: "💡", title: "Explain quantum computing", desc: "In simple, clear terms" },
  { icon: "💻", title: "Write a React component", desc: "With hooks and TypeScript" },
  { icon: "✍️", title: "Draft a professional email", desc: "For a job application" },
  { icon: "📊", title: "Analyze this dataset", desc: "Upload a file to start" },
];

const DEFAULT_CHATS = [
  { id: "c1", name: "React performance tips", active: false },
  { id: "c2", name: "Business email writing", active: false },
  { id: "c3", name: "Python data analysis", active: false },
];

// ─── Simple Markdown renderer ──────────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return "";
  let html = text
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<div class="code-block"><div class="code-header"><span>${lang || "code"}</span><button class="code-copy" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.innerText)">Copy</button></div><pre><code>${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre></div>`
    )
    .replace(/`([^`]+)`/g, '<span class="inline-code">$1</span>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^\- (.+)$/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>");
  return `<p>${html}</p>`;
}

// ─── Toast ────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span>{t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"}</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────
export default function ZyphoraAI() {
  const [splashDone, setSplashDone] = useState(false);
  const [page, setPage] = useState("landing"); // landing | chat | login | signup | dashboard | settings | tools | admin
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [chats, setChats] = useState(DEFAULT_CHATS);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState({});
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [settingsTab, setSettingsTab] = useState("general");
  const [faqOpen, setFaqOpen] = useState(null);
  const [darkMode, setDarkMode] = useState(true);
  const [fontSize, setFontSize] = useState(14);
  const [accentColor, setAccentColor] = useState("#3b82f6");
  const [aiPersonality, setAiPersonality] = useState("balanced");
  const [twoFA, setTwoFA] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const streamRef = useRef(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setSplashDone(true), 2200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, thinking]);

  const addToast = useCallback((msg, type = "info") => {
    const id = uid();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3000);
  }, []);

  const createNewChat = () => {
    const id = uid();
    const newChat = { id, name: "New conversation", active: true };
    setChats((p) => p.map((c) => ({ ...c, active: false })).concat(newChat));
    setActiveChatId(id);
    setMessages((p) => ({ ...p, [id]: [] }));
    setPage("chat");
    setMobileSidebarOpen(false);
  };

  const selectChat = (id) => {
    setActiveChatId(id);
    setChats((p) => p.map((c) => ({ ...c, active: c.id === id })));
    if (!messages[id]) setMessages((p) => ({ ...p, [id]: [] }));
    setPage("chat");
    setMobileSidebarOpen(false);
  };

  const deleteChat = (id, e) => {
    e.stopPropagation();
    setChats((p) => p.filter((c) => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
      setPage("chat");
    }
    addToast("Chat deleted", "success");
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || streaming) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    let chatId = activeChatId;
    if (!chatId) {
      chatId = uid();
      const newChat = { id: chatId, name: text.slice(0, 32) || "New chat", active: true };
      setChats((p) => [newChat, ...p.map((c) => ({ ...c, active: false }))]);
      setActiveChatId(chatId);
      setPage("chat");
    } else {
      setChats((p) => p.map((c) => c.id === chatId ? { ...c, name: c.name === "New conversation" ? text.slice(0, 32) : c.name } : c));
    }

    const userMsg = { id: uid(), role: "user", content: text };
    setMessages((p) => ({ ...p, [chatId]: [...(p[chatId] || []), userMsg] }));
    setThinking(true);
    setStreaming(true);
    streamRef.current = true;

    await sleep(600);
    setThinking(false);

    const aiMsgId = uid();
    setMessages((p) => ({ ...p, [chatId]: [...(p[chatId] || []), { id: aiMsgId, role: "ai", content: "" }] }));

    try {
      const history = (messages[chatId] || []).map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.content }));
      history.push({ role: "user", content: text });

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ANTHROPIC_MODEL,
          max_tokens: 1000,
          system: "You are Zyphora AI, a premium, futuristic, ultra-intelligent AI assistant created by Larkana Intelligence Labs. You are helpful, sharp, thoughtful and concise. You can help with coding, writing, research, analysis, creative work and much more. Always format responses with markdown where appropriate.",
          messages: history,
        }),
      });
      const data = await res.json();
      const full = data.content?.map((b) => b.text || "").join("") || "I'm sorry, I encountered an issue. Please try again.";

      // Simulate streaming
      let current = "";
      const words = full.split(" ");
      for (let i = 0; i < words.length; i++) {
        if (!streamRef.current) break;
        current += (i > 0 ? " " : "") + words[i];
        setMessages((p) => ({
          ...p,
          [chatId]: (p[chatId] || []).map((m) => m.id === aiMsgId ? { ...m, content: current } : m),
        }));
        await sleep(28 + Math.random() * 20);
      }
    } catch {
      setMessages((p) => ({
        ...p,
        [chatId]: (p[chatId] || []).map((m) => m.id === aiMsgId ? { ...m, content: "Sorry, I encountered a network error. Please check your connection and try again." } : m),
      }));
    } finally {
      setStreaming(false);
      setThinking(false);
      streamRef.current = false;
    }
  };

  const stopStreaming = () => {
    streamRef.current = false;
    setStreaming(false);
    setThinking(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setUser({ name: "Haji Khan", email: "haji@zyphora.ai", plan: "Pro" });
    setPage("chat");
    addToast("Welcome back to Zyphora AI! ✨", "success");
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setUser({ name: "New User", email: "user@zyphora.ai", plan: "Free" });
    setPage("chat");
    addToast("Account created! Welcome to Zyphora AI 🚀", "success");
  };

  const copyMessage = (text) => {
    navigator.clipboard.writeText(text).then(() => addToast("Copied to clipboard", "success"));
  };

  const filteredChats = chats.filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const currentMessages = activeChatId ? (messages[activeChatId] || []) : [];

  // ─── Splash Screen ─────────────────────────────────────────────────────
  const SplashScreen = () => (
    <div className={`splash${splashDone ? " hidden" : ""}`}>
      <div className="splash-orb splash-orb1" />
      <div className="splash-orb splash-orb2" />
      <div className="splash-orb splash-orb3" />
      <div className="splash-logo"><span>Zyphora AI</span></div>
      <div className="splash-sub">Powered by Larkana Intelligence Labs</div>
      <div className="splash-bar"><div className="splash-bar-fill" /></div>
    </div>
  );

  // ─── Sidebar ───────────────────────────────────────────────────────────
  const Sidebar = () => (
    <>
      <div className={`sidebar-overlay${mobileSidebarOpen ? " show" : ""}`} onClick={() => setMobileSidebarOpen(false)} />
      <div className={`sidebar${!sidebarOpen && window.innerWidth > 768 ? " collapsed" : ""}${mobileSidebarOpen ? " open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">⚡</div>
            <span>Zyphora AI</span>
          </div>
          <button className="new-chat-btn" onClick={createNewChat}>
            ✏️ New Conversation
          </button>
        </div>
        <div className="sidebar-search">
          <input placeholder="🔍 Search conversations…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div className="sidebar-section">Recent</div>
        <div className="sidebar-chats">
          {filteredChats.map((c) => (
            <div key={c.id} className={`chat-item${c.active ? " active" : ""}`} onClick={() => selectChat(c.id)}>
              <span className="chat-item-icon">💬</span>
              <span className="chat-item-name">{c.name}</span>
              <span className="chat-item-del" onClick={(e) => deleteChat(c.id, e)}>✕</span>
            </div>
          ))}
          {filteredChats.length === 0 && (
            <div style={{ padding: "20px 10px", textAlign: "center", fontSize: "0.8rem", color: "var(--text3)" }}>No chats found</div>
          )}
        </div>
        <div className="sidebar-footer">
          <div className="sidebar-nav">
            <div className={`sidebar-nav-item${page === "chat" ? " active" : ""}`} onClick={() => { setPage("chat"); setMobileSidebarOpen(false); }}>
              <span className="icon">💬</span> Chat
            </div>
            <div className={`sidebar-nav-item${page === "tools" ? " active" : ""}`} onClick={() => { setPage("tools"); setMobileSidebarOpen(false); }}>
              <span className="icon">🛠️</span> AI Tools
            </div>
            <div className={`sidebar-nav-item${page === "dashboard" ? " active" : ""}`} onClick={() => { setPage("dashboard"); setMobileSidebarOpen(false); }}>
              <span className="icon">📊</span> Dashboard
            </div>
            <div className={`sidebar-nav-item${page === "settings" ? " active" : ""}`} onClick={() => { setPage("settings"); setMobileSidebarOpen(false); }}>
              <span className="icon">⚙️</span> Settings
            </div>
            {user?.email === "haji@zyphora.ai" && (
              <div className={`sidebar-nav-item${page === "admin" ? " active" : ""}`} onClick={() => { setPage("admin"); setMobileSidebarOpen(false); }}>
                <span className="icon">🛡️</span> Admin
              </div>
            )}
          </div>
          <div style={{ height: 12 }} />
          {user ? (
            <div className="user-card" onClick={() => setPage("settings")}>
              <div className="user-avatar">{user.name[0]}</div>
              <div className="user-info">
                <div className="user-name">{user.name}</div>
                <div className="user-plan">✨ {user.plan} Plan</div>
              </div>
              <span style={{ fontSize: 14, color: "var(--text3)" }}>⚙️</span>
            </div>
          ) : (
            <button className="new-chat-btn" style={{ justifyContent: "center" }} onClick={() => setPage("login")}>
              🔐 Sign In
            </button>
          )}
        </div>
      </div>
    </>
  );

  // ─── Topbar ────────────────────────────────────────────────────────────
  const Topbar = () => (
    <div className="topbar">
      <button className="topbar-toggle" onClick={() => { if (window.innerWidth <= 768) setMobileSidebarOpen(!mobileSidebarOpen); else setSidebarOpen(!sidebarOpen); }}>
        ☰
      </button>
      <div className="topbar-model">
        <div className="model-dot" />
        Zyphora Sonnet · Pro
      </div>
      <div className="topbar-right">
        <button className="icon-btn" title="Search" onClick={() => addToast("Search coming soon", "info")}>🔍</button>
        <button className="icon-btn" title="Share" onClick={() => addToast("Link copied to clipboard!", "success")}>🔗</button>
        {!user ? (
          <button className="btn-primary" style={{ padding: "7px 16px", fontSize: "0.82rem" }} onClick={() => setPage("login")}>Sign In</button>
        ) : (
          <div className="user-avatar" style={{ width: 32, height: 32, cursor: "pointer", fontSize: 14 }} onClick={() => setPage("settings")}>{user.name[0]}</div>
        )}
      </div>
    </div>
  );

  // ─── Landing Page ──────────────────────────────────────────────────────
  const LandingPage = () => (
    <div className="landing">
      {/* Hero */}
      <div className="hero">
        <div className="hero-orb hero-orb1" />
        <div className="hero-orb hero-orb2" />
        <div className="hero-orb hero-orb3" />
        <div className="hero-badge"><span className="hero-badge-dot" /> Now in Public Beta — Try Free</div>
        <h1 className="hero-title">
          The Future of<br /><span className="grad">Intelligent Conversations</span>
        </h1>
        <p className="hero-sub">
          Zyphora AI is a next-generation AI platform designed for creators, engineers, researchers, and thinkers who demand more from artificial intelligence.
        </p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={createNewChat}>Start Chatting Free →</button>
          <button className="btn-secondary" onClick={() => setPage("tools")}>Explore AI Tools</button>
        </div>
        {/* Demo chat */}
        <div className="hero-demo">
          <div className="demo-bar">
            <div className="demo-dot" style={{ background: "#ef4444" }} />
            <div className="demo-dot" style={{ background: "#f59e0b" }} />
            <div className="demo-dot" style={{ background: "#22c55e" }} />
            <span style={{ marginLeft: 8, fontSize: "0.75rem", color: "var(--text3)" }}>Zyphora AI · New Conversation</span>
          </div>
          <div className="demo-msg user">Write me a Python function that detects anomalies in time-series data using statistical methods.</div>
          <div className="demo-msg ai">
            Here's a robust anomaly detection function using Z-score and IQR methods:<br /><br />
            <span style={{ color: "var(--accent3)", fontFamily: "monospace", fontSize: "0.82rem" }}>def detect_anomalies(data, threshold=2.5):</span><br />
            <span style={{ color: "var(--text2)", fontSize: "0.82rem" }}>    # Z-score based detection with IQR fallback…</span>
          </div>
          <div className="demo-msg ai" style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px" }}>
            <div className="typing-dots"><span /><span /><span /></div>
            <span style={{ fontSize: "0.8rem", color: "var(--text2)" }}>Zyphora is thinking…</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: "0 24px 80px" }}>
        <div className="section">
          <div className="hero-badge" style={{ marginBottom: 20 }}><span className="hero-badge-dot" /> Core Capabilities</div>
          <h2 className="section-title">Everything you need,<br />nothing you don't</h2>
          <p className="section-sub">Built from the ground up to give you the most powerful, elegant, and reliable AI experience possible.</p>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing */}
        <div className="section">
          <div className="hero-badge" style={{ marginBottom: 20 }}><span className="hero-badge-dot" /> Pricing</div>
          <h2 className="section-title">Simple, transparent pricing</h2>
          <p className="section-sub">Start free. Upgrade when you're ready. No hidden fees, no surprises.</p>
          <div className="pricing-grid">
            {PRICING.map((p) => (
              <div key={p.name} className={`pricing-card${p.featured ? " featured" : ""}`}>
                {p.badge && <div className="pricing-badge">{p.badge}</div>}
                <div className="pricing-name">{p.name}</div>
                <div className="pricing-price">{p.price}<span> {p.per}</span></div>
                <div className="pricing-desc">{p.desc}</div>
                <ul className="pricing-features">
                  {p.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <button className={p.featured ? "btn-primary" : "btn-secondary"} style={{ width: "100%", padding: "11px" }} onClick={() => user ? addToast("Subscription upgrade coming soon!", "info") : setPage("signup")}>
                  {p.name === "Free" ? "Get Started Free" : `Upgrade to ${p.name}`}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials */}
        <div className="section">
          <div className="hero-badge" style={{ marginBottom: 20 }}><span className="hero-badge-dot" /> Testimonials</div>
          <h2 className="section-title">Loved by professionals</h2>
          <p className="section-sub">Join thousands of creators, engineers, and thinkers using Zyphora every day.</p>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="testimonial-card">
                <div className="testimonial-stars">{t.stars}</div>
                <div className="testimonial-text">"{t.text}"</div>
                <div className="testimonial-author">
                  <div className="testimonial-avatar" style={{ background: t.color }}>{t.name[0]}</div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="section">
          <div className="hero-badge" style={{ marginBottom: 20 }}><span className="hero-badge-dot" /> FAQ</div>
          <h2 className="section-title">Frequently asked questions</h2>
          <p className="section-sub">Everything you need to know about Zyphora AI.</p>
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div key={i} className="faq-item">
                <div className="faq-q" onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                  <span>{f.q}</span>
                  <span>{faqOpen === i ? "−" : "+"}</span>
                </div>
                {faqOpen === i && <div className="faq-a">{f.a}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Contact / Newsletter */}
        <div className="section">
          <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 24, padding: "40px", textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(59,130,246,0.05), transparent 50%)", pointerEvents: "none" }} />
            <h2 className="section-title" style={{ marginBottom: 8 }}>Stay at the frontier</h2>
            <p style={{ color: "var(--text2)", marginBottom: 24, fontSize: "0.95rem" }}>Get early access to new features, AI research insights, and exclusive updates.</p>
            <div style={{ display: "flex", gap: 10, maxWidth: 440, margin: "0 auto 20px", flexWrap: "wrap" }}>
              <input className="form-input" placeholder="Enter your email address" style={{ flex: 1, minWidth: 200 }} />
              <button className="btn-primary" onClick={() => addToast("Subscribed successfully! 🎉", "success")}>Subscribe</button>
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text3)" }}>No spam ever. Unsubscribe anytime.</div>
          </div>
        </div>

        {/* Footer */}
        <div className="footer">
          <div className="footer-grid">
            <div>
              <div className="footer-brand"><span>Zyphora AI</span></div>
              <div className="footer-desc">The most advanced AI platform for professionals, creators, and visionaries. Powered by Larkana Intelligence Labs.</div>
              <div className="footer-social">
                <a href="https://facebook.com/NaveedKhanMarfani" target="_blank" rel="noreferrer">📘 NaveedKhanMarfani</a>
              </div>
            </div>
            <div className="footer-col">
              <h4>Product</h4>
              <a onClick={() => setPage("tools")}>AI Tools</a>
              <a onClick={() => setPage("dashboard")}>Dashboard</a>
              <a onClick={() => addToast("API docs coming soon!", "info")}>API Docs</a>
              <a onClick={() => addToast("Changelog coming soon!", "info")}>Changelog</a>
            </div>
            <div className="footer-col">
              <h4>Company</h4>
              <a onClick={() => addToast("About page coming soon!", "info")}>About Us</a>
              <a onClick={() => addToast("Blog coming soon!", "info")}>Blog</a>
              <a onClick={() => addToast("Careers coming soon!", "info")}>Careers</a>
              <a href="https://facebook.com/NaveedKhanMarfani" target="_blank" rel="noreferrer">Contact</a>
            </div>
            <div className="footer-col">
              <h4>Legal</h4>
              <a onClick={() => addToast("Privacy policy coming soon!", "info")}>Privacy Policy</a>
              <a onClick={() => addToast("Terms coming soon!", "info")}>Terms of Service</a>
              <a onClick={() => addToast("Cookie policy coming soon!", "info")}>Cookie Policy</a>
            </div>
          </div>
          <div className="footer-bottom">
            <div className="footer-copy">
              © 2025 Zyphora AI · Powered by <a href="https://facebook.com/NaveedKhanMarfani" target="_blank" rel="noreferrer">Larkana Intelligence Labs</a>
              <br />Designed & Developed by <strong>Haji Khan (Naveed Ali Chandio)</strong> · 📞 03190139872
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--text3)" }}>Made with ❤️ for the future</div>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Chat Page ─────────────────────────────────────────────────────────
  const ChatPage = () => (
    <div className="chat-page">
      <div className="chat-messages">
        {currentMessages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-welcome-logo">⚡</div>
            <h2>How can I help you today?</h2>
            <p>I'm Zyphora AI — your premium intelligent assistant. Ask me anything, upload files, or use the tools below to get started.</p>
            <div className="suggestions-grid">
              {SUGGESTIONS.map((s) => (
                <div key={s.title} className="suggestion" onClick={() => { setInput(s.title); textareaRef.current?.focus(); }}>
                  <div className="suggestion-icon">{s.icon}</div>
                  <div className="suggestion-title">{s.title}</div>
                  <div className="suggestion-desc">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="message-group">
            {currentMessages.map((m) => (
              <div key={m.id} className={`msg ${m.role}`}>
                {m.role === "ai" && <div className="msg-avatar ai-avatar">Z</div>}
                <div>
                  <div className={`msg-bubble ${m.role}`} dangerouslySetInnerHTML={{ __html: m.role === "ai" ? renderMarkdown(m.content) : m.content.replace(/</g, "&lt;") }} />
                  {m.role === "ai" && m.content && (
                    <div className="msg-actions">
                      <button className="msg-action-btn" onClick={() => copyMessage(m.content)}>📋 Copy</button>
                      <button className="msg-action-btn" onClick={() => addToast("Response regenerating…", "info")}>🔄 Regenerate</button>
                      <button className="msg-action-btn" onClick={() => addToast("Feedback sent!", "success")}>👍</button>
                      <button className="msg-action-btn" onClick={() => addToast("Feedback sent!", "success")}>👎</button>
                    </div>
                  )}
                </div>
                {m.role === "user" && <div className="msg-avatar user-avatar">{user ? user.name[0] : "U"}</div>}
              </div>
            ))}
            {thinking && (
              <div className="msg ai">
                <div className="msg-avatar ai-avatar">Z</div>
                <div className="thinking">
                  <div className="typing-dots"><span /><span /><span /></div>
                  Zyphora is thinking…
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <div className="chat-input-box">
          <div className="input-toolbar">
            <button className="toolbar-btn" onClick={() => addToast("File upload panel opening…", "info")}>📎 Attach</button>
            <button className="toolbar-btn" onClick={() => addToast("Image upload ready", "info")}>🖼️ Image</button>
            <button className="toolbar-btn" onClick={() => addToast("Web search enabled", "success")}>🌐 Search</button>
            <button className="toolbar-btn" onClick={() => setPage("tools")}>🛠️ Tools</button>
          </div>
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="chat-textarea"
              placeholder="Message Zyphora AI… (Shift+Enter for new line)"
              value={input}
              onChange={handleTextareaInput}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            {streaming ? (
              <button className="stop-btn" onClick={stopStreaming} title="Stop generating">⏹</button>
            ) : (
              <button className="send-btn" onClick={sendMessage} disabled={!input.trim()}>↑</button>
            )}
          </div>
          <div className="input-hint">Zyphora AI can make mistakes. Consider checking important information.</div>
        </div>
      </div>
    </div>
  );

  // ─── Auth Pages ────────────────────────────────────────────────────────
  const LoginPage = () => (
    <div className="auth-page">
      <div className="auth-orb auth-orb1" /><div className="auth-orb auth-orb2" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">⚡</div>
          <div className="auth-logo-name"><span>Zyphora AI</span></div>
        </div>
        <div className="auth-title">Welcome back</div>
        <div className="auth-subtitle">Sign in to continue your conversations</div>
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Email address</label>
            <input className="form-input" type="email" placeholder="you@example.com" defaultValue="haji@zyphora.ai" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" defaultValue="password" required />
            <span className="auth-forgot">Forgot password?</span>
          </div>
          <button className="auth-btn" type="submit">Sign In to Zyphora</button>
        </form>
        <div className="auth-divider"><span>or continue with</span></div>
        <button className="google-btn" onClick={handleLogin}>🔷 Continue with Google</button>
        <div className="auth-switch">Don't have an account? <a onClick={() => setPage("signup")}>Create one free</a></div>
      </div>
    </div>
  );

  const SignupPage = () => (
    <div className="auth-page">
      <div className="auth-orb auth-orb1" /><div className="auth-orb auth-orb2" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">⚡</div>
          <div className="auth-logo-name"><span>Zyphora AI</span></div>
        </div>
        <div className="auth-title">Create your account</div>
        <div className="auth-subtitle">Join thousands of professionals using Zyphora AI</div>
        <form onSubmit={handleSignup}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div className="form-group"><label className="form-label">First name</label><input className="form-input" placeholder="Haji" required /></div>
            <div className="form-group"><label className="form-label">Last name</label><input className="form-input" placeholder="Khan" required /></div>
          </div>
          <div className="form-group"><label className="form-label">Email address</label><input className="form-input" type="email" placeholder="you@example.com" required /></div>
          <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" placeholder="Min. 8 characters" required /></div>
          <button className="auth-btn" type="submit">Create Free Account →</button>
        </form>
        <div className="auth-divider"><span>or</span></div>
        <button className="google-btn" onClick={handleSignup}>🔷 Continue with Google</button>
        <div className="auth-switch">Already have an account? <a onClick={() => setPage("login")}>Sign in</a></div>
        <div style={{ fontSize: "0.72rem", color: "var(--text3)", textAlign: "center", marginTop: 12 }}>By signing up, you agree to our Terms & Privacy Policy.</div>
      </div>
    </div>
  );

  // ─── Tools Page ────────────────────────────────────────────────────────
  const ToolsPage = () => (
    <div className="tools-page">
      <div className="tools-inner">
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: "1.8rem", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 6 }}>AI Tools</h1>
          <p style={{ color: "var(--text2)", fontSize: "0.9rem" }}>Specialized AI assistants for every task. Click any tool to start.</p>
        </div>
        <div className="tools-grid">
          {TOOLS.map((t) => (
            <div key={t.name} className="tool-card" onClick={() => { setInput(`Use the ${t.name} tool: `); setPage("chat"); if (!activeChatId) createNewChat(); }}>
              <div className="tool-card-icon">{t.icon}</div>
              <div className="tool-card-name">{t.name}</div>
              <div className="tool-card-desc">{t.desc}</div>
              {t.badge && <span className={`tool-badge ${t.badge}`}>{t.badge === "pro" ? "⭐ Pro" : "🆕 New"}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ─── Dashboard ─────────────────────────────────────────────────────────
  const DashboardPage = () => (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        <div className="dashboard-title">Dashboard</div>
        <div className="dashboard-sub">Welcome back, {user?.name || "Guest"}. Here's your AI usage overview.</div>
        <div className="stats-grid">
          {[
            { label: "Total Messages", value: `${chats.length * 12 + Object.values(messages).flat().length}`, change: "↑ 24% this week" },
            { label: "Conversations", value: `${chats.length}`, change: "↑ 3 new today" },
            { label: "Files Analyzed", value: "7", change: "↑ 2 today" },
            { label: "AI Tools Used", value: "14", change: "↑ 5 this week" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ background: "linear-gradient(135deg,#60a5fa,#14b8a6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.value}</div>
              <div className="stat-change">{s.change}</div>
            </div>
          ))}
        </div>
        <div className="dashboard-grid">
          <div className="dash-card">
            <h3>Recent Activity</h3>
            {[
              { icon: "💬", name: "New conversation started", time: "2 min ago" },
              { icon: "📁", name: "PDF analyzed: Q4 Report", time: "14 min ago" },
              { icon: "💻", name: "Code generated: auth.py", time: "1 hour ago" },
              { icon: "✍️", name: "Email drafted and copied", time: "2 hours ago" },
              { icon: "🔍", name: "Web research: AI trends", time: "Yesterday" },
            ].map((a) => (
              <div key={a.name} className="activity-item">
                <div className="activity-icon">{a.icon}</div>
                <div className="activity-info">
                  <div className="activity-name">{a.name}</div>
                  <div className="activity-time">{a.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div>
            <div className="dash-card" style={{ marginBottom: 16 }}>
              <h3>Usage This Month</h3>
              {[
                { label: "Messages", used: 340, total: 1000 },
                { label: "File Uploads", used: 7, total: 50 },
                { label: "API Calls", used: 2400, total: 10000 },
              ].map((u) => (
                <div key={u.label} className="usage-bar-row">
                  <div className="usage-bar-label"><span>{u.label}</span><span>{u.used}/{u.total}</span></div>
                  <div className="usage-bar"><div className="usage-bar-fill" style={{ width: `${(u.used / u.total) * 100}%` }} /></div>
                </div>
              ))}
            </div>
            <div className="dash-card">
              <h3>Subscription</h3>
              <div style={{ textAlign: "center", padding: "12px 0" }}>
                <div style={{ fontSize: "2rem", marginBottom: 6 }}>✨</div>
                <div style={{ fontFamily: "var(--font-head)", fontSize: "1.1rem", fontWeight: 700, marginBottom: 4 }}>{user?.plan || "Free"} Plan</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text2)", marginBottom: 16 }}>Renews June 1, 2026</div>
                <button className="btn-primary" style={{ width: "100%", padding: "9px" }} onClick={() => addToast("Upgrade page coming soon!", "info")}>Upgrade Plan ↗</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Settings ──────────────────────────────────────────────────────────
  const SettingsPage = () => {
    const tabs = ["General", "Appearance", "AI Model", "Privacy", "Voice", "Account"];
    const colors = ["#3b82f6", "#14b8a6", "#ec4899", "#f59e0b", "#8b5cf6", "#22c55e"];
    return (
      <div className="settings-page">
        <div className="settings-inner">
          <div className="settings-title">Settings</div>
          <div className="settings-tabs">
            {tabs.map((t) => (
              <div key={t} className={`settings-tab${settingsTab === t.toLowerCase().replace(" ", "") ? " active" : ""}`}
                onClick={() => setSettingsTab(t.toLowerCase().replace(" ", ""))}>{t}</div>
            ))}
          </div>

          {(settingsTab === "general" || !settingsTab) && (
            <div className="settings-section">
              <h3>General Settings</h3>
              {[
                { label: "Language", sub: "Interface display language", ctrl: <select className="settings-select"><option>English (US)</option><option>Arabic</option><option>Urdu</option><option>French</option><option>Spanish</option></select> },
                { label: "Region", sub: "Your geographic region", ctrl: <select className="settings-select"><option>Pakistan</option><option>United States</option><option>United Kingdom</option><option>UAE</option></select> },
                { label: "Timezone", sub: "Used for timestamps", ctrl: <select className="settings-select"><option>PKT (UTC+5)</option><option>UTC</option><option>EST</option></select> },
                { label: "Notifications", sub: "System and AI response alerts", ctrl: <label className="toggle"><input type="checkbox" checked={notifications} onChange={() => setNotifications(!notifications)} /><span className="toggle-slider" /></label> },
                { label: "Auto-save chats", sub: "Automatically save conversation history", ctrl: <label className="toggle"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label> },
              ].map((r) => (
                <div key={r.label} className="settings-row">
                  <div className="settings-row-label"><h4>{r.label}</h4><p>{r.sub}</p></div>
                  {r.ctrl}
                </div>
              ))}
            </div>
          )}

          {settingsTab === "appearance" && (
            <div className="settings-section">
              <h3>Appearance Settings</h3>
              {[
                { label: "Dark Mode", sub: "Enable dark color scheme", ctrl: <label className="toggle"><input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} /><span className="toggle-slider" /></label> },
                { label: "AMOLED Mode", sub: "Pure black background for OLED displays", ctrl: <label className="toggle"><input type="checkbox" /><span className="toggle-slider" /></label> },
                { label: "Font Size", sub: `Current: ${fontSize}px`, ctrl: <input type="range" className="range-input" min={12} max={18} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} /> },
                { label: "Accent Color", sub: "Customize the primary UI color", ctrl: <div className="color-picker-row">{colors.map((c) => <div key={c} className={`color-swatch${accentColor === c ? " active" : ""}`} style={{ background: c }} onClick={() => setAccentColor(c)} />)}</div> },
                { label: "Chat Density", sub: "Message spacing and layout", ctrl: <select className="settings-select"><option>Comfortable</option><option>Compact</option><option>Spacious</option></select> },
              ].map((r) => (
                <div key={r.label} className="settings-row">
                  <div className="settings-row-label"><h4>{r.label}</h4><p>{r.sub}</p></div>
                  {r.ctrl}
                </div>
              ))}
            </div>
          )}

          {settingsTab === "aimodel" && (
            <div className="settings-section">
              <h3>AI Model Settings</h3>
              {[
                { label: "AI Model", sub: "Select intelligence tier", ctrl: <select className="settings-select"><option>Zyphora Sonnet (Fast)</option><option>Zyphora Opus (Powerful)</option><option>Zyphora Haiku (Quick)</option></select> },
                { label: "Personality", sub: "AI communication style", ctrl: <select className="settings-select" value={aiPersonality} onChange={(e) => setAiPersonality(e.target.value)}><option value="balanced">Balanced</option><option value="precise">Precise & Formal</option><option value="friendly">Friendly & Casual</option><option value="creative">Creative & Expressive</option></select> },
                { label: "Response Length", sub: "Default response verbosity", ctrl: <select className="settings-select"><option>Auto</option><option>Concise</option><option>Detailed</option><option>Comprehensive</option></select> },
                { label: "Research Mode", sub: "Web-grounded, cited answers", ctrl: <label className="toggle"><input type="checkbox" /><span className="toggle-slider" /></label> },
                { label: "Code Mode", sub: "Optimize for programming tasks", ctrl: <label className="toggle"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label> },
                { label: "Fast Mode", sub: "Prioritize speed over depth", ctrl: <label className="toggle"><input type="checkbox" /><span className="toggle-slider" /></label> },
              ].map((r) => (
                <div key={r.label} className="settings-row">
                  <div className="settings-row-label"><h4>{r.label}</h4><p>{r.sub}</p></div>
                  {r.ctrl}
                </div>
              ))}
            </div>
          )}

          {settingsTab === "privacy" && (
            <div className="settings-section">
              <h3>Privacy & Security</h3>
              {[
                { label: "Two-Factor Auth", sub: "Secure your account with 2FA", ctrl: <label className="toggle"><input type="checkbox" checked={twoFA} onChange={() => { setTwoFA(!twoFA); addToast(twoFA ? "2FA disabled" : "2FA enabled ✅", "success"); }} /><span className="toggle-slider" /></label> },
                { label: "Chat History", sub: "Allow Zyphora to store conversations", ctrl: <label className="toggle"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label> },
                { label: "Data Controls", sub: "Manage how your data is used", ctrl: <button className="settings-btn" style={{ background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)" }}>Manage →</button> },
                { label: "Clear History", sub: "Delete all conversation history", ctrl: <button className="settings-btn danger" onClick={() => { setMessages({}); setChats([]); addToast("History cleared", "success"); }}>Clear All</button> },
                { label: "Delete Account", sub: "Permanently remove your account", ctrl: <button className="settings-btn danger" onClick={() => addToast("Contact support to delete account", "info")}>Delete</button> },
              ].map((r) => (
                <div key={r.label} className="settings-row">
                  <div className="settings-row-label"><h4>{r.label}</h4><p>{r.sub}</p></div>
                  {r.ctrl}
                </div>
              ))}
            </div>
          )}

          {settingsTab === "voice" && (
            <div className="settings-section">
              <h3>Voice Settings</h3>
              {[
                { label: "Voice Model", sub: "AI voice for text-to-speech", ctrl: <select className="settings-select"><option>Zyphora Aria (Natural)</option><option>Zyphora Nova (Energetic)</option><option>Zyphora Echo (Deep)</option></select> },
                { label: "Speech Speed", sub: "Rate of AI speech output", ctrl: <input type="range" className="range-input" min={0.5} max={2} step={0.1} defaultValue={1} /> },
                { label: "Speech Language", sub: "Voice synthesis language", ctrl: <select className="settings-select"><option>English (US)</option><option>Urdu</option><option>Arabic</option></select> },
                { label: "Voice Input", sub: "Enable microphone for voice chat", ctrl: <label className="toggle"><input type="checkbox" defaultChecked /><span className="toggle-slider" /></label> },
              ].map((r) => (
                <div key={r.label} className="settings-row">
                  <div className="settings-row-label"><h4>{r.label}</h4><p>{r.sub}</p></div>
                  {r.ctrl}
                </div>
              ))}
            </div>
          )}

          {settingsTab === "account" && (
            <div className="settings-section">
              <h3>Account</h3>
              {user ? (
                <>
                  <div className="settings-row">
                    <div className="settings-row-label"><h4>Name</h4><p>Your display name</p></div>
                    <input className="form-input" defaultValue={user.name} style={{ width: 200 }} />
                  </div>
                  <div className="settings-row">
                    <div className="settings-row-label"><h4>Email</h4><p>Account email address</p></div>
                    <span style={{ fontSize: "0.84rem", color: "var(--text2)" }}>{user.email}</span>
                  </div>
                  <div className="settings-row">
                    <div className="settings-row-label"><h4>Plan</h4><p>Current subscription tier</p></div>
                    <span style={{ color: "var(--gold)", fontSize: "0.84rem", fontWeight: 600 }}>✨ {user.plan}</span>
                  </div>
                  <div className="settings-row">
                    <div className="settings-row-label"><h4>Contact</h4><p>Official contact number</p></div>
                    <span style={{ fontSize: "0.84rem", color: "var(--text2)" }}>03190139872</span>
                  </div>
                  <div className="settings-row">
                    <div className="settings-row-label"><h4>Sign Out</h4><p>Sign out of all devices</p></div>
                    <button className="settings-btn danger" onClick={() => { setUser(null); setPage("landing"); addToast("Signed out successfully", "success"); }}>Sign Out</button>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: "32px 0" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 12 }}>👤</div>
                  <div style={{ marginBottom: 16, color: "var(--text2)" }}>You're not signed in</div>
                  <button className="btn-primary" onClick={() => setPage("login")}>Sign In →</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ─── Admin ─────────────────────────────────────────────────────────────
  const AdminPage = () => (
    <div className="admin-page">
      <div className="admin-inner">
        <h1 style={{ fontFamily: "var(--font-head)", fontSize: "1.8rem", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 6 }}>Admin Panel</h1>
        <p style={{ color: "var(--text2)", marginBottom: 24, fontSize: "0.9rem" }}>Zyphora AI · Larkana Intelligence Labs</p>
        <div className="admin-grid">
          {[
            { label: "Total Users", val: "12,847" },
            { label: "Active Today", val: "2,341" },
            { label: "Messages/Day", val: "89.2K" },
            { label: "Revenue (MoM)", val: "$47.8K" },
            { label: "API Calls", val: "1.2M" },
            { label: "Avg. Latency", val: "220ms" },
          ].map((s) => (
            <div key={s.label} className="admin-stat">
              <div className="admin-stat-label">{s.label}</div>
              <div className="admin-stat-val" style={{ background: "linear-gradient(135deg,#60a5fa,#14b8a6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.val}</div>
            </div>
          ))}
        </div>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>User</th><th>Email</th><th>Plan</th><th>Status</th><th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: "Haji Khan", email: "haji@zyphora.ai", plan: "Pro", status: "active", joined: "Jan 2025" },
                { name: "Naveed Ali Chandio", email: "naveed@zyphora.ai", plan: "Ultra", status: "active", joined: "Jan 2025" },
                { name: "Sarah Chen", email: "sarah@example.com", plan: "Pro", status: "active", joined: "Feb 2025" },
                { name: "Marcus Rivera", email: "marcus@example.com", plan: "Free", status: "active", joined: "Mar 2025" },
                { name: "Aisha Patel", email: "aisha@example.com", plan: "Ultra", status: "inactive", joined: "Apr 2025" },
              ].map((u) => (
                <tr key={u.email}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: "var(--text2)" }}>{u.email}</td>
                  <td>{u.plan}</td>
                  <td><span className={`status-badge ${u.status}`}>{u.status}</span></td>
                  <td style={{ color: "var(--text2)" }}>{u.joined}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ─── Render ────────────────────────────────────────────────────────────
  const renderPage = () => {
    if (page === "landing") return <LandingPage />;
    if (page === "login") return <LoginPage />;
    if (page === "signup") return <SignupPage />;
    return (
      <>
        <Topbar />
        <div className="page">
          {page === "chat" && <ChatPage />}
          {page === "tools" && <ToolsPage />}
          {page === "dashboard" && <DashboardPage />}
          {page === "settings" && <SettingsPage />}
          {page === "admin" && <AdminPage />}
        </div>
      </>
    );
  };

  return (
    <>
      <style>{css}</style>
      <SplashScreen />
      <div className="app">
        {page !== "landing" && page !== "login" && page !== "signup" && <Sidebar />}
        <div className="main">
          {renderPage()}
        </div>
      </div>
      <Toast toasts={toasts} />
    </>
  );
}
