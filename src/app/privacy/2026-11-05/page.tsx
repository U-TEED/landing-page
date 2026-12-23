import type { Metadata } from 'next';
import Link from 'next/link';
import { privacyPage20261105 } from '@/content/privacy-2026-11-05';
import PrivacyDocument from '../PrivacyDocument';

export const metadata: Metadata = {
  title: '이전 개인정보 처리방침(2026년 11월 5일 시행) | U-TEED',
  robots: { index: false },
};

export default function PreviousPrivacyPage() {
  return (
    <PrivacyDocument
      content={privacyPage20261105}
      notice={<>이전 버전입니다. 지금 적용되는 내용은 <Link href="/privacy">개인정보 처리방침</Link>에서 볼 수 있습니다.</>}
    />
  );
}
