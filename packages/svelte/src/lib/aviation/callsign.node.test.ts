import { describe, expect, test } from "vitest";
import {
  comparePositionTypes,
  parseCallsign,
  POSITION_TYPES,
} from "./callsign.ts";

describe("parseCallsign", () => {
  test("splits a callsign with a middle part", () => {
    expect(parseCallsign("IND_83_CTR")).toEqual({
      prefix: "IND",
      middle: "83",
      type: "CTR",
    });
  });

  test("leaves the middle out when there is none", () => {
    expect(parseCallsign("LEX_TWR")).toEqual({ prefix: "LEX", type: "TWR" });
  });

  test("reads types outside VATUSA's list and observer logins", () => {
    expect(parseCallsign("ZID_TMU")).toEqual({ prefix: "ZID", type: "TMU" });
    expect(parseCallsign("1714903_OBS")).toEqual({
      prefix: "1714903",
      type: "OBS",
    });
  });

  test.each(["AAL123", "IND_A_B_CTR", "IND__CTR", "ind_gnd", " IND_GND", ""])(
    "%j is not a callsign",
    (text) => {
      expect(parseCallsign(text)).toBeUndefined();
    },
  );
});

describe("POSITION_TYPES", () => {
  test("run from the ground up, CTR and DEP included, each named", () => {
    expect(POSITION_TYPES.map((t) => [t.type, t.name])).toEqual([
      ["DEL", "Clearance Delivery"],
      ["RMP", "Ramp"],
      ["GND", "Ground"],
      ["TWR", "Tower"],
      ["APP", "Approach"],
      ["DEP", "Departure"],
      ["CTR", "Center"],
      ["FSS", "Flight Service"],
    ]);
  });
});

describe("comparePositionTypes", () => {
  test("sorts callsigns by type, unknown types and non-callsigns last", () => {
    const callsigns = [
      "ZID_TMU",
      "IND_83_CTR",
      "AAL123",
      "IND_E_APP",
      "IND_GND",
      "CVG_1_RMP",
      "IND_TWR",
      "CVG_DEP",
      "IND_DEL",
    ];
    expect(callsigns.sort(comparePositionTypes)).toEqual([
      "IND_DEL",
      "CVG_1_RMP",
      "IND_GND",
      "IND_TWR",
      "IND_E_APP",
      "CVG_DEP",
      "IND_83_CTR",
      "ZID_TMU",
      "AAL123",
    ]);
  });

  test("leaves callsigns of one type in the order given", () => {
    const centres = ["IND_87_CTR", "IND_30_CTR", "IND_83_CTR"];
    expect([...centres].sort(comparePositionTypes)).toEqual(centres);
  });
});
