export type OutfitId = 'dobok' | 'pad' | 'hood' | 'jean' | 'dress' | 'sum';

export interface Outfit {
  id: OutfitId;
  n: string;
  sh: string;
  top: string;
  pants: string;
  sl: 'long' | 'short' | 'puff';
  lg: 'long' | 'short' | 'skirt';
  belt?: boolean;
  coat?: boolean;
  hood?: boolean;
  grip: number;
  mob: number;
  bulk: number;
  cush: number;
  gn: string;
  mn: string;
}

export type TechCategory = '발기술' | '허리기술' | '손기술' | '다리기술' | '굳히기' | '낙법';
export type MoveType = 'front' | 'back' | 'over';

export interface Technique {
  id: string;
  n: string;
  cat: TechCategory;
  base?: number;
  gd?: number;
  leg?: number;
  bk?: number;
  mv?: MoveType;
  special?: boolean;
  ukemi?: boolean;
  roll?: boolean;
  alt: string;
  when: string;
  warn: string;
}

export type SimOutcome = 'idle' | 'win' | 'fail' | 'timing' | 'grip' | 'mob' | 'bulk';

export interface AttemptStats {
  n: number;
  w: number;
}

export type SimulationResult =
  | {
      kind: 'osae';
      rate: number;
    }
  | {
      kind: 'ukemi';
      rate: number;
      prot: number;
      mobF: number;
    }
  | {
      kind: 'throw';
      rate: number;
      gripF: number;
      mobF: number;
      bulkF: number;
      lim: 'grip' | 'mob' | 'bulk';
      lmax: number;
    };

export type VerdictCode = 'h' | 'j' | 'g';

export const OUTFITS: Outfit[] = [
  {
    id: 'dobok',
    n: '도복',
    sh: '도복',
    top: '#f7f5ef',
    pants: '#f7f5ef',
    sl: 'long',
    lg: 'long',
    belt: true,
    grip: 1,
    mob: 1,
    bulk: 0,
    cush: 0.35,
    gn: '두꺼운 깃과 소매, 잡기 최고',
    mn: '다리가 자유로워요',
  },
  {
    id: 'pad',
    n: '롱패딩',
    sh: '패딩',
    top: '#272b36',
    pants: '#3a3a44',
    sl: 'puff',
    lg: 'long',
    coat: true,
    grip: 0.45,
    mob: 0.45,
    bulk: 1,
    cush: 0.95,
    gn: '겉감이 미끄럽고 속 몸이 안 따라와요',
    mn: '밑단이 무릎을 막아요',
  },
  {
    id: 'hood',
    n: '후드티+조거',
    sh: '후드티',
    top: '#e0574a',
    pants: '#7a8292',
    sl: 'long',
    lg: 'long',
    hood: true,
    grip: 0.75,
    mob: 0.95,
    bulk: 0.15,
    cush: 0.5,
    gn: '소매와 밑단까지 잡을 곳이 많아요',
    mn: '조거 바지라 자유로워요',
  },
  {
    id: 'jean',
    n: '청바지+티셔츠',
    sh: '청바지',
    top: '#ffffff',
    pants: '#3d63a6',
    sl: 'short',
    lg: 'long',
    grip: 0.4,
    mob: 0.55,
    bulk: 0,
    cush: 0.3,
    gn: '티셔츠가 늘어나서 힘이 안 전달돼요',
    mn: '다리가 높이 안 올라가요',
  },
  {
    id: 'dress',
    n: '원피스',
    sh: '원피스',
    top: '#e98fb8',
    pants: '#e98fb8',
    sl: 'short',
    lg: 'skirt',
    grip: 0.3,
    mob: 0.4,
    bulk: 0,
    cush: 0.2,
    gn: '천이 얇고 잡을 데가 적어요',
    mn: '다리를 높이 들기 어려워요',
  },
  {
    id: 'sum',
    n: '반팔+반바지',
    sh: '여름옷',
    top: '#39b39f',
    pants: '#243552',
    sl: 'short',
    lg: 'short',
    grip: 0.15,
    mob: 0.9,
    bulk: 0,
    cush: 0.1,
    gn: '잡을 옷이 거의 없고 맨팔은 미끄러워요',
    mn: '가볍고 자유로워요',
  },
];

export const TECHNIQUES: Technique[] = [
  {
    id: 'ashi',
    n: '발목받치기',
    cat: '발기술',
    base: 72,
    gd: 0.35,
    leg: 0.15,
    bk: 0,
    mv: 'front',
    alt: '옷 대신 상대 손목이나 팔꿈치를 잡고 내 쪽 대각선으로 당겨요. 그 순간 발바닥으로 상대 발목 앞을 막아요.',
    when: '상대가 내 손목을 잡고 끌고 가려 할 때. 당기는 힘을 그대로 이용해요.',
    warn: '힘보다 당기는 방향과 타이밍이 전부예요.',
  },
  {
    id: 'deashi',
    n: '모두걸기',
    cat: '발기술',
    base: 62,
    gd: 0.3,
    leg: 0.2,
    bk: 0,
    mv: 'back',
    alt: '어깨나 팔 어디든 잡고, 상대가 발을 내딛는 순간 발바닥으로 옆에서 쓸어요.',
    when: '상대가 다가오면서 발을 내딛는 순간.',
    warn: '타이밍을 놓치면 아무 일도 안 일어나요. 대신 실패해도 위험이 적어요.',
  },
  {
    id: 'osoto',
    n: '밭다리걸기',
    cat: '발기술',
    base: 66,
    gd: 0.45,
    leg: 0.5,
    bk: 0.1,
    mv: 'back',
    alt: '옷깃 대신 상대 어깨나 목 옆을 밀어서 무게를 뒷발꿈치로 보낸 뒤 다리를 뒤로 쓸어요.',
    when: '정면에서 바짝 붙잡혔을 때.',
    warn: '상대가 뒤통수부터 떨어지기 쉬워서 딱딱한 바닥에선 아주 위험해요.',
  },
  {
    id: 'ogoshi',
    n: '허리껴치기',
    cat: '허리기술',
    base: 56,
    gd: 0.12,
    leg: 0.2,
    bk: 0.6,
    mv: 'over',
    alt: '옷을 잡을 필요 없이 팔로 상대 허리를 감싸 안고 허리를 깊이 넣어요.',
    when: '상대가 몸을 바짝 붙여 끌어안으려 할 때.',
    warn: '등을 보이는 동작이라 실패하면 뒤를 잡혀요.',
  },
  {
    id: 'kubi',
    n: '목감아메치기',
    cat: '허리기술',
    base: 56,
    gd: 0.1,
    leg: 0.2,
    bk: 0.45,
    mv: 'over',
    alt: '상대 목과 어깨를 팔로 감고 허리를 넣어요. 옷이 필요 없는 대표 기술이에요.',
    when: '상대가 상체를 숙이며 정면으로 덤벼들 때.',
    warn: '목을 세게 조이면 크게 다칠 수 있어요. 연습은 지도자와 매트 위에서만.',
  },
  {
    id: 'harai',
    n: '허리후리기',
    cat: '허리기술',
    base: 46,
    gd: 0.55,
    leg: 0.7,
    bk: 0.45,
    mv: 'over',
    alt: '상대를 옆구리에 붙여야 해서 팔로 몸통을 감싸는 그립으로 바꿔요.',
    when: '상대가 앞으로 쏠리며 붙어 왔을 때.',
    warn: '한 다리로 서야 해서 미끄러운 바닥에선 내가 먼저 넘어져요.',
  },
  {
    id: 'uki',
    n: '띄어치기',
    cat: '손기술',
    base: 42,
    gd: 0.75,
    leg: 0,
    bk: 0.1,
    mv: 'front',
    alt: '소매를 크게 당겨야 하는 기술이라, 일상복에선 상대 손목을 두 손으로 잡고 당겨요.',
    when: '상대가 앞으로 크게 쏠려 있을 때.',
    warn: '순수 손기술이라 체격 차이가 크면 가장 어려워요.',
  },
  {
    id: 'seoi',
    n: '업어치기',
    cat: '손기술',
    base: 52,
    gd: 0.35,
    leg: 0.2,
    bk: 0.5,
    mv: 'over',
    alt: '한팔업어치기는 소매 대신 상대 팔을 겨드랑이에 끼우면 돼요. 양팔업어치기는 깃이 필요해서 일상복엔 불리해요.',
    when: '상대가 정면에서 팔을 뻗어 잡거나 밀어올 때.',
    warn: '몸을 돌려 넣는 게 느리면 오히려 뒤를 잡혀요.',
  },
  {
    id: 'uchi',
    n: '허벅다리걸기',
    cat: '다리기술',
    base: 42,
    gd: 0.55,
    leg: 0.95,
    bk: 0.35,
    mv: 'over',
    alt: '다리를 높이 차올려야 해서 상대 옷보다 내 바지가 문제예요. 바지가 불편하면 다른 기술로 바꿔요.',
    when: '상대가 다리를 벌리고 버틸 때.',
    warn: '청바지나 치마에선 거의 불가능해요.',
  },
  {
    id: 'osae',
    n: '가로·곁누르기',
    cat: '굳히기',
    special: true,
    alt: '시합에선 점수가 되지만 길에선 상대와 붙어 있는 시간만 늘어나요.',
    when: '친구랑 장난칠 때 정도…',
    warn: '오히려 내가 눌렸을 때 빠져나오는 법을 익히는 게 호신엔 더 쓸모 있어요.',
  },
  {
    id: 'ushiro',
    n: '후방낙법',
    cat: '낙법',
    ukemi: true,
    base: 92,
    leg: 0.05,
    alt: '턱을 당겨 뒤통수를 지키고, 두 팔로 바닥을 쳐서 충격을 나눠요.',
    when: '빙판길에서 뒤로 미끄러질 때, 뒤에서 밀쳐졌을 때.',
    warn: '손으로 짚으면 손목이 다쳐요. 짚지 말고 쳐요.',
  },
  {
    id: 'yoko',
    n: '측방낙법',
    cat: '낙법',
    ukemi: true,
    base: 90,
    leg: 0.1,
    alt: '넘어지는 쪽 팔 전체로 바닥을 치고, 머리는 반대로 들어요.',
    when: '자전거나 킥보드에서 옆으로 넘어질 때.',
    warn: '팔꿈치나 어깨 끝으로 먼저 떨어지지 않게 해요.',
  },
  {
    id: 'mae',
    n: '전방회전낙법',
    cat: '낙법',
    ukemi: true,
    roll: true,
    base: 80,
    leg: 0.45,
    alt: '손, 팔, 어깨, 등 순서로 대각선으로 굴러 충격을 흘려요.',
    when: '앞으로 고꾸라질 때, 무언가에 걸려 크게 넘어질 때.',
    warn: '좁은 곳이나 계단에선 구르기보다 몸을 낮추는 게 먼저예요.',
  },
];

export const GRIP_FEEDBACK: Record<OutfitId, string> = {
  dobok: '도복끼리는 잡기 문제가 없어요. 기울이기가 부족했어요.',
  pad: '패딩 겉감만 쭉 늘어나고 상대는 제자리. 패딩 충전재를 잡으셨습니다.',
  hood: '후드를 잡으면 목이 졸려요. 소매를 잡는 게 정답!',
  jean: '티셔츠가 쭉 늘어나기만 하고 힘이 전달이 안 돼요.',
  dress: '잡을 천이 너무 얇아요. 손목을 잡으세요.',
  sum: '잡을 옷이 없어요. 맨팔은 땀 때문에 미끌!',
};

export const MOBILITY_FEEDBACK: Record<OutfitId, string> = {
  dobok: '다리 문제는 아니에요. 타이밍!',
  pad: '다리를 들었는데 패딩 밑단에 걸려 무릎까지만 올라가요.',
  hood: '움직임은 문제없어요. 타이밍!',
  jean: '다리를 올리는 순간 "찌익". 청바지가 먼저 항복했어요.',
  dress: '다리를 높이 드는 순간 치마가 막아요. 낮은 발기술로 바꾸세요.',
  sum: '움직임은 문제없어요. 타이밍!',
};

export const MOBILITY_FX: Record<OutfitId, string> = {
  dobok: '어?',
  pad: '걸림!',
  hood: '어?',
  jean: '찌익!',
  dress: '앗!',
  sum: '어?',
};

export const UKEMI_FEEDBACK: Record<OutfitId, string> = {
  dobok: '도복은 두꺼워서 쓸릴 걱정이 없어요.',
  pad: '롱패딩은 입는 에어백. 낙법에 패딩까지면 거의 무적이에요.',
  hood: '후드티가 등과 팔꿈치를 적당히 지켜 줘요.',
  jean: '청바지는 의외로 무릎 쓸림을 잘 막아 줘요.',
  dress: '구를 때 치마가 신경 쓰여요. 후방·측방낙법이 더 편해요.',
  sum: '손바닥으로 잘 쳐도 팔꿈치와 무릎이 쓸려요. 여름엔 피부가 약점.',
};

export const VERDICT_TEXT = {
  throw: {
    h: '실전에서 믿고 쓸 만해요',
    j: '조건이 맞을 때만 통해요',
    g: '이 옷 조합에선 다른 기술을 쓰세요',
  },
  ukemi: {
    h: '옷 걱정 없이 몸을 지켜요',
    j: '조금 더 조심해서 쓰세요',
    g: '이 옷으론 다른 낙법이 나아요',
  },
  osae: {
    g: '기술은 되는데, 호신으로는 반품',
  },
} as const;

export function getOutfit(id: OutfitId): Outfit {
  return OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];
}

export function getTechnique(id: string): Technique {
  return TECHNIQUES.find((t) => t.id === id) ?? TECHNIQUES[0];
}

export function calculateSimulation(t: Technique, my: Outfit, op: Outfit): SimulationResult {
  if (t.special) {
    return { kind: 'osae', rate: 8 };
  }
  if (t.ukemi) {
    const base = t.base ?? 80;
    const leg = t.leg ?? 0;
    const prot = 0.82 + 0.18 * my.cush;
    const mobF = 1 - leg * (1 - my.mob);
    return {
      kind: 'ukemi',
      rate: Math.round(base * prot * mobF),
      prot,
      mobF,
    };
  }
  const base = t.base ?? 50;
  const gd = t.gd ?? 0;
  const leg = t.leg ?? 0;
  const bk = t.bk ?? 0;

  const gripF = 1 - gd * (1 - op.grip);
  const mobF = 1 - leg * (1 - my.mob);
  const bulkF = 1 - bk * Math.max(op.bulk, my.bulk * 0.5) * 0.6;
  const loss = {
    grip: 1 - gripF,
    mob: 1 - mobF,
    bulk: 1 - bulkF,
  };
  const lim = (Object.keys(loss) as Array<'grip' | 'mob' | 'bulk'>).sort(
    (a, b) => loss[b] - loss[a]
  )[0];
  return {
    kind: 'throw',
    rate: Math.round(base * gripF * mobF * bulkF),
    gripF,
    mobF,
    bulkF,
    lim,
    lmax: loss[lim],
  };
}

export function getVerdict(rate: number): [string, VerdictCode] {
  if (rate >= 55) return ['한판', 'h'];
  if (rate >= 35) return ['절반', 'j'];
  return ['지도', 'g'];
}
