import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Send,
  Sparkles,
  Store,
  User,
  Volume2,
  Zap,
} from 'lucide-react';
import { VOICE_EXAMPLES, VoiceExampleChip } from '../data/catalog';
import { TranscriptEntry } from '../types';

interface VoicePanelProps {
  activeSpeaker: 'Customer' | 'Merchant';
  onChangeSpeaker: (speaker: 'Customer' | 'Merchant') => void;
  activeCustomerContext: string | null;
  onClearActiveCustomer: () => void;
  onSubmitTextUtterance: (
    text: string,
    speaker: 'Customer' | 'Merchant',
    confidence?: number,
    source?: 'WisprFlow' | 'Manual' | 'Preset'
  ) => void;
  transcripts: TranscriptEntry[];
}

export const VoicePanel: React.FC<VoicePanelProps> = ({
  activeSpeaker,
  onChangeSpeaker,
  activeCustomerContext,
  onClearActiveCustomer,
  onSubmitTextUtterance,
  transcripts,
}) => {
  const [dictationInput, setDictationInput] = useState('');
  const [autoParseWispr, setAutoParseWispr] = useState(true);
  const [wisprCountdownActive, setWisprCountdownActive] = useState(false);

  const prevLengthRef = useRef(0);
  const wisprInputRef = useRef<HTMLTextAreaElement | null>(null);
  const onSubmitRef = useRef(onSubmitTextUtterance);
  const speakerRef = useRef(activeSpeaker);

  useEffect(() => {
    onSubmitRef.current = onSubmitTextUtterance;
  }, [onSubmitTextUtterance]);

  useEffect(() => {
    speakerRef.current = activeSpeaker;
  }, [activeSpeaker]);

  // Auto-focus Wispr Flow input on load for zero-click dictation
  useEffect(() => {
    wisprInputRef.current?.focus();
  }, []);

  // Auto-execute when Wispr Flow inserts spoken text
  useEffect(() => {
    const trimmed = dictationInput.trim();
    if (!autoParseWispr || trimmed.length < 3) {
      setWisprCountdownActive(false);
      prevLengthRef.current = dictationInput.length;
      return;
    }

    const delta = dictationInput.length - prevLengthRef.current;
    prevLengthRef.current = dictationInput.length;

    // Wispr Flow pastes a full phrase in one burst; execute quickly
    const delayMs = delta > 4 ? 550 : 1200;
    setWisprCountdownActive(true);

    const timer = setTimeout(() => {
      setWisprCountdownActive(false);
      onSubmitRef.current(trimmed, speakerRef.current, 0.96, 'WisprFlow');
      setDictationInput('');
      prevLengthRef.current = 0;
    }, delayMs);

    return () => clearTimeout(timer);
  }, [dictationInput, autoParseWispr]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = dictationInput.trim();
    if (!trimmed) return;
    setWisprCountdownActive(false);
    onSubmitRef.current(trimmed, activeSpeaker, 0.96, 'WisprFlow');
    setDictationInput('');
    prevLengthRef.current = 0;
    wisprInputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleFormSubmit(e);
    }
  };

  const handleExampleClick = (example: VoiceExampleChip) => {
    onChangeSpeaker(example.speaker);
    onSubmitRef.current(example.utterance, example.speaker, 0.96, 'Preset');
    wisprInputRef.current?.focus();
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-800">
            1 · Wispr Flow Voice Command
          </h2>
          <p className="text-xs text-stone-500">
            Speak Hindi, Hinglish, or English naturally via Wispr Flow
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAutoParseWispr((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
            autoParseWispr
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-stone-200 text-stone-600'
          }`}
          title="Automatically execute right after Wispr Flow inserts spoken text"
        >
          <Zap className="h-3 w-3" />
          {autoParseWispr ? 'Auto-Run ON' : 'Manual Run'}
        </button>
      </div>

      {/* Active Speaker Role Toggle (Customer vs Merchant — generic) */}
      <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-50 p-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChangeSpeaker('Customer')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeSpeaker === 'Customer'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-stone-600 hover:bg-stone-200/60'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Customer
          </button>
          <button
            type="button"
            onClick={() => onChangeSpeaker('Merchant')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              activeSpeaker === 'Merchant'
                ? 'bg-stone-900 text-white shadow-sm'
                : 'text-stone-600 hover:bg-stone-200/60'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            Merchant
          </button>
        </div>

        {activeCustomerContext && (
          <div className="flex items-center gap-1.5 rounded-lg bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">
            <span>Active: {activeCustomerContext}</span>
            <button
              type="button"
              onClick={onClearActiveCustomer}
              className="text-amber-700 hover:text-amber-950"
              title="Clear active customer"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Hero Wispr Flow Dictation Box */}
      <form
        onSubmit={handleFormSubmit}
        className="space-y-2.5 rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50/90 to-orange-50/40 p-3.5 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="wispr-flow-input"
            className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900"
          >
            <Sparkles className="h-4 w-4 text-amber-600" />
            Dictate Here With Wispr Flow
          </label>
          <button
            type="button"
            onClick={() => wisprInputRef.current?.focus()}
            className="rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-amber-800 shadow-sm hover:bg-amber-100"
          >
            Focus Box
          </button>
        </div>

        <textarea
          id="wispr-flow-input"
          ref={wisprInputRef}
          rows={3}
          value={dictationInput}
          onChange={(e) => setDictationInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Hold your Wispr Flow hotkey and speak anything naturally...&#10;e.g. "Mera naam Taksh hai, 2 packet cheeni de do"&#10;or "Ramesh ka 10 rupay ka udhar khatam kar do"'
          className="w-full resize-none rounded-xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-900 shadow-inner outline-none transition placeholder:text-xs placeholder:font-normal placeholder:text-stone-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-amber-900/80">
            {wisprCountdownActive
              ? '⚡ Voice input received — running automatically...'
              : 'Auto-processes Wispr Flow speech without pressing Enter.'}
          </span>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-stone-800"
          >
            <Send className="h-3.5 w-3.5" />
            Run Now
          </button>
        </div>
      </form>

      {/* Try Sample Voice Commands */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Quick Example Commands
          </span>
          <span className="text-[10px] font-medium text-stone-400">Click to test</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {VOICE_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => handleExampleClick(ex)}
              className="group flex flex-col items-start rounded-xl border border-stone-200 bg-white px-3 py-2 text-left transition hover:border-amber-400 hover:bg-amber-50/50"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-stone-800 group-hover:text-amber-900">
                  {ex.label}
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                    ex.speaker === 'Merchant'
                      ? 'bg-stone-100 text-stone-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {ex.speaker}
                </span>
              </div>
              <div className="mt-0.5 text-[11px] italic text-stone-500">"{ex.utterance}"</div>
            </button>
          ))}
        </div>
      </div>

      {/* Live Diarized Transcript Stream */}
      <div className="space-y-1.5 border-t border-stone-100 pt-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-500">
          <AudioLines className="h-3.5 w-3.5 text-emerald-600" />
          Live Voice Command Log
        </div>
        <div className="flex max-h-44 flex-col gap-1.5 overflow-y-auto rounded-xl bg-stone-50 p-2.5">
          {transcripts.length === 0 ? (
            <p className="py-4 text-center text-xs text-stone-400">
              Speak into the Wispr Flow box above to add orders, update udhar, or clear balances.
            </p>
          ) : (
            transcripts.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-lg px-2.5 py-1.5 text-xs ${
                  entry.speaker === 'Soundbox'
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                    : entry.speaker === 'Merchant'
                    ? 'border border-stone-200 bg-white text-stone-800'
                    : 'border border-amber-200 bg-amber-50/70 text-stone-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                  <span className="flex items-center gap-1">
                    {entry.speaker === 'Soundbox' && <Volume2 className="h-3 w-3 text-emerald-600" />}
                    {entry.speaker}
                    {entry.source === 'WisprFlow' && (
                      <span className="rounded bg-amber-200/80 px-1 py-0.2 text-[9px] text-amber-900">
                        Wispr Flow
                      </span>
                    )}
                  </span>
                  <span className="font-mono text-[10px] text-stone-400">
                    {entry.intent} · {Math.round(entry.confidence * 100)}%
                  </span>
                </div>
                <p className="mt-0.5 font-medium leading-snug">{entry.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
