/*
 * Testy sprawdzają:
 * - status odpowiedzi 403 przy próbie usunięcia komentarza przez użytkownika niebędącego właścicielem,
 * - brak wywołania usunięcia dokumentu (mockDelete) przy odrzuconym usunięciu,
 * - brak wywołania rewalidacji ścieżki projektu (mockRevalidate) przy odrzuconym usunięciu.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockGet, mockDelete, mockVerifyUserToken, mockRevalidate } = vi.hoisted(() => ({
    mockGet: vi.fn(),
    mockDelete: vi.fn(),
    mockVerifyUserToken: vi.fn(),
    mockRevalidate: vi.fn(),
}));

vi.mock("@/fbase/admin", () => ({
    adminDb: {
        collection: vi.fn(() => ({
            doc: vi.fn(() => ({
                get: mockGet,
                delete: mockDelete,
            })),
        })),
    },
}));

vi.mock("@/models/comments", () => ({
    CommentsUtils: {
        verifyUserToken: mockVerifyUserToken,
        verifyCommentOwnershipByUid: (commentUserId: string | undefined, currentUserId: string) => {
            if (!commentUserId || commentUserId !== currentUserId) {
                throw new Error("Forbidden");
            }
        },
        revalidateProjectPath: mockRevalidate,
        ERROR_MESSAGES: {
            MISSING_REQUIRED_FIELDS: "Missing required fields",
            COMMENT_NOT_FOUND: "Comment not found",
            FORBIDDEN_GENERAL: "Forbidden",
            FORBIDDEN_MODIFY_ONLY_OWN: "You can only",
        },
        handleApiError: (error: unknown) => {
            const message = error instanceof Error ? error.message : "Unknown error";

            if (message.includes("Forbidden")) {
                return Response.json({ error: message }, { status: 403 });
            }

            return Response.json({ error: message }, { status: 500 });
        },
    },
}));

import { deleteComment } from "./deleteComment";

describe("DELETE /api/comments", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockVerifyUserToken.mockResolvedValue({ uid: "user-B" });

        mockGet.mockResolvedValue({
            exists: true,
            data: () => ({ userId: "user-A" }),
        });
    });

    it("rejects deletion when the authenticated user is not the owner", async () => {
        const request = new NextRequest("http://localhost/api/comments", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                commentId: "comment-A",
                projectID: "project-1",
            }),
        });

        const response = await deleteComment(request);

        expect(response.status).toBe(403);
        expect(mockDelete).not.toHaveBeenCalled();
        expect(mockRevalidate).not.toHaveBeenCalled();
    });
});
