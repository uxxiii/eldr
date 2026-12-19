import type { Metadata } from 'next';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { ChangePasswordForm } from './ChangePasswordForm';

export const metadata: Metadata = { title: 'Account' };

export default async function AccountPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageHeader title="Account" description={`${admin.email} · ${admin.role}`} />
      <Card title="Change password" className="max-w-md">
        <ChangePasswordForm />
      </Card>
    </>
  );
}
