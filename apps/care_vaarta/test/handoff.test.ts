import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildHandoffUrl,
  hasReturnParams,
  readError,
  readReturn,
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
  callbackUrl:
    "http://localhost:4000/facility/f/patient/p/encounter/enc-1/vaarta/return",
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

describe("readReturn", () => {
  const search = (urls: string[], sessionId?: string) =>
    "?" +
    new URLSearchParams([
      ...urls.map((u) => ["doc_url", u]),
      ...(sessionId ? [["session_id", sessionId]] : []),
    ]).toString();

  it("keeps only doc_urls on the scribe's origin", () => {
    const a = `${SCRIBE}/voice/v1/blob/b/a.fhir.jwe`;
    assert.deepEqual(
      readReturn(search([a, "https://evil.example/x", "nope"]), SCRIBE).docUrls,
      [a],
    );
  });

  it("reads session_id", () => {
    assert.equal(readReturn(search([], "s-1"), SCRIBE).sessionId, "s-1");
  });

  it("returns an empty session id when none is sent", () => {
    assert.equal(readReturn(search([]), SCRIBE).sessionId, "");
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

  it("is undefined when the scribe sent notes", () => {
    assert.equal(readError("?doc_url=x&session_id=s"), undefined);
  });
});

describe("hasReturnParams", () => {
  it("is true when the scribe sent anything back, even a foreign doc_url", () => {
    assert.equal(
      hasReturnParams("?doc_url=https%3A%2F%2Fevil.example%2Fx"),
      true,
    );
    assert.equal(hasReturnParams("?session_id=s-1"), true);
    assert.equal(hasReturnParams("?error=facility_not_authorised"), true);
  });

  it("is false for a plain reload of the return page", () => {
    assert.equal(hasReturnParams("?tab=1"), false);
    assert.equal(hasReturnParams(""), false);
  });
});

describe("stripReturnParams", () => {
  it("removes the scribe's params and keeps the page's own", () => {
    assert.equal(
      stripReturnParams(
        "http://h/p?tab=1&doc_url=x&document_id=d&session_id=s&error=e&error_description=d",
      ),
      "http://h/p?tab=1",
    );
  });
});
