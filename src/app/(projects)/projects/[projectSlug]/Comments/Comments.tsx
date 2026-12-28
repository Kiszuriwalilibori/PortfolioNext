"use client";

import useSWR from "swr";
import { getAuth } from "firebase/auth";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

import { PublicComment, Project } from "@/types";
import { useFirebaseAuth } from "@/contexts";
import { ProjectComment } from "./ProjectComment";
import { CommentsStack } from "./Comments.style";
import LoadingIndicator from "@/components/LoadingIndicator";
import { useDelayedCondition } from "@/hooks/useDelayedCondition";
import CommentsEmptyState from "./CommentEmptyState";
import { retryButtonSx, retryStatusSx } from "./Comments.styles";

interface Props {
    projectID: Project["ID"];
    title: Project["title"];
}

type CommentsKey = [url: string, userId: string | null];

const fetcher = async ([url, userId]: CommentsKey): Promise<PublicComment[]> => {
    const currentUser = getAuth().currentUser;
    const headers: Record<string, string> = {};
    if (userId) {
        if (!currentUser || currentUser.uid !== userId) {
            throw new Error("Authentication is not ready. Please try again.");
        }

        const token = await currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, { headers });

    if (!response.ok) {
        throw new Error("Failed to fetch comments");
    }

    return response.json();
};

export default function Comments({ projectID, title }: Props) {
    const { user } = useFirebaseAuth();

    const commentsUrl = `/api/comments?projectID=${projectID}`;
    const commentsKey: CommentsKey = [commentsUrl, user?.uid ?? null];
    const { data: comments = [], error, isLoading, isValidating, mutate } = useSWR<PublicComment[]>(commentsKey, fetcher);
    const showLoading = useDelayedCondition(isLoading);

    if (error) {
        return (
            <section aria-labelledby="comments-error-heading" aria-busy={isValidating}>
                <Typography id="comments-error-heading" component="h2" variant="h6">
                    Comments
                </Typography>

                <Typography role="status" aria-live="polite" aria-atomic="true">
                    Unable to load comments for project {title}
                </Typography>

                <Button type="button" variant="contained" onClick={() => void mutate()} disabled={isValidating} sx={retryButtonSx}>
                    {isValidating ? (
                        <Typography component="span" variant="body2" role="status" aria-live="polite" aria-atomic="true" sx={retryStatusSx}>
                            Retrying...
                        </Typography>
                    ) : (
                        "Retry"
                    )}
                </Button>
            </section>
        );
    }

    if (showLoading) {
        return <LoadingIndicator prompt="Loading comments..." />;
    }

    if (!comments.length) {
        return <CommentsEmptyState />;
    }

    const sortedComments = [...comments].sort((a, b) => b.created - a.created);

    return (
        <section aria-labelledby="comments-heading">
            <h2 id="comments-heading">Comments</h2>

            <CommentsStack spacing={1} id="comments-stack" role="list">
                {sortedComments.map(comment => (
                    <div role="listitem" key={comment.ID}>
                        <ProjectComment comment={comment} projectID={projectID} projectTitle={title} />
                    </div>
                ))}
            </CommentsStack>
        </section>
    );
}
