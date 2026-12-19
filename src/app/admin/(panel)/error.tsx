'use client';

import { adminButton } from '@/components/admin/ui';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="rounded-xl border border-red-700/20 bg-white p-6">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-navy-900/75">{error.message || 'An unexpected error occurred.'}</p>
      <button type="button" onClick={reset} className={adminButton('secondary', 'mt-4')}>
        Try again
      </button>
    </div>
  );
}
