import { OUTFITS, OutfitId, TECHNIQUES, TechCategory, Technique } from '../data/judoData';

interface ControlPanelProps {
  myId: OutfitId;
  oppId: OutfitId;
  techId: string;
  currentTech: Technique;
  isRunning: boolean;
  onSelectMy: (id: OutfitId) => void;
  onSelectOpp: (id: OutfitId) => void;
  onSelectTech: (id: string) => void;
  onStart: () => void;
}

const CATEGORIES: TechCategory[] = [
  '발기술',
  '허리기술',
  '손기술',
  '다리기술',
  '굳히기',
  '낙법',
];

export function ControlPanel({
  myId,
  oppId,
  techId,
  currentTech,
  isRunning,
  onSelectMy,
  onSelectOpp,
  onSelectTech,
  onStart,
}: ControlPanelProps) {
  const noOpp = Boolean(currentTech.ukemi || currentTech.special);
  const oppHint = noOpp
    ? currentTech.ukemi
      ? '낙법은 내 옷만 봐요'
      : '누르기는 옷과 상관없어요'
    : '잡기가 달라져요';

  return (
    <section
      aria-label="조합 고르기"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-[#eef3fc] p-4 sm:p-5 dark:border-slate-700/80 dark:bg-[#14213b]"
    >
      <div className="space-y-4">
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg text-slate-900 dark:text-slate-100">내 옷</h2>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              다리 움직임이 달라져요
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OUTFITS.map((o) => {
              const active = myId === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectMy(o.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 ${
                    active
                      ? 'border-[#1f55b5] bg-[#1f55b5] text-white'
                      : 'border-slate-300 bg-white text-slate-900 hover:border-[#1f55b5] dark:border-slate-600 dark:bg-[#0c1424] dark:text-slate-100 dark:hover:border-[#60a5fa]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-sm border border-[#1b1f2a]"
                    style={{ backgroundColor: o.top }}
                  />
                  <span>{o.n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg text-slate-900 dark:text-slate-100">상대 옷</h2>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {oppHint}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OUTFITS.map((o) => {
              const active = oppId === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={noOpp}
                  aria-pressed={active}
                  onClick={() => onSelectOpp(o.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                    active
                      ? 'border-[#1f55b5] bg-[#1f55b5] text-white'
                      : 'border-slate-300 bg-white text-slate-900 hover:border-[#1f55b5] dark:border-slate-600 dark:bg-[#0c1424] dark:text-slate-100 dark:hover:border-[#60a5fa]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-sm border border-[#1b1f2a]"
                    style={{ backgroundColor: o.top }}
                  />
                  <span>{o.n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="font-display mb-2 text-lg text-slate-900 dark:text-slate-100">기술</h2>
          <div className="space-y-2.5">
            {CATEGORIES.map((cat) => {
              const items = TECHNIQUES.filter((t) => t.cat === cat);
              return (
                <div key={cat}>
                  <div className="mb-1 text-xs font-medium text-slate-600 dark:text-slate-400">
                    {cat}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((t) => {
                      const active = techId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectTech(t.id)}
                          className={`inline-flex min-h-[40px] items-center rounded-lg border px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 ${
                            active
                              ? 'border-[#1f55b5] bg-[#1f55b5] text-white'
                              : 'border-slate-300 bg-white text-slate-900 hover:border-[#1f55b5] dark:border-slate-600 dark:bg-[#0c1424] dark:text-slate-100 dark:hover:border-[#60a5fa]'
                          }`}
                        >
                          {t.n}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={isRunning}
        onClick={onStart}
        className="font-display mt-5 min-h-[52px] w-full rounded-xl bg-[#e2412f] px-6 py-3 text-xl text-white transition-transform hover:bg-[#cf3524] active:translate-y-px focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60"
      >
        {isRunning ? '판정 중…' : '시뮬레이션 시작'}
      </button>
    </section>
  );
}
