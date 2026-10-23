// Guards describeEntry against every REAL ledger category (copied from payload-backend/src/utilities/wallet/types.ts WALLET_CATEGORIES):
// whatever the wording, the user's balance effect must be the opposite sign of the wallet's, and the amount must appear in the sentence.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { describeEntry } from "../../lib/wallet/describe.ts";

// [direction (wallet side), flow]
const CATEGORIES = {
  joules_purchased: ["debit", "issuance"], package_bonus: ["debit", "issuance"], signup_bonus: ["debit", "issuance"],
  referral_bonus: ["debit", "issuance"], engagement_reward: ["debit", "issuance"], sale_proceeds_issued: ["debit", "issuance"],
  admin_grant: ["debit", "issuance"], generation_cost: ["credit", "consumption"], app_run_cost: ["credit", "consumption"],
  storage_cost: ["credit", "consumption"], platform_service: ["credit", "consumption"], commission_app: ["credit", "commission"],
  commission_bounty: ["credit", "commission"], commission_refunded: ["debit", "commission"], payout_redeemed: ["credit", "redemption"],
  creator_earning: ["debit", "transfer"], payout_reversed: ["debit", "redemption"], correction: ["debit", "adjustment"],
  correction_debit: ["credit", "adjustment"], opening_balance: ["credit", "opening"], supply_minted: ["credit", "mint"],
};
const person = { name: "Asha", email: "a@x.com" };
const admin = { name: "Adm", email: "adm@x.com" };
const make = (category, cp, over = {}) => {
  const [direction, flow] = CATEGORIES[category];
  const human = /correction|admin_grant|supply_minted/.test(category);
  return { category, categoryLabel: category, direction, flow, amount: 250, counterpartyType: cp, counterpartyUser: cp === "user" ? person : null, actorType: human ? "admin" : "system", actorUser: human ? admin : null, reason: null, ...over };
};

describe("describeEntry across every real category", () => {
  for (const category of Object.keys(CATEGORIES)) {
    for (const cp of ["user", "system", "escrow", "guest"]) {
      it(`${category} / ${cp}: signs are opposite, amount is in the sentence`, () => {
        const e = make(category, cp);
        const s = describeEntry(e);
        assert.equal(s.walletEffect, e.direction === "credit" ? 250 : -250);
        if (cp === "user") assert.equal(s.userEffect, -s.walletEffect);
        else assert.equal(s.userEffect, null);
        assert.match(s.headline, /250 Joules/);
      });
    }
  }

  it("never throws on missing names or odd amounts", () => {
    for (const amount of [0, -5, 1e21]) {
      assert.doesNotThrow(() => describeEntry({ ...make("correction", "user"), amount, counterpartyUser: { name: null, email: null }, actorUser: null }));
    }
  });
});
