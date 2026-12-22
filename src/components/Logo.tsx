/* eslint-disable @next/next/no-img-element -- 작은 SVG 로고라 이미지 최적화가 필요 없다 */

// 밝은·어두운 로고를 둘 다 두고 CSS([data-theme])로 하나만 보인다. 저장된 테마를 읽기 전에도 맞는 로고가 바로 보이게
export default function Logo({ height }: { height: number }) {
  const width = Math.round((213 / 43) * height);
  return (
    <span className="logo" style={{ height }}>
      <img className="logo-light" src="/images/U-TEED.svg" alt="U-TEED" width={width} height={height} />
      <img className="logo-dark" src="/images/U-TEED(d).svg" alt="U-TEED" width={width} height={height} />
    </span>
  );
}
