import { ArrowRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FooterProps {
  onOpenDemo: () => void;
}

export function Footer({ onOpenDemo }: FooterProps) {
  return (
    <>
      {/* Final CTA Section */}
      <section className="bg-navy-circular py-16 text-white sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="font-mono-tech text-[11px] tracking-[0.22em] text-white/60 uppercase">
            2027 Batches · Free Demo
          </p>
          <h2 className="font-display mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
            Book a Free Demo
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
            Message us on WhatsApp and we will set up a free demo class for your child.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <a
              href="https://wa.me/919661063981"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-xs font-bold tracking-wider text-[#05070D] uppercase transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" />
              Message us on WhatsApp
            </a>

            <button
              type="button"
              onClick={onOpenDemo}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-6 py-3.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-white/15 cursor-pointer"
            >
              Write to us
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 divide-y divide-white/12 rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <a
              href="https://wa.me/919661063981"
              target="_blank"
              rel="noreferrer"
              className="p-5 transition-colors hover:bg-white/[0.05]"
            >
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-white/55 uppercase">
                WhatsApp
              </p>
              <p className="font-display mt-1 text-base font-bold">+91 96610 63981</p>
              <p className="mt-0.5 text-xs text-white/65">Quickest way to book</p>
            </a>

            <a
              href="mailto:eldr.debate@gmail.com"
              className="p-5 transition-colors hover:bg-white/[0.05]"
            >
              <p className="font-mono-tech flex items-center justify-center gap-1 text-[10px] tracking-[0.2em] text-white/55 uppercase">
                <Mail className="h-3 w-3" /> Email
              </p>
              <p className="font-display mt-1 text-base font-bold">
                eldr.debate@gmail.com
              </p>
              <p className="mt-0.5 text-xs text-white/65">For schools and parents</p>
            </a>

            <div className="p-5">
              <p className="font-mono-tech flex items-center justify-center gap-1 text-[10px] tracking-[0.2em] text-white/55 uppercase">
                <MapPin className="h-3 w-3" /> Based In
              </p>
              <p className="font-display mt-1 text-base font-bold">Delhi · Gurgaon</p>
              <p className="mt-0.5 text-xs text-white/65">Classes live online</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#05070D] py-12 text-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:flex-row sm:px-6">
          <div>
            <Link to="/" className="inline-block">
              <img
                src="/assets/logo-full-white.png"
                alt="eldr. — Think. Speak. Repeat!"
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/55">
              Empowering young minds through structured speech &amp; debate.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 text-xs">
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-white/45 uppercase">
                Learn
              </p>
              <ul className="mt-3 space-y-2 text-white/75">
                <li>
                  <Link to="/programmes" className="hover:text-white">
                    Junior batch
                  </Link>
                </li>
                <li>
                  <Link to="/programmes" className="hover:text-white">
                    Senior batch
                  </Link>
                </li>
                <li>
                  <Link to="/programmes" className="hover:text-white">
                    Bootcamps
                  </Link>
                </li>
                <li>
                  <Link to="/programmes" className="hover:text-white">
                    General awareness
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.2em] text-white/45 uppercase">
                eldr.
              </p>
              <ul className="mt-3 space-y-2 text-white/75">
                <li>
                  <Link to="/about" className="hover:text-white">
                    About us
                  </Link>
                </li>
                <li>
                  <Link to="/results" className="hover:text-white">
                    Results &amp; Journey
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-white">
                    Safety &amp; Flow
                  </Link>
                </li>
                <li>
                  <Link to="/schools" className="hover:text-white">
                    For schools
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-white">
                    Blog
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenDemo}
                    className="hover:text-white cursor-pointer"
                  >
                    Book a demo
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-white/10 px-4 pt-6 text-[11px] text-white/45 sm:px-6">
          © 2026 eldr. · Delhi · Gurgaon · Live online · eldr.debate@gmail.com
        </div>
      </footer>
    </>
  );
}
