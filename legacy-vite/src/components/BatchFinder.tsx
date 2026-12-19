import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface BatchFinderProps {
  onOpenDemo: (preselected: string) => void;
}

export function BatchFinder({ onOpenDemo }: BatchFinderProps) {
  const [grade, setGrade] = useState<'5-8' | '9-12' | null>(null);
  const [exp, setExp] = useState<'beginner' | 'competitive' | null>(null);
  const [goal, setGoal] = useState<'weekly' | 'tournament' | 'gk' | null>(null);

  const getRecommendation = () => {
    if (goal === 'tournament') {
      return {
        title: 'Tournament Bootcamps (Basic / Pro / Elite)',
        reason:
          'Best for focused, week-long sparring and motion prep right before a named competition.',
      };
    }
    if (goal === 'gk') {
      return {
        title: 'General Awareness (Taught by Siddhant)',
        reason:
          'Ideal for building current affairs, static GK, and matter files for impromptu motions.',
      };
    }
    if (grade === '5-8') {
      return {
        title: 'Junior Batch (Grades 5–8)',
        reason:
          exp === 'beginner'
            ? 'Built for beginners—gentle, equity-moderated rooms capped at 8 students so shy speakers thrive.'
            : 'Structured WSDC, BP, and AP foundations with weekly moderated practice rounds.',
      };
    }
    return {
      title: 'Senior Batch (Grades 9–12)',
      reason:
        'Competitive-circuit training in WSDC, BP, and AP capped at 8 students per batch.',
    };
  };

  const ready = grade && exp && goal;
  const rec = ready ? getRecommendation() : null;

  return (
    <div className="rounded-xl border border-[#0B1739] bg-white p-6 shadow-editorial-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1739]/12 pb-5">
        <div>
          <span className="font-mono-tech inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] text-[#0B1739]/60 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> 30-Second Parent Finder
          </span>
          <h3 className="font-display mt-1 text-2xl font-bold text-[#05070D]">
            Which batch fits your child?
          </h3>
        </div>

        {(grade || exp || goal) && (
          <button
            type="button"
            onClick={() => {
              setGrade(null);
              setExp(null);
              setGoal(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1739]/70 hover:text-[#05070D] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Step 1 */}
        <div>
          <p className="font-mono-tech text-[10px] font-bold tracking-[0.18em] text-[#0B1739]/60 uppercase">
            01 · Student Grade
          </p>
          <div className="mt-2.5 flex flex-col gap-2">
            {(
              [
                { key: '5-8', label: 'Grades 5–8 (Junior)' },
                { key: '9-12', label: 'Grades 9–12 (Senior)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setGrade(opt.key)}
                className={`rounded-lg border px-4 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                  grade === opt.key
                    ? 'border-[#05070D] bg-[#05070D] text-white'
                    : 'border-[#0B1739]/20 bg-[#F4F7FC] text-[#05070D] hover:border-[#0B1739]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 */}
        <div>
          <p className="font-mono-tech text-[10px] font-bold tracking-[0.18em] text-[#0B1739]/60 uppercase">
            02 · Experience Level
          </p>
          <div className="mt-2.5 flex flex-col gap-2">
            {(
              [
                { key: 'beginner', label: 'Complete Beginner / Shy' },
                { key: 'competitive', label: 'Has Debated Before' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setExp(opt.key)}
                className={`rounded-lg border px-4 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                  exp === opt.key
                    ? 'border-[#05070D] bg-[#05070D] text-white'
                    : 'border-[#0B1739]/20 bg-[#F4F7FC] text-[#05070D] hover:border-[#0B1739]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 3 */}
        <div>
          <p className="font-mono-tech text-[10px] font-bold tracking-[0.18em] text-[#0B1739]/60 uppercase">
            03 · Primary Goal
          </p>
          <div className="mt-2.5 flex flex-col gap-2">
            {(
              [
                { key: 'weekly', label: 'Year-Round Weekly Cohort' },
                { key: 'tournament', label: 'Upcoming Tournament Sprint' },
                { key: 'gk', label: 'Current Affairs & Quizzing' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setGoal(opt.key)}
                className={`rounded-lg border px-4 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                  goal === opt.key
                    ? 'border-[#05070D] bg-[#05070D] text-white'
                    : 'border-[#0B1739]/20 bg-[#F4F7FC] text-[#05070D] hover:border-[#0B1739]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {rec && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-xl bg-[#0B1739] p-5 text-white sm:flex-row sm:items-center">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.2em] text-white/60 uppercase">
              Recommended Track
            </p>
            <p className="font-display mt-1 text-xl font-bold">{rec.title}</p>
            <p className="mt-1 text-xs text-white/80">{rec.reason}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDemo(rec.title)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-bold tracking-wider text-[#05070D] uppercase hover:bg-white/90 cursor-pointer"
          >
            Book Demo for This
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
