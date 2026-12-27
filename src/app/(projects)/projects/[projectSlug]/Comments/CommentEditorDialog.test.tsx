/**
 * Zakres testów:
 * - zamykanie formularza po anulowaniu;
 * - odrzucanie niezapisanych zmian w nowym komentarzu;
 * - przywracanie pierwotnej treści podczas edycji po anulowaniu;
 * - możliwość anulowania również pustego formularza;
 * - zamykanie formularza klawiszem Escape;
 * - przywracanie fokusu do przycisku otwierającego po zamknięciu formularza.
 */
import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import CommentEditorDialog from "./CommentEditorDialog";

import { ThemeProvider } from "@mui/material";
import theme from "@/themes/theme";

jest.mock("@/hooks", () => ({
    useComment: jest.requireActual("@/hooks/useComment").useComment,
    useMessage: jest.fn(() => ({
        info: jest.fn(),
        success: jest.fn(),
        warning: jest.fn(),
        error: jest.fn(),
    })),
    useMicrophone: jest.fn(() => ({
        hasMicrophone: false,
        microphonePermission: "denied",
    })),
    useSpeech: jest.fn(() => ({
        toggleListening: jest.fn(),
        listening: false,
        isSpeechRecognitionSupported: false,
    })),
}));

jest.mock("@/hooks/useCommentsMutation", () => ({
    useCommentsMutation: jest.fn(() => ({
        saveComment: jest.fn(),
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

            <CommentEditorDialog isOpen={isOpen} onClose={() => setIsOpen(false)} author="Test Author" authorEmail="test@example.com" project="Test Project" ID="test-project-id" initialComment={initialComment} isEditing={isEditing} />
        </ThemeProvider>
    );
};

const getCommentDialog = (isEditing = false) => {
    const title = screen.getByText(isEditing ? "Edit Comment" : "Add a Comment", { exact: true });

    const dialog = title.closest<HTMLElement>('[role="dialog"][aria-modal="true"]');

    if (!dialog) {
        throw new Error("Comment dialog was not found");
    }

    return dialog;
};

const openDialog = async (user: ReturnType<typeof userEvent.setup>, isEditing = false) => {
    const opener = screen.getByTestId("open-comment-editor");

    await user.click(opener);

    await waitFor(() => {
        expect(getCommentDialog(isEditing)).toBeVisible();
    });
};

const expectDialogClosed = async (isEditing = false) => {
    await waitFor(() => {
        expect(getCommentDialog(isEditing)).not.toBeVisible();
    });
};

describe("CommentEditorDialog", () => {
    describe("Cancel action", () => {
        it("clears a new comment when cancelled and reopened", async () => {
            const user = userEvent.setup();

            render(<CommentEditorHarness />);

            await openDialog(user);

            const textarea = screen.getByRole("textbox", {
                name: "Comment",
            });

            await user.type(textarea, "New comment");

            expect(textarea).toHaveValue("New comment");

            await user.click(screen.getByRole("button", { name: "Cancel" }));

            await expectDialogClosed();

            await openDialog(user);

            expect(screen.getByRole("textbox", { name: "Comment" })).toHaveValue("");
        });

        it("restores the original comment when editing is cancelled", async () => {
            const user = userEvent.setup();
            const originalComment = "Original comment";

            render(<CommentEditorHarness initialComment={originalComment} isEditing />);

            await openDialog(user, true);

            const textarea = screen.getByRole("textbox", {
                name: "Comment",
            });

            expect(textarea).toHaveValue(originalComment);

            await user.clear(textarea);
            await user.type(textarea, "Modified comment");

            expect(textarea).toHaveValue("Modified comment");

            await user.click(screen.getByRole("button", { name: "Cancel" }));

            await expectDialogClosed(true);

            await openDialog(user, true);

            expect(screen.getByRole("textbox", { name: "Comment" })).toHaveValue(originalComment);
        });

        it("allows cancelling an empty comment", async () => {
            const user = userEvent.setup();

            render(<CommentEditorHarness />);

            await openDialog(user);

            const cancelButton = screen.getByRole("button", {
                name: "Cancel",
            });

            expect(cancelButton).toBeEnabled();

            await user.click(cancelButton);

            await expectDialogClosed();
        });
    });

    describe("Keyboard interaction", () => {
        it("closes the dialog when Escape is pressed", async () => {
            const user = userEvent.setup();

            render(<CommentEditorHarness />);

            await openDialog(user);

            await user.keyboard("{Escape}");

            await expectDialogClosed();
        });
    });

    describe("Focus management", () => {
        it("restores focus to the opener after cancelling", async () => {
            const user = userEvent.setup();

            render(<CommentEditorHarness />);

            const opener = screen.getByTestId("open-comment-editor");

            await openDialog(user);

            await user.click(screen.getByRole("button", { name: "Cancel" }));

            await expectDialogClosed();

            await waitFor(() => {
                expect(opener).toHaveFocus();
            });
        });

        it("restores focus to the opener after pressing Escape", async () => {
            const user = userEvent.setup();

            render(<CommentEditorHarness />);

            const opener = screen.getByRole("button", {
                name: "Open comment editor",
            });

            await openDialog(user);

            await user.keyboard("{Escape}");

            await expectDialogClosed();

            await waitFor(() => {
                expect(opener).toHaveFocus();
            });
        });
    });
});
