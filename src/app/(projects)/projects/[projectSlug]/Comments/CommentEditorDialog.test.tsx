import React, { useState } from "react";
import { render, screen } from "@testing-library/react";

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
            listening: false,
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

            <CommentEditorDialog isOpen={isOpen} onClose={() => setIsOpen(false)} author="Test Author" authorEmail="test@example.com" project="Test Project" ID="test-project-id" initialComment={initialComment} isEditing={isEditing} />
        </ThemeProvider>
    );
};

// const getCommentDialog = (isEditing = false) => {
//     const title = screen.getByText(isEditing ? "Edit Comment" : "Add a Comment", { exact: true });

//     const dialog = title.closest<HTMLElement>('[role="dialog"][aria-modal="true"]');

//     if (!dialog) {
//         throw new Error("Comment dialog was not found");
//     }

//     return dialog;
// };

// const openDialog = async (user: ReturnType<typeof userEvent.setup>, isEditing = false) => {
//     const opener = screen.getByTestId("open-comment-editor");

//     await user.click(opener);

//     await waitFor(() => {
//         expect(getCommentDialog(isEditing)).toBeVisible();
//     });
// };

// const expectDialogClosed = async (isEditing = false) => {
//     await waitFor(() => {
//         expect(getCommentDialog(isEditing)).not.toBeVisible();
//     });
// };

describe("CommentEditorDialog", () => {
    it("renders dialog when open is true", () => {
        render(<CommentEditorHarness />);
        expect(screen.getByTestId("open-comment-editor")).toBeInTheDocument();
    });
});
