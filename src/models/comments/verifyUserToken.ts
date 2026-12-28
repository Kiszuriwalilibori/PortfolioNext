import { getAuth } from "firebase-admin/auth";
import { getFirebaseAdminApp } from "@/fbase/admin-config";
import { NextRequest } from "next/server";
import { ERROR_MESSAGES } from "./errorConstants";

/**
 * Verifies the user token from the request headers
 * @param request - The NextRequest object
 * @returns {Promise<any>} - Returns the decoded token
 * @throws {Error} - Throws error if token is invalid or missing
 */
export async function verifyUserToken(request: NextRequest) {
    const auth = getAuth(getFirebaseAdminApp());
    const authorization = request.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
        throw new Error(ERROR_MESSAGES.NO_TOKEN_PROVIDED);
    }

    try {
        return await auth.verifyIdToken(token, true);
    } catch (error) {
        if (error instanceof Error && error.message.includes("auth/id-token-expired")) {
            throw new Error(ERROR_MESSAGES.TOKEN_EXPIRED);
        }

        if (error instanceof Error && error.message.includes("auth/id-token-revoked")) {
            throw new Error(ERROR_MESSAGES.TOKEN_REVOKED);
        }

        throw new Error(ERROR_MESSAGES.INVALID_TOKEN);
    }
}
