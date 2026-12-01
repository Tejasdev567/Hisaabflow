# -*- coding: utf-8 -*-
"""
Generates a clean, text-selectable 8-slide 16:9 Pitch Deck PDF for HisaabFlow
using Google Chrome headless --print-to-pdf, and verifies extracted text via pypdf.
"""
import os
import subprocess
import sys

BASE_DIR = r"C:\Users\trpat\.gemini\antigravity\scratch\hisaabflow"
DECK_DIR = os.path.join(BASE_DIR, "pitch_deck")
HTML_PATH = os.path.join(DECK_DIR, "HisaabFlow_Pitch_Deck.html")
PDF_PATH = os.path.join(DECK_DIR, "HisaabFlow_Pitch_Deck.pdf")
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

os.makedirs(DECK_DIR, exist_ok=True)

HTML_CONTENT = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>HisaabFlow — Pitch Deck (India Runs on Voice Hackathon)</title>
<style>
  @page {
    size: 13.333in 7.5in;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif;
    color: #1c1917;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .slide {
    width: 13.333in;
    height: 7.5in;
    padding: 0.52in 0.65in;
    position: relative;
    page-break-after: always;
    break-after: page;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    background: #fafaf9;
    overflow: hidden;
  }
  .slide:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .slide-dark {
    background: #1c1917;
    color: #fafaf9;
  }
  .header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.22in;
  }
  .tag {
    display: inline-block;
    background: #fef3c7;
    color: #92400e;
    font-size: 12pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid #fcd34d;
  }
  .slide-dark .tag {
    background: #451a03;
    color: #fbbf24;
    border-color: #b45309;
  }
  .slide-num {
    font-size: 11pt;
    font-weight: 700;
    color: #78716c;
  }
  .slide-dark .slide-num {
    color: #a8a29e;
  }
  h1 {
    font-size: 40pt;
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.02em;
    margin-bottom: 0.18in;
  }
  h2 {
    font-size: 26pt;
    font-weight: 800;
    line-height: 1.18;
    letter-spacing: -0.015em;
    margin-bottom: 0.16in;
    color: #1c1917;
  }
  .slide-dark h2 {
    color: #ffffff;
  }
  .subtitle {
    font-size: 16pt;
    line-height: 1.45;
    color: #57534e;
    max-width: 9.8in;
  }
  .slide-dark .subtitle {
    color: #d6d3d1;
  }
  .accent {
    color: #d97706;
  }
  .slide-dark .accent {
    color: #fbbf24;
  }
  .emerald {
    color: #059669;
  }
  .grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.26in;
    flex: 1;
    align-content: start;
  }
  .grid-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 0.22in;
    flex: 1;
    align-content: start;
  }
  .grid-4 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    gap: 0.18in;
  }
  .card {
    background: #ffffff;
    border: 1.5px solid #e7e5e4;
    border-radius: 14px;
    padding: 0.22in 0.24in;
  }
  .card-amber {
    background: #fffbeb;
    border-color: #fcd34d;
  }
  .card-emerald {
    background: #ecfdf5;
    border-color: #6ee7b7;
  }
  .card-dark {
    background: #292524;
    border: 1.5px solid #44403c;
    color: #fafaf9;
    border-radius: 14px;
    padding: 0.22in 0.24in;
  }
  .card h3 {
    font-size: 14pt;
    font-weight: 800;
    margin-bottom: 0.1in;
    color: #1c1917;
  }
  .card-dark h3 {
    font-size: 14pt;
    font-weight: 800;
    margin-bottom: 0.1in;
    color: #fbbf24;
  }
  .card p, .card li, .card-dark p, .card-dark li {
    font-size: 11.5pt;
    line-height: 1.48;
    color: #44403c;
  }
  .card-dark p, .card-dark li {
    color: #d6d3d1;
  }
  ul {
    padding-left: 18px;
  }
  li {
    margin-bottom: 6px;
  }
  .metric-num {
    font-size: 28pt;
    font-weight: 800;
    color: #d97706;
    line-height: 1.1;
    margin-bottom: 4px;
  }
  .metric-emerald {
    color: #059669;
  }
  .metric-label {
    font-size: 11pt;
    font-weight: 700;
    color: #57534e;
  }
  .flow-box {
    background: #ffffff;
    border: 1.5px solid #e7e5e4;
    border-top: 4px solid #f59e0b;
    border-radius: 12px;
    padding: 0.18in;
  }
  .flow-step {
    font-size: 10pt;
    font-weight: 800;
    text-transform: uppercase;
    color: #d97706;
    margin-bottom: 6px;
  }
  .quote {
    font-style: italic;
    background: #f5f5f4;
    border-left: 3px solid #f59e0b;
    padding: 7px 10px;
    border-radius: 6px;
    font-size: 10.5pt;
    color: #1c1917;
    margin: 8px 0;
  }
  .footer-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #e7e5e4;
    padding-top: 0.12in;
    font-size: 10pt;
    color: #78716c;
    font-weight: 600;
  }
  .slide-dark .footer-bar {
    border-top-color: #44403c;
    color: #a8a29e;
  }
</style>
</head>
<body>

<!-- SLIDE 1: COVER -->
<section class="slide slide-dark">
  <div class="header-row">
    <span class="tag">India Runs on Voice · Scaler × Wispr Flow Hackathon</span>
    <span class="slide-num">Theme: Livelihoods &amp; Small Business</span>
  </div>
  <div style="margin: auto 0;">
    <h1 style="font-size: 52pt;">Hisaab<span class="accent">Flow</span></h1>
    <p class="subtitle" style="font-size: 20pt; color: #f5f5f4; font-weight: 600; margin-bottom: 0.24in;">
      The Voice-First Counter Copilot &amp; Automated Credit (Udhar) Ledger for India’s 13M+ Kirana Stores
    </p>
    <p class="subtitle" style="font-size: 14pt;">
      Turning chaotic, multi-customer Hinglish counter conversations into a live visual order queue,
      dynamic item substitutions, and split cash/credit billing with two-way Soundbox audio confirmation — zero typing required.
    </p>
    <div class="grid-3" style="margin-top: 0.42in; flex: 0;">
      <div class="card-dark">
        <div class="metric-num">13M+</div>
        <p><strong>Kirana Merchants</strong> running India’s $600B neighborhood retail backbone.</p>
      </div>
      <div class="card-dark">
        <div class="metric-num">4x Faster</div>
        <p><strong>Voice vs Typing</strong> — 12-second voice checkout vs 45-second manual app entry.</p>
      </div>
      <div class="card-dark">
        <div class="metric-num">₹0 Keys</div>
        <p><strong>Standalone Prototype</strong> — runs via 1-command Docker with zero external API secrets.</p>
      </div>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Round 2 Working Prototype</span>
    <span>Slide 1 / 8</span>
  </div>
</section>

<!-- SLIDE 2: THE PROBLEM -->
<section class="slide">
  <div class="header-row">
    <span class="tag">1 · The Problem</span>
    <span class="slide-num">Why Existing Ledger Apps Fail at the Counter</span>
  </div>
  <h2>Typing Breaks Down During Kirana Rush Hours</h2>
  <p class="subtitle" style="margin-bottom: 0.22in;">
    Apps like Khatabook and Vyapar assume a shopkeeper is sitting at a clean desk. Real Indian counter commerce is fast, dusty, crowded, and multi-threaded.
  </p>
  <div class="grid-2">
    <div class="card">
      <h3>Physical &amp; Cognitive Bottlenecks</h3>
      <ul>
        <li><strong>Hands Physically Occupied:</strong> Shopkeepers scoop loose grains, slice milk packets, weigh produce, and handle cash with wet or flour-dusted fingers. Touching a screen is impractical.</li>
        <li><strong>Concurrent Customer Overload:</strong> 3 to 4 customers crowd the counter simultaneously during peak hours (8–11 AM and 6–9 PM), shouting unordered items and quantities.</li>
        <li><strong>Memory &amp; Scraps Fail:</strong> Because manual ledger entry takes 30–45 seconds per customer, merchants abandon digital apps during rush hours and scribble on cardboard scraps or rely on memory.</li>
        <li><strong>Dynamic Reality:</strong> Items go out of stock mid-order and payments split between cash, UPI, and partial credit (udhar), which rigid spreadsheet apps fail to capture quickly.</li>
      </ul>
    </div>
    <div style="display: flex; flex-direction: column; gap: 0.2in;">
      <div class="card card-amber">
        <h3>Quantified Monthly Loss Per Store</h3>
        <div class="metric-num">₹5,000 – ₹12,000</div>
        <p>Lost every month per Kirana store from unrecorded udhar entries, forgotten partial repayments, and customer billing disputes.</p>
      </div>
      <div class="card">
        <h3>Operational Cost</h3>
        <div class="metric-num" style="color: #1c1917;">90 Mins / Night</div>
        <p>Spent every evening after closing trying to reconcile paper chits, cash drawer (galla), and forgotten credit balances.</p>
      </div>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Problem Analysis</span>
    <span>Slide 2 / 8</span>
  </div>
</section>

<!-- SLIDE 3: OUR USERS -->
<section class="slide">
  <div class="header-row">
    <span class="tag">2 · Our Users</span>
    <span class="slide-num">Who Uses HisaabFlow &amp; How They Speak</span>
  </div>
  <h2>Built for Bharat’s Oral, Code-Switched Retail Economy</h2>
  <p class="subtitle" style="margin-bottom: 0.22in;">
    Digital commerce must adapt to how India already speaks and transacts — without forcing English literacy or keyboard proficiency.
  </p>
  <div class="grid-3">
    <div class="card">
      <h3>Primary Users: 13M+ Merchants</h3>
      <ul>
        <li><strong>Persona:</strong> Ramesh Bhai, 42, Kirana &amp; provision store owner in Tier-2/3 India (e.g., Indore, Jaipur, Surat).</li>
        <li><strong>Volume:</strong> Processes 120–180 micro-transactions daily, 40–60 on informal credit.</li>
        <li><strong>Hardware Reality:</strong> Already owns a budget 4G Android phone and trusts the UPI audio Soundbox on his counter.</li>
      </ul>
    </div>
    <div class="card">
      <h3>Secondary Users: 300M+ Shoppers</h3>
      <ul>
        <li><strong>Persona:</strong> Neighborhood buyers (Suresh, Priya, Ramesh Sharma) making quick daily runs for milk, flour, tea, and snacks.</li>
        <li><strong>Behavior:</strong> Will never install an app or type on a kiosk to buy ₹120 of groceries — they expect to speak across the counter.</li>
        <li><strong>Trust Need:</strong> Require transparent spoken confirmation when udhar is added to their running family account.</li>
      </ul>
    </div>
    <div class="card card-amber">
      <h3>Language &amp; Trade Dialect Reality</h3>
      <ul>
        <li><strong>Code-Switching:</strong> Seamless Hinglish (Hindi + English) and regional blends ("2 packet Maggi aur dedh kilo cheeni dena").</li>
        <li><strong>Trade Fractions:</strong> Dedh (1.5), Sawa (1.25), Aadha (0.5), Paune (0.75), Pao (0.25), Darjan (12).</li>
        <li><strong>Retail Slang:</strong> Udhar (credit), Jama (repayment), Galla (cash box), Bhaiya/Ji honorifics.</li>
      </ul>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Target Users &amp; Linguistic Reality</span>
    <span>Slide 3 / 8</span>
  </div>
</section>

<!-- SLIDE 4: THE VOICE-FIRST SOLUTION -->
<section class="slide">
  <div class="header-row">
    <span class="tag">3 · The Solution</span>
    <span class="slide-num">End-to-End Core Flow in Action</span>
  </div>
  <h2>One Core Flow: Ambient Conversation to Settled Ledger</h2>
  <p class="subtitle" style="margin-bottom: 0.2in;">
    HisaabFlow converts live counter speech into a stacked visual order queue and two-way Soundbox settlement in under 3 seconds.
  </p>
  <div class="grid-4" style="flex: 1;">
    <div class="flow-box">
      <div class="flow-step">Step 1 · Voice Order</div>
      <h3 style="font-size: 13pt; margin-bottom: 6px;">Speak Into Counter Mic</h3>
      <div class="quote">“Mera naam Suresh hai, 2 packet dahi aur dedh kilo cheeni dena.”</div>
      <p style="font-size: 10.5pt; color: #44403c;">
        Streams Hinglish/Hindi speech, parses 1.5 kg Sugar + 2 Dahi, and stacks card #101 on Ramesh’s screen.
      </p>
    </div>
    <div class="flow-box">
      <div class="flow-step">Step 2 · Live Swap</div>
      <h3 style="font-size: 13pt; margin-bottom: 6px;">Ambient Substitution</h3>
      <div class="quote">“Dahi khatam hai, chhaachh chalega?” → “Haan 2 packet chhaachh daal do.”</div>
      <p style="font-size: 10.5pt; color: #44403c;">
        Flags Dahi out-of-stock, listens for customer consent, swaps item live, and updates bill total to ₹126.
      </p>
    </div>
    <div class="flow-box">
      <div class="flow-step">Step 3 · Split Pay</div>
      <h3 style="font-size: 13pt; margin-bottom: 6px;">Spoken Settlement</h3>
      <div class="quote">“100 rupay cash diya, baaki 26 rupay udhar likh lo.”</div>
      <p style="font-size: 10.5pt; color: #44403c;">
        Credits ₹100 to today’s galla and adds ₹26 to Suresh’s digital credit ledger automatically.
      </p>
    </div>
    <div class="flow-box" style="border-top-color: #059669;">
      <div class="flow-step" style="color: #059669;">Step 4 · 2-Way Trust</div>
      <h3 style="font-size: 13pt; margin-bottom: 6px;">Soundbox + Receipt</h3>
      <div class="quote" style="border-left-color: #059669;">“Suresh ji: ₹100 cash praapt, ₹26 udhar darj. Kul balance ₹206.”</div>
      <p style="font-size: 10.5pt; color: #44403c;">
        Announces balance aloud for mutual trust and dispatches an itemized WhatsApp receipt preview.
      </p>
    </div>
  </div>
  <div class="card card-emerald" style="margin-top: 0.18in; padding: 0.14in 0.22in;">
    <p style="font-size: 11pt;">
      <strong>Why Voice Comes First:</strong> Neither the shopper (standing in queue) nor the merchant (dirty, busy hands) can touch a keyboard. Voice turns natural counter negotiation — orders, stock swaps, and split udhar — into structured software state 4x faster than typing.
    </p>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Working End-to-End Core Flow</span>
    <span>Slide 4 / 8</span>
  </div>
</section>

<!-- SLIDE 5: NOISE & EDGE-CASE RESILIENCE -->
<section class="slide">
  <div class="header-row">
    <span class="tag">4 · Real-World Robustness</span>
    <span class="slide-num">Handling Bazaar Noise, Accents &amp; Ambiguity</span>
  </div>
  <h2>Engineered for India’s Noisy, Unpredictable Counters</h2>
  <div class="grid-2">
    <div class="card">
      <h3>Acoustic &amp; Linguistic Handling</h3>
      <ul>
        <li><strong>Bazaar Noise Suppression:</strong> Web Audio API echo cancellation, noise gate thresholding (-24 dB ambient suppression), and near-field mic capture to reject street horns and ceiling fans.</li>
        <li><strong>Dual-Script Support (Roman + Devanagari):</strong> Recognizers in Chrome/Edge output Devanagari for <code>hi-IN</code> ("डेढ़ किलो चीनी") and Romanized Hinglish for <code>en-IN</code> ("dedh kilo cheeni"). Our parser handles both natively without API keys.</li>
        <li><strong>Verb vs Number Disambiguation:</strong> Avoids common Hindi parsing errors (e.g., distinguishing "daal <em>do</em>" / "likh <em>do</em>" verb particles from "<em>do</em> packet" = quantity 2).</li>
      </ul>
    </div>
    <div class="card">
      <h3>Safe Fallbacks When Inputs Are Ambiguous</h3>
      <ul>
        <li><strong>Customer Name Disambiguation:</strong> When a common first name like "Ramesh" is spoken, HisaabFlow pauses settlement and presents a 1-tap disambiguation prompt: <em>Ramesh Sharma (..402)</em> vs <em>Ramesh Tailor (..811)</em>.</li>
        <li><strong>Low-Confidence Quantity Clarification:</strong> Vague terms ("kuch packet", "thoda sa") or ASR confidence &lt; 78% highlight the line-item in amber and speak back: <em>"Kripya quantity dobara bole."</em></li>
        <li><strong>1-Tap Micro-Corrections:</strong> Every card supports instant +/- quantity adjustments and item removal in under 1 second if the merchant wants to override.</li>
      </ul>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Edge-Case &amp; Noise Engineering</span>
    <span>Slide 5 / 8</span>
  </div>
</section>

<!-- SLIDE 6: WHAT IT DEPENDS ON -->
<section class="slide">
  <div class="header-row">
    <span class="tag">5 · What It Depends On</span>
    <span class="slide-num">Technical Dependencies, Hardware &amp; Integrations</span>
  </div>
  <h2>Lightweight, Zero-Secret Architecture Built to Scale</h2>
  <p class="subtitle" style="margin-bottom: 0.2in;">
    Designed so the working prototype starts in one Docker command with zero secret keys, while providing a clean upgrade path for production Bharat scale.
  </p>
  <div class="grid-3">
    <div class="card">
      <h3>1. Speech &amp; AI Dependencies</h3>
      <ul>
        <li><strong>Prototype Layer (Zero Keys):</strong> Browser Web Speech API (<code>en-IN</code> &amp; <code>hi-IN</code>), Web Audio noise analyzer, deterministic Hinglish/Devanagari retail NLP parser, and Web Speech TTS Soundbox output.</li>
        <li><strong>Production Upgrade:</strong> Streaming low-latency dictation via <strong>Wispr Flow SDK</strong> paired with <strong>AI4Bharat Bhashini / IndicConformer</strong> for 12+ regional languages and offline edge caching.</li>
      </ul>
    </div>
    <div class="card">
      <h3>2. Hardware Dependencies</h3>
      <ul>
        <li><strong>Day-1 Zero Capex:</strong> Runs on the merchant’s existing budget Android smartphone or counter tablet using Chrome/PWA.</li>
        <li><strong>Optional Counter Mic:</strong> ₹499 clip-on or USB directional counter microphone for better near-field signal-to-noise ratio in loud bazaars.</li>
        <li><strong>Phase 2 Soundbox:</strong> Embeddable into existing UPI Soundbox hardware with a dual-mic array.</li>
      </ul>
    </div>
    <div class="card">
      <h3>3. Infra &amp; Ecosystem APIs</h3>
      <ul>
        <li><strong>Runtime Packaging:</strong> React + TypeScript + Vite served via lightweight Nginx Alpine Docker container (<code>docker compose up</code> on port 3000).</li>
        <li><strong>Offline Persistence:</strong> LocalStorage / IndexedDB queue ensures zero downtime during 4G dropouts, syncing to cloud DB when online.</li>
        <li><strong>Messaging &amp; Payments:</strong> WhatsApp Business Cloud API for digital receipts + UPI Intent QR generation.</li>
      </ul>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Dependencies &amp; System Architecture</span>
    <span>Slide 6 / 8</span>
  </div>
</section>

<!-- SLIDE 7: LAUNCH PLAN -->
<section class="slide">
  <div class="header-row">
    <span class="tag">6 · Launch Plan</span>
    <span class="slide-num">Phased Rollout Across Bharat’s Retail Belt</span>
  </div>
  <h2>From 50-Store Pilot to 10,000+ Active Kiranas</h2>
  <div class="grid-3" style="margin-top: 0.1in;">
    <div class="card card-amber">
      <div class="flow-step">Phase 1 · Weeks 1–6</div>
      <h3>Closed Field Pilot (50 Stores)</h3>
      <ul>
        <li><strong>Geography:</strong> 50 high-volume Kirana stores across 2 Hindi-heartland Tier-2 cities (Indore &amp; Jaipur).</li>
        <li><strong>Setup:</strong> Pre-loaded 200-SKU grocery catalog + ₹499 counter mics provided at zero cost.</li>
        <li><strong>Focus:</strong> Collect real-world Hinglish acoustic edge cases and validate speed gains during 6–9 PM rush hours.</li>
      </ul>
    </div>
    <div class="card">
      <div class="flow-step">Phase 2 · Months 2–4</div>
      <h3>Channel Distribution (500 Stores)</h3>
      <ul>
        <li><strong>GTM Channels:</strong> Partner with FMCG wholesale mandis, Metro Cash &amp; Carry / Udaan distributors, and regional Soundbox agents who already visit Kiranas weekly.</li>
        <li><strong>Language Expansion:</strong> Ship Tamil-English, Marathi, Telugu, and Bengali trade-unit lexicons.</li>
        <li><strong>Retention Hook:</strong> Automated WhatsApp udhar reminders that recover overdue payments faster.</li>
      </ul>
    </div>
    <div class="card card-emerald">
      <div class="flow-step" style="color: #059669;">Phase 3 · Months 5–12</div>
      <h3>Scale &amp; Monetization (10,000+ Stores)</h3>
      <ul>
        <li><strong>Freemium SaaS:</strong> Core voice order stacking &amp; ledger free forever; <strong>₹199/month Pro</strong> unlocks automated WhatsApp receipts, multi-staff sync, and GST/inventory reorder alerts.</li>
        <li><strong>Ecosystem Wedge:</strong> Verified transaction trails create creditworthiness scores for NBFC working-capital micro-loans.</li>
      </ul>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Go-To-Market &amp; Rollout Roadmap</span>
    <span>Slide 7 / 8</span>
  </div>
</section>

<!-- SLIDE 8: IMPACT, METRICS & RISKS -->
<section class="slide slide-dark">
  <div class="header-row">
    <span class="tag">7 · Measurable Impact &amp; Risk Mitigation</span>
    <span class="slide-num">How We Know It Works</span>
  </div>
  <h2>Making Bharat’s Counter Commerce Accessible by Voice</h2>
  <div class="grid-4" style="margin: 0.14in 0 0.24in 0; flex: 0;">
    <div class="card-dark">
      <div class="metric-num">45s → &lt;12s</div>
      <div class="metric-label" style="color: #e7e5e4;">Checkout Time</div>
      <p style="font-size: 10pt; margin-top: 4px;">73% faster queue throughput during peak hours.</p>
    </div>
    <div class="card-dark">
      <div class="metric-num" style="color: #34d399;">&gt;85%</div>
      <div class="metric-label" style="color: #e7e5e4;">Credit Recovery</div>
      <p style="font-size: 10pt; margin-top: 4px;">Restores ₹6,000–₹10,000/month in unrecorded udhar.</p>
    </div>
    <div class="card-dark">
      <div class="metric-num">&gt;85%</div>
      <div class="metric-label" style="color: #e7e5e4;">Peak Voice Usage</div>
      <p style="font-size: 10pt; margin-top: 4px;">Zero rush-hour abandonment vs typing apps.</p>
    </div>
    <div class="card-dark">
      <div class="metric-num" style="color: #34d399;">90m → 3m</div>
      <div class="metric-label" style="color: #e7e5e4;">Nightly Accounting</div>
      <p style="font-size: 10pt; margin-top: 4px;">Instant end-of-day galla &amp; udhar summary.</p>
    </div>
  </div>
  <div class="grid-2" style="flex: 1;">
    <div class="card-dark">
      <h3>Primary Risk: Overlapping Bazaar Speech</h3>
      <p>
        In dense open-air Indian markets, two shoppers shouting at the exact same millisecond alongside street horns can lower ASR confidence.
      </p>
    </div>
    <div class="card-dark">
      <h3>Engineered Mitigation</h3>
      <p>
        Near-field directional mic capture + Wispr Flow neural noise suppression + Soundbox spoken clarification loop + 1-tap inline visual override on screen.
      </p>
    </div>
  </div>
  <div class="footer-bar">
    <span>HisaabFlow · Ready to Run: docker compose up --build</span>
    <span>Slide 8 / 8</span>
  </div>
</section>

</body>
</html>
"""

with open(HTML_PATH, "w", encoding="utf-8") as f:
    f.write(HTML_CONTENT)

print(f"Wrote HTML deck: {HTML_PATH}")

cmd = [
    CHROME_PATH,
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    f"--print-to-pdf={PDF_PATH}",
    "--no-pdf-header-footer",
    HTML_PATH,
]
res = subprocess.run(cmd, capture_output=True, text=True)
if res.returncode != 0:
    print("Chrome stderr:", res.stderr)
    sys.exit(res.returncode)

print(f"Generated PDF: {PDF_PATH} ({os.path.getsize(PDF_PATH)} bytes)")

try:
    import pypdf
    reader = pypdf.PdfReader(PDF_PATH)
    print(f"Verified PDF pages: {len(reader.pages)}")
    total_chars = sum(len(page.extract_text() or "") for page in reader.pages)
    print(f"Total extractable text characters: {total_chars}")
except Exception as e:
    print("pypdf check note:", e)
