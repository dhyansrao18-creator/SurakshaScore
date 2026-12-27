import { ArrowRight, ExternalLink, PhoneCall } from 'lucide-react';
import { THREAT_GUIDE_TOPICS } from '../data/rules';

interface ThreatGuideViewProps {
  onTestExample: (text: string) => void;
}

export function ThreatGuideView({ onTestExample }: ThreatGuideViewProps) {
  return (
    <div className="space-y-10">
      <section className="max-w-3xl space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
          Cyber Safety Awareness Guide
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
          Recognize phishing, digital arrest scams, and malicious apps.
        </h1>
        <p className="text-[15px] leading-relaxed text-slate-600">
          Most modern cyber fraud depends on social engineering—fear, urgency, or disguise—rather
          than breaking technical encryption. Review the common patterns below and test each example
          directly inside the scanner.
        </p>
      </section>

      <section className="space-y-6">
        {THREAT_GUIDE_TOPICS.map((topic, index) => (
          <article
            key={topic.id}
            className="rounded-xl border border-slate-200 bg-white p-6 sm:p-7 space-y-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-500">
                  0{index + 1}. {topic.subtitle}
                </p>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">{topic.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => onTestExample(topic.sampleText)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0f4c81] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Test example in Scanner
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="text-[15px] leading-relaxed text-slate-700 max-w-4xl">{topic.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900">Common red flags</h3>
                <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                  {topic.redFlags.map((flag) => (
                    <li key={flag} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-red-600 shrink-0"
                      />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900">How to stay safe</h3>
                <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                  {topic.prevention.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-600 shrink-0"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-500">Typical scam example</p>
              <p className="font-mono text-xs leading-relaxed text-slate-800">{topic.sampleText}</p>
            </div>
          </article>
        ))}
      </section>

      {/* Emergency Reporting Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">
            Immediate reporting channels in India
          </h2>
          <p className="text-sm text-slate-600">
            Quick reporting increases the chance of freezing fraudulent UPI or bank transfers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 tabular-nums">
            <PhoneCall className="h-4 w-4 text-[#0f4c81]" />
            Helpline 1930
          </span>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] transition-colors whitespace-nowrap shrink-0"
          >
            cybercrime.gov.in
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
