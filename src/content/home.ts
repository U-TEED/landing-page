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
  { id: 'noteon', label: { ko: 'NoteOn', en: 'NoteOn' } },
  { id: 'method', label: { ko: '일하는 방식', en: 'How we work' } },
  { id: 'projects', label: { ko: '프로젝트', en: 'Projects' } },
  { id: 'team', label: { ko: '팀', en: 'Team' } },
  { id: 'contact', label: { ko: '문의', en: 'Contact' } },
] satisfies { id: string; label: Text }[];

export const openNoteOn: Text = { ko: 'NoteOn 보기', en: 'Open NoteOn' };
export const newTab: Text = { ko: '(새 탭)', en: '(opens in a new tab)' };

export const hero = {
  title: {
    ko: '유티드는 웹 서비스를 직접 기획하고 개발해 운영하는 회사입니다.',
    en: 'U-TEED plans, builds and runs its own web services.',
  },
  lead: {
    ko: '지금은 대학생용 강의 필기 서비스 NoteOn에 집중하고 있습니다.',
    en: 'Right now we are focused on NoteOn, a lecture note-taking service for university students.',
  },
  contact: { ko: '문의하기', en: 'Contact us' },
  imageAlt: {
    ko: 'NoteOn 노트 화면. 왼쪽은 조직행동론 강의안 2쪽, 오른쪽은 수업 설명을 빨강·파랑으로 나눠 적은 필기',
    en: 'A NoteOn note. Page 2 of an organizational behavior lecture on the left, notes from the lecture in red and blue on the right',
  },
  caption: {
    ko: 'NoteOn 노트 화면. 강의안과 필기는 noteon.xyz에 공개된 예시입니다.',
    en: 'A NoteOn note. The slides and notes are the public example on noteon.xyz.',
  },
};

export const noteon = {
  title: {
    ko: 'NoteOn은 교수님 설명을 강의안의 그 줄 옆에 적어 줍니다.',
    en: 'NoteOn writes what the lecturer said next to the line it belongs to.',
  },
  lead: {
    ko: '강의안 PDF와 수업 녹음을 올리면, 수업에서 들은 설명이 빨강·파랑·노랑 필기로 정리됩니다. 노트를 만든 뒤에는 아래 기능으로 복습합니다.',
    en: 'Upload the lecture PDF and the class recording, and what was said in class is written up as red, blue and yellow notes. Once a note is made, you review it with the tools below.',
  },
  tabsLabel: { ko: 'NoteOn 기능', en: 'NoteOn features' },
  features: [
    {
      id: 'script',
      name: { ko: '근거 확인', en: 'Check the source' },
      body: {
        ko: '필기를 고르면 스크립트에서 그 말이 나온 문장이 칠해집니다.',
        en: 'Pick a note and the sentence it came from is highlighted in the transcript.',
      },
      alt: {
        ko: '필기 하나를 고르자 오른쪽 스크립트 탭에서 해당 문장이 노랗게 칠해진 NoteOn 화면',
        en: 'NoteOn with one note selected and the matching sentence highlighted in yellow in the transcript tab',
      },
    },
    {
      id: 'exam',
      name: { ko: '시험 포인트 모으기', en: 'Exam points in one place' },
      body: {
        ko: '★ 필기와 교수님이 시험을 말한 문장을 강의 전체에서 한 화면에 모읍니다.',
        en: 'Starred notes and every sentence where the lecturer mentioned the exam, gathered from the whole lecture.',
      },
      alt: {
        ko: '시험 언급 5개와 ★ 필기 10개가 쪽 번호와 함께 나열된 NoteOn 강조 화면',
        en: 'The NoteOn highlights view listing 5 exam mentions and 10 starred notes with page numbers',
      },
    },
    {
      id: 'blank',
      name: { ko: '빈칸 테스트', en: 'Fill-in-the-blank test' },
      body: {
        ko: '필기의 핵심 용어가 빈칸으로 바뀌고, 써 보면 바로 채점합니다.',
        en: 'Key terms in the notes turn into blanks. Fill them in and they are marked right away.',
      },
      alt: {
        ko: '필기의 핵심 용어가 빈칸으로 가려지고 위에 빈칸 테스트 0/6이 표시된 NoteOn 화면',
        en: 'NoteOn with key terms in the notes replaced by blanks and a 0/6 test counter at the top',
      },
    },
    {
      id: 'writeon',
      name: { ko: 'WriteOn에 질문', en: 'Ask WriteOn' },
      body: {
        ko: '보고 있는 쪽을 붙여 물으면, 그 강의 내용을 근거로 답합니다.',
        en: 'Ask with the current page attached, and the answer is based on that lecture.',
      },
      alt: {
        ko: '2쪽에서 시험에 나올 만한 부분을 묻자 WriteOn이 강의 내용으로 답한 NoteOn 화면',
        en: 'NoteOn with WriteOn answering a question about page 2 using the lecture content',
      },
    },
  ],
  sample: {
    ko: '화면은 noteon.xyz에 공개된 예시 강의입니다.',
    en: 'Screens show the public example lecture on noteon.xyz.',
  },
};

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
  source: { ko: 'MCI Link 기획 조사', en: 'MCI Link planning research' },
};

export const projects = {
  title: { ko: '프로젝트와 연혁', en: 'Projects and milestones' },
  facts: [
    { value: { ko: '2026년 5월', en: 'May 2026' }, label: { ko: '법인 설립', en: 'Incorporated' } },
    { value: { ko: '2개', en: '2' }, label: { ko: '운영 중인 서비스', en: 'Services in operation' } },
    { value: { ko: '8명', en: '8' }, label: { ko: '팀원', en: 'Team members' } },
  ],
  liveTitle: { ko: '운영 중', en: 'In operation' },
  live: [
    {
      name: 'NoteOn',
      href: NOTEON_URL,
      host: 'noteon.xyz',
      body: {
        ko: '대학생용 강의 필기 서비스입니다. 강의안 PDF와 수업 녹음으로 필기 노트를 만듭니다.',
        en: 'A lecture note-taking service for university students. It turns a lecture PDF and a class recording into notes.',
      },
    },
    {
      name: 'B Essential',
      href: BESSENTIAL_URL,
      host: 'bessential.ai.kr',
      body: {
        ko: '창업 아이디어를 한 줄로 적으면 종합 진단부터 사업 모델, 시장 조사, 핵심 지표, 로드맵까지 단계별로 진단합니다. 로그인 없이 쓸 수 있습니다.',
        en: 'Write a startup idea in one line and it is assessed step by step, from an overall diagnosis to business model, market research, key metrics and roadmap. No login needed.',
      },
      image: {
        src: '/images/projects/bessential.png',
        width: 2880,
        height: 1800,
        alt: {
          ko: 'B Essential 첫 화면. 아이디어를 한 줄로 적는 입력 칸과 진단 단계 8개',
          en: 'The B Essential start screen with a one-line idea field and eight assessment steps',
        },
      },
    },
  ],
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
  title: {
    ko: '유티드는 기획·마케팅, 개발, 영상, 디자인 4개 팀으로 일합니다.',
    en: 'U-TEED works in four teams: planning and marketing, development, video, and design.',
  },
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
  title: { ko: '문의', en: 'Contact' },
  lead: {
    ko: 'NoteOn을 먼저 열어 보시고, 제휴·투자·합류 문의는 이메일로 보내 주세요.',
    en: 'Take a look at NoteOn first. For partnerships, investment or joining the team, send us an email.',
  },
  emailLabel: { ko: '이메일', en: 'Email' },
  outsourcing: { ko: '외주 개발 의뢰', en: 'Outsourced development' },
};
