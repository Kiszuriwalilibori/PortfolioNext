/*
 * Testy sprawdzają:
 * - hook nie staje się prawdziwy przed upływem opóźnienia,
 * - hook staje się prawdziwy po upływie opóźnienia,
 * - warunek kończący się przed upływem opóźnienia uniemożliwia stania się widocznym,
 * - widoczność jest utrzymywana przez minimalny czas trwania,
 * - widoczność jest utrzymywana, jeśli warunek trwa dłużej niż opóźnienie i czas trwania.
 */
import { act, renderHook } from "@testing-library/react";
import useDelayedCondition from "./useDelayedCondition";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("useDelayedCondition", () => {
    const delay = 1000;
    const duration = 1000;

    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.clearAllTimers();
        vi.useRealTimers();
    });

    it("does not become true before delay", () => {
        const { result } = renderHook(({ condition }) => useDelayedCondition(condition, delay, duration), {
            initialProps: { condition: true },
        });

        expect(result.current).toBe(false);

        act(() => {
            vi.advanceTimersByTime(delay - 1);
        });

        expect(result.current).toBe(false);
    });

    it("becomes true after delay", () => {
        const { result } = renderHook(({ condition }) => useDelayedCondition(condition, delay, duration), {
            initialProps: { condition: true },
        });

        act(() => {
            vi.advanceTimersByTime(delay);
        });

        expect(result.current).toBe(true);
    });

    it("never becomes visible if condition ends before delay", () => {
        const { result, rerender } = renderHook(({ condition }) => useDelayedCondition(condition, delay, duration), {
            initialProps: { condition: true },
        });

        act(() => {
            vi.advanceTimersByTime(delay / 2);
        });

        rerender({ condition: false });

        act(() => {
            vi.advanceTimersByTime(delay + duration);
        });

        expect(result.current).toBe(false);
    });

    it("stays visible for minimum duration", () => {
        const { result, rerender } = renderHook(({ condition }) => useDelayedCondition(condition, delay, duration), {
            initialProps: { condition: true },
        });

        act(() => {
            vi.advanceTimersByTime(delay);
        });

        expect(result.current).toBe(true);

        rerender({ condition: false });

        act(() => {
            vi.advanceTimersByTime(duration - 1);
        });

        expect(result.current).toBe(true);

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(result.current).toBe(false);
    });

    it("remains visible if condition lasts longer than delay + duration", () => {
        const { result, rerender } = renderHook(({ condition }) => useDelayedCondition(condition, delay, duration), {
            initialProps: { condition: true },
        });

        act(() => {
            vi.advanceTimersByTime(delay + duration + 1000);
        });

        expect(result.current).toBe(true);

        rerender({ condition: false });

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(result.current).toBe(false);
    });
});
