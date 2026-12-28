import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

vi.mock("@/fbase/client", () => ({
    app: {},
    auth: {
        currentUser: null,
        onAuthStateChanged: vi.fn((cb) => {
            cb(null);
            return vi.fn();
        }),
    },
    db: {},
}));

vi.mock("firebase/auth", () => ({
    getAuth: vi.fn(() => ({
        currentUser: null,
    })),
    signInWithPopup: vi.fn(),
    GoogleAuthProvider: vi.fn(),
    signOut: vi.fn(),
}));

vi.mock("firebase/app", () => ({
    initializeApp: vi.fn(() => ({})),
    getApps: vi.fn(() => []),
    getApp: vi.fn(() => ({})),
}));

