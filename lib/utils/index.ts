// ── Quotes ───────────────────────────────────────────────────────
// Exported as a plain array — never call Math.random() at module level
// or in server components. Pick a quote client-side inside useEffect only.
export const QUOTES = [
  'Your hands remember what machines forget.',
  'Imperfect by design. Perfect by soul.',
  'The fingerprint is the signature.',
  'Every knot tells the time it took.',
  'Made slow. Meant to last.',
  "Craft is the language time hasn't killed.",
  'Beauty is born from patience.',
  'Not a product — a conversation with material.',
  'The texture you feel is someone\'s decision.',
  'A handmade gift is a love letter without words.',
  'When you own something handmade, you own a moment in someone\'s life.',
  'Mass production forgets the maker. Here, the maker is everything.',
] as const;

/** Safe to call only inside useEffect (client-only, after hydration). */
export function pickRandomQuote(): string {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

// ── String helpers ───────────────────────────────────────────────
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

export function truncate(str: string, max: number): string {
  return str.length <= max ? str : str.slice(0, max).trimEnd() + '…';
}

// ── Format helpers ───────────────────────────────────────────────
export function formatPrice(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

// ── WhatsApp ─────────────────────────────────────────────────────
export function whatsappUrl(phone: string, message = ''): string {
  const clean = phone.replace(/\D/g, '');
  const text  = encodeURIComponent(message);
  return `https://wa.me/${clean}${text ? `?text=${text}` : ''}`;
}

// ── cn (tiny classname helper) ───────────────────────────────────
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
