/** Night = 6 pm – 6 am in the visitor's own time zone (same rule as the original site). */
export function isNightHour(hour: number) {
  return hour >= 18 || hour < 6;
}

/** `?sky=night` / `?sky=day` in the URL forces a look (handy for previewing). */
export function skyOverride(): 'day' | 'night' | null {
  const v = new URLSearchParams(window.location.search).get('sky');
  return v === 'night' || v === 'day' ? v : null;
}

/** Inline, runs before first paint: sets <html data-sky="day|night">. */
export const SKY_SCRIPT = `(function(){try{var o=new URLSearchParams(location.search).get('sky');var h=new Date().getHours();document.documentElement.setAttribute('data-sky',(o==='night'||o==='day')?o:((h>=18||h<6)?'night':'day'));}catch(e){}})();`;
