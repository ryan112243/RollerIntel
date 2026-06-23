import { describe, expect, it } from "vitest";

import { estimateCoinsForLeague, getUpgradeInsight } from "@/utils/calculations";

describe("estimateCoinsForLeague", () => {
  it("sorts rewards from highest to lowest daily value", () => {
    const estimates = estimateCoinsForLeague("Gold III", 5000, 6200000);

    expect(estimates[0].dailyReward).toBeGreaterThanOrEqual(estimates[1].dailyReward);
    expect(estimates.at(-1)?.dailyReward ?? 0).toBeLessThanOrEqual(estimates[0].dailyReward);
  });

  it("returns zero when personal power is zero", () => {
    const estimates = estimateCoinsForLeague("Bronze I", 0, 180000);

    expect(estimates.every((entry) => entry.dailyReward === 0)).toBe(true);
  });
});

describe("getUpgradeInsight", () => {
  it("hides comparison for Diamond III", () => {
    const insight = getUpgradeInsight("Diamond III", 5000);

    expect(insight.nextLeague).toBeNull();
    expect(insight.status).toBe("none");
  });

  it("returns a comparison target for non-top leagues", () => {
    const insight = getUpgradeInsight("Gold II", 5000);

    expect(insight.nextLeague).toBe("Gold III");
    expect(insight.deltaPercent).not.toBeNull();
  });
});
