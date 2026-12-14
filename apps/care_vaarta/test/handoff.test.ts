import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildHandoffUrl,
  readError,
  stripReturnParams,
} from "../src/handoff.ts";

const SCRIBE = "http://localhost:8000";
const params = {
  encounterId: "enc-1",
  hfrId: "IN2410013685",
  title: "Ravi Kumar · Outpatient",
  attendees: "Ravi Kumar (patient), Asha Rao",
  languageHint: "en,hi",
  templates: "tmpl-1",
  callbackUrl: "http://localhost:9000/api/care_scribe/scribe/return/?state=abc",
  publicKey: '{"kty":"RSA","n":"abc","e":"AQAB","kid":"k1"}',
};

describe("buildHandoffUrl", () => {
  it("puts every handoff param after # and none in the query", () => {
    const url = new URL(buildHandoffUrl(`${SCRIBE}/`, params));
    assert.equal(url.origin + url.pathname, `${SCRIBE}/embed`);
    assert.equal(url.search, "");
    assert.deepEqual(
      Object.fromEntries(new URLSearchParams(url.hash.slice(1))),
      {
        callback_url: params.callbackUrl,
        title: params.title,
        attendees: params.attendees,
        language_hint: "en,hi",
        templates: "tmpl-1",
        encounter_id: "enc-1",
        hfr_id: "IN2410013685",
        public_key: params.publicKey,
      },
    );
  });
});

describe("readError", () => {
  it("reads the scribe's error and its description", () => {
    assert.deepEqual(
      readError("?error=facility_not_authorised&error_description=No%20HFR"),
      { code: "facility_not_authorised", description: "No HFR" },
    );
  });

  it("returns an empty description when none is sent", () => {
    assert.deepEqual(readError("?error=facility_not_authorised"), {
      code: "facility_not_authorised",
      description: "",
    });
  });

  it("is undefined when no error was sent", () => {
    assert.equal(readError("?tab=1"), undefined);
  });
});

describe("stripReturnParams", () => {
  it("removes the error params and keeps the page's own", () => {
    assert.equal(
      stripReturnParams("http://h/p?tab=1&error=e&error_description=d"),
      "http://h/p?tab=1",
    );
  });
});
