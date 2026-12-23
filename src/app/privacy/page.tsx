import type { Metadata } from 'next';
import { privacyPage } from '@/content/privacy';
import PrivacyDocument from './PrivacyDocument';

export const metadata: Metadata = {
  title: '개인정보 처리방침 | U-TEED',
};

export default function PrivacyPage() {
  return <PrivacyDocument content={privacyPage} />;
}
