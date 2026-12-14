import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { returnErrorMessage } from "../src/returnErrors.ts";
import { strings } from "../src/strings.ts";

describe("returnErrorMessage", () => {
  it("explains care_scribe's own codes, ignoring any description", () => {
    assert.equal(
      returnErrorMessage({ code: "key_mismatch", description: "x" }),
      strings.noteUnreadable,
    );
    assert.equal(
      returnErrorMessage({
        code: "document_in_other_encounter",
        description: "",
      }),
      strings.filedElsewhere,
    );
  });

  it("shows Vaarta's description for Vaarta's codes", () => {
    assert.equal(
      returnErrorMessage({
        code: "invalid_hfr_id",
        description: "Unknown facility",
      }),
      "Unknown facility",
    );
  });

  it("falls back when Vaarta sent no description", () => {
    assert.equal(
      returnErrorMessage({ code: "invalid_hfr_id", description: "" }),
      strings.scribeRefused,
    );
  });
});
