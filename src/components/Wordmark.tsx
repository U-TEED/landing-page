import { LOGO, LOGO_DASH, LOGO_H, LOGO_W } from '@/lib/logo';

/** 화면 너비로 쓰는 큰 로고. 멈춰 있을 때만 보이고, 움직이는 동안에는 뒤의 막대가 같은 자리를 맡는다(FlowStage의 data-solid) */
export default function Wordmark() {
  return (
    <svg className="wordmark" viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} role="img" aria-label="U-TEED">
      {LOGO.map((d, i) => <path key={d} d={d} fillRule="evenodd" className={i === LOGO_DASH ? 'wordmark-dash' : undefined} />)}
    </svg>
  );
}
