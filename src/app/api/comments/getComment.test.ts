/*
 * Testy sprawdzają:
 * - status odpowiedzi 200 dla anonimowego użytkownika,
 * - brak pola authorEmail w commentrze zwracanym anonimu,
 * - brak pola userId w komentarzu zwracanym anonimu,
 * - isOwner ustawione na false dla użytkownika anonimowego,
 * - brak wywołania verifyUserToken przy żądaniu bez nagłówka Authorization,
 * - status odpowiedzi 200 dla zalogowanego właściciela komentarza,
 * - isOwner ustawione na true dla zalogowanego właściciela komentarza,
 * - brak pola authorEmail w komentarzu zwracanym zalogowanemu właścicielowi,
 * - brak pola userId w komentarzu zwracanym zalogowanemu właścicielowi,
 * - status odpowiedzi 200 dla zalogowanego użytkownika innego niż właściciel,
 * - isOwner ustawione na false dla komentarza innego użytkownika.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockGet, mockVerifyUserToken } = vi.hoisted(() => ({
    mockGet: vi.fn(),
    mockVerifyUserToken: vi.fn(),
}));

vi.mock("@/fbase/admin", () => ({
    adminDb: {
        collection: vi.fn(() => ({
            where: vi.fn(() => ({
                get: mockGet,
            })),
        })),
    },
}));

vi.mock("@/models/comments", () => ({
    CommentsUtils: {
        verifyUserToken: mockVerifyUserToken,
        handleApiError: (error: unknown) => {
            const message = error instanceof Error ? error.message : "Unknown error";
            return Response.json({ error: message }, { status: 500 });
        },
    },
}));

import { getComment } from "./getComment";

describe("GET /api/comments", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockGet.mockResolvedValue({
            docs: [
                {
                    id: "comment-A",
                    data: () => ({
                        author: "Piotr",
                        authorEmail: "private@example.com",
                        userId: "user-A",
                        content: "Test comment",
                        created: 123456,
                        project: "Test project",
                        projectID: "project-1",
                        parent: null,
                        active: true,
                    }),
                },
            ],
        });
    });

    it("does not expose private fields to anonymous users", async () => {
        const request = new NextRequest("http://localhost/api/comments?projectID=project-1");

        const response = await getComment(request);
        const [comment] = await response.json();

        expect(response.status).toBe(200);
        expect(comment).not.toHaveProperty("authorEmail");
        expect(comment).not.toHaveProperty("userId");
        expect(comment.isOwner).toBe(false);
        expect(mockVerifyUserToken).not.toHaveBeenCalled();
    });

    it("marks the authenticated owner correctly", async () => {
        mockVerifyUserToken.mockResolvedValue({ uid: "user-A" });

        const request = new NextRequest("http://localhost/api/comments?projectID=project-1", {
            headers: { Authorization: "Bearer valid-token" },
        });

        const response = await getComment(request);
        const [comment] = await response.json();

        expect(response.status).toBe(200);
        expect(comment.isOwner).toBe(true);
        expect(comment).not.toHaveProperty("authorEmail");
        expect(comment).not.toHaveProperty("userId");
    });

    it("does not mark another user's comment as owned", async () => {
        mockVerifyUserToken.mockResolvedValue({ uid: "user-B" });

        const request = new NextRequest("http://localhost/api/comments?projectID=project-1", {
            headers: { Authorization: "Bearer valid-token" },
        });

        const response = await getComment(request);
        const [comment] = await response.json();

        expect(response.status).toBe(200);
        expect(comment.isOwner).toBe(false);
    });
});
