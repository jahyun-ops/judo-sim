const PRINCIPLES = [
  {
    title: '옷 말고 몸을 잡기',
    body: '일상복은 늘어나고 미끄러워요. 손목, 팔꿈치, 목, 허리를 잡는 목감아메치기와 허리껴치기는 옷이 없어도 돼요.',
  },
  {
    title: '다리는 낮게',
    body: '청바지나 치마를 입으면 다리가 높이 안 올라가요. 발목받치기와 모두걸기 같은 낮은 발기술이 가장 믿을 만해요.',
  },
  {
    title: '넘어뜨렸으면 도망',
    body: '굳히기는 시합에선 점수지만 길에선 상대와 붙어 있는 시간만 늘려요. 기술은 빠져나갈 틈을 만드는 도구예요.',
  },
  {
    title: '낙법은 옷을 안 가린다',
    body: '가장 자주 쓰게 될 호신술이에요. 빙판길, 계단, 킥보드 사고까지. 겨울엔 패딩이 에어백 역할도 해 줘요.',
  },
];

export function PrinciplesSection() {
  return (
    <>
      <section className="bg-[#1f55b5] py-10 text-white">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <h2 className="font-display mb-5 text-[clamp(24px,3.2vw,34px)]">
            일상복 호신, 네 가지만 기억하기
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="rounded-b-xl rounded-t border-t-4 border-[#f5c518] bg-white/10 p-4"
              >
                <h3 className="font-display mb-1.5 text-xl">{item.title}</h3>
                <p className="text-sm leading-relaxed text-white/90">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-[1240px] px-4 py-6 text-sm text-slate-500 sm:px-6 dark:text-slate-400">
        모든 수치는 재미용 추정치예요. 메치기와 낙법 연습은 반드시 지도자와 함께 매트 위에서
        하세요.
      </footer>
    </>
  );
}
