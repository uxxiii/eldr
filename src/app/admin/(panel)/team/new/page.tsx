import type { Metadata } from 'next';
import { CreateMemberForm } from '@/components/admin/MemberForms';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Add team member' };

export default async function NewMemberPage() {
  const admin = await requireAdmin();
  return (
    <>
      <PageHeader
        title="Add team member"
        description="Creates their login and a temporary password for you to share."
        back={{ href: '/admin/team', label: 'Team' }}
      />
      <Card className="max-w-2xl">
        <CreateMemberForm canCreateAdmins={admin.role === 'owner'} />
      </Card>
    </>
  );
}
