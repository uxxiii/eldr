import type { Metadata } from 'next';
import { StudentForm } from '@/components/admin/StudentForm';
import { Card, PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Add student' };

export default async function NewStudentPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add a student" back={{ href: '/admin/students', label: 'Students' }} />
      <Card className="max-w-3xl">
        <StudentForm />
      </Card>
    </>
  );
}
