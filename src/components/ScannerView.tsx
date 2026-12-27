import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  History,
  Link2,
  Printer,
  RotateCcw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { QUICK_SAMPLES } from '../data/dataset';
import { CATEGORY_LABELS, FeatureWeights } from '../data/rules';
import { AnalysisResult, HighlightSpan } from '../engine/analyzer';
import { RiskGauge } from './RiskGauge';

export interface HistoryEntry {
  id: string;
  text: string;
  riskScore: number;
  riskLevel: AnalysisResult['riskLevel'];
  category: AnalysisResult['predictedCategory'];
  timestamp: string;
}

interface ScannerViewProps {
  inputText: string;
  onInputChange: (val: string) => void;
  onAnalyze: (text?: string) => void;
  result: AnalysisResult;
  hasScanned: boolean;
  weights: FeatureWeights;
  history: HistoryEntry[];
  onLoadHistory: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
  onOpenMethodology: () => void;
  onOpenCaseReport: () => void;
}

function HighlightedText({
  text,
  highlights,
  selectedHighlight,
  onSelect,
}: {
  text: string;
  highlights: HighlightSpan[];
  selectedHighlight: HighlightSpan | null;
  onSelect: (span: HighlightSpan) => void;
}) {
  const parts = useMemo(() => {
    if (highlights.length === 0) {
      return [{ type: 'plain' as const, content: text }];
    }
    const output: Array<
      | { type: 'plain'; content: string }
      | { type: 'mark'; content: string; span: HighlightSpan }
    > = [];
    let cursor = 0;
    for (const span of highlights) {
      if (span.start > cursor) {
        output.push({ type: 'plain', content: text.slice(cursor, span.start) });
      }
      output.push({ type: 'mark', content: text.slice(span.start, span.end), span });
      cursor = span.end;
    }
    if (cursor < text.length) {
      output.push({ type: 'plain', content: text.slice(cursor) });
    }
    return output;
  }, [text, highlights]);

  const styleForType = (type: HighlightSpan['type'], isSelected: boolean) => {
    const ring = isSelected ? 'ring-2 ring-offset-1 ring-slate-900' : '';
    switch (type) {
      case 'url':
        return `bg-red-100 text-red-900 border-b-2 border-red-600 ${ring}`;
      case 'app':
        return `bg-purple-100 text-purple-900 border-b-2 border-purple-600 ${ring}`;
      case 'sensitive':
        return `bg-amber-100 text-amber-900 border-b-2 border-amber-600 ${ring}`;
      case 'urgency':
        return `bg-orange-100 text-orange-900 border-b-2 border-orange-500 ${ring}`;
      default:
        return `bg-sky-100 text-sky-950 border-b-2 border-[#0f4c81] ${ring}`;
    }
  };

  return (
    <p className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-wrap break-words">
      {parts.map((part, idx) => {
        if (part.type === 'plain') {
          return <span key={idx}>{part.content}</span>;
        }
        const isSelected =
          selectedHighlight !== null &&
          selectedHighlight.start === part.span.start &&
          selectedHighlight.end === part.span.end;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(part.span)}
            title={`${part.span.reason} (+${part.span.points} raw pts)`}
            className={`inline rounded-sm px-1 py-0.5 text-left font-medium cursor-pointer transition-all ${styleForType(part.span.type, isSelected)}`}
          >
            {part.content}
          </button>
        );
      })}
    </p>
  );
}

export function ScannerView({
  inputText,
  onInputChange,
  onAnalyze,
  result,
  hasScanned,
  weights,
  history,
  onLoadHistory,
  onClearHistory,
  onOpenMethodology,
  onOpenCaseReport,
}: ScannerViewProps) {
  const [selectedSpan, setSelectedSpan] = useState<HighlightSpan | null>(null);
  const weightSum = Object.values(weights).reduce((s, v) => s + v, 0);

  const handleSampleClick = (sampleText: string) => {
    setSelectedSpan(null);
    onInputChange(sampleText);
    onAnalyze(sampleText);
  };

  const handleClear = () => {
    setSelectedSpan(null);
    onInputChange('');
  };

  const levelTextClass =
    result.riskLevel === 'High Risk'
      ? 'text-red-700'
      : result.riskLevel === 'Medium Risk'
        ? 'text-amber-700'
        : 'text-emerald-700';

  return (
    <div className="space-y-10">
      {/* Intro heading */}
      <section className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
          Cyber Security Awareness Platform · Explainable Scoring Model
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
          Check suspicious messages and links before you click or pay.
        </h1>
        <p className="text-[15px] leading-relaxed text-slate-600 max-w-2xl">
          Paste any SMS, WhatsApp forward, email text, or URL below. SurakshaScore breaks it into
          five interpretable data science features and computes a transparent 0–100 risk score for
          phishing, digital arrest scams, and malicious apps.
        </p>
      </section>

      {/* Main two-column workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input + Highlighted Token Analysis */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label
                htmlFor="suspect-input"
                className="text-sm font-semibold text-slate-900"
              >
                Suspected message or URL
              </label>
              <span className="text-xs text-slate-500 tabular-nums">
                {inputText.trim() ? `${inputText.trim().split(/\s+/).length} words · ${inputText.length} chars` : 'Runs locally in your browser'}
              </span>
            </div>

            <textarea
              id="suspect-input"
              rows={5}
              value={inputText}
              onChange={(e) => {
                setSelectedSpan(null);
                onInputChange(e.target.value);
              }}
              placeholder="Paste an SMS, WhatsApp message, email excerpt, or link (e.g., http://sbi-kyc-update.xyz/login)..."
              className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/70 px-4 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/15 transition-colors"
            />

            {/* Quick Sample Bar */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 mr-1">Load sample:</span>
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleSampleClick(sample.text)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#0f4c81]/40 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleClear}
                disabled={!inputText}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                Clear
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedSpan(null);
                  onAnalyze();
                }}
                disabled={!inputText.trim()}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="h-4 w-4" />
                Analyze Risk Score
              </button>
            </div>
          </div>

          {/* Highlighted Pattern Evidence Panel */}
          {hasScanned && result.input && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Detected pattern highlights
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {result.highlights.length} flagged span{result.highlights.length === 1 ? '' : 's'}
                  {result.isUrlOnlyMode ? ' · URL-focused mode' : ''}
                </span>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-4">
                <HighlightedText
                  text={result.input}
                  highlights={result.highlights}
                  selectedHighlight={selectedSpan}
                  onSelect={setSelectedSpan}
                />
              </div>

              {selectedSpan ? (
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
                  <div>
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      “{selectedSpan.text}”
                    </span>
                    <span className="mx-2 text-slate-300">·</span>
                    <span className="text-slate-700">{selectedSpan.reason}</span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                    +{selectedSpan.points} raw pts
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {result.highlights.length > 0
                    ? 'Click any highlighted phrase or link above to see why it contributed to the risk score.'
                    : 'No risky phrases or deceptive link structures matched our rule dictionary.'}
                </p>
              )}

              {/* Highlight legend as clean unboxed inline text */}
              {result.highlights.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-red-200 border border-red-600" />
                    Suspicious URL
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-sky-200 border border-[#0f4c81]" />
                    Scam keyword
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-orange-200 border border-orange-500" />
                    Urgency cue
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-amber-200 border border-amber-600" />
                    Sensitive request
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-xs bg-purple-200 border border-purple-600" />
                    Malicious app / remote tool
                  </span>
                </div>
              )}

              {/* URL Structural Analysis */}
              {result.urls.length > 0 && (
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                    <Link2 className="h-4 w-4 text-slate-500" />
                    <span>URL inspection ({result.urls.length})</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {result.urls.map((u) => (
                      <div key={u.raw} className="py-3 first:pt-0 last:pb-0 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-xs font-medium text-slate-900 break-all">
                            {u.raw}
                          </span>
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                              u.score >= 50
                                ? 'text-red-700'
                                : u.score >= 25
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                            }`}
                          >
                            URL Score: {u.score}/100
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          Host: <span className="font-mono text-slate-800">{u.hostname}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          Protocol: <span className="font-mono text-slate-800">{u.protocol.toUpperCase()}</span>
                          {u.isOfficial && (
                            <>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <span className="text-emerald-700 font-medium">Known official domain</span>
                            </>
                          )}
                        </p>
                        {u.flags.length > 0 && (
                          <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc list-inside">
                            {u.flags.map((flag) => (
                              <li key={flag}>{flag}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Risk Score Card + Category Breakdown */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-slate-900">Risk assessment</h2>
              <button
                type="button"
                onClick={onOpenMethodology}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0f4c81] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                Adjust weights
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <RiskGauge
              score={result.riskScore}
              level={result.riskLevel}
              hasInput={hasScanned && Boolean(result.input)}
            />

            {hasScanned && result.input ? (
              <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500">
                    <span>Likely category</span>
                    <span className={`font-semibold text-sm ${levelTextClass}`}>
                      {CATEGORY_LABELS[result.predictedCategory]}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">{result.summary}</p>
                </div>

                {/* Threat Category Score Distribution */}
                <div className="space-y-2.5 pt-1">
                  <p className="text-xs font-semibold text-slate-700">
                    Threat category match share
                  </p>
                  {result.categoryBreakdown.map((cat) => (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">{cat.label}</span>
                        <span className="font-mono text-slate-600 tabular-nums">
                          {cat.share}% ({cat.rawPoints} pts)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0f4c81] transition-all duration-300"
                          style={{ width: `${cat.share}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={onOpenCaseReport}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="h-3.5 w-3.5 text-[#0f4c81]" />
                    Print Case Report
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 border-t border-slate-100 pt-4 text-center space-y-2">
                <p className="text-sm text-slate-600">
                  Paste any message or click one of the sample buttons to inspect its risk score and
                  feature breakdown.
                </p>
                <p className="text-xs text-slate-400 tabular-nums">
                  Active model weights sum: {weightSum}%
                </p>
              </div>
            )}
          </div>

          {/* Safety Guidance */}
          {hasScanned && result.input && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
              <div className="flex items-center gap-2">
                {result.riskLevel === 'High Risk' ? (
                  <ShieldAlert className="h-4 w-4 text-red-700 shrink-0" />
                ) : result.riskLevel === 'Medium Risk' ? (
                  <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                )}
                <h2 className="text-sm font-semibold text-slate-900">Recommended action</h2>
              </div>
              <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                {result.advice.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              {result.riskLevel !== 'Low Risk' && (
                <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    India Cyber Helpline: <strong className="font-mono text-slate-900">1930</strong>
                  </span>
                  <a
                    href="https://cybercrime.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0f4c81] hover:underline"
                  >
                    cybercrime.gov.in
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Feature Score Contribution Breakdown Table */}
      {hasScanned && result.input && (
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 px-5 sm:px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Feature contribution breakdown
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {result.isUrlOnlyMode
                  ? 'Standalone URL detected — prose weights were scaled down so the link itself dominates the score.'
                  : result.urls.length === 0
                    ? 'No URL present — URL weight was redistributed across active text features so link-less scams still score accurately.'
                    : 'Exact weighted linear sum used to compute the final 0–100 risk score.'}
              </p>
            </div>
            <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
              Total = {result.riskScore} / 100
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5 sm:px-6">Feature</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Raw score</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Weight used</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Contribution</th>
                  <th className="py-3 px-5 sm:px-6">Key signals found</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {result.features.map((feat) => (
                  <tr key={feat.key} className="align-top">
                    <td className="py-3.5 px-5 sm:px-6 font-medium text-slate-900 whitespace-nowrap">
                      {feat.label}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                      {feat.rawScore}/100
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {feat.effectiveWeight.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      +{feat.contribution.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-5 sm:px-6 text-xs text-slate-600 leading-relaxed min-w-[260px]">
                      {feat.findings.length > 0 ? (
                        feat.findings.slice(0, 3).join(' · ')
                      ) : (
                        <span className="text-slate-400">None detected</span>
                      )}
                      {feat.findings.length > 3 && (
                        <span className="text-slate-500"> (+{feat.findings.length - 3} more)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Local Scan History */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 sm:px-6 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-slate-500" />
            <h2 className="text-base font-semibold text-slate-900">Recent scans</h2>
            <span className="text-xs text-slate-500 tabular-nums">· {history.length} saved locally</span>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-red-700 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear history
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="px-5 sm:px-6 py-8 text-center text-sm text-slate-500">
            Your analyzed messages and URLs will appear here for quick comparison during your demo.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onLoadHistory(entry)}
                className="w-full px-5 sm:px-6 py-3.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm text-slate-800">{entry.text}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {CATEGORY_LABELS[entry.category]}
                    <span className="mx-1.5">·</span>
                    {entry.timestamp}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      entry.riskLevel === 'High Risk'
                        ? 'text-red-700'
                        : entry.riskLevel === 'Medium Risk'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {entry.riskScore}/100
                  </span>
                  <span className="text-xs font-medium text-slate-500 w-24 text-right">
                    {entry.riskLevel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
