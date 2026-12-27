import { useEffect, useMemo, useState } from 'react';
import { ActiveTab, Header } from './components/Header';
import { HistoryEntry, ScannerView } from './components/ScannerView';
import { HowItWorksView } from './components/HowItWorksView';
import { ThreatGuideView } from './components/ThreatGuideView';
import { DatasetView } from './components/DatasetView';
import { QuizStats, QuizView } from './components/QuizView';
import { ReportMode, ReportView, StudentMeta } from './components/ReportView';
import { QUICK_SAMPLES } from './data/dataset';
import { DEFAULT_WEIGHTS, FeatureKey, FeatureWeights } from './data/rules';
import { analyzeInput } from './engine/analyzer';

const HISTORY_STORAGE_KEY = 'surakshascore_history_v1';
const QUIZ_STATS_STORAGE_KEY = 'surakshascore_quiz_stats_v1';
const STUDENT_META_STORAGE_KEY = 'surakshascore_student_meta_v1';

function loadInitialHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function loadInitialQuizStats(): QuizStats {
  try {
    const raw = localStorage.getItem(QUIZ_STATS_STORAGE_KEY);
    if (!raw) return { bestScore: 0, attempts: 0 };
    const parsed = JSON.parse(raw);
    return {
      bestScore: typeof parsed?.bestScore === 'number' ? parsed.bestScore : 0,
      attempts: typeof parsed?.attempts === 'number' ? parsed.attempts : 0,
    };
  } catch {
    return { bestScore: 0, attempts: 0 };
  }
}

function loadInitialStudentMeta(): StudentMeta {
  try {
    const raw = localStorage.getItem(STUDENT_META_STORAGE_KEY);
    if (!raw) return { studentName: '', usn: '', college: '' };
    const parsed = JSON.parse(raw);
    return {
      studentName: typeof parsed?.studentName === 'string' ? parsed.studentName : '',
      usn: typeof parsed?.usn === 'string' ? parsed.usn : '',
      college: typeof parsed?.college === 'string' ? parsed.college : '',
    };
  } catch {
    return { studentName: '', usn: '', college: '' };
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('scanner');
  const [reportMode, setReportMode] = useState<ReportMode>('viva');
  const [inputText, setInputText] = useState<string>(QUICK_SAMPLES[0].text);
  const [submittedText, setSubmittedText] = useState<string>(QUICK_SAMPLES[0].text);
  const [hasScanned, setHasScanned] = useState<boolean>(true);
  const [weights, setWeights] = useState<FeatureWeights>(DEFAULT_WEIGHTS);
  const [history, setHistory] = useState<HistoryEntry[]>(loadInitialHistory);
  const [quizStats, setQuizStats] = useState<QuizStats>(loadInitialQuizStats);
  const [studentMeta, setStudentMeta] = useState<StudentMeta>(loadInitialStudentMeta);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_STATS_STORAGE_KEY, JSON.stringify(quizStats));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [quizStats]);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_META_STORAGE_KEY, JSON.stringify(studentMeta));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [studentMeta]);

  const result = useMemo(
    () => analyzeInput(submittedText, weights),
    [submittedText, weights],
  );

  const handleAnalyze = (overrideText?: string) => {
    const target = (overrideText ?? inputText).trim();
    if (!target) return;

    setSubmittedText(target);
    setHasScanned(true);

    const fresh = analyzeInput(target, weights);
    const entry: HistoryEntry = {
      id: `${Date.now()}`,
      text: target,
      riskScore: fresh.riskScore,
      riskLevel: fresh.riskLevel,
      category: fresh.predictedCategory,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setHistory((prev) => {
      const deduped = prev.filter((item) => item.text !== target);
      return [entry, ...deduped].slice(0, 10);
    });
  };

  const handleLoadIntoScanner = (text: string) => {
    setActiveTab('scanner');
    setInputText(text);
    handleAnalyze(text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenReport = (mode: ReportMode) => {
    setReportMode(mode);
    setActiveTab('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuizComplete = (score: number) => {
    setQuizStats((prev) => ({
      bestScore: Math.max(prev.bestScore, score),
      attempts: prev.attempts + 1,
    }));
  };

  const handleChangeWeight = (key: FeatureKey, value: number) => {
    setWeights((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetWeights = () => {
    setWeights(DEFAULT_WEIGHTS);
  };

  const handleLoadHistory = (entry: HistoryEntry) => {
    setInputText(entry.text);
    setSubmittedText(entry.text);
    setHasScanned(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-slate-900 print:bg-white">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenReport={() => handleOpenReport('viva')}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 print:max-w-none print:p-0">
        {activeTab === 'scanner' && (
          <ScannerView
            inputText={inputText}
            onInputChange={setInputText}
            onAnalyze={handleAnalyze}
            result={result}
            hasScanned={hasScanned}
            weights={weights}
            history={history}
            onLoadHistory={handleLoadHistory}
            onClearHistory={handleClearHistory}
            onOpenMethodology={() => {
              setActiveTab('methodology');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenCaseReport={() => handleOpenReport('case')}
          />
        )}

        {activeTab === 'methodology' && (
          <HowItWorksView
            weights={weights}
            onChangeWeight={handleChangeWeight}
            onResetWeights={handleResetWeights}
          />
        )}

        {activeTab === 'guide' && (
          <ThreatGuideView onTestExample={handleLoadIntoScanner} />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            stats={quizStats}
            onComplete={(score) => handleQuizComplete(score)}
            onInspectInScanner={handleLoadIntoScanner}
          />
        )}

        {activeTab === 'dataset' && (
          <DatasetView weights={weights} onLoadSample={handleLoadIntoScanner} />
        )}

        {activeTab === 'report' && (
          <ReportView
            mode={reportMode}
            onModeChange={setReportMode}
            result={result}
            weights={weights}
            studentMeta={studentMeta}
            onStudentMetaChange={setStudentMeta}
            onBackToScanner={() => {
              setActiveTab('scanner');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            SurakshaScore · Academic Cyber Security Awareness Project (B.Tech CSE — Data Science)
          </p>
          <p>
            Educational risk scoring runs entirely in your browser · No pasted text leaves your device.
          </p>
        </div>
      </footer>
    </div>
  );
}
