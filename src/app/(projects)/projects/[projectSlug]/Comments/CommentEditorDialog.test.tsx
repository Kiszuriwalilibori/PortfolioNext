/*
 * Testy sprawdzają:
 * - wyrenderowanie dialogu po otwarciu,
 * - zamknięcie dialogu po kliknięciu Cancel,
 * - przywrócenie początkowego komentarza przy anulowaniu edycji,
 * - zamknięcie dialogu po naciśnięciu Escape,
 * - zamknięcie dialogu po kliknięciu przycisku Close,
 * - przywrócenie fokusu na przycisk otwierający po zamknięciu.
 */
import React, { useState } from "react";
import { render, screen, waitFor, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import CommentEditorDialog from "./CommentEditorDialog";
import { ThemeProvider } from "@mui/material";
import theme from "@/themes/theme";
import { describe, it, expect, vi } from "vitest";

vi.mock("@/hooks", async importOriginal => {
    const actual = await importOriginal<typeof import("@/hooks")>();

    return {
        ...actual,
        useMessage: vi.fn(() => ({
            info: vi.fn(),
            success: vi.fn(),
            warning: vi.fn(),
            error: vi.fn(),
        })),
        useMicrophone: vi.fn(() => ({
            hasMicrophone: false,
            microphonePermission: "denied",
        })),
        useSpeech: vi.fn(() => ({
            toggleListening: vi.fn(),
            isListening: false,
            isSpeechRecognitionSupported: false,
        })),
    };
});

vi.mock("@/hooks/useCommentsMutation", () => ({
    useCommentsMutation: vi.fn(() => ({
        saveComment: vi.fn(),
        isSubmitting: false,
    })),
}));

interface TestHarnessProps {
    initialComment?: string;
    isEditing?: boolean;
}

const CommentEditorHarness = ({ initialComment = "", isEditing = false }: TestHarnessProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <ThemeProvider theme={theme}>
            <button type="button" onClick={() => setIsOpen(true)} data-testid="open-comment-editor">
                Open comment editor
            </button>

            <CommentEditorDialog isOpen={isOpen} onClose={() => setIsOpen(false)} project="Test Project" ID="test-project-id" initialComment={initialComment} isEditing={isEditing} />
        </ThemeProvider>
    );
};

describe("CommentEditorDialog", () => {
    it("renders dialog when opened", async () => {
        const user = userEvent.setup();

        render(<CommentEditorHarness />);

        await user.click(screen.getByTestId("open-comment-editor"));

        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("closes dialog when Cancel is clicked", async () => {
        const user = userEvent.setup();

        render(<CommentEditorHarness />);

        await user.click(screen.getByTestId("open-comment-editor"));

        const dialog = screen.getByRole("dialog");

        await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("restores the initial comment when cancelling an edit", async () => {
        const user = userEvent.setup();
        const initialComment = "Original comment";

        render(<CommentEditorHarness initialComment={initialComment} isEditing />);

        await user.click(screen.getByTestId("open-comment-editor"));

        const dialog = screen.getByRole("dialog");
        const textarea = within(dialog).getByRole("textbox");

        fireEvent.change(textarea, {
            target: { value: "Modified comment" },
        });

        await user.click(within(dialog).getByRole("button", { name: "Cancel" }));

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });

        await user.click(screen.getByTestId("open-comment-editor"));

        expect(within(screen.getByRole("dialog")).getByRole("textbox")).toHaveValue(initialComment);
    });

    it("closes dialog when Escape is pressed", async () => {
        const user = userEvent.setup();

        render(<CommentEditorHarness />);

        await user.click(screen.getByTestId("open-comment-editor"));

        expect(screen.getByRole("dialog")).toBeInTheDocument();

        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("closes dialog when the Close button is clicked", async () => {
        const user = userEvent.setup();

        render(<CommentEditorHarness />);

        await user.click(screen.getByTestId("open-comment-editor"));

        const dialog = screen.getByRole("dialog");

        await user.click(
            within(dialog).getByRole("button", {
                name: "Close dialog",
            })
        );

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        });
    });

    it("restores focus to the trigger button after closing", async () => {
        const user = userEvent.setup();

        render(<CommentEditorHarness />);

        const trigger = screen.getByTestId("open-comment-editor");

        await user.click(trigger);

        expect(screen.getByRole("dialog")).toBeInTheDocument();

        await user.keyboard("{Escape}");

        await waitFor(() => {
            expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
            expect(trigger).toHaveFocus();
        });
    });
});
