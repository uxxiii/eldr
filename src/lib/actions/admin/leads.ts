'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { LEAD_SOURCES, LEAD_STATUSES } from '@/lib/admin-constants';
import { adminDb, check, istDateTime, oneOf, optional, required, text } from './helpers';

const STATUS_VALUES = LEAD_STATUSES.map((s) => s.value);
const SOURCE_VALUES = LEAD_SOURCES.map((s) => s.value);

export async function createLead(fd: FormData) {
  const { db } = await adminDb();
  const res = check(
    await db
      .from('leads')
      .insert({
        student_name: required(fd, 'student_name', 'Student name', 120),
        grade: optional(fd, 'grade', 60),
        programme: optional(fd, 'programme', 120),
        parent_name: optional(fd, 'parent_name', 120),
        parent_phone: required(fd, 'parent_phone', 'Parent phone', 30),
        parent_email: optional(fd, 'parent_email', 160),
        source: oneOf(text(fd, 'source'), SOURCE_VALUES, 'manual'),
      })
      .select('id')
      .single(),
    'create lead'
  );
  revalidatePath('/admin', 'layout');
  redirect(`/admin/leads/${res.data!.id}`);
}

export async function updateLead(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Lead id');
  check(
    await db
      .from('leads')
      .update({
        student_name: required(fd, 'student_name', 'Student name', 120),
        grade: optional(fd, 'grade', 60),
        programme: optional(fd, 'programme', 120),
        parent_name: optional(fd, 'parent_name', 120),
        parent_phone: required(fd, 'parent_phone', 'Parent phone', 30),
        parent_email: optional(fd, 'parent_email', 160),
        source: oneOf(text(fd, 'source'), SOURCE_VALUES, 'manual'),
      })
      .eq('id', id),
    'update lead'
  );
  revalidatePath('/admin', 'layout');
}

export async function setLeadStatus(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Lead id');
  const status = oneOf(text(fd, 'status'), STATUS_VALUES, 'new');
  const demoAt = istDateTime(fd, 'demo_at');
  check(
    await db
      .from('leads')
      .update({ status, ...(fd.has('demo_at') ? { demo_at: demoAt } : {}) })
      .eq('id', id),
    'update status'
  );
  revalidatePath('/admin', 'layout');
}

export async function addLeadNote(fd: FormData) {
  const { db, admin } = await adminDb();
  const leadId = required(fd, 'lead_id', 'Lead id');
  const body = required(fd, 'body', 'Note', 4000);
  check(await db.from('lead_notes').insert({ lead_id: leadId, body, author: admin.name }), 'add note');
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function deleteLead(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Lead id');
  check(await db.from('leads').delete().eq('id', id), 'delete lead');
  revalidatePath('/admin', 'layout');
  redirect('/admin/leads');
}

/** Creates a student from the lead, links both ways, marks the lead enrolled. */
export async function convertLeadToStudent(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Lead id');
  const { data: lead } = check(await db.from('leads').select('*').eq('id', id).single(), 'load lead');
  if (lead.student_id) redirect(`/admin/students/${lead.student_id}`);

  const { data: student } = check(
    await db
      .from('students')
      .insert({
        name: lead.student_name,
        grade: lead.grade,
        parent_name: lead.parent_name,
        parent_phone: lead.parent_phone,
        parent_email: lead.parent_email,
        lead_id: lead.id,
      })
      .select('id')
      .single(),
    'create student'
  );
  check(await db.from('leads').update({ status: 'enrolled', student_id: student.id }).eq('id', id), 'link lead');
  revalidatePath('/admin', 'layout');
  redirect(`/admin/students/${student.id}?new=1`);
}

/** Assign (or unassign) a lead to a team member — it then appears in their portal. */
export async function assignLead(fd: FormData) {
  const { db } = await adminDb();
  const id = required(fd, 'id', 'Lead id');
  const assignee = text(fd, 'assigned_to') || null;
  check(await db.from('leads').update({ assigned_to: assignee }).eq('id', id), 'assign lead');
  revalidatePath('/admin', 'layout');
  revalidatePath('/team', 'layout');
}
