import { MessageCircle, Phone } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/admin/SubmitButton';
import { adminButton, Badge, Card, Field, formatDate, inputClass, PageHeader, waLink } from '@/components/admin/ui';
import { addAssignedLeadNote, updateAssignedLead } from '@/lib/actions/team';
import { LEAD_STATUSES, statusMeta } from '@/lib/admin-constants';
import { requireMember } from '@/lib/auth';
import { createSessionClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Lead' };

function toIstInput(iso: string | null) {
  if (!iso) return '';
  return new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 16);
}

export default async function TeamLeadPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const { id } = await params;
  const db = await createSessionClient();
  const [{ data: lead }, { data: notes }] = await Promise.all([
    db.from('leads').select('*').eq('id', id).eq('assigned_to', member.userId).maybeSingle(),
    db.from('lead_notes').select('id, body, author, created_at').eq('lead_id', id).order('created_at', { ascending: false }),
  ]);
  if (!lead) notFound();
  const meta = statusMeta(LEAD_STATUSES, lead.status);
  const wa = waLink(lead.parent_phone);

  return (
    <>
      <PageHeader
        back={{ href: '/team/leads', label: 'My leads' }}
        title={lead.student_name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge tone={meta.tone}>{meta.label}</Badge>
            <span>
              {[lead.grade, lead.programme].filter(Boolean).join(' · ')} · received {formatDate(lead.created_at)}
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
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Status">
            <form action={updateAssignedLead} className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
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
          <Card title="Notes">
            <form action={addAssignedLeadNote} className="space-y-3">
              <input type="hidden" name="lead_id" value={lead.id} />
              <label htmlFor="note" className="sr-only">
                New note
              </label>
              <textarea id="note" name="body" required rows={3} placeholder="e.g. Demo done — strong speaker, recommend Senior batch." className={inputClass} />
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
        </div>
        <Card title="Contact" className="h-fit">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-navy-900/60">Parent</dt>
              <dd className="font-semibold">{lead.parent_name ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-navy-900/60">Phone</dt>
              <dd className="font-semibold">{lead.parent_phone}</dd>
            </div>
            <div>
              <dt className="text-navy-900/60">Email</dt>
              <dd className="font-semibold break-all">{lead.parent_email ?? '—'}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  );
}
