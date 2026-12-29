import { describe, expect, it } from "vitest";
import { EXTRA_USER_MONTHLY_PRICE, EXTRA_USER_YEARLY_PRICE, PLANS, TRIAL_DAYS, priceText } from "./plans";

// Eric's prices (Dec 29, 2026). The app has the same check on its own copies.
describe("plan prices", () => {
  it("are the decided prices", () => {
    expect([PLANS.free, PLANS.pro, PLANS.team].map((p) => [p.monthlyPrice, p.yearlyPrice, p.includedUsers])).toEqual([[0, 0, 1], [49, 490, 2], [99, 990, 10]]);
    expect([EXTRA_USER_MONTHLY_PRICE, EXTRA_USER_YEARLY_PRICE, TRIAL_DAYS]).toEqual([10, 100, 14]);
  });

  it("have Otto AI on Pro and Team, and none on Free", () => {
    expect([PLANS.free, PLANS.pro, PLANS.team].map((p) => p.ottoAi)).toEqual([false, true, true]);
  });

  it("read cleanly when spread over 12 months", () => {
    expect([PLANS.pro, PLANS.team].map((p) => priceText(p.yearlyMonthlyPrice))).toEqual(["40.83", "82.50"]);
  });
});
