// Saves a message from the Contact page or a chat follow-up request: a row in the Supabase table
// contact_submissions (anyone may insert, nobody can read it back without admin rights), then an
// email to LEAD_INBOX through the project's send-email function.

/**
 * PLACEHOLDER: TO CONFIRM WITH ERIC BEFORE LAUNCH.
 * Which inbox should get website leads (Contact form and chat follow-ups)? Until this is set,
 * submissions are only saved in the contact_submissions table and no email goes out.
 */
export const LEAD_INBOX: string | null = null;

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export interface LeadRow {
  first_name: string;
  last_name: string;
  email: string;
  topic: string;
  trade: string | null;
  message: string;
}

const FAILED = "Sorry, that didn't go through. Please try again, or email support@ottopay.pro.";

export async function submitLead(row: LeadRow, subject: string): Promise<void> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error(FAILED);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/contact_submissions`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(row),
  }).catch(() => null);
  if (!res || !res.ok) throw new Error(FAILED);

  if (!LEAD_INBOX) return;
  // The lead is saved either way; a failed email shouldn't make the visitor try again.
  await fetch(`${SUPABASE_URL}/functions/v1/send-email`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: LEAD_INBOX,
      subject,
      body: `Name: ${`${row.first_name} ${row.last_name}`.trim()}\nEmail: ${row.email}\n${row.trade ? `Trade: ${row.trade}\n` : ''}\n${row.message}`,
    }),
  }).catch(() => undefined);
}
