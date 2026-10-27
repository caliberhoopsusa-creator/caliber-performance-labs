/**
 * Made versus attempted on the Log form.
 *
 * The form used to clamp made down to attempted in an effect. Made is the left
 * hand input, so typing 7 made before 15 attempted reset it to 0 and the game
 * saved as 0/15. The rule now reports an error instead of changing the number.
 */
import { describe, it, expect } from "vitest";
import { shootingSplitErrors } from "@shared/shootingSplits";

const zeros = {
  fgMade: 0, fgAttempted: 0,
  threeMade: 0, threeAttempted: 0,
  ftMade: 0, ftAttempted: 0,
};

describe("shootingSplitErrors", () => {
  it("returns no errors when made is at or under attempted", () => {
    expect(shootingSplitErrors({ ...zeros, fgMade: 7, fgAttempted: 15, ftMade: 3, ftAttempted: 3 })).toEqual({});
  });

  it("returns no errors for an empty form", () => {
    expect(shootingSplitErrors(zeros)).toEqual({});
  });

  it("flags each split where made exceeds attempted, keyed by the made field", () => {
    const errors = shootingSplitErrors({ ...zeros, fgMade: 7, threeMade: 2, threeAttempted: 5, ftMade: 4, ftAttempted: 3 });
    expect(Object.keys(errors).sort()).toEqual(["fgMade", "ftMade"]);
    expect(errors.fgMade).toMatch(/attempted/i);
  });

  it("treats missing or non numeric values as zero", () => {
    expect(shootingSplitErrors({ fgMade: undefined, fgAttempted: undefined })).toEqual({});
    expect(shootingSplitErrors({ ftMade: 2, ftAttempted: undefined })).toHaveProperty("ftMade");
  });
});
