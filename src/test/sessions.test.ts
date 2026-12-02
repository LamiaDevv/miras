import { describe, expect, it } from "vitest";
import { average, type Session } from "../lib/sessions";

describe("average", () => {
  it("averages the four self-assessment scores", () => {
    const s = { scores: { clarity: 5, structure: 3, evidence: 2, confidence: 4 } } as Session;
    expect(average(s)).toBe(3.5);
  });
});
