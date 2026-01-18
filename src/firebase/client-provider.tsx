'use client';

import { FirebaseProvider } from './provider';
import { initializeFirebase } from '.';

const firebaseApp = initializeFirebase();

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseProvider value={firebaseApp}>
      {children}
    </FirebaseProvider>
  );
}
