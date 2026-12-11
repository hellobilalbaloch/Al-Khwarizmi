import React, { Suspense } from 'react';
import { BlueInlineLoader, BlueTopLoader } from '../../blue-loader';
import LecturePlayerClient from './LecturePlayerClient';

export function generateStaticParams() {
  return [{ lectureId: 'placeholder' }];
}

export default function LecturePlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <BlueTopLoader active={true} />
          <BlueInlineLoader label="Loading video lesson..." />
        </div>
      }
    >
      <LecturePlayerClient />
    </Suspense>
  );
}