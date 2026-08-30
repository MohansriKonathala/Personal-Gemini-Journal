import React from 'react';
import { X, ShieldAlert, CheckCircle2, Lock, Key, Server, Cpu, Database, Globe } from 'lucide-react';

interface ThreatSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThreatSummaryModal: React.FC<ThreatSummaryModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div id="threat-model-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl overflow-y-auto">
      <div id="threat-model-modal-content" className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto border border-white/15">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-amber-400 flex items-center justify-center backdrop-blur-md">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-sans-ui">
                Agentic Threat Model & OWASP Security Architecture
              </h2>
              <p className="text-xs text-slate-400">
                Scenario-driven threat analysis and architectural mitigations across the 5 Threat Zones
              </p>
            </div>
          </div>
          <button
            id="btn-close-threat-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors border border-transparent hover:border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Threat Summary Table */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
            Threat Analysis & Countermeasure Matrix
          </h3>
          
          <div className="overflow-x-auto border border-white/10 rounded-2xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/70 text-slate-200 font-semibold border-b border-white/10">
                <tr>
                  <th className="p-3.5">Threat Zone</th>
                  <th className="p-3.5">Attack Scenario / Vulnerability</th>
                  <th className="p-3.5">OWASP Mapping</th>
                  <th className="p-3.5">Implemented Countermeasure</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans-ui">
                {/* 1. Input Surfaces */}
                <tr className="hover:bg-white/[0.03]">
                  <td className="p-3.5 font-medium text-slate-100 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-sky-400 shrink-0" />
                    Input Surfaces
                  </td>
                  <td className="p-3.5">
                    Malicious prompt injections, oversized payload flooding, and malformed JSON structures.
                  </td>
                  <td className="p-3.5 text-slate-400">
                    OWASP A03 (Injection) / LLM01 & LLM02
                  </td>
                  <td className="p-3.5">
                    Strict top-level schema validation, character limits, defensive null-safe payload ingestion, and instruction framing separation.
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Enforced
                    </span>
                  </td>
                </tr>

                {/* 2. Planning & Reasoning */}
                <tr className="hover:bg-white/[0.03]">
                  <td className="p-3.5 font-medium text-slate-100 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
                    Planning & Reasoning
                  </td>
                  <td className="p-3.5">
                    Indirect prompt injection via user notes trying to override persona boundaries or exfiltrate system parameters.
                  </td>
                  <td className="p-3.5 text-slate-400">
                    OWASP LLM01 (Prompt Injection)
                  </td>
                  <td className="p-3.5">
                    Explicit isolation of system instructions from user-authored text; data treated strictly as plain textual context.
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Enforced
                    </span>
                  </td>
                </tr>

                {/* 3. Tool Execution */}
                <tr className="hover:bg-white/[0.03]">
                  <td className="p-3.5 font-medium text-slate-100 flex items-center gap-2">
                    <Server className="w-4 h-4 text-amber-400 shrink-0" />
                    Tool Execution & Backends
                  </td>
                  <td className="p-3.5">
                    Model API denial of service, upstream rate limits, or transient gateway outages crashing server threads.
                  </td>
                  <td className="p-3.5 text-slate-400">
                    OWASP LLM04 (Denial of Service)
                  </td>
                  <td className="p-3.5">
                    4-tier Gemini Model Resilience Fallback Ladder (<code>3.6-flash → 3.1-flash-lite → flash-latest → 3.7-flash</code>) with error recovery matrix.
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Enforced
                    </span>
                  </td>
                </tr>

                {/* 4. Memory & State */}
                <tr className="hover:bg-white/[0.03]">
                  <td className="p-3.5 font-medium text-slate-100 flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400 shrink-0" />
                    Memory & State
                  </td>
                  <td className="p-3.5">
                    Cross-tenant unauthorized reads/writes in Firestore; leaking reflections between different authenticated users.
                  </td>
                  <td className="p-3.5 text-slate-400">
                    OWASP A01 (Broken Access Control)
                  </td>
                  <td className="p-3.5">
                    Cryptographically enforced owner-bound Firestore security rules: <code className="text-amber-300">allow read, write: if request.auth.uid == userId;</code> Zero default insecure rules.
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Deployed
                    </span>
                  </td>
                </tr>

                {/* 5. Inter-System Communication */}
                <tr className="hover:bg-white/[0.03]">
                  <td className="p-3.5 font-medium text-slate-100 flex items-center gap-2">
                    <Key className="w-4 h-4 text-rose-400 shrink-0" />
                    Inter-System & Secrets
                  </td>
                  <td className="p-3.5">
                    Hardcoded API keys committed to source code or leaked to browser runtime.
                  </td>
                  <td className="p-3.5 text-slate-400">
                    OWASP A07 (Identification & Auth Failures)
                  </td>
                  <td className="p-3.5">
                    Zero-hardcoding hygiene: Gemini keys stored in server environment & Cloud Secret Manager. Browser only communicates via backend proxy.
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Enforced
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Security Rule Excerpt */}
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/10 space-y-2 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-200">Deployed Firestore Rule Hierarchy</span>
            <span className="text-[10px] text-emerald-400 font-mono">rules_version = '2'</span>
          </div>
          <pre className="text-[11px] text-amber-200/90 font-mono p-3 bg-slate-900/80 rounded-xl border border-white/5 overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}`}
          </pre>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white text-xs font-semibold border border-white/10 backdrop-blur-md transition-all shadow-sm"
          >
            Close Threat Overview
          </button>
        </div>
      </div>
    </div>
  );
};
