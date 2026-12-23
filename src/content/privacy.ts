/** 처리방침을 바꾸면 공개하는 날로 바꾼다. '개인정보 처리방침 변경' 섹션의 바뀐 내용도 함께 고치고, 이전 버전은 content/privacy-날짜.ts와 app/privacy/날짜로 남긴다 */
const EFFECTIVE = { text: '2026년 12월 23일', dateTime: '2026-12-23' };
const RETENTION = '상담 종료 후 1년간 보관한 뒤 지체 없이 파기합니다. 법령에서 더 오래 보관하도록 정한 경우에는 그 기간을 따릅니다.';
const company = {
  email: 'u-teed@u-teed.co.kr',
  ceo: '임태호',
  address: '07250 서울특별시 영등포구 영중로24길 10, 2층 232호 (영등포동5가, 영포복합건물)',
};

export type PolicyRow = { term: string; detail: string; href?: string };
export type PolicyChange = { term: string; before: string; after: string };
export type PolicyBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'rows'; title?: string; rows: readonly PolicyRow[] }
  | { kind: 'changes'; title: string; rows: readonly PolicyChange[] };
export type PolicySection = { id: string; heading: string; blocks: readonly PolicyBlock[] };

export type PrivacyContent = {
  h1: string;
  effective: { label: string; text: string; dateTime: string };
  tocTitle: string;
  intro: readonly string[];
  sections: readonly PolicySection[];
};

export const privacyPage: PrivacyContent = {
  h1: '개인정보 처리방침',
  effective: { label: '시행일', ...EFFECTIVE },
  tocTitle: '목차',
  intro: [
    '주식회사 유티드(이하 "회사")는 「개인정보 보호법」 제30조에 따라 이 개인정보 처리방침을 공개합니다.',
    `이 처리방침은 회사 웹사이트(www.u-teed.co.kr)와, 회사 이메일(${company.email})로 받는 문의와 외주 의뢰에서 처리하는 개인정보에 적용됩니다.`,
  ],
  sections: [
    {
      id: 'purpose',
      heading: '개인정보 처리 목적',
      blocks: [
        { kind: 'p', text: '회사는 아래 목적에만 개인정보를 처리합니다. 목적이 바뀌면 「개인정보 보호법」 제18조에 따라 따로 동의를 받습니다. 법이 동의 없이 허용하는 경우는 예외입니다.' },
        {
          kind: 'rows',
          rows: [
            { term: '외주 의뢰 상담과 견적 회신', detail: '의뢰 내용을 확인하고 상담합니다. 견적은 이메일로 회신합니다.' },
            { term: '이메일 문의와 의뢰 응대', detail: '회사 이메일로 받은 문의, 외주 의뢰, 개인정보 열람 등 요구를 확인하고 답합니다.' },
            { term: '재문의 응대와 분쟁 대응', detail: '상담이 끝난 뒤 같은 의뢰로 다시 연락하시면 이전 기록을 보고 답합니다. 상담 내용에 다툼이 생기면 기록으로 사실을 확인합니다.' },
            { term: '웹사이트 제공과 보안', detail: '웹사이트를 제공합니다. 오류나 비정상 접속이 생기면 접속 기록으로 원인을 확인합니다.' },
          ],
        },
      ],
    },
    {
      id: 'items',
      heading: '처리하는 개인정보 항목',
      blocks: [
        { kind: 'p', text: '회사는 처리 목적에 필요한 최소한의 개인정보만 처리합니다. 아래 개인정보는 정보주체의 동의 없이 법률이 정한 근거에 따라 처리합니다. 동의를 받아 처리하는 개인정보는 없습니다.' },
        {
          kind: 'rows',
          title: '외주 의뢰(의뢰 폼)',
          rows: [
            { term: '항목', detail: '이름, 이메일, 프로젝트 아이디어(모두 필수)' },
            { term: '받는 방법', detail: "의뢰 폼에서 '이메일 작성하기'를 누르면 적은 내용이 담긴 초안이 이용자의 이메일 앱에서 열립니다. 이용자가 그 메일을 직접 보내야 회사가 받습니다. 웹사이트는 의뢰 폼에 적은 내용을 서버로 보내거나 저장하지 않습니다." },
            { term: '처리 근거', detail: '「개인정보 보호법」 제15조제1항제4호(계약을 맺는 과정에서 정보주체가 요청한 조치를 하기 위해 필요한 경우)' },
            { term: '상담 종료 후 보관 근거', detail: '「개인정보 보호법」 제15조제1항제6호(회사의 정당한 이익: 재문의 응대와 분쟁 대응)' },
          ],
        },
        {
          kind: 'rows',
          title: '이메일 문의와 의뢰',
          rows: [
            { term: '항목', detail: '이름, 이메일, 메일 본문과 첨부 파일에 담긴 정보' },
            { term: '외주 의뢰 처리 근거', detail: '「개인정보 보호법」 제15조제1항제4호(계약을 맺는 과정에서 정보주체가 요청한 조치를 하기 위해 필요한 경우)' },
            { term: '그 밖의 문의 처리 근거', detail: '「개인정보 보호법」 제15조제1항제6호(회사의 정당한 이익: 받은 문의에 답하기)' },
            { term: '열람 등 요구 처리 근거', detail: '「개인정보 보호법」 제15조제1항제2호(같은 법 제35조부터 제38조까지의 의무를 지키기 위해 불가피한 경우)' },
            { term: '상담 종료 후 보관 근거', detail: '「개인정보 보호법」 제15조제1항제6호(회사의 정당한 이익: 재문의 응대와 분쟁 대응)' },
          ],
        },
        {
          kind: 'rows',
          title: '웹사이트 접속 기록',
          rows: [
            { term: '항목', detail: '접속 IP 주소, 브라우저·기기 정보, 접속 일시, 요청한 페이지 주소, 직전에 본 페이지 주소' },
            { term: '수집 방법', detail: '웹사이트에 접속하면 웹사이트 서버를 운영하는 Vercel이 자동으로 기록합니다.' },
            { term: '처리 근거', detail: '「개인정보 보호법」 제15조제1항제4호(웹사이트 이용 과정에서 이용자가 요청한 웹페이지를 보여 주는 데 필요한 경우), 제6호(회사의 정당한 이익: 오류와 비정상 접속 확인)' },
          ],
        },
        { kind: 'p', text: '의뢰 폼과 메일에는 의뢰나 문의에 필요한 내용만 적어 주시기 바랍니다. 주민등록번호 같은 고유식별정보, 건강 정보 같은 민감정보, 다른 사람의 개인정보는 적지 않으시기 바랍니다.' },
      ],
    },
    {
      id: 'retention',
      heading: '개인정보 보유 기간',
      blocks: [
        {
          kind: 'rows',
          rows: [
            { term: '외주 의뢰(의뢰 폼)', detail: RETENTION },
            { term: '이메일 문의와 의뢰', detail: RETENTION },
            { term: '열람 등 요구를 처리한 기록', detail: '처리를 마친 날부터 1년 보관 후 파기' },
            { term: '웹사이트 접속 기록', detail: '회사가 볼 수 있는 기록은 Vercel 로그 보관 기간(최대 1일)이 지나면 자동으로 지워집니다. Vercel이 따로 보관하는 정보는 Vercel 개인정보처리방침을 따릅니다.' },
          ],
        },
        { kind: 'p', text: '상담 종료일은 회사나 정보주체가 상담을 마치겠다고 알린 날입니다. 그런 연락이 없으면 마지막 연락 뒤 30일이 지난 날을 상담 종료일로 봅니다.' },
        { kind: 'p', text: '의뢰와 문의는 회사 메일함(메일플러그)에 메일로 보관합니다. 상담이 끝난 뒤 1년 동안은 재문의 응대와 분쟁 대응에만 씁니다.' },
        { kind: 'p', text: '관계 법령 위반으로 수사나 조사가 진행 중이면, 의뢰와 문의 기록은 수사나 조사가 끝날 때까지 보관합니다.' },
      ],
    },
    {
      id: 'destruction',
      heading: '개인정보 파기 절차와 방법',
      blocks: [
        { kind: 'p', text: '보유 기간이 끝나거나 처리 목적을 이루면 5일 안에 파기합니다. 개인정보 보호책임자가 파기할 개인정보를 확인하고 직접 파기합니다.' },
        {
          kind: 'rows',
          rows: [
            { term: '상담 종료 후 1년이 지났을 때', detail: '5일 안에 회사 메일함(메일플러그)에서 그 의뢰나 문의로 주고받은 메일(회사가 보낸 회신 포함)을 삭제하고 휴지통을 비웁니다.' },
            { term: '열람 등 요구 처리 후 1년이 지났을 때', detail: '5일 안에 회사 메일함(메일플러그)에서 요구 메일과 회사의 회신을 삭제하고 휴지통을 비웁니다.' },
            { term: '웹사이트 접속 기록', detail: '회사가 볼 수 있는 기록은 보관 기간(최대 1일)이 지나면 Vercel이 자동으로 지웁니다.' },
            { term: '종이 출력물', detail: '분쇄하거나 소각합니다.' },
          ],
        },
      ],
    },
    {
      id: 'third-party',
      heading: '개인정보 제3자 제공',
      blocks: [
        { kind: 'p', text: '회사는 개인정보를 제3자에게 제공하지 않습니다. 다만 법률에 특별한 규정이 있는 경우처럼 「개인정보 보호법」 제17조와 제18조가 허용하는 경우는 예외입니다.' },
      ],
    },
    {
      id: 'outsourcing',
      heading: '개인정보 처리 위탁',
      blocks: [
        { kind: 'p', text: '회사는 아래 업체(수탁자)에 개인정보 처리 업무를 맡깁니다. 수탁자가 다시 맡긴 업체(재수탁자)는 각 업체가 공개한 목록에서 확인할 수 있습니다.' },
        {
          kind: 'rows',
          title: 'Vercel Inc.',
          rows: [
            { term: '맡기는 업무', detail: '웹사이트 서버 운영(호스팅), 접속 기록 보관' },
            { term: '재수탁자', detail: 'Vercel 하위 처리자(Subprocessors) 목록', href: 'https://security.vercel.com' },
          ],
        },
        {
          kind: 'rows',
          title: '(주)메일플러그',
          rows: [
            { term: '맡기는 업무', detail: `회사 이메일(${company.email}) 수신·발송과 보관: 이메일 문의와 의뢰, 회사가 보내는 회신(견적 포함)` },
            { term: '재수탁자', detail: '메일플러그 개인정보처리방침의 위탁 현황', href: 'https://mypage.mailplug.com/terms/private' },
          ],
        },
        { kind: 'p', text: "Vercel Inc.는 국외에서 개인정보를 처리합니다. 자세한 내용은 아래 '개인정보 국외 이전'에서 안내합니다." },
        { kind: 'p', text: '수탁자나 맡기는 업무가 바뀌면 이 처리방침에 지체 없이 반영합니다.' },
      ],
    },
    {
      id: 'overseas',
      heading: '개인정보 국외 이전',
      blocks: [
        { kind: 'p', text: "회사는 웹사이트 접속 기록을 아래 업체로 국외 이전합니다. 이전 유형은 처리위탁·보관입니다. 이 업체가 다시 맡긴 업체(재수탁자)와 그 국가는 '개인정보 처리 위탁'의 재수탁자 링크에서 확인할 수 있습니다." },
        { kind: 'p', text: '이전 근거는 「개인정보 보호법」 제28조의8제1항제3호가목입니다. 이용자가 요청한 웹페이지를 보여 주려면 웹사이트 서버를 운영하는 Vercel이 접속 기록을 처리해야 해서, 법이 정한 사항을 이 처리방침에 공개합니다.' },
        {
          kind: 'rows',
          title: 'Vercel Inc.',
          rows: [
            { term: '이전 항목', detail: '웹사이트 접속 기록(접속 IP 주소, 브라우저·기기 정보, 접속 일시, 요청한 페이지 주소, 직전에 본 페이지 주소)' },
            { term: '이전 국가', detail: '미국. Vercel과 재수탁자가 운영하는 다른 국가에서도 처리될 수 있습니다.' },
            { term: '이전 시기와 방법', detail: '웹사이트에 접속할 때마다 암호화된 인터넷 통신(HTTPS)으로 보냅니다.' },
            { term: '이전받는 자', detail: 'Vercel Inc. (440 N Barranca Avenue #4133, Covina, CA 91723, USA)' },
            { term: '연락처', detail: 'privacy@vercel.com', href: 'mailto:privacy@vercel.com' },
            { term: '이용 목적', detail: '웹사이트 서버 운영, 접속 기록 보관' },
            { term: '보유·이용 기간', detail: '회사가 Vercel 화면에서 볼 수 있는 접속 기록은 보관 기간(최대 1일)이 지나면 자동으로 지워집니다. Vercel이 자체 개인정보처리방침에 따라 따로 보관하는 접속 정보는 그 처리방침의 기간을 따릅니다.' },
            { term: 'Vercel 개인정보처리방침', detail: 'vercel.com/legal/privacy-notice', href: 'https://vercel.com/legal/privacy-notice' },
            { term: '거부 방법과 절차', detail: `웹사이트에 접속하지 않고 ${company.email}로 바로 이메일을 보내 문의하거나 의뢰합니다. 이미 남은 접속 기록은 위 보유·이용 기간에 따라 지워집니다.` },
            { term: '거부의 효과', detail: '웹사이트와 의뢰 폼을 이용할 수 없습니다. 이메일로 의뢰하셔도 똑같이 상담하고 견적을 회신합니다.' },
          ],
        },
      ],
    },
    {
      id: 'security',
      heading: '개인정보 안전성 확보 조치',
      blocks: [
        {
          kind: 'rows',
          title: '관리적 조치',
          rows: [
            { term: '보호책임자 지정', detail: '대표가 개인정보 보호책임자를 맡습니다.' },
            { term: '다루는 사람', detail: '개인정보는 대표 1명만 다룹니다.' },
          ],
        },
        {
          kind: 'rows',
          title: '기술적 조치',
          rows: [
            { term: '전송 암호화', detail: '웹사이트 접속에 암호화된 통신(HTTPS)을 씁니다.' },
          ],
        },
        {
          kind: 'rows',
          title: '물리적 조치',
          rows: [
            { term: '전산실', detail: '회사는 자체 서버나 전산실을 두지 않습니다.' },
          ],
        },
      ],
    },
    {
      id: 'auto-collection',
      heading: '쿠키 등 자동 수집 장치',
      blocks: [
        { kind: 'p', text: '회사 웹사이트는 쿠키를 쓰지 않습니다. 방문 분석 도구와 광고 추적 도구도 쓰지 않습니다.' },
        {
          kind: 'rows',
          title: '화면 설정 저장',
          rows: [
            { term: '저장 위치', detail: '이용자 브라우저의 저장소(localStorage)' },
            { term: '저장 내용', detail: '이용자가 고른 화면 밝기(밝은 화면, 다크 모드)와 언어(한국어, 영어)' },
            { term: '목적', detail: '다시 방문했을 때 고른 설정으로 보여 줍니다.' },
            { term: '회사로 전송', detail: '저장한 설정은 회사로 보내지 않습니다.' },
            { term: '삭제와 거부 방법', detail: '브라우저에서 이 웹사이트의 사이트 데이터를 지우면 함께 지워집니다. 사이트 데이터 저장을 막아도 웹사이트를 쓸 수 있습니다.' },
          ],
        },
      ],
    },
    {
      id: 'rights',
      heading: '정보주체의 권리와 행사 방법',
      blocks: [
        { kind: 'p', text: `정보주체는 언제든지 회사에 개인정보 열람, 정정·삭제, 처리정지를 요구할 수 있습니다. 요구는 개인정보 보호책임자에게 이메일(${company.email})이나 서면으로 하시면 됩니다.` },
        {
          kind: 'list',
          items: [
            '회사는 요구를 받은 날부터 10일 안에 조치하고 결과를 알립니다.',
            '요구한 사람이 본인이나 정당한 대리인인지 확인합니다.',
            '법정대리인이나 위임받은 사람도 요구할 수 있습니다.',
            '위임받은 사람은 「개인정보 처리 방법에 관한 고시」 별지 제11호 서식의 위임장을 내야 합니다.',
            '「개인정보 보호법」 제35조제4항과 제37조제2항에 따라 열람과 처리정지 요구가 제한될 수 있습니다.',
            '요구를 거절하거나 일부만 받아들이면 그 이유를 알립니다.',
            `결정에 이의가 있으면 ${company.email}로 이의를 제기할 수 있습니다.`,
            '의뢰나 문의로 보낸 내용을 고치거나 지우려면 그 메일을 보낸 이메일 주소로 요청해 주시기 바랍니다.',
          ],
        },
      ],
    },
    {
      id: 'officer',
      heading: '개인정보 보호책임자',
      blocks: [
        {
          kind: 'rows',
          rows: [
            { term: '성명', detail: company.ceo },
            { term: '직위', detail: '대표' },
            { term: '이메일', detail: `${company.email}`, href: `mailto:${company.email}` },
            { term: '주소', detail: company.address },
          ],
        },
        { kind: 'p', text: '개인정보 문의, 불만 처리, 피해 구제, 열람 청구 접수는 개인정보 보호책임자가 직접 맡습니다.' },
      ],
    },
    {
      id: 'remedy',
      heading: '권익침해 구제 방법',
      blocks: [
        { kind: 'p', text: '개인정보 침해로 피해 구제나 분쟁 조정이 필요하면 아래 기관에 신고하거나 상담할 수 있습니다.' },
        {
          kind: 'rows',
          title: '개인정보분쟁조정위원회',
          rows: [
            { term: '전화', detail: '(국번없이) 1833-6972' },
            { term: '웹사이트', detail: 'www.kopico.go.kr', href: 'https://www.kopico.go.kr' },
          ],
        },
        {
          kind: 'rows',
          title: '개인정보침해 신고센터(한국인터넷진흥원)',
          rows: [
            { term: '전화', detail: '(국번없이) 118' },
            { term: '웹사이트', detail: 'privacy.kisa.or.kr', href: 'https://privacy.kisa.or.kr' },
          ],
        },
        {
          kind: 'rows',
          title: '경찰청',
          rows: [
            { term: '전화', detail: '(국번없이) 182' },
            { term: '웹사이트', detail: 'ecrm.police.go.kr', href: 'https://ecrm.police.go.kr' },
          ],
        },
      ],
    },
    {
      id: 'changes',
      heading: '개인정보 처리방침 변경',
      blocks: [
        { kind: 'p', text: `이 개인정보 처리방침은 ${EFFECTIVE.text}부터 적용됩니다. 실제로 의뢰를 받는 방식에 맞춰 아래 내용을 바꿨습니다.` },
        {
          kind: 'changes',
          title: `${EFFECTIVE.text}에 바뀐 내용`,
          rows: [
            { term: '외주 의뢰를 받는 방법', before: '의뢰 폼에 적은 내용을 웹사이트가 전달해 Google 스프레드시트, Gmail, 회사 메일함에 보관', after: '의뢰 폼은 이용자의 이메일 앱에 초안만 열고, 이용자가 보낸 메일만 회사 메일함에 보관' },
            { term: '의뢰 폼 항목', before: '이름, 이메일, 의뢰 분야, 한 줄 소개, 자세한 내용, 준비된 것, 희망 완료 시점, 예산 범위, 분야별 추가 질문과 선택 항목(회사·소속, 전화번호, 알게 된 경로, 참고 링크), 접수 번호와 진행 상태', after: '이름, 이메일, 프로젝트 아이디어' },
            { term: '처리 목적', before: '의뢰 경로 확인과 전화 연락 포함', after: '의뢰 경로 확인과 전화 연락을 뺌' },
            { term: '의뢰와 문의 보유 기간', before: '보유 기간 표에 기간이 빠져 있었고, 본문에서 상담이 끝난 뒤 1년 보관으로 안내', after: '상담 종료 후 1년. 법령에서 더 오래 보관하도록 정한 경우에는 그 기간' },
            { term: '파기 시기', before: '1년이 되는 달의 5일까지 삭제', after: '1년이 지나면 5일 안에 삭제' },
            { term: '처리 위탁', before: 'Google LLC, Vercel Inc., (주)메일플러그', after: 'Vercel Inc., (주)메일플러그' },
            { term: '국외 이전', before: 'Google LLC와 Vercel Inc.로 의뢰 내용과 웹사이트 접속 기록 이전', after: 'Vercel Inc.로 웹사이트 접속 기록만 이전' },
            { term: '기술적 조치', before: '전송 암호화와, 의뢰 접수 프로그램과 스프레드시트에 쓰는 조치, 화면 도용 방지', after: '전송 암호화. 지금 웹사이트에 없는 기능의 설명을 뺌' },
            { term: '브라우저에 저장하는 정보', before: '의뢰 폼에 입력한 내용을 같은 탭에 임시 저장', after: '의뢰 폼 내용은 저장하지 않고, 화면 밝기와 언어 설정만 저장' },
            { term: '회사 주소', before: '03777 서울특별시 서대문구 연세로2나길 61, 1층(창천동, 캠퍼스타운 에스큐브)', after: company.address },
          ],
        },
        {
          kind: 'rows',
          title: '이전 버전',
          rows: [
            { term: '2026년 11월 5일 시행', detail: '이전 개인정보 처리방침 보기', href: '/privacy/2026-11-05' },
          ],
        },
        { kind: 'p', text: '처리방침을 바꾸면 시행일과 바뀐 내용을 이 페이지에 공개합니다. 바뀌기 전과 후를 비교한 내용도 함께 올립니다. 이전 버전도 이 페이지에서 볼 수 있게 둡니다.' },
      ],
    },
  ],
};
