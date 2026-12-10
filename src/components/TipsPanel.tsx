import {
  Outfit,
  TECHNIQUES,
  Technique,
  calculateSimulation,
} from '../data/judoData';

interface TipsPanelProps {
  myOutfit: Outfit;
  oppOutfit: Outfit;
  technique: Technique;
  onSelectTechnique: (techId: string) => void;
}

export function TipsPanel({
  myOutfit,
  oppOutfit,
  technique,
  onSelectTechnique,
}: TipsPanelProps) {
  const recommended = TECHNIQUES.filter((t) => !t.ukemi && !t.special)
    .map((t) => ({ tech: t, rate: calculateSimulation(t, myOutfit, oppOutfit).rate }))
    .sort((a, b) => b.rate - a.rate)
    .slice(0, 3);

  const handleRecommendClick = (id: string) => {
    onSelectTechnique(id);
    document.getElementById('judo-stage')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const firstTerm = technique.ukemi
    ? '핵심 동작'
    : technique.special
      ? '현실'
      : '옷 대신 이렇게 잡기';

  return (
    <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700/80 dark:bg-[#0f192d]">
      <div>
        <h2 className="font-display mb-3 text-xl text-slate-900 dark:text-slate-100">
          {technique.n}, 일상복에서는 이렇게
        </h2>

        <dl className="space-y-2.5 text-sm">
          <div>
            <dt className="text-[13px] font-bold text-[#1f55b5] dark:text-[#60a5fa]">
              {firstTerm}
            </dt>
            <dd className="mt-0.5 leading-relaxed text-slate-800 dark:text-slate-200">
              {technique.alt}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-bold text-[#1f55b5] dark:text-[#60a5fa]">
              이럴 때 쓰기
            </dt>
            <dd className="mt-0.5 leading-relaxed text-slate-800 dark:text-slate-200">
              {technique.when}
            </dd>
          </div>
          <div>
            <dt className="text-[13px] font-bold text-[#e2412f] dark:text-[#f87171]">주의</dt>
            <dd className="mt-0.5 leading-relaxed text-slate-800 dark:text-slate-200">
              {technique.warn}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5">
        <h3 className="font-display mb-2.5 text-base text-slate-900 dark:text-slate-100">
          내 옷 {myOutfit.n} vs 상대 옷 {oppOutfit.n}, 추천 기술
        </h3>
        <ol className="grid gap-1.5">
          {recommended.map(({ tech, rate }) => {
            const isCurrent = tech.id === technique.id;
            return (
              <li key={tech.id}>
                <button
                  type="button"
                  onClick={() => handleRecommendClick(tech.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 ${
                    isCurrent
                      ? 'border-[#1f55b5] bg-[#eef3fc] text-slate-900 dark:border-[#60a5fa] dark:bg-[#14213b] dark:text-white'
                      : 'border-slate-200 bg-white text-slate-900 hover:border-[#1f55b5] dark:border-slate-700 dark:bg-[#0c1424] dark:text-slate-100 dark:hover:border-[#60a5fa]'
                  }`}
                >
                  <span>{tech.n}</span>
                  <strong className="tabular-nums text-[#1f55b5] dark:text-[#60a5fa]">
                    {rate}%
                  </strong>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
