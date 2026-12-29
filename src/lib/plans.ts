// OttoPay plans. Keep in sync with supabase/functions/_shared/plans.ts.
// OttoPay earns from subscriptions only: no fee on card payments.

export type PlanId = "free" | "pro" | "team";

export interface PlanRules {
  id: PlanId;
  name: string;
  includedUsers: number;
  canAddUsers: boolean;
  onlinePayments: boolean;
  /** Otto AI. All or nothing: Free has none, not even a few tries. */
  ottoAi: boolean;
  reports: boolean;
  dataExport: boolean;
  monthlyPrice: number;
  /** What a year costs when billed yearly. This is the amount Stripe charges. */
  yearlyPrice: number;
  /** yearlyPrice spread over 12 months, rounded to the cent. For display only. */
  yearlyMonthlyPrice: number;
}

export const PLANS: Record<PlanId, PlanRules> = {
  free: {
    id: "free", name: "Free", includedUsers: 1, canAddUsers: false, onlinePayments: false,
    ottoAi: false, reports: false, dataExport: false, monthlyPrice: 0, yearlyPrice: 0, yearlyMonthlyPrice: 0,
  },
  pro: {
    id: "pro", name: "Pro", includedUsers: 2, canAddUsers: true, onlinePayments: true,
    ottoAi: true, reports: true, dataExport: true, monthlyPrice: 49, yearlyPrice: 490, yearlyMonthlyPrice: 40.83,
  },
  team: {
    id: "team", name: "Team", includedUsers: 10, canAddUsers: true, onlinePayments: true,
    ottoAi: true, reports: true, dataExport: true, monthlyPrice: 99, yearlyPrice: 990, yearlyMonthlyPrice: 82.5,
  },
};

export const EXTRA_USER_MONTHLY_PRICE = 10;
/** Yearly price per extra user: 10 months of $10, matching 2 months free on yearly plans. */
export const EXTRA_USER_YEARLY_PRICE = 100;
export const TRIAL_DAYS = 14;
export const MAX_CARD_SURCHARGE_PERCENT = 3;

/** "49" or "82.50": whole dollars stay whole, anything else shows its cents. */
export function priceText(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
}

export function normalizePlan(value: string | null | undefined): PlanId {
  if (value === "pro" || value === "professional") return "pro";
  if (value === "team") return "team";
  return "free";
}
