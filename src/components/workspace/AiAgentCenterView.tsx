import React, { useState } from 'react';
import { ShieldCheck, Lock, Send, AlertCircle, Sparkles } from 'lucide-react';
import type { AgentDefinition, RfqRecord } from '../../types/domain';
import { RESEARCH_SUGGESTIONS } from '../../data/ecosystemSeed';
import { useLanguage } from '../../i18n/LanguageContext';
import { getFirebaseAuthHeaders } from '../../services/authHeaders';

interface Props {
  agents: AgentDefinition[];
  rfqs: RfqRecord[];
}

interface LiveGeminiResponse {
  summary: string;
  missingInformation: string[];
  recommendedNextSteps: string[];
  humanApprovalRequired: string;
  disclaimer: string;
}

export const AiAgentCenterView: React.FC<Props> = ({ agents, rfqs }) => {
  const { activeLanguage } = useLanguage();
  const [selectedId, setSelectedId] = useState(agents[0]?.id ?? '');
  const [taskPrompt, setTaskPrompt] = useState(
    'Identify missing export terms and required human approvals before quoting this RFQ.'
  );
  const [selectedRfqId, setSelectedRfqId] = useState(rfqs[0]?.recordId ?? '');
  const [loading, setLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveOutput, setLiveOutput] = useState<{
    model: string;
    timestamp: string;
    data: LiveGeminiResponse;
  } | null>(null);

  const selectedAgent = agents.find((a) => a.id === selectedId) ?? agents[0];
  const selectedRfq = rfqs.find((r) => r.recordId === selectedRfqId) ?? null;

  const runLiveGeminiAnalysis = async (overrideAgentName?: string, overridePrompt?: string) => {
    const activeAgentName = overrideAgentName ?? selectedAgent.name;
    const activePrompt = overridePrompt ?? taskPrompt;
    setLoading(true);
    setLiveError(null);
    setLiveOutput(null);
    try {
      const authHeaders = await getFirebaseAuthHeaders();
      const response = await fetch('/api/agent/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders },
        body: JSON.stringify({
          agentName: activeAgentName,
          taskPrompt: activePrompt,
          contextRecord: selectedRfq,
          language: activeLanguage.baseCode,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setLiveError(data.error || `Server returned HTTP ${response.status}`);
        return;
      }
      setLiveOutput({
        model: data.model,
        timestamp: data.timestamp,
        data: data.result as LiveGeminiResponse,
      });
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Unable to reach /api/agent/analyze');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#0E1525]/10 pb-5">
        <p className="text-xs font-medium text-[#7A1F33]">
          Master AI Orchestrator · Controlled Tool Permissions
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#0B1220]">
          AI Agent Control Center
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          10 specialized agents operating under strict Zero-SQL boundaries. AI drafts and researches only; humans authorize prices, HS codes, contracts, and payments.
        </p>
      </div>

      {/* Saran Riset Pasar & Komoditas */}
      <section className="rounded-sm border border-[#C5A25D]/40 bg-[#FAF8F4] p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#9B7B3A]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-[#0B1220]">
            Saran Riset Pasar, Regulasi & Strategi Produk
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#475569]">
          Pilih topik riset siap pakai untuk meminta analisis terstruktur AI (tanpa angka fiktif).
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {RESEARCH_SUGGESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={loading}
              onClick={() => {
                const matchAgent = agents.find((a) => a.name === item.agentName);
                if (matchAgent) setSelectedId(matchAgent.id);
                setTaskPrompt(item.prompt);
                void runLiveGeminiAnalysis(item.agentName, item.prompt);
              }}
              className="flex flex-col items-start justify-between rounded-sm border border-[#0E1525]/10 bg-white p-3.5 text-left transition-colors hover:border-[#7A1F33] disabled:opacity-60"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7A1F33]">
                  {item.category}
                </p>
                <p className="mt-1 text-xs font-semibold text-[#0B1220]">{item.title}</p>
              </div>
              <span className="mt-2.5 text-[11px] font-medium text-[#9B7B3A]">
                Jalankan riset →
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Agent Roster */}
        <div className="divide-y divide-[#0E1525]/10 rounded-sm border border-[#0E1525]/12 bg-white lg:col-span-5">
          {agents.map((agent, idx) => {
            const active = agent.id === selectedAgent.id;
            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => {
                  setSelectedId(agent.id);
                  setLiveError(null);
                  setLiveOutput(null);
                }}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                  active ? 'bg-[#0B1220] text-[#F8F8F6]' : 'hover:bg-[#F8F8F6] text-[#0E1525]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {String(idx + 1).padStart(2, '0')}. {agent.name}
                  </p>
                  <p className={`mt-0.5 text-[11px] ${active ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}>
                    {agent.roleTitle} · {agent.dataTier}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-[10px] font-mono ${
                    agent.status === 'awaiting_approval'
                      ? active
                        ? 'text-[#DAC088]'
                        : 'text-[#7A1F33]'
                      : agent.status === 'restricted'
                      ? active
                        ? 'text-[#FCA5A5]'
                        : 'text-[#B91C1C]'
                      : active
                      ? 'text-[#86EFAC]'
                      : 'text-[#15803D]'
                  }`}
                >
                  {agent.status === 'awaiting_approval'
                    ? 'Awaiting'
                    : agent.status === 'restricted'
                    ? 'Paused'
                    : 'Ready'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Agent Detail & Live Gemini Runner */}
        <section className="space-y-5 lg:col-span-7">
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#0E1525]/10 pb-4">
              <div>
                <p className="text-xs text-[#64748B]">
                  {selectedAgent.roleTitle} · Tier {selectedAgent.dataTier}
                </p>
                <h2 className="mt-1 font-display text-3xl font-semibold text-[#0B1220]">
                  {selectedAgent.name}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#7A1F33]">
                {selectedAgent.lastStructuredOutput.demoTag}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#334155]">
              {selectedAgent.purpose}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-sm bg-[#F8F8F6] p-4 border border-[#0E1525]/10">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1220]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  Authorized Tools
                </p>
                <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#334155]">
                  {selectedAgent.authorizedTools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-sm bg-[#F8F8F6] p-4 border border-[#0E1525]/10">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1220]">
                  <Lock className="h-3.5 w-3.5 text-[#7A1F33]" aria-hidden="true" />
                  Prohibited Actions
                </p>
                <ul className="mt-2 space-y-1 text-[11px] text-[#475569]">
                  {selectedAgent.prohibitedActions.map((act) => (
                    <li key={act}>• {act}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 rounded-sm border border-[#0E1525]/10 bg-white p-4 text-xs">
              <p className="font-semibold text-[#0B1220]">Human Approval Gate</p>
              <p className="mt-1 text-[#475569]">{selectedAgent.humanApprovalGate}</p>
            </div>

            <div className="mt-4 rounded-sm bg-[#0B1220] p-4 text-xs text-[#F8F8F6]">
              <p className="text-[11px] text-[#DAC088]">
                Last Demo Structured Output ({selectedAgent.lastStructuredOutput.references.join(', ')})
              </p>
              <p className="mt-1.5 leading-relaxed">{selectedAgent.lastStructuredOutput.summary}</p>
              <p className="mt-2 text-[11px] text-[#94A3B8]">
                {selectedAgent.lastStructuredOutput.confidenceNote}
              </p>
            </div>
          </div>

          {/* Real Server-Side Gemini API Invocation */}
          <div className="rounded-sm border border-[#0E1525]/12 bg-white p-6">
            <h3 className="text-sm font-semibold text-[#0B1220]">
              Run Live Server-Side Gemini Analysis
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Calls <span className="font-mono">POST /api/agent/analyze</span> using server-managed{' '}
              <span className="font-mono">GEMINI_API_KEY</span>. Never fabricates results if unconfigured.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="agent-rfq" className="block text-[11px] font-semibold text-[#0E1525]">
                  Context Record
                </label>
                <select
                  id="agent-rfq"
                  value={selectedRfqId}
                  onChange={(e) => setSelectedRfqId(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-2.5 py-2 text-xs font-mono"
                >
                  {rfqs.map((r) => (
                    <option key={r.recordId} value={r.recordId}>
                      {r.recordId}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="agent-prompt" className="block text-[11px] font-semibold text-[#0E1525]">
                  Instruction
                </label>
                <input
                  id="agent-prompt"
                  type="text"
                  value={taskPrompt}
                  onChange={(e) => setTaskPrompt(e.target.value)}
                  className="mt-1 w-full rounded-sm border border-[#0E1525]/20 bg-[#F8F8F6] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => void runLiveGeminiAnalysis()}
              disabled={loading}
              className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#7A1F33] px-4 py-2 text-xs font-semibold text-[#F8F8F6] hover:bg-[#932A41] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loading ? 'Calling Gemini API...' : 'Run Live Analysis'}</span>
            </button>

            {liveError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-sm border border-[#B45309]/40 bg-[#FFFBEB] p-3 text-xs text-[#92400E]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{liveError}</span>
              </div>
            )}

            {liveOutput && (
              <div className="mt-4 space-y-2 rounded-sm border border-[#15803D]/30 bg-[#F0FDF4] p-4 text-xs text-[#14532D]">
                <p className="font-mono text-[11px] font-semibold">
                  Live Response · {liveOutput.model} · {liveOutput.timestamp}
                </p>
                <p className="leading-relaxed">{liveOutput.data.summary}</p>
                {liveOutput.data.missingInformation.length > 0 && (
                  <p>
                    <strong>Missing Info:</strong> {liveOutput.data.missingInformation.join('; ')}
                  </p>
                )}
                <p>
                  <strong>Required Approval:</strong> {liveOutput.data.humanApprovalRequired}
                </p>
                <p className="text-[11px] opacity-80">{liveOutput.data.disclaimer}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
