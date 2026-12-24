# U-TEED Landing Page

U-TEED 랜딩 페이지 프로젝트입니다. Next.js(App Router)와 TypeScript로 구성되어 있습니다.

## 링크

- 사이트: https://u-teed.co.kr/

## 개발/빌드

```bash
npm run dev
npm run build
npm run start
```

## 프로젝트 의뢰 이메일

의뢰 폼은 `u-teed@u-teed.co.kr`을 수신자로 지정하고 입력 내용을 담은 이메일 초안을
이용자의 이메일 앱에서 엽니다. 이용자가 직접 내용을 확인하고 전송해야 합니다.
SMTP 비밀번호나 서버 측 이메일 발송 설정은 필요하지 않습니다.
개인정보 처리방침(`src/content/privacy.ts`)은 이 방식에 맞춰 적었습니다. 의뢰를 받는 방식을 바꾸면
처리방침의 내용, 시행일, 바뀐 내용을 함께 고치고 이전 버전을 `src/app/privacy/날짜`에 남깁니다.

## 구조

- `src/app`: App Router 페이지
- `src/components`: 홈 섹션과 공통 컴포넌트
- `src/components/FlowStage.tsx`, `src/lib/flow`: 스크롤에 맞춰 모양이 바뀌는 막대(WebGL2, 외부 라이브러리 없음). 섹션의 `data-stage` 순서와 `data-shapes` 수가 `formations.ts`의 모양 순서와 같아야 합니다
- `src/content`: 홈 문구(`home.ts`, 한국어·영어), 팀원의 역할과 이력(`team.ts`), 개인정보 처리방침

## 라이선스
본 프로젝트의 문서/콘텐츠는 `Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International (CC BY-NC-ND 4.0)`에 따라 이용할 수 있습니다.
라이선스 전문: https://creativecommons.org/licenses/by-nc-nd/4.0/

글꼴 Pretendard와 Paperlogy(`public/fonts`)는 SIL Open Font License 1.1을 따릅니다.
