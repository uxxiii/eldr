import { MessageCircle, X } from 'lucide-react';
import { useState } from 'react';

interface DemoModalProps {
  open: boolean;
  initialInterest?: string;
  onClose: () => void;
}

export function DemoModal({ open, initialInterest, onClose }: DemoModalProps) {
  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState('Grades 5–8 (Junior)');
  const [interest, setInterest] = useState(initialInterest || 'Junior Batch');
  const [parentPhone, setParentPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const whatsappUrl = `https://wa.me/919661063981?text=${encodeURIComponent(
    `Hi eldr. team! I'd like to book a Free Demo Class.\nStudent: ${
      studentName || 'N/A'
    }\nGrade: ${grade}\nProgramme: ${interest}\nParent Phone: ${parentPhone || 'N/A'}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#0B1739]/20 bg-white p-6 text-[#05070D] shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            onClose();
          }}
          aria-label="Close modal"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-[#0B1739]/60 hover:bg-[#F4F7FC] hover:text-[#05070D] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <span className="font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#0B1739]/60 uppercase">
          2027 Batches · Free Diagnostic Session
        </span>
        <h3 id="demo-modal-title" className="font-display mt-1 text-2xl font-bold">
          Book a Free Demo
        </h3>
        <p className="mt-1 text-xs text-[#0B1739]/75">
          Share a few details and we will set up a live demo class for your child.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-[#0B1739]/15 bg-[#F4F7FC] p-5 text-center">
            <p className="font-display text-lg font-bold text-[#05070D]">
              Request Ready!
            </p>
            <p className="mt-1 text-xs text-[#0B1739]/75">
              Tap below to send this directly to our core team on WhatsApp for the
              fastest slot confirmation.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#05070D] px-5 py-3 text-xs font-bold tracking-wider text-white uppercase hover:bg-[#0B1739]"
            >
              <MessageCircle className="h-4 w-4" />
              Send via WhatsApp (+91 96610 63981)
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#05070D]">
                Student Name
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="mt-1 w-full rounded-xl border border-[#0B1739]/20 bg-[#F4F7FC] px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1739]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#05070D]">
                  Grade Bracket
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B1739]/20 bg-[#F4F7FC] px-3 py-2.5 text-sm outline-none focus:border-[#0B1739]"
                >
                  <option>Grades 5–8 (Junior)</option>
                  <option>Grades 9–12 (Senior)</option>
                  <option>School Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#05070D]">
                  Programme
                </label>
                <input
                  type="text"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#0B1739]/20 bg-[#F4F7FC] px-3 py-2.5 text-sm outline-none focus:border-[#0B1739]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#05070D]">
                Parent WhatsApp / Phone
              </label>
              <input
                type="tel"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-1 w-full rounded-xl border border-[#0B1739]/20 bg-[#F4F7FC] px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1739]"
              />
            </div>

            <button
              type="submit"
              className="mt-2 w-full rounded-full bg-[#0B1739] py-3 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#05070D] cursor-pointer"
            >
              Continue to Slot Booking
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
