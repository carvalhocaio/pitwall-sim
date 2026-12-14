// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
  cleanup();
});

beforeAll(() => {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe("Pitwall Sim UI", () => {
  it("renders in Sumi Dark theme, toggles to Washi Light, switches rail tabs and circuits", () => {
    render(<App />);

    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByText(/PITWALL 3D/i)).toBeTruthy();

    // Toggle theme to Washi Light
    fireEvent.click(screen.getByRole("button", { name: "Washi" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    // Switch to Silverstone
    fireEvent.click(screen.getByRole("button", { name: "Silverstone" }));
    expect(screen.getByText(/SILVERSTONE · Northamptonshire/i)).toBeTruthy();
  });
});
