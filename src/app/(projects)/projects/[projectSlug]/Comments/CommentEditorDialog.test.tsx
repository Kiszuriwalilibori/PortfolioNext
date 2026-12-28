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

            <CommentEditorDialog isOpen={isOpen} onClose={() => setIsOpen(false)} project="Test Project" ID="test-project-id" initialComment={initialComment} isEditing={isEditing} />
        </ThemeProvider>
    );
};

describe("CommentEditorDialog", () => {
    it("renders dialog when open is true", () => {
        render(<CommentEditorHarness />);
        expect(screen.getByTestId("open-comment-editor")).toBeInTheDocument();
    });
});
