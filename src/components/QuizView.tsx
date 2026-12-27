import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  QUIZ_QUESTIONS,
  QUIZ_TOPIC_LABELS,
  QuizTopic,
} from '../data/quiz';

export interface QuizStats {
  bestScore: number;
  attempts: number;
}

interface QuizViewProps {
  stats: QuizStats;
  onComplete: (score: number, total: number) => void;
  onInspectInScanner: (text: string) => void;
}

export function QuizView({ stats, onComplete, onInspectInScanner }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Array<number | null>>(
    () => QUIZ_QUESTIONS.map(() => null),
  );
  const [isFinished, setIsFinished] = useState(false);

  const total = QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[currentIndex];
  const selectedOption = selectedAnswers[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = hasAnswered && selectedOption === question.correctIndex;

  const correctCount = selectedAnswers.reduce<number>(
    (acc, ans, idx) => (ans === QUIZ_QUESTIONS[idx].correctIndex ? acc + 1 : acc),
    0,
  );

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex + 1 < total) {
      setCurrentIndex((idx) => idx + 1);
    } else {
      setIsFinished(true);
      onComplete(correctCount, total);
    }
  };

  const handleRetake = () => {
    setCurrentIndex(0);
    setSelectedAnswers(QUIZ_QUESTIONS.map(() => null));
    setIsFinished(false);
  };

  // Topic breakdown for summary screen
  const topicSummary = (Object.keys(QUIZ_TOPIC_LABELS) as QuizTopic[]).map((topic) => {
    const items = QUIZ_QUESTIONS.map((q, idx) => ({ q, ans: selectedAnswers[idx] })).filter(
      (x) => x.q.topic === topic,
    );
    const hit = items.filter((x) => x.ans === x.q.correctIndex).length;
    const count = items.length || 1;
    return {
      topic,
      label: QUIZ_TOPIC_LABELS[topic],
      hit,
      count: items.length,
      pct: Math.round((hit / count) * 100),
    };
  });

  if (isFinished) {
    const pct = Math.round((correctCount / total) * 100);
    const tierText =
      pct >= 85
        ? 'Strong cyber awareness'
        : pct >= 60
          ? 'Good foundation — review missed red flags'
          : 'Practice more scenarios to spot scams quickly';
    const tierColor =
      pct >= 85 ? 'text-emerald-700' : pct >= 60 ? 'text-amber-700' : 'text-red-700';

    return (
      <div className="space-y-8">
        <section className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
            Cyber Safety Awareness Quiz · Results
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            You scored {correctCount} out of {total}.
          </h1>
          <p className={`text-sm font-semibold ${tierColor}`}>{tierText}</p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs text-slate-500">Final accuracy</p>
              <p className="font-mono text-4xl font-semibold text-slate-900 tabular-nums">
                {pct}%
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Personal best</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {Math.max(stats.bestScore, correctCount)}/{total}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Completed runs</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {stats.attempts}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0f4c81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Quiz
            </button>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <h2 className="text-base font-semibold text-slate-900">Score by threat topic</h2>
            <div className="space-y-4">
              {topicSummary.map((row) => (
                <div key={row.topic} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{row.label}</span>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      {row.hit}/{row.count} ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        row.pct >= 100
                          ? 'bg-emerald-600'
                          : row.pct >= 50
                            ? 'bg-[#0f4c81]'
                            : 'bg-red-600'
                      }`}
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Scenario Review List */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-100 px-5 sm:px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Scenario review</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {QUIZ_QUESTIONS.map((item, idx) => {
              const userAns = selectedAnswers[idx];
              const ok = userAns === item.correctIndex;
              return (
                <div
                  key={item.id}
                  className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      {ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-700 shrink-0" />
                      )}
                      <span className={ok ? 'font-semibold text-emerald-700' : 'font-semibold text-red-700'}>
                        {ok ? 'Correct' : 'Missed'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-500">
                        {item.id} · {QUIZ_TOPIC_LABELS[item.topic]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 line-clamp-1">{item.message}</p>
                    <p className="text-xs text-slate-500">
                      Answer: {item.options[item.correctIndex]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectInScanner(item.scannerText)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0f4c81] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                  >
                    <Search className="h-3.5 w-3.5" />
                    Inspect in Scanner
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  const progressPct = Math.round(((currentIndex + (hasAnswered ? 1 : 0)) / total) * 100);

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#0f4c81]">
            Interactive Training · 8 Real-World Scenarios
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Test your eye for phishing, digital arrest, and fake apps.
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Read each message or link carefully and choose the best classification or action. Instant
            feedback explains the exact warning signs used by SurakshaScore.
          </p>
        </div>

        <div className="text-left md:text-right text-xs text-slate-500 shrink-0 tabular-nums space-y-0.5">
          <p>
            Question <strong className="text-slate-900">{currentIndex + 1}</strong> of {total}
          </p>
          {stats.attempts > 0 && (
            <p>
              Best score: <strong className="text-slate-900">{stats.bestScore}/{total}</strong>
            </p>
          )}
        </div>
      </section>

      {/* Progress Bar */}
      <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#0f4c81] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <section className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {question.id}
            <span className="mx-1.5">·</span>
            {QUIZ_TOPIC_LABELS[question.topic]}
            <span className="mx-1.5">·</span>
            Source: {question.source}
          </span>
          <span className="font-mono tabular-nums">
            Score so far: {correctCount}/{currentIndex + (hasAnswered ? 1 : 0)}
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 leading-snug">
          {question.prompt}
        </h2>

        {/* Scenario Excerpt */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-800 break-words">
          {question.message}
        </div>

        {/* Answer Options */}
        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const isChosen = selectedOption === idx;
            const isRightAnswer = idx === question.correctIndex;

            let btnStyle =
              'border-slate-200 bg-white text-slate-800 hover:border-[#0f4c81]/50 hover:bg-slate-50';
            if (hasAnswered) {
              if (isRightAnswer) {
                btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (isChosen && !isRightAnswer) {
                btnStyle = 'border-red-600 bg-red-50 text-red-950';
              } else {
                btnStyle = 'border-slate-100 bg-slate-50/50 text-slate-400';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full rounded-lg border px-4 py-3 text-left text-sm flex items-center justify-between gap-3 transition-colors duration-150 ${
                  hasAnswered ? 'cursor-default' : 'cursor-pointer'
                } ${btnStyle}`}
              >
                <span>{opt}</span>
                {hasAnswered && isRightAnswer && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                )}
                {hasAnswered && isChosen && !isRightAnswer && (
                  <XCircle className="h-4 w-4 text-red-700 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Box */}
        {hasAnswered && (
          <div
            className={`rounded-lg border p-4 space-y-2 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-red-200 bg-red-50/70'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                  <span className="text-emerald-800">Correct</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-red-700 shrink-0" />
                  <span className="text-red-800">Not quite</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{question.explanation}</p>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onInspectInScanner(question.scannerText)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5" />
            Inspect in Scanner
          </button>

          <button
            type="button"
            disabled={!hasAnswered}
            onClick={handleNext}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0f4c81] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d68] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {currentIndex + 1 < total ? 'Next Question' : 'View Summary'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
