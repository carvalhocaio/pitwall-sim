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
  it("renders full-width layout with Pirelli, Radio, Gap & Timing Tower visible simultaneously and switches to Bahrain", () => {
    render(<App />);

    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByText("PITWALL")).toBeTruthy();

    // Simultaneous visibility without tabs
    expect(screen.getByText(/SUGESTÃO PIRELLI/i)).toBeTruthy();
    expect(screen.getByText(/RÁDIO DO ENGENHEIRO/i)).toBeTruthy();
    expect(screen.getByText(/TIMING TOWER AO VIVO/i)).toBeTruthy();
    expect(screen.getByText(/GAP PARA O LÍDER/i)).toBeTruthy();

    // Toggle theme to Washi Light
    fireEvent.click(screen.getByRole("button", { name: "Washi" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    // Switch to Bahrain
    fireEvent.click(screen.getByRole("button", { name: "Bahrain" }));
    expect(screen.getByText(/Sakhir, BH/i)).toBeTruthy();
  });
});
