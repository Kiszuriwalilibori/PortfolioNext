/*
 * Testy sprawdzają:
 * - otwarcie dialogu komentarza dla zalogowanego użytkownika,
 * - wywołanie requestLogin dla gościa,
 * - wyświetlenie komunikatu błędu logowania przy nieudanej autoryzacji.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddCommentButton from "./AddCommentButton";
import { useFirebaseAuth } from "@/contexts";
import { useMessage } from "@/hooks";
import { requestLogin } from "@/fbase/auth";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/contexts", () => ({
    useFirebaseAuth: vi.fn(),
}));

vi.mock("@/hooks", async importOriginal => {
    const actual = await importOriginal<typeof import("@/hooks")>();
    return {
        ...actual,
        useMessage: vi.fn(),
    };
});

vi.mock("@/fbase/auth", () => ({
    requestLogin: vi.fn(),
}));

vi.mock("./CommentEditorDialog", () => ({
    CommentEditorDialog: ({ onClose }: { onClose: () => void }) => (
        <div data-testid="comment-dialog">
            <span>Comment dialog</span>
            <button onClick={onClose}>Close</button>
        </div>
    ),
}));

describe("AddCommentButton", () => {
    const props = {
        title: "Test project",
        ID: "project-id",
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("opens comment dialog for logged user", async () => {
        vi.mocked(useFirebaseAuth).mockReturnValue({
            user: {
                displayName: "John",
                email: "john@test.com",
                uid: "123",
            },
            isLogged: true,
        } as unknown as ReturnType<typeof useFirebaseAuth>);

        vi.mocked(useMessage).mockReturnValue({
            info: vi.fn(),
            success: vi.fn(),
            warning: vi.fn(),
            error: vi.fn(),
        } as unknown as ReturnType<typeof useMessage>);

        const user = userEvent.setup();

        render(<AddCommentButton {...props} />);

        await user.click(
            screen.getByRole("button", {
                name: /leave a comment/i,
            })
        );

        expect(screen.getByTestId("comment-dialog")).toBeInTheDocument();
    });

    it("calls requestLogin for guest user", async () => {
        vi.mocked(useFirebaseAuth).mockReturnValue({
            user: undefined,
            isLogged: false,
        } as unknown as ReturnType<typeof useFirebaseAuth>);

        vi.mocked(useMessage).mockReturnValue({
            info: vi.fn(),
            success: vi.fn(),
            warning: vi.fn(),
            error: vi.fn(),
        } as unknown as ReturnType<typeof useMessage>);

        const user = userEvent.setup();

        render(<AddCommentButton {...props} />);

        await user.click(
            screen.getByRole("button", {
                name: /leave a comment/i,
            })
        );

        expect(vi.mocked(requestLogin)).toHaveBeenCalledTimes(1);
    });

    it("shows login error message when authentication fails", async () => {
        const errorMock = vi.fn();

        vi.mocked(useFirebaseAuth).mockReturnValue({
            user: undefined,
            isLogged: false,
        } as unknown as ReturnType<typeof useFirebaseAuth>);

        vi.mocked(useMessage).mockReturnValue({
            info: vi.fn(),
            success: vi.fn(),
            warning: vi.fn(),
            error: errorMock,
        } as unknown as ReturnType<typeof useMessage>);

        vi.mocked(requestLogin).mockImplementation((_success: () => void, error: (message: string) => void) => {
            error("Authentication failed");
        });

        const user = userEvent.setup();

        render(<AddCommentButton {...props} />);

        await user.click(
            screen.getByRole("button", {
                name: /leave a comment/i,
            })
        );

        expect(errorMock).toHaveBeenCalledWith("Login failed: Authentication failed");
    });
});
