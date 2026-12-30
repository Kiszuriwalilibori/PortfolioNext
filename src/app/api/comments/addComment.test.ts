/*
 * Testy sprawdzają:
 * - użycie tożsamości autora z zweryfikowanego tokenu, a nie z ciała żądania,
 * - odrzucenie żądania bez ważnego tokenu,
 * - odrzucenie tokenu bez adresu e-mail.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockVerifyUserToken, mockValidateCommentFields, mockHasRecentComment, mockAdd, mockRevalidate } = vi.hoisted(() => ({
    mockVerifyUserToken: vi.fn(),
    mockValidateCommentFields: vi.fn(),
    mockHasRecentComment: vi.fn(),
    mockAdd: vi.fn(),
    mockRevalidate: vi.fn(),
}));

vi.mock("@/fbase/admin", () => ({
    adminDb: {
        collection: vi.fn(() => ({
            add: mockAdd,
        })),
    },
}));

vi.mock("@/fbase/firestore", () => ({
    default: {},
}));

vi.mock("@/models/comments", () => ({
    CommentsUtils: {
        verifyUserToken: mockVerifyUserToken,
        validateCommentFields: mockValidateCommentFields,
        hasRecentComment: mockHasRecentComment,
        revalidateProjectPath: mockRevalidate,
        ERROR_MESSAGES: {
            USER_EMAIL_REQUIRED: "User email is required",
            NO_TOKEN_PROVIDED: "No token provided",
        },
        handleApiError: (error: unknown) => {
            const message = error instanceof Error ? error.message : "Unknown error";

            const status = message === "No token provided" || message === "User email is required" ? 401 : 500;

            return Response.json({ error: message }, { status });
        },
    },
}));

import { addComment } from "./addComment";

describe("POST /api/comments", () => {
    const commentPayload = {
        content: "Test comment",
        project: "Test project",
        projectID: "project-1",
        active: true,
        author: "Attacker",
        authorEmail: "attacker@example.com",
        userId: "attacker-id",
    };

    beforeEach(() => {
        vi.clearAllMocks();

        mockVerifyUserToken.mockResolvedValue({
            uid: "user-A",
            email: "user-a@example.com",
            name: "User A",
        });

        mockAdd.mockResolvedValue({ id: "new-comment-id" });
        mockHasRecentComment.mockResolvedValue(undefined);
    });

    it("uses author identity from the verified token, not from the request body", async () => {
        const request = new NextRequest("http://localhost/api/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(commentPayload),
        });

        const response = await addComment(request);

        expect(response.status).toBe(200);

        const savedComment = mockAdd.mock.calls[0][0];

        expect(savedComment.author).toBe("User A");
        expect(savedComment.authorEmail).toBe("user-a@example.com");
        expect(savedComment.userId).toBe("user-A");

        expect(savedComment.author).not.toBe("Attacker");
        expect(savedComment.authorEmail).not.toBe("attacker@example.com");
        expect(savedComment.userId).not.toBe("attacker-id");

        expect(mockHasRecentComment).toHaveBeenCalledWith({}, "project-1", "user-a@example.com");

        expect(mockRevalidate).toHaveBeenCalledWith("project-1");
    });

    it("rejects a request without a valid token", async () => {
        mockVerifyUserToken.mockRejectedValue(new Error("No token provided"));

        const request = new NextRequest("http://localhost/api/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(commentPayload),
        });

        const response = await addComment(request);

        expect(response.status).toBe(401);
        expect(mockAdd).not.toHaveBeenCalled();
        expect(mockRevalidate).not.toHaveBeenCalled();
    });

    it("rejects a token without an email address", async () => {
        mockVerifyUserToken.mockResolvedValue({
            uid: "user-A",
            name: "User A",
        });

        const request = new NextRequest("http://localhost/api/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(commentPayload),
        });

        const response = await addComment(request);

        expect(response.status).toBe(401);
        expect(mockAdd).not.toHaveBeenCalled();
        expect(mockHasRecentComment).not.toHaveBeenCalled();
    });
});
