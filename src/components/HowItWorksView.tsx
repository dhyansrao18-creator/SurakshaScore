import { RotateCcw } from 'lucide-react';
import { LABELED_DATASET } from '../data/dataset';
import { DEFAULT_WEIGHTS, FEATURE_METADATA, FeatureKey, FeatureWeights } from '../data/rules';
import { evaluateDataset } from '../engine/analyzer';

interface HowItWorksViewProps {
  weights: FeatureWeights;
  onChangeWeight: (key: FeatureKey, value: number) => void;
  onResetWeights: () => void;
}

const PIPELINE_STEPS = [
  {
    number: '01',
    title: 'Preprocessing',
    detail: 'Normalizes case, counts words, and separates URLs from message prose using regular expressions.',
  },
  {
    number: '02',
    title: 'Feature Extraction',
    detail: 'Scores five interpretable signals (0–100 each): keywords, URL structure, urgency, sensitive data, and app/format cues.',
  },
  {
    number: '03',
    title: 'Weighted Aggregation',
    detail: 'Combines the five feature scores with configurable weights to calculate a single transparent risk score (0–100).',
  },
  {
    number: '04',
    title: 'Classification & Advice',
    detail: 'Maps the score into Low / Medium / High risk and picks the top threat category using simple argmax scoring.',
  },
];

function pct(val: number): string {
  return `${Math.round(val * 100)}%`;
}

export function HowItWorksView({
  weights,
  onChangeWeight,
  onResetWeights,
}: HowItWorksViewProps) {
  const metrics = evaluateDataset(LABELED_DATASET, weights, 28);
  const weightSum = Object.values(weights).reduce((s, v) => s + v, 0);
  const isDefault = (Object.keys(DEFAULT_WEIGHTS) as FeatureKey[]).every(
    (k) => weights[k] === DEFAULT_WEIGHTS[k],
  );

  return (
    <div className="space-y-10">
      <section className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
          Methodology · Explainable Data Science Model
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
          How SurakshaScore calculates risk without a black box.
        </h1>
        <p className="text-[15px] leading-relaxed text-slate-600">
          Every score is computed using deterministic text preprocessing, rule-based feature
          engineering, and a weighted linear formula. You can adjust the weights below and watch
          accuracy, precision, recall, and the confusion matrix update instantly on our 30-sample
          labeled dataset.
        </p>
      </section>

      {/* 4-Stage Pipeline */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {PIPELINE_STEPS.map((step) => (
          <div
            key={step.number}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-2"
          >
            <span className="font-mono text-xs font-semibold text-[#0f4c81]">
              Step {step.number}
            </span>
            <h2 className="text-base font-semibold text-slate-900">{step.title}</h2>
            <p className="text-sm leading-relaxed text-slate-600">{step.detail}</p>
          </div>
        ))}
      </section>

      {/* Formula + Weight Lab */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Interactive weight lab</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Weights are automatically normalized to 100% during calculation.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetWeights}
              disabled={isDefault}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset defaults
            </button>
          </div>

          {/* Mathematical Formula Display */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-xs sm:text-sm text-slate-800 overflow-x-auto">
            RiskScore = min(100, Σ (RawScore<sub>i</sub> × Weight<sub>i</sub> / ΣWeights) + MultiSignalBonus)
          </div>

          <div className="space-y-4">
            {FEATURE_METADATA.map((meta) => {
              const current = weights[meta.key];
              const normalized = weightSum > 0 ? ((current / weightSum) * 100).toFixed(1) : '0.0';
              return (
                <div key={meta.key} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={`weight-${meta.key}`}
                      className="text-sm font-medium text-slate-900"
                    >
                      {meta.label}
                    </label>
                    <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                      {current} pts ({normalized}% normalized)
                    </span>
                  </div>
                  <input
                    id={`weight-${meta.key}`}
                    type="range"
                    min={0}
                    max={50}
                    step={1}
                    value={current}
                    onChange={(e) => onChangeWeight(meta.key, Number(e.target.value))}
                    className="w-full accent-[#0f4c81] cursor-pointer"
                  />
                  <p className="text-xs text-slate-500">{meta.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Model Evaluation & Confusion Matrix */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live evaluation on labeled dataset
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Computed across {metrics.total} samples (scam threshold ≥ 28)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs text-slate-500">Binary accuracy</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pct(metrics.accuracy)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs text-slate-500">F1 score</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pct(metrics.f1)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs text-slate-500">Precision</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pct(metrics.precision)}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-xs text-slate-500">Recall</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {pct(metrics.recall)}
              </p>
            </div>
          </div>

          {/* Confusion Matrix */}
          <div className="space-y-2 pt-1">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-700">2×2 Confusion matrix</span>
              <span className="text-slate-500 tabular-nums">
                Category match: {pct(metrics.categoryAccuracy)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div />
              <div className="py-1 font-medium text-slate-500">Pred. Scam</div>
              <div className="py-1 font-medium text-slate-500">Pred. Safe</div>

              <div className="flex items-center justify-end pr-2 font-medium text-slate-500">
                Actual Scam
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                <div className="font-mono text-lg font-semibold text-emerald-800 tabular-nums">
                  {metrics.tp}
                </div>
                <div className="text-[11px] text-emerald-700">True Positive</div>
              </div>
              <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                <div className="font-mono text-lg font-semibold text-red-800 tabular-nums">
                  {metrics.fn}
                </div>
                <div className="text-[11px] text-red-700">False Negative</div>
              </div>

              <div className="flex items-center justify-end pr-2 font-medium text-slate-500">
                Actual Safe
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <div className="font-mono text-lg font-semibold text-amber-800 tabular-nums">
                  {metrics.fp}
                </div>
                <div className="text-[11px] text-amber-700">False Positive</div>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                <div className="font-mono text-lg font-semibold text-emerald-800 tabular-nums">
                  {metrics.tn}
                </div>
                <div className="text-[11px] text-emerald-700">True Negative</div>
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-500 border-t border-slate-100 pt-3">
            Tip for review: Explain why a higher <strong>Recall</strong> matters in cyber security
            (missing a real scam is costlier than warning about a harmless message).
          </p>
        </div>
      </section>

      {/* Risk Tier Thresholds & Limitations */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Decision thresholds</h2>
          <dl className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="font-medium text-emerald-700">Low Risk (0–27)</dt>
              <dd className="text-right text-slate-600">Few or no suspicious patterns found.</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="font-medium text-amber-700">Medium Risk (28–59)</dt>
              <dd className="text-right text-slate-600">Verify via official app or helpline first.</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="font-medium text-red-700">High Risk (60–100)</dt>
              <dd className="text-right text-slate-600">Do not click, reply, install, or transfer.</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Scope & future improvements</h2>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc list-inside">
            <li>Rule-based scoring is transparent and easy to audit, though brand-new phrasing can evade static keywords.</li>
            <li>Can be extended later with TF-IDF + Logistic Regression or Naive Bayes trained on larger SMS datasets.</li>
            <li>Currently analyzes English text and URL structure only; no live network fetch is performed on pasted links.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
