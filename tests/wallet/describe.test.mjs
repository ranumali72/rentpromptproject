// Unit tests for lib/wallet/describe.ts: the plain-language sentence for a ledger entry.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { describeEntry, otherSide } from "../../lib/wallet/describe.ts";

const base = {
  category: "purchase",
  categoryLabel: "Joule purchase",
  direction: "debit",
  flow: "issuance",
  amount: 100,
  counterpartyType: "user",
  counterpartyUser: { name: "Asha", email: "asha@x.com" },
  actorType: "system",
  actorUser: null,
  reason: null,
};

describe("describeEntry", () => {
  it("a wallet debit to a user means the user received Joules", () => {
    const s = describeEntry(base);
    assert.equal(s.headline, "Asha received 100 Joules · Joule purchase");
    assert.equal(s.userEffect, 100);
    assert.equal(s.walletEffect, -100);
  });

  it("a wallet credit from a user means the user paid", () => {
    const s = describeEntry({ ...base, direction: "credit", category: "generation", categoryLabel: "Generation" });
    assert.equal(s.headline, "Asha paid 100 Joules · Generation");
    assert.equal(s.userEffect, -100);
    assert.equal(s.walletEffect, 100);
  });

  it("the 12 Oct removal reads as the admin removing Joules, not 'debits the user'", () => {
    const s = describeEntry({
      ...base,
      category: "correction_debit",
      categoryLabel: "Correction (take back)",
      direction: "credit",
      flow: "adjustment",
      amount: 78966,
      counterpartyUser: { name: "shrajik patil", email: "s@x.com" },
      actorType: "admin",
      actorUser: { name: "aliveankur", email: "8ankur8@gmail.com" },
    });
    assert.equal(s.headline, "aliveankur removed 78,966 Joules from shrajik patil");
    assert.equal(s.userEffect, -78966);
    assert.equal(s.walletEffect, 78966);
  });

  it("an admin correction that adds Joules", () => {
    const s = describeEntry({ ...base, category: "correction", flow: "adjustment", actorType: "admin", actorUser: { name: null, email: "a@x.com" } });
    assert.equal(s.headline, "a@x.com added 100 Joules to Asha");
  });

  it("a correction with no user is a fix to the platform wallet itself", () => {
    const s = describeEntry({ ...base, category: "correction", flow: "adjustment", counterpartyType: "system", counterpartyUser: null, direction: "debit", amount: 78966, actorType: "admin", actorUser: { name: "aliveankur", email: "a@x.com" } });
    assert.equal(s.headline, "aliveankur took 78,966 Joules out of the platform wallet");
    assert.equal(s.userEffect, null);
  });

  it("no user involved: speaks about the wallet", () => {
    const s = describeEntry({ ...base, counterpartyType: "system", counterpartyUser: null, direction: "credit", categoryLabel: "Platform fee" });
    assert.equal(s.headline, "100 Joules came into the platform wallet · Platform fee");
    assert.equal(s.userEffect, null);
  });

  it("minting", () => {
    assert.equal(describeEntry({ ...base, flow: "mint", counterpartyType: "system", counterpartyUser: null, direction: "credit" }).headline, "100 Joules were created as new supply");
  });

  it("names the other side", () => {
    assert.equal(otherSide({ counterpartyType: "escrow", counterpartyUser: null }), "a bounty");
    assert.equal(otherSide({ counterpartyType: "guest", counterpartyUser: null }), "a guest");
  });
});
