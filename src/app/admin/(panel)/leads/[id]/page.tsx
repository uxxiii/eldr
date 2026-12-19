import { GraduationCap, Mail, MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LeadFields } from '@/components/admin/LeadFields';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, Field, formatDate, inputClass, PageHeader, waLink } from '@/components/admin/ui';
import { addLeadNote, assignLead, convertLeadToStudent, deleteLead, setLeadStatus, updateLead } from '@/lib/actions/admin/leads';
import { LEAD_SOURCES, LEAD_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireAdmin } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Lead' };

/** ISO → value for <input type="datetime-local"> in IST. */
function toIstInput(iso: string | null) {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 5.5 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 16);
}

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const db = await createSessionClient();
  const [{ data: lead }, { data: notes }, { data: members }] = await Promise.all([
    db.from('leads').select('*').eq('id', id).maybeSingle(),
    db.from('lead_notes').select('*').eq('lead_id', id).order('created_at', { ascending: false }),
    db.from('admin_users').select('user_id, name').eq('is_active', true).order('name'),
  ]);
  if (!lead) notFound();

  const meta = statusMeta(LEAD_STATUSES, lead.status);
  const wa = waLink(lead.parent_phone);
  const source = LEAD_SOURCES.find((s) => s.value === lead.source)?.label ?? lead.source;

  return (
    <>
      <PageHeader
        back={{ href: '/admin/leads', label: 'Leads' }}
        title={lead.student_name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            <span>
              {source} · received {formatDate(lead.created_at, true)}
              {lead.page_path ? ` · from ${lead.page_path}` : ''}
            </span>
          </span>
        }
        actions={
          <>
            {wa && (
              <a href={wa} target="_blank" rel="noreferrer" className={adminButton('primary')}>
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            )}
            <a href={`tel:${lead.parent_phone}`} className={adminButton('secondary')}>
              <Phone className="h-4 w-4" /> Call
            </a>
            {lead.parent_email && (
              <a href={`mailto:${lead.parent_email}`} className={adminButton('secondary')}>
                <Mail className="h-4 w-4" /> Email
              </a>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Pipeline">
            <form action={setLeadStatus} className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
              <input type="hidden" name="id" value={lead.id} />
              <Field label="Status" htmlFor="status">
                <select id="status" name="status" defaultValue={lead.status} className={inputClass}>
                  {LEAD_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Demo date & time (IST)" htmlFor="demo_at">
                <input id="demo_at" name="demo_at" type="datetime-local" defaultValue={toIstInput(lead.demo_at)} className={inputClass} />
              </Field>
              <SubmitButton>Update</SubmitButton>
            </form>
          </Card>

          <Card title="Notes & activity">
            <form action={addLeadNote} className="space-y-3">
              <input type="hidden" name="lead_id" value={lead.id} />
              <label htmlFor="note" className="sr-only">
                New note
              </label>
              <textarea
                id="note"
                name="body"
                required
                rows={3}
                placeholder="e.g. Spoke to mother, prefers weekend slots. Demo with Lui on Sat."
                className={inputClass}
              />
              <SubmitButton variant="secondary">Add note</SubmitButton>
            </form>
            <ol className="mt-5 space-y-4">
              {(notes ?? []).map((n: { id: string; body: string; author: string | null; created_at: string }) => (
                <li key={n.id} className="border-l-2 border-navy-900/15 pl-4">
                  <p className="text-sm whitespace-pre-wrap">{n.body}</p>
                  <p className="mt-1 text-xs text-navy-900/55">
                    {n.author ?? 'Team'} · {formatDate(n.created_at, true)}
                  </p>
                </li>
              ))}
              {!notes?.length && <li className="text-sm text-navy-900/55">No notes yet.</li>}
            </ol>
          </Card>

          <Card title="Details">
            <form action={updateLead} className="space-y-5">
              <input type="hidden" name="id" value={lead.id} />
              <LeadFields lead={lead} />
              <SubmitButton variant="secondary">Save details</SubmitButton>
            </form>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Assigned to">
            <form action={assignLead} className="space-y-3">
              <input type="hidden" name="id" value={lead.id} />
              <label htmlFor="assigned_to" className="sr-only">
                Team member
              </label>
              <select id="assigned_to" name="assigned_to" defaultValue={lead.assigned_to ?? ''} className={inputClass}>
                <option value="">Nobody</option>
                {((members ?? []) as { user_id: string; name: string }[]).map((m) => (
                  <option key={m.user_id} value={m.user_id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-navy-900/60">
                They’ll see this lead in their team portal and can update its status and add notes.
              </p>
              <SubmitButton variant="secondary">Save</SubmitButton>
            </form>
          </Card>

          <Card title="Enrolment">
            {lead.student_id ? (
              <>
                <p className="text-sm text-navy-900/75">This lead is now a student.</p>
                <Link href={`/admin/students/${lead.student_id}`} className={adminButton('primary', 'mt-3 w-full')}>
                  <GraduationCap className="h-4 w-4" /> Open student
                </Link>
              </>
            ) : (
              <form action={convertLeadToStudent}>
                <input type="hidden" name="id" value={lead.id} />
                <p className="text-sm text-navy-900/75">
                  Joined a batch? Create a student record from this lead — details are copied over and the lead is
                  marked Enrolled.
                </p>
                <SubmitButton className="mt-3 w-full">
                  <GraduationCap className="h-4 w-4" /> Convert to student
                </SubmitButton>
              </form>
            )}
          </Card>

          <Card title="Danger zone">
            <form action={deleteLead}>
              <input type="hidden" name="id" value={lead.id} />
              <p className="text-sm text-navy-900/75">Delete this lead and its notes permanently.</p>
              <SubmitButton variant="danger" className="mt-3" confirm={`Delete the lead for ${lead.student_name}? This can't be undone.`}>
                Delete lead
              </SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
