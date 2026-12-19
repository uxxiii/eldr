import type { Metadata } from 'next';
import { LeadFields } from '@/components/admin/LeadFields';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { Card, PageHeader } from '@/components/admin/ui';
import { createLead } from '@/lib/actions/admin/leads';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Add lead' };

export default async function NewLeadPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader
        title="Add a lead"
        description="For enquiries that came in by WhatsApp, phone or a school contact."
        back={{ href: '/admin/leads', label: 'Leads' }}
      />
      <Card className="max-w-3xl">
        <form action={createLead} className="space-y-6">
          <LeadFields />
          <SubmitButton>Save lead</SubmitButton>
        </form>
      </Card>
    </>
  );
}
