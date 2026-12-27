import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DatasetLabel, LABELED_DATASET } from '../data/dataset';
import {
  CATEGORY_LABELS,
  FeatureWeights,
  KEYWORD_RULES,
  SENSITIVE_REQUEST_PHRASES,
  SUSPICIOUS_TLDS,
  URGENCY_PHRASES,
} from '../data/rules';
import { evaluateDataset } from '../engine/analyzer';

interface DatasetViewProps {
  weights: FeatureWeights;
  onLoadSample: (text: string) => void;
}

const FILTER_OPTIONS: Array<{ id: 'all' | DatasetLabel; label: string }> = [
  { id: 'all', label: 'All (30)' },
  { id: 'phishing', label: 'Phishing' },
  { id: 'digital_arrest', label: 'Digital Arrest' },
  { id: 'malicious_app', label: 'Malicious App' },
  { id: 'safe', label: 'Safe' },
];

const ACTUAL_LABELS: Record<DatasetLabel, string> = {
  phishing: 'Phishing',
  digital_arrest: 'Digital Arrest Scam',
  malicious_app: 'Malicious App',
  safe: 'Safe',
};

export function DatasetView({ weights, onLoadSample }: DatasetViewProps) {
  const [filter, setFilter] = useState<'all' | DatasetLabel>('all');
  const [dictionaryTab, setDictionaryTab] = useState<'keywords' | 'urgency' | 'sensitive' | 'tlds'>('keywords');

  const evaluation = useMemo(
    () => evaluateDataset(LABELED_DATASET, weights, 28),
    [weights],
  );

  const filteredRows = useMemo(() => {
    if (filter === 'all') return evaluation.predictions;
    return evaluation.predictions.filter((row) => row.item.label === filter);
  }, [evaluation.predictions, filter]);

  const handleExportCsv = () => {
    const headers = [
      'id',
      'source',
      'actual_label',
      'actual_is_scam',
      'predicted_score',
      'predicted_level',
      'predicted_category',
      'binary_match',
      'text',
    ];
    const escapeCsv = (val: string | number | boolean) =>
      `"${String(val).replace(/"/g, '""')}"`;

    const lines = [
      headers.join(','),
      ...evaluation.predictions.map((row) =>
        [
          row.item.id,
          row.item.source,
          row.item.label,
          row.item.isScam,
          row.result.riskScore,
          row.result.riskLevel,
          row.result.predictedCategory,
          row.isCorrectBinary,
          row.item.text,
        ]
          .map(escapeCsv)
          .join(','),
      ),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'surakshascore_evaluation_dataset.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
            Evaluation Dataset & Rule Dictionary
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Inspect every test sample and scoring rule.
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Click any row to load it into the Scanner, or export the full scored dataset as a CSV
            file for your project report or notebook analysis.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </section>

      {/* Labeled Dataset Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 sm:px-6 py-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === opt.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-500 tabular-nums">
            Showing {filteredRows.length} of {evaluation.total} rows · Accuracy{' '}
            {Math.round(evaluation.accuracy * 100)}%
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5 sm:px-6 whitespace-nowrap">ID</th>
                <th className="py-3 px-4">Message / URL</th>
                <th className="py-3 px-4 whitespace-nowrap">Actual label</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Risk score</th>
                <th className="py-3 px-4 whitespace-nowrap">Predicted</th>
                <th className="py-3 px-5 sm:px-6 whitespace-nowrap">Match</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRows.map(({ item, result, isCorrectBinary }) => (
                <tr
                  key={item.id}
                  onClick={() => onLoadSample(item.text)}
                  className="hover:bg-slate-50 transition-colors cursor-pointer align-top"
                >
                  <td className="py-3.5 px-5 sm:px-6 font-mono text-xs text-slate-500 whitespace-nowrap">
                    {item.id} · {item.source}
                  </td>
                  <td className="py-3.5 px-4 text-slate-800 max-w-md">
                    <p className="line-clamp-2 leading-relaxed">{item.text}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                    {ACTUAL_LABELS[item.label]}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-mono text-sm font-semibold tabular-nums whitespace-nowrap ${
                      result.riskLevel === 'High Risk'
                        ? 'text-red-700'
                        : result.riskLevel === 'Medium Risk'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {result.riskScore}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {CATEGORY_LABELS[result.predictedCategory]}
                  </td>
                  <td className="py-3.5 px-5 sm:px-6 text-xs font-semibold whitespace-nowrap">
                    <span className={isCorrectBinary ? 'text-emerald-700' : 'text-red-700'}>
                      {isCorrectBinary ? 'Correct' : 'Mismatch'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rule Dictionary Explorer */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 sm:px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Rule dictionary</h2>
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[
              { id: 'keywords', label: `Keywords (${KEYWORD_RULES.length})` },
              { id: 'urgency', label: `Urgency (${URGENCY_PHRASES.length})` },
              { id: 'sensitive', label: `Sensitive (${SENSITIVE_REQUEST_PHRASES.length})` },
              { id: 'tlds', label: `Risky TLDs (${SUSPICIOUS_TLDS.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDictionaryTab(tab.id as typeof dictionaryTab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  dictionaryTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {dictionaryTab === 'tlds' ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600">
                Top-level domains frequently abused for short-lived phishing campaigns and fake .apk
                downloads (each adds +32 raw URL risk points on unofficial domains):
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm text-slate-800">
                {SUSPICIOUS_TLDS.map((tld) => (
                  <span key={tld}>{tld}</span>
                ))}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="sticky top-0 bg-white border-b border-slate-100 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="py-2 pr-4">Phrase</th>
                    <th className="py-2 px-4 text-right whitespace-nowrap">Weight</th>
                    <th className="py-2 pl-4">Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(dictionaryTab === 'keywords'
                    ? KEYWORD_RULES
                    : dictionaryTab === 'urgency'
                      ? URGENCY_PHRASES
                      : SENSITIVE_REQUEST_PHRASES
                  ).map((rule) => (
                    <tr key={rule.phrase}>
                      <td className="py-2.5 pr-4 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                        {rule.phrase}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        +{rule.weight}
                      </td>
                      <td className="py-2.5 pl-4 text-xs text-slate-600">
                        {rule.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
