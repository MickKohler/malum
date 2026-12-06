import { describe, expect, it } from "vitest";
import { errorMessage } from "./errors";

describe("errorMessage", () => {
  it("has a clear message for each known error", () => {
    expect(errorMessage({ kind: "keyMissing" })).toMatch(/key/i);
    expect(errorMessage({ kind: "rateLimited" })).toMatch(/quota/i);
    expect(errorMessage({ kind: "offline" })).toMatch(/online/i);
  });

  it("passes the details of an unknown failure through", () => {
    expect(errorMessage({ kind: "failed", message: "HTTP 500" })).toBe("Something went wrong: HTTP 500");
  });
});
