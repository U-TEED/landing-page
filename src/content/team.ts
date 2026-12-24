import type { Text } from './home';

export interface School {
  name: Text;
  /** 가로형 시그니처 로고(/images/school/*.png)에서 글자를 빼고 엠블럼만 잘라 낸 이미지 */
  emblem: { src: string; width: number; height: number };
}

const yonseiEmblem = { src: '/images/school/emblem/yonsei.png', width: 192, height: 191 };

export const schools = {
  snu: {
    name: { ko: '서울대학교', en: 'Seoul National University' },
    emblem: { src: '/images/school/emblem/snu.png', width: 186, height: 192 },
  },
  korea: {
    name: { ko: '고려대학교', en: 'Korea University' },
    emblem: { src: '/images/school/emblem/korea.png', width: 143, height: 192 },
  },
  yonsei: {
    name: { ko: '연세대학교', en: 'Yonsei University' },
    emblem: yonseiEmblem,
  },
  yonseiMirae: {
    name: { ko: '연세대학교 미래캠퍼스', en: 'Yonsei University Mirae Campus' },
    emblem: yonseiEmblem,
  },
  kyunghee: {
    name: { ko: '경희대학교', en: 'Kyung Hee University' },
    emblem: { src: '/images/school/emblem/kyunghee.png', width: 192, height: 127 },
  },
  hongik: {
    name: { ko: '홍익대학교', en: 'Hongik University' },
    emblem: { src: '/images/school/emblem/hongik.png', width: 192, height: 97 },
  },
} satisfies Record<string, School>;

export interface Member {
  name: Text;
  role: Text;
  school: keyof typeof schools;
  /** 아래 둘은 이름판을 눌렀을 때만 보인다 */
  awards?: Text[];
  history?: Text[];
}

/** 수상·이력은 본인 포트폴리오 기준 */
const ceo: Member = {
  name: { ko: '임태호', en: 'Taeho Lim' },
  role: { ko: '대표·기획', en: 'CEO, product planning' },
  school: 'yonsei',
  awards: [
    { ko: '2024 경희대학교 창업경진대회 최우수상', en: '2024 Kyung Hee University Startup Competition, Top Excellence Award' },
    {
      ko: '2024 경희대학교 지식재산권 활용 특허캠프 우수상',
      en: '2024 Kyung Hee University IP Patent Camp, Excellence Award',
    },
    {
      ko: '2025 KOREA LBS 스타트업 챌린지 TOP 10 (KISA · 아이디어 부문)',
      en: '2025 KOREA LBS Startup Challenge, Top 10 (KISA, idea track)',
    },
    {
      ko: '2026 사회적기업 창업지원사업 업종특화(돌봄·사회서비스) 선정 (고용노동부 · 한국사회적기업진흥원)',
      en: '2026 Social Enterprise Startup Support Program, care and social services track, selected (Ministry of Employment and Labor · Korea Social Enterprise Promotion Agency)',
    },
    {
      ko: '2026 연세대학교 고등교육혁신원 워크스테이션 사회혁신타운 입주팀',
      en: '2026 Resident Team, Workstation Social Innovation Town, Yonsei University Institute for Higher Education Innovation',
    },
  ],
  history: [
    { ko: '주식회사 유티드 대표 (2026년 5월 설립)', en: 'CEO of U-TEED Inc. (founded May 2026)' },
    { ko: 'NoteOn 기획·디자인·개발·마케팅 총괄', en: 'NoteOn: led planning, design, development and marketing' },
    {
      ko: 'MCI Link 기획·디자인·프론트엔드 개발 (보호자 141명·의료진 6명 직접 조사)',
      en: 'MCI Link: planning, design and frontend development (first-hand research with 141 caregivers and 6 clinicians)',
    },
    {
      ko: 'SITE MVP·매칭 구조 설계, 인플루언서 제휴·네이버 카페 협업',
      en: 'SITE: designed the MVP and matching structure; influencer and Naver Cafe partnerships',
    },
    { ko: '멘토랑 광고 카드뉴스·랜딩페이지·홈페이지 제작', en: 'Mentorang: image carousel ads, landing page and website' },
    {
      ko: 'Vibe Canvas 문제 정의부터 화면 설계·개발·배포 (AI 비즈니스 수업 팀 프로젝트)',
      en: 'Vibe Canvas: from problem definition to UI design, development and deployment (AI Business course team project)',
    },
  ],
};

const marketingHistory: Text[] = [
  { ko: '마케팅 전략 수립', en: 'Marketing strategy' },
  { ko: '커뮤니티 운영 관리', en: 'Community management' },
];

/** 활동 중인 팀원만 적는다. 휴직한 팀원은 복귀하면 다시 넣는다.
    여덟 명이 이름판 여덟 개가 되므로 사람 수를 바꾸면 lib/flow/formations.ts의 MEMBERS와 home.ts의 문구도 함께 바꾼다 */
export const members: Member[] = [
  ceo,
  {
    name: { ko: '홍예찬', en: 'Yechan Hong' },
    role: { ko: '마케팅', en: 'Marketing' },
    school: 'yonsei',
    history: marketingHistory,
  },
  {
    name: { ko: '송지호', en: 'Jiho Song' },
    role: { ko: '마케팅', en: 'Marketing' },
    school: 'yonsei',
    history: marketingHistory,
  },
  {
    name: { ko: '정승빈', en: 'Seungbin Jeong' },
    role: { ko: '기획·마케팅', en: 'Product planning, marketing' },
    school: 'snu',
  },
  {
    name: { ko: '김진영', en: 'Jinyoung Kim' },
    role: { ko: '백엔드·AI·서버', en: 'Backend, AI, servers' },
    school: 'korea',
    history: [
      { ko: '백엔드 개발', en: 'Backend development' },
      { ko: '서버 인프라 관리 및 운영', en: 'Server infrastructure management' },
      { ko: 'MCI Link AI 및 서버 개발', en: 'MCI Link AI and server development' },
      { ko: '2022~2024 정보보호 영재원 이수', en: '2022 to 2024 Information Security Gifted Program' },
    ],
  },
  {
    name: { ko: '정민규', en: 'Mingyu Jeong' },
    role: { ko: '프론트엔드·AI', en: 'Frontend, AI' },
    school: 'hongik',
    awards: [
      {
        ko: '2022 현대오토에버·함께일하는재단 화이트해커 경진대회 우수상',
        en: '2022 Hyundai AutoEver White Hacker Competition Excellence Award',
      },
      {
        ko: '2023 대구 AI·Big Data·Blockchain 해커톤 최우수상',
        en: '2023 Daegu AI·Big Data·Blockchain Hackathon, Top Excellence Award',
      },
      {
        ko: '2024 충청북도 생성형 인공지능 전국 경진대회 우수상',
        en: '2024 Chungbuk Generative AI National Competition Excellence Award',
      },
      { ko: '2024 제1회 스마트 AI 콘텐츠 대회 입상', en: '2024 Smart AI Content Competition (first edition), prizewinner' },
      {
        ko: '2024 제30회 전국 창의성 IT코딩 경시대회: 빅데이터 영역 경기도지회장상',
        en: "2024 National Creative IT Coding Competition (30th), big data: Gyeonggi Chapter President's Award",
      },
      {
        ko: '2024 제30회 전국 창의성 IT코딩 경시대회: 정보처리 전문가 영역 국회의원상',
        en: "2024 National Creative IT Coding Competition (30th), information processing expert: National Assembly Member's Award",
      },
      { ko: '2025 구미시 정책제안 공모전 은상', en: '2025 Gumi City Policy Proposal Competition Silver Award' },
    ],
    history: [
      { ko: '프론트엔드 개발', en: 'Frontend development' },
      { ko: '관리자용 앱 개발', en: 'Admin app development' },
      { ko: 'MCI Link AI 알고리즘 개발', en: 'MCI Link AI algorithm development' },
      {
        ko: 'KITRI Best of the Best 12기 취약점분석 수료',
        en: 'KITRI Best of the Best 12th Cohort, Vulnerability Analysis',
      },
      {
        ko: '2025.7.21 ~ 9.5 이노그리드 하이브리드 플랫폼팀 인턴',
        en: 'Jul to Sep 2025 Innogrid Hybrid Platform Team Intern',
      },
    ],
  },
  { name: { ko: '김채현', en: 'Chaehyun Kim' }, role: { ko: '영상', en: 'Video' }, school: 'kyunghee' },
  { name: { ko: '이준오', en: 'Juno Lee' }, role: { ko: '디자인', en: 'Design' }, school: 'yonseiMirae' },
];
