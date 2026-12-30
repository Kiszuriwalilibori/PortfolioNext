/*
 * Testy sprawdzają:
 * - właściciel komentarza może modyfikować swój komentarz (brak rzucenia błędu dla zgodnych UID),
 * - inny użytkownik jest odrzucany (wyrzucenie błędu dla niezgodnych UID),
 * - starszy komentarz bez właściciela jest odrzucany (wyrzucenie błędu dla undefined UID).
 */
import { describe, it, expect } from "vitest";
import { verifyCommentOwnershipByUid } from "./verifyCommentOwnerhipByUid";

describe("verifyCommentOwnershipByUid", () => {
    it("allows the owner to modify their comment", () => {
        expect(() => verifyCommentOwnershipByUid("user-A", "user-A")).not.toThrow();
    });

    it("rejects a different user", () => {
        expect(() => verifyCommentOwnershipByUid("user-A", "user-B")).toThrow();
    });

    it("rejects a legacy comment without an owner", () => {
        expect(() => verifyCommentOwnershipByUid(undefined, "user-B")).toThrow();
    });
});
