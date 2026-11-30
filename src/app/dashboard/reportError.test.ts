import { afterEach, describe, expect, it, vi } from "vitest";
import { reportError } from "./reportError";

describe("dashboard reportError", () => {
  afterEach(() => vi.restoreAllMocks());

  it("includes a digest while preserving the original error", () => {
    const error = Object.assign(new Error("request failed"), { digest: "abc" });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    reportError(error);

    expect(spy).toHaveBeenCalledWith("[ChronoPay] request failed (digest: abc)", error);
  });

  it("logs errors without a digest as-is", () => {
    const error = new Error("request failed");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    reportError(error);

    expect(spy).toHaveBeenCalledOnce();
    expect(spy).toHaveBeenCalledWith(error);
  });
});
