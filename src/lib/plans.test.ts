import { describe, expect, it } from "vitest";
import { EXTRA_USER_MONTHLY_PRICE, EXTRA_USER_YEARLY_PRICE, PLANS, TRIAL_DAYS, priceText } from "./plans";

// Eric's prices (Dec 29, 2026). The app has the same check on its own copies.
describe("plan prices", () => {
  it("are the decided prices", () => {
    expect([PLANS.free, PLANS.solo, PLANS.pro, PLANS.team].map((p) => [p.monthlyPrice, p.yearlyPrice, p.includedUsers])).toEqual([[0, 0, 1], [29, 290, 2], [49, 490, 5], [79, 790, 10]]);
    expect([EXTRA_USER_MONTHLY_PRICE, EXTRA_USER_YEARLY_PRICE, TRIAL_DAYS]).toEqual([8, 80, 14]);
  });

  it("have Otto AI on Pro and Team, and none on Free or Solo", () => {
    expect([PLANS.free, PLANS.solo, PLANS.pro, PLANS.team].map((p) => p.ottoAi)).toEqual([false, false, true, true]);
  });

  it("give Solo card payments and export, but no reports", () => {
    expect(PLANS.solo).toMatchObject({ onlinePayments: true, dataExport: true, canAddUsers: true, reports: false });
  });

  it("read cleanly when spread over 12 months", () => {
    expect([PLANS.solo, PLANS.pro, PLANS.team].map((p) => priceText(p.yearlyMonthlyPrice))).toEqual(["24.17", "40.83", "65.83"]);
  });
});
