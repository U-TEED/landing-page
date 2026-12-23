// 홈 화면 문구. 한국어와 영어는 같은 내용을 담는다.
// 숫자·수상·연혁은 이 저장소에 있던 내용(이전 IntroSection·TeamOrgChart)과 공개된 서비스 화면에서만 가져온다.

export type Lang = 'ko' | 'en';
type Text = Record<Lang, string>;

export interface HistoryYear {
  year: string;
  entries: { month?: Text; dateTime?: string; title: Text; detail?: Text; project?: string }[];
}

export const NOTEON_URL = 'https://www.noteon.xyz/';
export const BESSENTIAL_URL = 'https://bessential.ai.kr/';
export const CONTACT_EMAIL = 'u-teed@u-teed.co.kr';

export const nav = [
  { id: 'method', label: { ko: '일하는 방식', en: 'How we work' } },
  { id: 'services', label: { ko: '서비스', en: 'Services' } },
  { id: 'projects', label: { ko: '연혁', en: 'Milestones' } },
  { id: 'team', label: { ko: '팀', en: 'Team' } },
  { id: 'contact', label: { ko: '문의', en: 'Contact' } },
] satisfies { id: string; label: Text }[];

export const contactUs: Text = { ko: '문의하기', en: 'Contact us' };
export const newTab: Text = { ko: '(새 탭)', en: '(opens in a new tab)' };

// 이야기의 뼈대: 묻고(method) → 만들고(build) → 운영합니다(services)
export const hero = {
  title: [
    { ko: '묻고, 만들고,', en: 'We ask, build' },
    { ko: '운영합니다.', en: 'and run.' },
  ] as Text[],
  lead: {
    ko: '유티드는 웹 서비스를 직접 기획하고 개발해 운영하는 회사입니다.',
    en: 'U-TEED plans, builds and runs its own web services.',
  },
  services: { ko: '운영 중인 서비스', en: 'See our services' },
};

export const statement: Text = {
  ko: '강의 필기부터 창업 아이디어 진단까지, 필요한 서비스를 기획에서 운영까지 직접 맡습니다.',
  en: 'From lecture notes to startup ideas, we plan, build and run every service ourselves.',
};

// 숫자를 바꾸면 lib/flow/formations.ts의 people(막대 하나가 한 사람)도 함께 바꾼다
export const method = {
  title: {
    ko: '만들기 전에, 쓸\u00a0사람에게 먼저 묻습니다.',
    en: 'Before we build, we ask the people who will use it.',
  },
  body: {
    ko: 'MCI Link를 기획할 때 경도인지장애가 있는 분을 돌보는 보호자와 의료진을 직접 조사했습니다.',
    en: 'While planning MCI Link, we did our own research with caregivers of people with mild cognitive impairment and with clinicians.',
  },
  figures: [
    { value: '141', unit: { ko: '명', en: '' }, label: { ko: '보호자', en: 'caregivers' } },
    { value: '6', unit: { ko: '명', en: '' }, label: { ko: '의료진', en: 'clinicians' } },
  ],
};

export const build = {
  title: { ko: '네 팀이 하나의 서비스를 만듭니다.', en: 'Four teams build one service.' },
  teams: [
    { ko: '기획·마케팅', en: 'Planning and marketing' },
    { ko: '개발', en: 'Development' },
    { ko: '영상', en: 'Video' },
    { ko: '디자인', en: 'Design' },
  ] as Text[],
};

export const services = {
  title: { ko: '지금 두 서비스를 운영합니다.', en: 'We run two services today.' },
  noteon: {
    name: 'NoteOn',
    href: NOTEON_URL,
    host: 'noteon.xyz',
    body: {
      ko: '교수님 설명을 강의안의 그 줄 옆에 적어 주는 대학생용 필기 서비스입니다.',
      en: 'A note-taking service for university students that writes what the lecturer said next to the line it belongs to.',
    },
    alt: {
      ko: 'NoteOn 노트 화면. 왼쪽은 조직행동론 강의안 2쪽, 오른쪽은 수업 설명을 빨강·파랑으로 나눠 적은 필기',
      en: 'A NoteOn note. Page 2 of an organizational behavior lecture on the left, notes from the lecture in red and blue on the right',
    },
    caption: { ko: '화면은 noteon.xyz에 공개된 예시 강의입니다.', en: 'The screen shows the public example lecture on noteon.xyz.' },
  },
  bessential: {
    name: 'B Essential',
    href: BESSENTIAL_URL,
    host: 'bessential.ai.kr',
    body: {
      ko: '창업 아이디어를 한 줄로 적으면 여덟 단계로 진단합니다. 로그인 없이 쓸 수 있습니다.',
      en: 'Write a startup idea in one line and it is assessed in eight steps. No login needed.',
    },
    alt: {
      ko: 'B Essential 첫 화면. 아이디어를 한 줄로 적는 입력 칸과 진단 단계 8개',
      en: 'The B Essential start screen with a one-line idea field and eight assessment steps',
    },
  },
};

export const projects = {
  title: { ko: '프로젝트와 연혁', en: 'Projects and milestones' },
  pastTitle: { ko: '지난 프로젝트', en: 'Past projects' },
  past: [
    {
      name: 'SITE',
      body: {
        ko: '농구 동호회의 경기 일정, 팀원, 경기 기록을 한곳에서 관리하는 플랫폼입니다.',
        en: 'A platform for basketball clubs to manage game schedules, members and game records in one place.',
      },
      note: { ko: '2025 KOREA LBS 스타트업 챌린지 TOP 10 (법인 설립 전)', en: '2025 KOREA LBS Startup Challenge Top 10 (before incorporation)' },
    },
    {
      name: 'MCI Link',
      body: {
        ko: '경도인지장애가 있는 분을 돌보는 보호자를 위한 돌봄 서비스로, 의료 서비스와 연계하도록 기획했습니다.',
        en: 'A care service for caregivers of people with mild cognitive impairment, planned to connect with medical services.',
      },
      note: {
        ko: '2026 사회적기업 창업지원사업 선정',
        en: 'Selected for the 2026 Social Enterprise Startup Support Program',
      },
    },
  ],
  historyTitle: { ko: '연혁', en: 'Milestones' },
  history: [
    {
      year: '2026',
      entries: [
        { month: { ko: '5월', en: 'May' }, dateTime: '2026-05', title: { ko: '주식회사 유티드 법인 설립', en: 'U-TEED incorporated' } },
        {
          title: {
            ko: '2026년 업종특화(돌봄·사회서비스) 사회적기업 창업지원사업 선정',
            en: 'Selected for the 2026 sector-specific social enterprise startup support program (care and social services)',
          },
          detail: {
            ko: '주관 고용노동부 · 한국사회적기업진흥원, 운영 SE Empower',
            en: 'Organized by the Ministry of Employment and Labor and the Korea Social Enterprise Promotion Agency, operated by SE Empower',
          },
          project: 'MCI Link',
        },
      ],
    },
  ] as HistoryYear[],
  // 법인 설립(2026년 5월) 전의 일. 회사 수상과 구분한다
  beforeTitle: { ko: '법인 설립 전', en: 'Before incorporation' },
  historyBefore: [
    {
      year: '2025',
      entries: [
        {
          title: { ko: 'KOREA LBS 스타트업 챌린지 TOP 10', en: 'KOREA LBS Startup Challenge Top 10' },
          detail: { ko: '관련 기관 KISA', en: 'Related institution: KISA' },
          project: 'SITE',
        },
      ],
    },
    {
      year: '2024',
      entries: [
        {
          title: { ko: '창업경진대회 최우수상', en: 'Startup Competition Grand Prize' },
          detail: { ko: '대표 임태호 수상 · 관련 기관 경희대학교', en: 'Awarded to CEO Taeho Lim · Related institution: Kyung Hee University' },
        },
        {
          title: { ko: '지식재산권 활용 특허캠프 우수상', en: 'Intellectual Property Patent Camp Excellence Award' },
          detail: { ko: '대표 임태호 수상 · 관련 기관 경희대학교', en: 'Awarded to CEO Taeho Lim · Related institution: Kyung Hee University' },
        },
      ],
    },
  ] as HistoryYear[],
};

export const team = {
  title: { ko: '유티드는 8명입니다.', en: 'We are a team of eight.' },
  schoolsLabel: { ko: '팀원이 다니는 학교', en: 'Where our team members study' },
  schools: [
    { ko: '서울대학교', en: 'Seoul National University' },
    { ko: '고려대학교', en: 'Korea University' },
    { ko: '연세대학교', en: 'Yonsei University' },
    { ko: '연세대학교 미래캠퍼스', en: 'Yonsei University Mirae Campus' },
    { ko: '경희대학교', en: 'Kyung Hee University' },
    { ko: '홍익대학교', en: 'Hongik University' },
  ],
  open: { ko: '조직도 보기', en: 'See the org chart' },
};

export const contact = {
  title: { ko: '함께할 이야기를 보내\u00a0주세요.', en: 'Tell us what we could do together.' },
  lead: {
    ko: '제휴, 투자, 합류 문의는 이메일로 받습니다.',
    en: 'Email us about partnerships, investment or joining the team.',
  },
  send: { ko: '이메일 보내기', en: 'Send an email' },
  outsourcing: { ko: '외주 개발 의뢰', en: 'Outsourced development' },
};
