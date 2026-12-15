// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { App } from "./App";

afterEach(() => {
  vi.useRealTimers();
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
    expect(screen.getAllByText(/Velocidade/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("0 km/h")).toHaveLength(2);

    // Toggle theme to Washi Light
    fireEvent.click(screen.getByRole("button", { name: "Washi" }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    // Switch to Bahrain
    fireEvent.click(screen.getByRole("button", { name: "Bahrain" }));
    expect(screen.getByText(/Sakhir, BH/i)).toBeTruthy();
  });

  it("updates tire life, ERS, and driver speed in real time without extra clicks", () => {
    vi.useFakeTimers();
    let rafId = 0;
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    let nowMs = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => nowMs);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = ++rafId;
      rafCallbacks.set(id, cb);
      return id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      rafCallbacks.delete(id);
    });

    const { container } = render(<App />);

    // Initial values before race start
    expect(screen.getAllByText("100.0%")).toHaveLength(2);
    expect(screen.getAllByText("80.0%")).toHaveLength(2);

    // Progress bars must not use CSS transition-all (which stalls 60fps width updates)
    const bars = container.querySelectorAll<HTMLElement>("div[style*='width:']");
    for (const bar of Array.from(bars)) {
      expect(bar.className).not.toContain("transition-all");
    }

    // Start race and advance through the 5-lights sequence
    fireEvent.click(screen.getAllByRole("button", { name: /Iniciar Corrida/i })[0]);
    act(() => {
      vi.advanceTimersByTime(2300);
    });

    // Simulate ~30 animation frames (~1.5s real time at 2x speed) with NO clicks
    for (let i = 0; i < 30; i++) {
      nowMs += 50;
      const pending = Array.from(rafCallbacks.entries());
      rafCallbacks.clear();
      act(() => {
        for (const [, cb] of pending) {
          cb(nowMs);
        }
      });
    }

    // Values must have ticked away from initial 100.0%, 80.0%, and 0 km/h automatically
    expect(screen.queryAllByText("100.0%")).toHaveLength(0);
    expect(screen.queryAllByText("80.0%")).toHaveLength(0);
    expect(screen.queryAllByText("0 km/h")).toHaveLength(0);

    vi.restoreAllMocks();
  });
});
