/*
 * Testy sprawdzają:
 * - subskrypcja do zmiany stanu autoryzacji jest wywoływana dokładnie raz, nawet przy ponownym renderowaniu,
 * - obsługa błędu nasłuchiwacza autoryzacji (wyświetlanie komunikatu błędu w konsoli).
 */
import React from "react";
import { render } from "@testing-library/react";
import { FirebaseAuthContextProvider } from "./FirebaseAuthContext";
import { onAuthStateChanged } from "firebase/auth";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("firebase/auth", () => ({
    getAuth: vi.fn(() => ({})),
    onAuthStateChanged: vi.fn(),
}));

const mockedOnAuthStateChanged = vi.mocked(onAuthStateChanged);

describe("FirebaseAuthContextProvider", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockedOnAuthStateChanged.mockReturnValue(vi.fn());
    });

    it("subscribes to auth state changes once", () => {
        const { rerender } = render(
            <FirebaseAuthContextProvider>
                <div />
            </FirebaseAuthContextProvider>
        );

        rerender(
            <FirebaseAuthContextProvider>
                <div />
            </FirebaseAuthContextProvider>
        );

        expect(mockedOnAuthStateChanged).toHaveBeenCalledTimes(1);
    });
    it("handles auth listener error", () => {
        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

        let authErrorCallback!: (error: Error) => void;

        mockedOnAuthStateChanged.mockImplementation((_auth: Parameters<typeof onAuthStateChanged>[0], _callback: Parameters<typeof onAuthStateChanged>[1], errorCallback?: Parameters<typeof onAuthStateChanged>[2]) => {
            if (errorCallback) {
                authErrorCallback = errorCallback as (error: Error) => void;
            }

            return vi.fn();
        });

        render(
            <FirebaseAuthContextProvider>
                <div />
            </FirebaseAuthContextProvider>
        );

        authErrorCallback(new Error("Firebase auth failed"));

        expect(consoleError).toHaveBeenCalledWith("Firebase auth listener error:", expect.any(Error));

        consoleError.mockRestore();
    });
});
