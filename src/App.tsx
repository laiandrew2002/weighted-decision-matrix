/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMatrixStore } from '@/src/store/useMatrixStore';
import { Dashboard } from '@/src/components/Dashboard';
import { Workspace } from '@/src/components/Workspace';
import { Toaster } from '@/components/ui/sonner'; // Let's add sonner toast actually
import { ErrorBoundary } from '@/src/ErrorBoundary';

export default function App() {
  const currentMatrixId = useMatrixStore((state) => state.currentMatrixId);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#f5f5f5] text-foreground font-sans">
        {currentMatrixId ? <Workspace /> : <Dashboard />}
        <Toaster />
      </div>
    </ErrorBoundary>
  );
}
