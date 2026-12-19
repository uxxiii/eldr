import type { Metadata } from 'next';
import { ChangePasswordForm } from '@/app/admin/(panel)/account/ChangePasswordForm';
import { Card, PageHeader } from '@/components/admin/ui';
import { requirePortal } from '@/lib/auth';

export const metadata: Metadata = { title: 'Account' };

export default async function PortalAccount() {
  const me = await requirePortal();
  return (
    <>
      <PageHeader title="Account" description={`${me.email} · ${me.kind === 'parent' ? 'Parent' : 'Student'} login`} />
      <Card title="Change password" className="max-w-md">
        <ChangePasswordForm />
      </Card>
    </>
  );
}
