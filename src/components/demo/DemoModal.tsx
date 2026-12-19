'use client';

import { CheckCircle2, Loader2, MessageCircle, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { submitDemoRequest } from '@/lib/actions/public';
import { SITE, whatsappLink } from '@/lib/site';

const GRADES = ['Grades 5–8 (Junior)', 'Grades 9–12 (Senior)', 'School / Institution'];
const EXTRA_OPTIONS = ['School Partnership', 'Not sure yet — please advise'];

const fieldClass =
  'mt-1.5 w-full rounded-lg border border-navy-900/20 bg-ice px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-navy-900 focus:bg-white';

export function DemoModal({
  initialInterest,
  programmeTitles,
  onClose,
}: {
  initialInterest?: string;
  programmeTitles: string[];
  onClose: () => void;
}) {
  const id = useId();
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const baseOptions = [...programmeTitles, ...EXTRA_OPTIONS];

  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState(
    initialInterest?.toLowerCase().includes('school') ? GRADES[2] : GRADES[0]
  );
  const [interest, setInterest] = useState(initialInterest ?? baseOptions[0]);
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [result, setResult] = useState<{ saved: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // Keep a custom pre-selected value (e.g. "School Partnership — Model 02") selectable.
  const options = baseOptions.includes(interest) ? baseOptions : [interest, ...baseOptions];

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Esc to close, lock page scroll, focus first field, trap Tab, restore focus on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstFieldRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([tabindex="-1"]), select, textarea'
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  const message = `Hi eldr. team! I'd like to book a Free Demo Class.\nStudent: ${studentName}\nGrade: ${grade}\nProgramme: ${interest}\nParent phone: ${parentPhone}`;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await submitDemoRequest({
          studentName,
          grade,
          programme: interest,
          parentPhone,
          parentEmail,
          pagePath: pathname,
          website,
        });
        if (!res.ok) setError(res.error ?? 'Something went wrong. Please try again.');
        else setResult({ saved: res.saved });
      } catch {
        // Network/server failure — never lose the lead: fall back to WhatsApp.
        setResult({ saved: false });
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-navy-900/20 bg-white p-6 text-ink shadow-2xl sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 cursor-pointer rounded-lg p-1.5 text-navy-900/60 hover:bg-ice hover:text-ink"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-navy-900/65 uppercase">
          2027 batches · Free diagnostic session
        </p>
        <h2 id={`${id}-title`} className="mt-1 text-2xl font-bold">
          Book a Free Demo
        </h2>

        {result ? (
          <div className="mt-6 rounded-xl border border-navy-900/15 bg-ice p-5 text-center" role="status">
            {result.saved ? (
              <>
                <CheckCircle2 className="mx-auto h-8 w-8 text-navy-900" />
                <p className="mt-2 text-lg font-bold">Request received!</p>
                <p className="mt-1 text-sm text-navy-900/75">
                  Our team will WhatsApp you within one working day to fix a demo slot. Want it
                  faster? Message us now:
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold">Almost done!</p>
                <p className="mt-1 text-sm text-navy-900/75">
                  Tap below to send your request to our team on WhatsApp for the fastest slot
                  confirmation.
                </p>
              </>
            )}
            <a
              href={whatsappLink(message)}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-5 py-3.5 text-xs font-bold tracking-wider text-white uppercase hover:bg-navy-900"
            >
              <MessageCircle className="h-4 w-4" />
              {result.saved ? 'Chat on WhatsApp' : 'Send via WhatsApp'}
            </a>
            <p className="mt-3 text-xs text-navy-900/65">Or email us at {SITE.email}</p>
          </div>
        ) : (
          <>
            <p className="mt-1 text-sm text-navy-900/75">
              Share a few details and we’ll set up a live demo class for your child.
            </p>
            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              {/* Honeypot: hidden from people, visible to naive bots */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                aria-hidden="true"
              />

              <div>
                <label htmlFor={`${id}-name`} className="block text-sm font-semibold">
                  Student name
                </label>
                <input
                  ref={firstFieldRef}
                  id={`${id}-name`}
                  type="text"
                  required
                  autoComplete="off"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-grade`} className="block text-sm font-semibold">
                    Grade
                  </label>
                  <select id={`${id}-grade`} value={grade} onChange={(e) => setGrade(e.target.value)} className={fieldClass}>
                    {GRADES.map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${id}-programme`} className="block text-sm font-semibold">
                    Programme
                  </label>
                  <select
                    id={`${id}-programme`}
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className={fieldClass}
                  >
                    {options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor={`${id}-phone`} className="block text-sm font-semibold">
                  Parent WhatsApp / phone
                </label>
                <input
                  id={`${id}-phone`}
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="[+0-9 ()-]{8,}"
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor={`${id}-email`} className="block text-sm font-semibold">
                  Parent email <span className="font-normal text-navy-900/60">(optional)</span>
                </label>
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  className={fieldClass}
                />
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={pending}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy-900 py-3.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-70"
              >
                {pending && <Loader2 className="h-4 w-4 animate-spin" />}
                {pending ? 'Sending…' : 'Request my free demo'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
