// 홈 화면 문구. 한국어와 영어는 같은 내용을 담는다.
// 숫자·수상·연혁은 이 저장소에 있던 내용(이전 IntroSection, content/team.ts)과 공개된 서비스 화면에서만 가져온다.
// 같은 사실은 한 번만 말한다. 제목은 같은 꼴의 문장이 이어지지 않게 섞어 쓴다.

export type Lang = 'ko' | 'en';
export type Text = Record<Lang, string>;

export const NOTEON_URL = 'https://www.noteon.xyz/';
export const CONTACT_EMAIL = 'u-teed@u-teed.co.kr';

export const nav = [
  { id: 'method', label: { ko: 'MCI\u00a0Link 사전 조사', en: 'MCI\u00a0Link research' } },
  { id: 'noteon', label: { ko: 'NoteOn', en: 'NoteOn' } },
  { id: 'projects', label: { ko: '연혁', en: 'History' } },
  { id: 'team', label: { ko: '팀', en: 'Team' } },
  { id: 'contact', label: { ko: '문의', en: 'Contact' } },
] satisfies { id: string; label: Text }[];

export const newTab: Text = { ko: '(새 탭)', en: '(opens in a new tab)' };

export const hero = {
  title: [
    { ko: '여덟 명이 하는', en: 'A software' },
    { ko: '소프트웨어 회사', en: 'company of\u00a0eight' },
  ] as Text[],
  /** NoteOn 링크의 앞과 뒤 */
  lead: [
    { ko: '지금은 대학생용 강의 필기 서비스 ', en: 'We currently run ' },
    { ko: '을 운영합니다.', en: ', a service that takes lecture notes for university students.' },
  ] as Text[],
};

// 사람 수를 바꾸면 lib/flow/formations.ts의 CAREGIVERS·CLINICIANS(막대 하나가 한 사람)도 함께 바꾼다
export const method = {
  title: [
    { ko: 'MCI Link 사전 조사에', en: 'To plan MCI\u00a0Link,' },
    { ko: '답해 준 147명', en: 'we asked 147\u00a0people.' },
  ] as Text[],
  body: {
    ko: '147명 중 보호자가 141명, 의료진이 6명입니다. MCI\u00a0Link는 경도인지장애가 있는 분의 보호자를 위해 기획한 돌봄 서비스입니다.',
    en: 'Of the 147, 141 are caregivers and 6 are clinicians. MCI\u00a0Link is a care service we designed for people looking after someone with mild cognitive impairment.',
  },
  key: {
    ko: '한 획이 한 사람입니다. 파란\u00a0획은 의료진입니다.',
    en: 'Each stroke is one person. In Korea we tally in fives with 正. Blue strokes are clinicians.',
  },
};

export const service = {
  title: {
    ko: 'NoteOn은 교수님 설명을 강의안에 적어\u00a0줍니다.',
    en: 'NoteOn writes what the professor says onto the lecture slides.',
  },
  noteon: {
    href: NOTEON_URL,
    host: 'noteon.xyz',
    alt: {
      ko: 'NoteOn 노트 화면. 조직행동론 수업 설명을 빨강·파랑으로 나눠 적은 필기',
      en: 'A NoteOn note with an organizational behavior lecture written up in red and blue',
    },
    caption: {
      ko: '노트는 강의안 PDF와 수업 녹음으로 만듭니다. 예시:\u00a0조직행동론\u00a03주차',
      en: 'Notes are made from the slides (PDF) and a class recording. Sample: Organizational Behavior, week\u00a03',
    },
  },
};

export interface HistoryEntry { title: Text; detail?: Text }
export interface HistoryYear { year: string; entries: HistoryEntry[]; note?: Text }

// 연도를 바꾸면 lib/flow/formations.ts의 연도 숫자도 함께 바꾼다
export const projects = {
  title: { ko: '2024년부터 한 일', en: 'Our work since 2024' },
  years: [
    {
      year: '2024',
      entries: [
        { title: { ko: '경희대학교 창업경진대회 최우수상', en: 'Top Excellence Award, Kyung Hee University Startup Competition' } },
        { title: { ko: '경희대학교 지식재산권 활용 특허캠프 우수상', en: 'Excellence Award, Kyung Hee University IP Patent Camp' } },
      ],
      note: { ko: '법인을 세우기 전, 대표 임태호가 받은 상입니다.', en: 'Both went to our CEO, Taeho Lim, before the company was incorporated.' },
    },
    {
      year: '2025',
      entries: [
        {
          title: { ko: 'KOREA LBS 스타트업 챌린지 TOP 10', en: 'Top 10, KOREA LBS Startup Challenge' },
          detail: { ko: '한국인터넷진흥원(KISA), 아이디어 부문', en: 'Korea Internet & Security Agency (KISA), idea track' },
        },
        {
          title: { ko: 'SITE', en: 'SITE' },
          detail: {
            ko: '농구 동호회가 경기 일정, 팀원, 기록을 관리하는 서비스로 챌린지에 나갔습니다.',
            en: 'Our entry in the challenge: a service for basketball clubs to manage game schedules, members and records.',
          },
        },
      ],
      note: { ko: '법인 설립 전', en: 'Before incorporation' },
    },
    {
      year: '2026',
      entries: [
        { title: { ko: '5월, 주식회사 유티드 법인 설립', en: 'May: U-TEED incorporated' } },
        {
          title: {
            ko: '사회적기업 창업지원사업 선정',
            en: 'Selected for the social enterprise startup support program',
          },
          detail: {
            ko: '돌봄·사회서비스 분야, 고용노동부·한국사회적기업진흥원 주관, SE Empower 운영',
            en: 'Care and social services track, organized by the Ministry of Employment and Labor and the Korea Social Enterprise Promotion Agency, run by SE Empower',
          },
        },
        {
          title: { ko: 'MCI Link', en: 'MCI Link' },
          detail: {
            ko: '이 서비스로 선정됐습니다. 의료 서비스와 연계하도록 기획했습니다.',
            en: 'This is the service we were selected for. We designed it to connect with medical services.',
          },
        },
      ],
    },
  ] satisfies HistoryYear[] as HistoryYear[],
};

export const team = {
  title: { ko: '지금 일하는 여덟\u00a0명입니다.', en: 'Eight of us work here now.' },
  more: { ko: '이력', en: 'Profile' },
};

export const contact = {
  title: { ko: '메일 주세요.', en: 'Write to us.' },
  lead: {
    ko: '제휴, 투자, 팀 합류 문의는 모두 이\u00a0주소로 받습니다.',
    en: 'Use this address to ask about partnerships, investment or joining the team.',
  },
  outsourcing: { ko: '외주 개발 의뢰하기', en: 'Hire us for a project' },
};
