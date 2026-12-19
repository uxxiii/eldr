'use client';

import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useDemo } from '../demo/DemoProvider';
import { cn } from '../ui';

type Grade = '5-8' | '9-12';
type Exp = 'beginner' | 'competitive';
type Goal = 'weekly' | 'tournament' | 'gk';

const STEPS = [
  {
    key: 'grade',
    label: '01 · Student grade',
    options: [
      { key: '5-8', label: 'Grades 5–8 (Junior)' },
      { key: '9-12', label: 'Grades 9–12 (Senior)' },
    ],
  },
  {
    key: 'exp',
    label: '02 · Experience',
    options: [
      { key: 'beginner', label: 'Complete beginner / shy' },
      { key: 'competitive', label: 'Has debated before' },
    ],
  },
  {
    key: 'goal',
    label: '03 · Main goal',
    options: [
      { key: 'weekly', label: 'Year-round weekly classes' },
      { key: 'tournament', label: 'Prep for an upcoming tournament' },
      { key: 'gk', label: 'Current affairs & quizzing' },
    ],
  },
] as const;

function recommend(grade: Grade, exp: Exp, goal: Goal) {
  if (goal === 'tournament')
    return {
      programme: 'Bootcamps',
      title: 'Tournament Bootcamps (Basic / Pro / Elite)',
      reason: 'Focused, week-long sparring and motion prep right before a named competition.',
    };
  if (goal === 'gk')
    return {
      programme: 'General Awareness',
      title: 'General Awareness (taught by Siddhant)',
      reason: 'Builds current affairs, static GK and matter files for impromptu motions.',
    };
  if (grade === '5-8')
    return {
      programme: 'Junior Batch',
      title: 'Junior Batch (Grades 5–8)',
      reason:
        exp === 'beginner'
          ? 'Built for beginners — gentle, moderated rooms capped at 8 so shy speakers thrive.'
          : 'Structured WSDC, BP and AP foundations with weekly moderated practice rounds.',
    };
  return {
    programme: 'Senior Batch',
    title: 'Senior Batch (Grades 9–12)',
    reason: 'Competitive-circuit training in WSDC, BP and AP, capped at 8 students per batch.',
  };
}

export function BatchFinder() {
  const { openDemo } = useDemo();
  const [answers, setAnswers] = useState<{ grade?: Grade; exp?: Exp; goal?: Goal }>({});
  const { grade, exp, goal } = answers;
  const rec = grade && exp && goal ? recommend(grade, exp, goal) : null;

  return (
    <div className="rounded-3xl border border-navy-900/10 bg-white p-6 shadow-editorial-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/12 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.2em] text-navy-900/65 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> 30-second batch finder
          </p>
          <h2 className="mt-1 text-2xl font-bold">Which batch fits your child?</h2>
        </div>
        {(grade || exp || goal) && (
          <button
            type="button"
            onClick={() => setAnswers({})}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-navy-900/70 hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {STEPS.map((step) => (
          <fieldset key={step.key}>
            <legend className="font-mono text-[11px] font-bold tracking-[0.18em] text-navy-900/65 uppercase">
              {step.label}
            </legend>
            <div className="mt-2.5 flex flex-col gap-2">
              {step.options.map((opt) => {
                const selected = answers[step.key] === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setAnswers((a) => ({ ...a, [step.key]: opt.key }))}
                    className={cn(
                      'cursor-pointer rounded-lg border px-4 py-3 text-left text-sm font-semibold transition-all',
                      selected
                        ? 'border-ink bg-ink text-white'
                        : 'border-navy-900/20 bg-ice hover:border-navy-900'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div aria-live="polite">
        {rec && (
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl bg-navy-900 p-5 text-white sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[11px] tracking-[0.2em] text-white/65 uppercase">Recommended</p>
              <p className="mt-1 font-display text-xl font-bold">{rec.title}</p>
              <p className="mt-1 text-sm text-white/80">{rec.reason}</p>
            </div>
            <button
              type="button"
              onClick={() => openDemo(rec.programme)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold tracking-wider text-ink uppercase hover:bg-white/90"
            >
              Book a demo for this
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
