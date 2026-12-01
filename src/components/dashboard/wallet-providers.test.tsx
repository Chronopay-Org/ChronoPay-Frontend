import React from "react";
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { WALLET_PROVIDERS } from "./wallet-providers";

describe("WALLET_PROVIDERS", () => {
  it("has unique provider ids", () => {
    const ids = WALLET_PROVIDERS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has exactly one recommended provider", () => {
    const recommended = WALLET_PROVIDERS.filter((p) => p.recommended);
    expect(recommended).toHaveLength(1);
    expect(recommended[0].id).toBe("freighter");
  });

  it("gives each provider a non-empty name and capabilities", () => {
    for (const provider of WALLET_PROVIDERS) {
      expect(provider.name.trim().length).toBeGreaterThan(0);
      expect(provider.capabilities.length).toBeGreaterThan(0);
      for (const capability of provider.capabilities) {
        expect(capability.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("renders each icon with an aria-hidden svg", () => {
    for (const provider of WALLET_PROVIDERS) {
      const { container, unmount } = render(<>{provider.icon}</>);
      const svg = container.querySelector("svg");
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      unmount();
    }
  });
});
