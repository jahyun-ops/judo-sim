import {
  GRIP_FEEDBACK,
  MOBILITY_FEEDBACK,
  Outfit,
  SimOutcome,
  SimulationResult,
  Technique,
  UKEMI_FEEDBACK,
  VERDICT_TEXT,
  getVerdict,
} from '../data/judoData';

interface ResultPanelProps {
  myOutfit: Outfit;
  oppOutfit: Outfit;
  technique: Technique;
  result: SimulationResult;
  outcome: SimOutcome;
}

function MeterRow({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note: string;
}) {
  const pct = Math.round(value * 100);
  return (
    <div className="my-2.5 grid grid-cols-[7.2em_minmax(0,1fr)_3em] items-center gap-x-2.5 gap-y-1">
      <span className="text-[13px] font-bold text-slate-800 dark:text-slate-200">{label}</span>
      <div className="h-3 overflow-hidden rounded-md bg-[#eef3fc] dark:bg-[#14213b]">
        <div
          className="h-full rounded-md bg-[#1f55b5] transition-[width] duration-300 dark:bg-[#3b82f6]"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="tabular-nums text-right text-sm font-bold whitespace-nowrap text-slate-900 dark:text-slate-100">
        {pct}%
      </span>
      <span className="col-span-2 col-start-2 text-[13px] text-slate-600 dark:text-slate-400">
        {note}
      </span>
    </div>
  );
}

export function ResultPanel({
  myOutfit,
  oppOutfit,
  technique,
  result,
  outcome,
}: ResultPanelProps) {
  const [verdictLabel, verdictCode] = getVerdict(result.rate);
  const verdictSubtitle =
    result.kind === 'ukemi'
      ? '보호도'
      : result.kind === 'osae'
        ? '호신 적합도'
        : '예상 성공률';

  const verdictDesc =
    result.kind === 'osae'
      ? VERDICT_TEXT.osae.g
      : VERDICT_TEXT[result.kind][verdictCode];

  const verdictColorClass =
    verdictCode === 'h'
      ? 'text-[#1f55b5] dark:text-[#60a5fa]'
      : verdictCode === 'j'
        ? 'text-[#b47b00] dark:text-[#f5c518]'
        : 'text-[#e2412f] dark:text-[#f87171]';

  let commentHeading = '예측 한줄평';
  let commentLine = '';

  if (result.kind === 'osae') {
    commentLine = '누르기는 성공! 그런데… 왜 아직 거기 계세요? 넘어뜨렸으면 도망가세요.';
  } else if (result.kind === 'ukemi') {
    commentLine =
      outcome === 'fail'
        ? `이번엔 타이밍이 늦었어요. 턱 당기기부터 다시! ${UKEMI_FEEDBACK[myOutfit.id]}`
        : UKEMI_FEEDBACK[myOutfit.id];
  } else {
    const why =
      result.lmax < 0.08
        ? '옷 문제는 거의 없어요. 기울이기와 타이밍이 핵심이에요.'
        : result.lim === 'grip'
          ? GRIP_FEEDBACK[oppOutfit.id]
          : result.lim === 'mob'
            ? MOBILITY_FEEDBACK[myOutfit.id]
            : '패딩 두께 때문에 허리를 깊이 못 넣어요. 몸이 "뽀용" 하고 튕겨 나와요.';

    if (outcome === 'idle') {
      commentLine = why;
    } else {
      commentHeading = '이번 시도 한줄평';
      if (outcome === 'win') {
        commentLine =
          result.rate >= 55
            ? '도복 없이도 통했어요. 이 조합은 실전에서 믿을 만해요.'
            : `운이 좋았어요! 예상 성공률 ${result.rate}%짜리를 성공시켰어요.`;
      } else if (outcome === 'timing') {
        commentLine = '타이밍이 살짝 늦었어요. 한 번 더!';
      } else if (outcome === 'grip') {
        commentLine = GRIP_FEEDBACK[oppOutfit.id];
      } else if (outcome === 'mob') {
        commentLine = MOBILITY_FEEDBACK[myOutfit.id];
      } else {
        commentLine = why;
      }
    }
  }

  return (
    <section
      aria-live="polite"
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700/80 dark:bg-[#0f192d]"
    >
      <div>
        <div className="mb-3 flex items-center gap-4">
          <div className="font-display tabular-nums text-[clamp(50px,7vw,68px)] leading-none whitespace-nowrap text-[#1f55b5] dark:text-[#60a5fa]">
            {result.rate}%
          </div>
          <div>
            <div className={`font-display text-2xl leading-tight ${verdictColorClass}`}>
              {verdictLabel} · {verdictSubtitle}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{verdictDesc}</p>
          </div>
        </div>

        <div className="my-3 border-y border-slate-100 py-2 dark:border-slate-800">
          {result.kind === 'throw' && (
            <>
              <MeterRow label="잡기 · 상대 옷" value={result.gripF} note={oppOutfit.gn} />
              <MeterRow
                label="다리 · 내 옷"
                value={result.mobF}
                note={
                  (technique.leg ?? 0) < 0.3
                    ? '다리를 많이 안 쓰는 기술이에요'
                    : myOutfit.mn
                }
              />
              <MeterRow
                label="밀착 · 옷 두께"
                value={result.bulkF}
                note={
                  (technique.bk ?? 0) < 0.2
                    ? '몸을 붙이는 기술이 아니에요'
                    : oppOutfit.bulk >= 0.5 || myOutfit.bulk >= 0.5
                      ? '패딩 두께 때문에 몸이 안 붙어요'
                      : '몸을 붙이기 좋아요'
                }
              />
            </>
          )}

          {result.kind === 'ukemi' && (
            <>
              <MeterRow
                label="보호 · 옷 두께"
                value={myOutfit.cush}
                note={UKEMI_FEEDBACK[myOutfit.id]}
              />
              <MeterRow
                label="움직임 · 내 옷"
                value={result.mobF}
                note={
                  (technique.leg ?? 0) < 0.3
                    ? '구르지 않아서 옷 영향이 적어요'
                    : myOutfit.mn
                }
              />
            </>
          )}

          {result.kind === 'osae' && (
            <p className="py-2 text-sm text-slate-600 dark:text-slate-300">
              누르기 자체는 쉬워요. 문제는 그다음이에요.
            </p>
          )}
        </div>

        <div className="mt-3 rounded-lg bg-[#eef3fc] px-3.5 py-3 text-sm font-medium text-slate-900 dark:bg-[#14213b] dark:text-slate-100">
          <span className="mb-0.5 block text-xs font-bold text-slate-600 dark:text-slate-400">
            {commentHeading}
          </span>
          {commentLine}
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        재미용 추정치예요. 잡기, 다리 움직임, 몸 밀착 세 가지 기준으로 매긴 값이고 실제로 측정한
        데이터는 아니에요.
      </p>
    </section>
  );
}
