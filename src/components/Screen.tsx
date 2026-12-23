/* eslint-disable @next/next/no-img-element -- getImageProps로 만든 최적화 주소를 <picture> 안에서 쓴다 */
import { getImageProps } from 'next/image';

interface Shot {
  src: string;
  width: number;
  height: number;
}

interface ScreenProps {
  desktop: Shot;
  /** 600px 이하에서 쓰는 휴대폰 크기 캡처. 데스크톱 캡처를 줄이면 글자가 읽히지 않는다 */
  mobile?: Shot;
  alt: string;
  sizes: string;
  priority?: boolean;
}

// 실제 서비스 캡처. 화면마다 휴대폰용 캡처가 따로 있으면 600px 이하에서 그것을 쓴다(art direction)
export default function Screen({ desktop, mobile, alt, sizes, priority }: ScreenProps) {
  const common = { alt, sizes, priority };
  const { props: { srcSet: desktopSet, ...rest } } = getImageProps({ ...common, ...desktop });
  const mobileSet = mobile ? getImageProps({ ...common, ...mobile, sizes: '100vw' }).props.srcSet : undefined;

  return (
    <picture className="screen">
      {mobile && <source media="(max-width: 600px)" srcSet={mobileSet} width={mobile.width} height={mobile.height} />}
      <img {...rest} srcSet={desktopSet} alt={alt} />
    </picture>
  );
}
