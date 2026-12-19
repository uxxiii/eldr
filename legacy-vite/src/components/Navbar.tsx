import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

interface NavbarProps {
  isNight: boolean;
  onOpenDemo: () => void;
}

const PROGRAMME_DROPDOWN = [
  {
    label: 'Junior Batch (Grades 5–8)',
    sub: 'Foundations · WSDC · BP · AP',
    to: '/programmes',
  },
  {
    label: 'Senior Batch (Grades 9–12)',
    sub: 'Competitive Circuit · Max 8',
    to: '/programmes',
  },
  {
    label: 'Tournament Bootcamps',
    sub: 'Basic, Pro & Elite Tiers',
    to: '/programmes',
  },
  {
    label: 'General Awareness',
    sub: 'Current Affairs & Quizzing · Siddhant',
    to: '/programmes',
  },
];

export function Navbar({ onOpenDemo }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progMenuOpen, setProgMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
      isActive
        ? 'bg-white text-[#05070D]'
        : 'text-white/75 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <div className="pointer-events-none fixed top-4 left-0 right-0 z-40 px-4 sm:px-6">
      <header className="pointer-events-auto mx-auto flex w-full max-w-7xl items-center justify-between gap-6 rounded-xl border border-white/15 bg-[#070E24]/92 px-5 py-3 text-white shadow-[0_16px_44px_rgba(5,7,13,0.45)] backdrop-blur-xl sm:px-7">
        {/* Left: Crisp White Brand Logo */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <img
            src="/assets/logo-mark-white.png"
            alt="eldr. mark"
            className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-2xl font-bold tracking-tight text-white">
            eldr.
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>

          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>

          {/* Programmes Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setProgMenuOpen(true)}
            onMouseLeave={() => setProgMenuOpen(false)}
          >
            <NavLink
              to="/programmes"
              className={({ isActive }) =>
                `inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-white text-[#05070D]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              Programmes
              <ChevronDown className="h-3.5 w-3.5" />
            </NavLink>

            {progMenuOpen && (
              <div className="absolute top-full left-0 w-72 pt-3">
                <div className="rounded-xl border border-white/15 bg-[#070E24] p-2 text-white shadow-2xl">
                  {PROGRAMME_DROPDOWN.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setProgMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-white/10"
                    >
                      <p className="text-xs font-bold text-white">{item.label}</p>
                      <p className="font-mono-tech mt-0.5 text-[10px] text-white/55">
                        {item.sub}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <NavLink to="/results" className={linkClass}>
            Results
          </NavLink>

          <NavLink to="/schools" className={linkClass}>
            For Schools
          </NavLink>

          <NavLink to="/blog" className={linkClass}>
            Blog
          </NavLink>
        </nav>

        {/* Right: Live 2027 Status + Book Demo CTA */}
        <div className="flex shrink-0 items-center gap-3.5">
          <span className="font-mono-tech hidden items-center gap-1.5 text-[10px] font-semibold tracking-wider text-white/70 uppercase lg:inline-flex">
            <span className="h-2 w-2 rounded-sm bg-emerald-400 animate-pulse" />
            2027 Open
          </span>

          <button
            type="button"
            onClick={onOpenDemo}
            className="hidden items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-xs font-bold tracking-wide text-[#05070D] transition-all hover:bg-white/90 cursor-pointer sm:inline-flex"
          >
            Book Free Demo
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex rounded-lg p-2 text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Floating Drawer */}
      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-7xl rounded-xl border border-white/15 bg-[#070E24] p-4 text-white shadow-2xl md:hidden">
          <div className="flex flex-col gap-1.5">
            {[
              { label: 'Home', to: '/' },
              { label: 'About Us', to: '/about' },
              { label: 'Programmes', to: '/programmes' },
              { label: 'Results & Journey', to: '/results' },
              { label: 'Safety & Flow', to: '/how-it-works' },
              { label: 'For Schools', to: '/schools' },
              { label: 'Blog', to: '/blog' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white/10"
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDemo();
              }}
              className="mt-2 w-full rounded-lg bg-white py-2.5 text-xs font-bold tracking-wider text-[#05070D] uppercase"
            >
              Book a Free Demo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
