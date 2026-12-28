import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/fbase/admin";
import { CommentsUtils } from "@/models/comments";

export async function getComment(request: NextRequest) {
    try {
        const projectID = request.nextUrl.searchParams.get("projectID");

        if (!projectID) {
            return NextResponse.json({ error: "Missing projectID parameter" }, { status: 400 });
        }

        let currentUserId: string | undefined;

        const authorization = request.headers.get("authorization");

        if (authorization) {
            const decodedToken = await CommentsUtils.verifyUserToken(request);
            currentUserId = decodedToken.uid;
        }

        const snapshot = await adminDb.collection("comments").where("projectID", "==", projectID).get();

        const comments = snapshot.docs.map(doc => {
            const data = doc.data();

            return {
                ID: doc.id,
                author: data.author,
                content: data.content,
                created: data.created,
                project: data.project,
                projectID: data.projectID,
                parent: data.parent,
                active: data.active,
                isOwner: Boolean(currentUserId && data.userId === currentUserId),
            };
        });

        return NextResponse.json(comments);
    } catch (error: unknown) {
        return CommentsUtils.handleApiError(error);
    }
}
