/*
 * Testy sprawdzają:
 * - status odpowiedzi 403 przy próbie edycji komentarza przez użytkownika niebędącego właścicielem,
 * - brak wywołania aktualizacji dokumentu (mockUpdate) przy odrzuconej edycji,
 * - brak wywołania rewalidacji ścieżki projektu (mockRevalidate) przy odrzuconej edycji.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockGet, mockUpdate, mockVerifyUserToken, mockRevalidate } = vi.hoisted(() => ({
    mockGet: vi.fn(),
    mockUpdate: vi.fn(),
    mockVerifyUserToken: vi.fn(),
    mockRevalidate: vi.fn(),
}));

vi.mock("@/fbase/admin", () => ({
    adminDb: {
        collection: vi.fn(() => ({
            doc: vi.fn(() => ({
                get: mockGet,
                update: mockUpdate,
            })),
        })),
    },
}));

vi.mock("@/models/comments", () => ({
    CommentsUtils: {
        verifyUserToken: mockVerifyUserToken,
        validateCommentFields: vi.fn(),
        verifyCommentOwnershipByUid: (commentUserId: string | undefined, currentUserId: string) => {
            if (!commentUserId || commentUserId !== currentUserId) {
                throw new Error("Forbidden");
            }
        },
        revalidateProjectPath: mockRevalidate,
        handleApiError: (error: unknown) => {
            const message = error instanceof Error ? error.message : "Unknown error";

            if (message.includes("Forbidden")) {
                return Response.json({ error: message }, { status: 403 });
            }

            return Response.json({ error: message }, { status: 500 });
        },
    },
}));

import { updateComment } from "./updateComment";

describe("PATCH /api/comments", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockVerifyUserToken.mockResolvedValue({ uid: "user-B" });

        mockGet.mockResolvedValue({
            exists: true,
            data: () => ({ userId: "user-A" }),
        });
    });

    it("rejects editing when the authenticated user is not the owner", async () => {
        const request = new NextRequest("http://localhost/api/comments", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                ID: "comment-A",
                projectID: "project-1",
                content: "Modified comment",
            }),
        });

        const response = await updateComment(request);

        expect(response.status).toBe(403);
        expect(mockUpdate).not.toHaveBeenCalled();
        expect(mockRevalidate).not.toHaveBeenCalled();
    });
});
