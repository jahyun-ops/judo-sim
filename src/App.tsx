import { useCallback, useEffect, useState } from 'react';
import { Moon, RotateCcw, Sun, Volume2, VolumeX } from 'lucide-react';
import {
  AttemptStats,
  OutfitId,
  SimOutcome,
  calculateSimulation,
  getOutfit,
  getTechnique,
} from './data/judoData';
import { JudoStage } from './components/JudoStage';
import { ControlPanel } from './components/ControlPanel';
import { ResultPanel } from './components/ResultPanel';
import { TipsPanel } from './components/TipsPanel';
import { HeatmapMatrix } from './components/HeatmapMatrix';
import { PrinciplesSection } from './components/PrinciplesSection';

const LOG_STORAGE_KEY = 'judo-sim-log-v1';
const PREF_STORAGE_KEY = 'judo-sim-prefs-v1';

interface UserPrefs {
  muted: boolean;
  dark: boolean;
}

function loadLogs(): Record<string, AttemptStats> {
  try {
    const raw = localStorage.getItem(LOG_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, AttemptStats>) : {};
  } catch {
    return {};
  }
}

function loadPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREF_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as UserPrefs;
  } catch {
    // ignore storage errors
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return { muted: false, dark: Boolean(prefersDark) };
}

export default function App() {
  const [myId, setMyId] = useState<OutfitId>('jean');
  const [oppId, setOppId] = useState<OutfitId>('pad');
  const [techId, setTechId] = useState<string>('seoi');

  const [outcome, setOutcome] = useState<SimOutcome>('idle');
  const [isRunning, setIsRunning] = useState(false);
  const [runId, setRunId] = useState(0);

  const [attemptLog, setAttemptLog] = useState<Record<string, AttemptStats>>(loadLogs);
  const [prefs, setPrefs] = useState<UserPrefs>(loadPrefs);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(attemptLog));
    } catch {
      // ignore storage errors
    }
  }, [attemptLog]);

  const myOutfit = getOutfit(myId);
  const oppOutfit = getOutfit(oppId);
  const technique = getTechnique(techId);
  const simResult = calculateSimulation(technique, myOutfit, oppOutfit);

  const currentKey = `${myId}|${oppId}|${techId}`;
  const currentStats = attemptLog[currentKey];
  const hasAnyLogs = Object.keys(attemptLog).length > 0;

  const resetToIdle = useCallback(() => {
    setIsRunning(false);
    setOutcome('idle');
  }, []);

  const handleSelectMy = (id: OutfitId) => {
    setMyId(id);
    resetToIdle();
  };

  const handleSelectOpp = (id: OutfitId) => {
    setOppId(id);
    resetToIdle();
  };

  const handleSelectTech = (id: string) => {
    setTechId(id);
    resetToIdle();
  };

  const handleSelectHeatmapCell = (nextTechId: string, nextOppId: OutfitId) => {
    setTechId(nextTechId);
    setOppId(nextOppId);
    resetToIdle();
  };

  const handleStartSimulation = () => {
    if (isRunning) return;
    const res = calculateSimulation(technique, myOutfit, oppOutfit);
    const win = res.kind === 'osae' || Math.random() * 100 < res.rate;

    let nextOutcome: SimOutcome;
    if (win) {
      nextOutcome = 'win';
    } else if (res.kind === 'ukemi') {
      nextOutcome = 'fail';
    } else if (res.kind === 'throw') {
      nextOutcome = res.lmax < 0.08 ? 'timing' : res.lim;
    } else {
      nextOutcome = 'fail';
    }

    setAttemptLog((prev) => {
      const existing = prev[currentKey] ?? { n: 0, w: 0 };
      return {
        ...prev,
        [currentKey]: {
          n: existing.n + 1,
          w: existing.w + (win ? 1 : 0),
        },
      };
    });

    setOutcome(nextOutcome);
    setRunId((n) => n + 1);
    setIsRunning(true);
  };

  const handleSimulationEnd = useCallback(() => {
    setIsRunning(false);
  }, []);

  const handleClearLogs = () => {
    setAttemptLog({});
    resetToIdle();
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] transition-colors dark:bg-[#0c1424] dark:text-[#eef2fb]">
      <header className="border-b-8 border-[#f5c518] bg-[#1f55b5] py-5 text-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-4 px-4 sm:items-center sm:px-6">
          <div>
            <h1 className="font-display text-[clamp(28px,4.4vw,44px)] text-balance">
              유도 기술 × 일상복 시뮬레이터
            </h1>
            <p className="mt-1.5 max-w-[62ch] text-sm text-white/90 sm:text-base">
              도복을 벗으면 배운 기술이 얼마나 통할까? 내 옷, 상대 옷, 기술을 고르고 시뮬레이션을
              돌려 보세요.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasAnyLogs && (
              <button
                type="button"
                onClick={handleClearLogs}
                title="시도 기록 초기화"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>기록 초기화</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, muted: !p.muted }))}
              aria-label={prefs.muted ? '효과음 켜기' : '효과음 끄기'}
              title={prefs.muted ? '효과음 켜기' : '효과음 끄기'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2"
            >
              {prefs.muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setPrefs((p) => ({ ...p, dark: !p.dark }))}
              aria-label={prefs.dark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              title={prefs.dark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2"
            >
              {prefs.dark ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1240px] px-4 pt-5 pb-2 sm:px-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr] lg:items-start">
          <JudoStage
            myOutfit={myOutfit}
            oppOutfit={oppOutfit}
            technique={technique}
            rate={simResult.rate}
            outcome={outcome}
            isRunning={isRunning}
            runId={runId}
            attemptStats={currentStats}
            muted={prefs.muted}
            onSimulationEnd={handleSimulationEnd}
          />

          <ControlPanel
            myId={myId}
            oppId={oppId}
            techId={techId}
            currentTech={technique}
            isRunning={isRunning}
            onSelectMy={handleSelectMy}
            onSelectOpp={handleSelectOpp}
            onSelectTech={handleSelectTech}
            onStart={handleStartSimulation}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.45fr_1fr]">
          <ResultPanel
            myOutfit={myOutfit}
            oppOutfit={oppOutfit}
            technique={technique}
            result={simResult}
            outcome={outcome}
          />

          <TipsPanel
            myOutfit={myOutfit}
            oppOutfit={oppOutfit}
            technique={technique}
            onSelectTechnique={handleSelectTech}
          />
        </div>
      </main>

      <HeatmapMatrix
        myOutfit={myOutfit}
        activeTechId={techId}
        activeOppId={oppId}
        onSelectCell={handleSelectHeatmapCell}
      />

      <PrinciplesSection />
    </div>
  );
}
