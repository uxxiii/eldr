import { MessageCircle } from 'lucide-react';
import { whatsappLink } from '@/lib/site';

/** Floating WhatsApp shortcut — most Indian parents prefer it over forms. */
export function WhatsAppFab() {
  return (
    <a
      href={whatsappLink("Hi eldr. team! I'd like to know more about your debate classes.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with eldr. on WhatsApp"
      className="group fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-900 px-4 py-3.5 text-white shadow-[0_12px_32px_rgba(5,7,13,0.35)] transition-transform hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden text-xs font-bold tracking-wider uppercase sm:inline">WhatsApp us</span>
    </a>
  );
}
