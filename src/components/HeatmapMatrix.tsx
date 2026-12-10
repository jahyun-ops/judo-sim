import {
  OUTFITS,
  Outfit,
  OutfitId,
  TECHNIQUES,
  calculateSimulation,
} from '../data/judoData';

interface HeatmapMatrixProps {
  myOutfit: Outfit;
  activeTechId: string;
  activeOppId: OutfitId;
  onSelectCell: (techId: string, oppId: OutfitId) => void;
}

export function HeatmapMatrix({
  myOutfit,
  activeTechId,
  activeOppId,
  onSelectCell,
}: HeatmapMatrixProps) {
  const throwTechs = TECHNIQUES.filter((t) => !t.ukemi && !t.special);

  const handleCellClick = (techId: string, oppId: OutfitId) => {
    onSelectCell(techId, oppId);
    document.getElementById('judo-stage')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      <h2 className="font-display text-[clamp(22px,3vw,30px)] text-slate-900 dark:text-slate-100">
        내 옷이 {myOutfit.n}일 때, 상대 옷별 예상 성공률
      </h2>
      <p className="mt-1.5 mb-4 text-sm text-slate-600 dark:text-slate-400">
        칸을 누르면 그 조합으로 바뀌어요. 진할수록 잘 통하는 조합이에요.
      </p>

      <div className="overflow-x-auto pb-1">
        <table className="w-full min-w-[520px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th className="px-1.5 py-2 text-left text-xs font-bold whitespace-nowrap text-slate-700 sm:text-sm dark:text-slate-300">
                기술
              </th>
              {OUTFITS.map((o) => (
                <th
                  key={o.id}
                  className="px-1 py-2 text-center text-xs font-bold whitespace-nowrap text-slate-700 sm:text-sm dark:text-slate-300"
                >
                  {o.sh}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {throwTechs.map((tech) => (
              <tr key={tech.id}>
                <th className="px-1.5 py-1 text-left text-xs font-bold whitespace-nowrap text-slate-900 sm:text-sm dark:text-slate-100">
                  {tech.n}
                </th>
                {OUTFITS.map((opp) => {
                  const rate = calculateSimulation(tech, myOutfit, opp).rate;
                  const isActive = tech.id === activeTechId && opp.id === activeOppId;
                  const ratio = Math.min(1, rate / 75);
                  const alpha = (0.08 + ratio * 0.92).toFixed(2);
                  const highContrastText = rate >= 40;

                  return (
                    <td key={opp.id} className="p-0">
                      <button
                        type="button"
                        onClick={() => handleCellClick(tech.id, opp.id)}
                        aria-label={`${tech.n}, 상대 ${opp.n}: ${rate}%`}
                        aria-current={isActive ? 'true' : undefined}
                        style={{
                          backgroundColor: `rgba(31, 85, 181, ${alpha})`,
                        }}
                        className={`tabular-nums min-h-[44px] w-full rounded-lg border-2 text-xs font-bold transition-transform hover:scale-[1.02] focus-visible:outline-3 focus-visible:outline-[#f5c518] focus-visible:outline-offset-2 sm:text-sm ${
                          isActive
                            ? 'border-[#e2412f]'
                            : 'border-transparent hover:border-[#1f55b5]/60'
                        } ${
                          highContrastText
                            ? 'text-white'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {rate}%
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
