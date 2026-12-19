import type { Metadata } from 'next';
import { ChangePasswordForm } from '@/app/admin/(panel)/account/ChangePasswordForm';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireMember } from '@/lib/auth';

export const metadata: Metadata = { title: 'Account' };

export default async function TeamAccountPage() {
  const member = await requireMember();
  return (
    <>
      <PageHeader title="Account" description={`${member.email}${member.title ? ` · ${member.title}` : ''}`} />
      <Card title="Change password" className="max-w-md">
        <ChangePasswordForm />
      </Card>
    </>
  );
}
