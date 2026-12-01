# HisaabFlow — Voice-First Counter Copilot & Automated Credit Ledger for India

> **India Runs on Voice Hackathon (Scaler × Wispr Flow) — Round 2 Working Prototype**  
> **Theme:** Livelihoods and Small Business

HisaabFlow turns natural Hindi, Hinglish, and English voice dictation via **Wispr Flow** into a **live visual order stack** and **automated Udhar Khata ledger** with **two-way Soundbox audio confirmation**—starting with a clean slate (zero pre-fed dummy data, zero secret keys).

---

## Quick Start (One Command via Docker — Zero Secret Keys Needed)

This application runs **100% standalone with zero API keys or environment secrets**.

```bash
docker compose up --build
```

Then open **[http://localhost:3000](http://localhost:3000)** in Chrome or Edge.

### Alternative Local Run (Node.js 20+)

```bash
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)**.

### Run Parser Unit Tests

```bash
npm test
```

---

## Core Automated Voice Flows (Wispr Flow Ready)

1. **Wispr Flow Auto-Run Dictation Box:**
   - Focus the **Dictate Here With Wispr Flow** box, hold your Wispr Flow hotkey, and speak naturally in Hindi, Hinglish, or English. **Auto-Run ON** parses and executes commands automatically without pressing Enter.
2. **Dynamic Customer Recognition & Clean Khata:**
   - Starts completely empty (`₹0 Galla`, `₹0 Udhar`, `0` customers).
   - Introducing a customer (*"mera naam Taksh hai"*) sets active context and greets them aloud.
   - Cross-script matching links Devanagari and Roman spellings (*"रमेश"* ↔ *"Ramesh"*) without collapsing distinct names (*"Ramesha"* stays separate from *"Ramesh"*).
3. **Orders, Indian Fractions & Spoken Units:**
   - Understands Hindi numbers `0–100+` (`das = 10`, `bees = 20`) and trade fractions (`dedh = 1.5`, `sawa = 1.25`, `aadha = 0.5`, `pao = 0.25`) while preserving spoken units (`packet`, `kg`, `litre`).
4. **Add Udhar, Approve Partial Udhar & Clear/Reduce Udhar:**
   - **Add / Approve Udhar:** *"Tejas ke naam pe das rupay udhar de do"* adds ₹10 to Tejas's Khata (or approves ₹10 Udhar on an active bill and announces the remaining cash to collect).
   - **Clear / Reduce Udhar:** *"रमेश का 10 रुपये का उधार खत्म कर दो"* subtracts ₹10 from Ramesh's Udhar balance, adds collected cash to Today's Galla, and announces the updated remaining balance.
