import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { pluginBaseUrl } from "../src/Utils/careApps.ts";

const cases = [
  {
    name: "uses the plug's folder when CARE serves the plug itself",
    url: "/plugs/care_abdm_fe/assets/remoteEntry.js",
    want: "/plugs/care_abdm_fe",
  },
  {
    name: "uses the origin when the plug has its own host",
    url: "http://localhost:5173/assets/remoteEntry.js",
    want: "http://localhost:5173",
  },
  {
    name: "has no base for an invalid url",
    url: "not a url",
    want: undefined,
  },
];

describe("pluginBaseUrl", () => {
  for (const { name, url, want } of cases) {
    it(name, () => {
      assert.equal(pluginBaseUrl(url), want);
    });
  }
});
