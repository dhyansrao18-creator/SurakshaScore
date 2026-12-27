import { Printer } from 'lucide-react';
import { LABELED_DATASET } from '../data/dataset';
import { VIVA_QA_ITEMS } from '../data/quiz';
import { CATEGORY_LABELS, FEATURE_METADATA, FeatureWeights } from '../data/rules';
import { AnalysisResult, evaluateDataset } from '../engine/analyzer';

export type ReportMode = 'case' | 'viva';

export interface StudentMeta {
  studentName: string;
  usn: string;
  college: string;
}

interface ReportViewProps {
  mode: ReportMode;
  onModeChange: (mode: ReportMode) => void;
  result: AnalysisResult;
  weights: FeatureWeights;
  studentMeta: StudentMeta;
  onStudentMetaChange: (meta: StudentMeta) => void;
  onBackToScanner: () => void;
}

function pct(val: number): string {
  return `${Math.round(val * 100)}%`;
}

export function ReportView({
  mode,
  onModeChange,
  result,
  weights,
  studentMeta,
  onStudentMetaChange,
  onBackToScanner,
}: ReportViewProps) {
  const metrics = evaluateDataset(LABELED_DATASET, weights, 28);
  const weightSum = Object.values(weights).reduce((s, v) => s + v, 0) || 1;
  const generatedOn = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const hasStudentInfo =
    studentMeta.studentName.trim() || studentMeta.usn.trim() || studentMeta.college.trim();

  return (
    <div className="space-y-6">
      {/* Screen-only toolbar */}
      <section className="print:hidden space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
              Printable Documentation · Offline PDF Ready
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Report & Panel Viva Summary
            </h1>
            <p className="text-[15px] leading-relaxed text-slate-600">
              Switch between a single-message Case Report and a one-page Panel Viva Summary. Click{' '}
              <strong>Print / Save PDF</strong> to export a clean printout using your browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>

        {/* Mode toggle + optional student header fields */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onModeChange('case')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'case'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Scan Case Report
              </button>
              <button
                type="button"
                onClick={() => onModeChange('viva')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mode === 'viva'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Panel Viva Summary
              </button>
            </div>
            <span className="text-xs text-slate-500">
              Optional presenter details are saved locally in your browser
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="student-name" className="text-xs font-medium text-slate-600">
                Student Name (optional)
              </label>
              <input
                id="student-name"
                type="text"
                value={studentMeta.studentName}
                onChange={(e) =>
                  onStudentMetaChange({ ...studentMeta, studentName: e.target.value })
                }
                placeholder="Enter name for printout"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c81] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="student-usn" className="text-xs font-medium text-slate-600">
                USN / Roll No. (optional)
              </label>
              <input
                id="student-usn"
                type="text"
                value={studentMeta.usn}
                onChange={(e) =>
                  onStudentMetaChange({ ...studentMeta, usn: e.target.value })
                }
                placeholder="e.g., 1XX24CD000"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c81] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="student-college" className="text-xs font-medium text-slate-600">
                College / Dept. (optional)
              </label>
              <input
                id="student-college"
                type="text"
                value={studentMeta.college}
                onChange={(e) =>
                  onStudentMetaChange({ ...studentMeta, college: e.target.value })
                }
                placeholder="CSE (Data Science) · 3rd Sem"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c81] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Printable Sheet Container */}
      <article className="print-sheet rounded-xl border border-slate-200 bg-white p-6 sm:p-10 space-y-7 print:rounded-none print:border-0 print:p-0">
        {/* Formal Report Header */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
              SurakshaScore · Cyber Security Awareness Platform
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {mode === 'case'
                ? 'Suspicious Message & Link Risk Report'
                : 'VTU Project Panel Viva Summary'}
            </h2>
            {hasStudentInfo && (
              <p className="text-xs text-slate-600 pt-1">
                {[studentMeta.studentName, studentMeta.usn, studentMeta.college]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>
          <div className="text-left sm:text-right text-xs text-slate-500 tabular-nums shrink-0 space-y-0.5">
            <p>Generated: {generatedOn}</p>
            <p>Model: Weighted Linear Scoring</p>
            <p>Mode: Offline / Browser-only</p>
          </div>
        </header>

        {mode === 'case' ? (
          result.input ? (
            <div className="space-y-6">
              {/* Executive Result Summary */}
              <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-lg border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Overall Risk Score</p>
                  <p className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">
                    {result.riskScore}
                    <span className="text-base font-normal text-slate-400"> / 100</span>
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Risk Tier</p>
                  <p
                    className={`text-xl font-bold ${
                      result.riskLevel === 'High Risk'
                        ? 'text-red-700'
                        : result.riskLevel === 'Medium Risk'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {result.riskLevel}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4 space-y-1">
                  <p className="text-xs text-slate-500">Predicted Category</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {CATEGORY_LABELS[result.predictedCategory]}
                  </p>
                </div>
              </section>

              {/* Submitted Input */}
              <section className="space-y-2 avoid-break">
                <h3 className="text-sm font-semibold text-slate-900">1. Analyzed message / URL</h3>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap break-words">
                  {result.input}
                </div>
                <p className="text-xs text-slate-600">{result.summary}</p>
              </section>

              {/* Feature Table */}
              <section className="space-y-2 avoid-break">
                <h3 className="text-sm font-semibold text-slate-900">
                  2. Feature contribution breakdown
                </h3>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                        <th className="py-2.5 px-3">Feature</th>
                        <th className="py-2.5 px-3 text-right">Raw Score</th>
                        <th className="py-2.5 px-3 text-right">Weight Used</th>
                        <th className="py-2.5 px-3 text-right">Points Added</th>
                        <th className="py-2.5 px-3">Matched Signals</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.features.map((f) => (
                        <tr key={f.key} className="align-top">
                          <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                            {f.label}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {f.rawScore}/100
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            {f.effectiveWeight.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                            +{f.contribution.toFixed(1)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {f.findings.length > 0 ? f.findings.slice(0, 3).join('; ') : 'None'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* URL Details if any */}
              {result.urls.length > 0 && (
                <section className="space-y-2 avoid-break">
                  <h3 className="text-sm font-semibold text-slate-900">3. URL structural inspection</h3>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {result.urls.map((u) => (
                      <li key={u.raw} className="rounded-lg border border-slate-200 p-3 space-y-1">
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-mono font-semibold text-slate-900 break-all">
                            {u.raw}
                          </span>
                          <span className="font-mono font-semibold tabular-nums">
                            URL Score: {u.score}/100
                          </span>
                        </div>
                        <p className="text-slate-600">
                          Host: {u.hostname} · Protocol: {u.protocol.toUpperCase()}
                          {u.flags.length > 0 ? ` · Flags: ${u.flags.join('; ')}` : ''}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Recommended Actions */}
              <section className="space-y-2 avoid-break">
                <h3 className="text-sm font-semibold text-slate-900">
                  {result.urls.length > 0 ? '4.' : '3.'} Recommended safety actions
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside leading-relaxed">
                  {result.advice.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
                <p className="text-xs text-slate-500 pt-2">
                  Emergency reporting in India: Call <strong>1930</strong> or submit evidence at{' '}
                  <strong>cybercrime.gov.in</strong>.
                </p>
              </section>
            </div>
          ) : (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No message is currently scanned. Analyze a message or sample first to populate the
                Case Report.
              </p>
              <button
                type="button"
                onClick={onBackToScanner}
                className="print:hidden rounded-lg bg-[#0f4c81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c3d68] cursor-pointer"
              >
                Go to Scanner
              </button>
            </div>
          )
        ) : (
          <div className="space-y-7">
            {/* Project Objective */}
            <section className="space-y-2 avoid-break">
              <h3 className="text-sm font-semibold text-slate-900">1. Problem statement & scope</h3>
              <p className="text-sm leading-relaxed text-slate-700">
                SurakshaScore helps everyday users inspect suspicious SMS messages, WhatsApp
                forwards, emails, and URLs before clicking or transferring money. It targets three
                major Indian cyber fraud categories—<strong>Phishing</strong>,{' '}
                <strong>Digital Arrest Scams</strong>, and <strong>Malicious Applications</strong>
                —using a fully explainable, offline data science scoring pipeline rather than an
                opaque black-box model.
              </p>
            </section>

            {/* Formula & Active Weights */}
            <section className="space-y-3 avoid-break">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Feature engineering & active weights
              </h3>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-xs text-slate-800">
                RiskScore = min(100, Σ (RawScoreᵢ × EffectiveWeightᵢ) + MultiSignalBonus)
              </div>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
                      <th className="py-2 px-3">Feature</th>
                      <th className="py-2 px-3 text-right">Weight</th>
                      <th className="py-2 px-3 text-right">Normalized</th>
                      <th className="py-2 px-3">What it measures</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {FEATURE_METADATA.map((meta) => {
                      const w = weights[meta.key];
                      const norm = ((w / weightSum) * 100).toFixed(1);
                      return (
                        <tr key={meta.key}>
                          <td className="py-2 px-3 font-medium text-slate-900 whitespace-nowrap">
                            {meta.label}
                          </td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{w}</td>
                          <td className="py-2 px-3 text-right font-mono tabular-nums">{norm}%</td>
                          <td className="py-2 px-3 text-slate-600">{meta.description}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Live Evaluation Metrics */}
            <section className="space-y-3 avoid-break">
              <h3 className="text-sm font-semibold text-slate-900">
                3. Live evaluation snapshot ({metrics.total} labeled samples, threshold ≥ 28)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">Binary Accuracy</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {pct(metrics.accuracy)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">Precision</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {pct(metrics.precision)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">Recall</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {pct(metrics.recall)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] text-slate-500">F1 Score</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
                    {pct(metrics.f1)}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                Confusion Matrix — True Positives: <strong>{metrics.tp}</strong> · True Negatives:{' '}
                <strong>{metrics.tn}</strong> · False Positives: <strong>{metrics.fp}</strong> ·
                False Negatives: <strong>{metrics.fn}</strong> · Category Match:{' '}
                <strong>{pct(metrics.categoryAccuracy)}</strong>
              </p>
            </section>

            {/* Panel Viva Q&A */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                4. Expected panel viva questions & concise answers
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {VIVA_QA_ITEMS.map((item, idx) => (
                  <div key={item.question} className="p-4 space-y-1 avoid-break">
                    <p className="text-sm font-semibold text-slate-900">
                      Q{idx + 1}. {item.question}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        <footer className="border-t border-slate-200 pt-4 flex flex-wrap justify-between gap-2 text-[11px] text-slate-500">
          <span>SurakshaScore · Academic Cyber Security Awareness Tool</span>
          <span>Educational assessment only · Runs offline in your browser</span>
        </footer>
      </article>
    </div>
  );
}
