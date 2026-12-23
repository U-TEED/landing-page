import T from './T';
import type { Text } from '@/content/home';

/** 정해 둔 자리에서 줄을 바꾸는 제목 */
export default function Lines({ lines }: { lines: Text[] }) {
  return lines.map(line => <span key={line.en} className="line"><T t={line} /> </span>);
}
