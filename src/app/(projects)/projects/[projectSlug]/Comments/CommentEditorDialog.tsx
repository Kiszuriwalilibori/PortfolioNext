"use client";
// import Button from "@mui/material/Button";

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Box } from "@mui/material";
import Modal from "@/components/modal";
import ActionButton from "@/components/common/ActionButton/ActionButton";
import { useCommentsMutation } from "@/hooks/useCommentsMutation";
import { useComment, useMessage, useMicrophone, useSpeech } from "@/hooks";
import { MAX_COMMENT_LENGTH } from "@/models/comments/validateCommentFields";
import { Comment, Project, ModalProps } from "@/types";
import { validateAndSubmitComment } from "../AddComment/utils";
import { ButtonsStack, CharacterCounter, CommentTextField } from "./Comments.style";
import LoadingIndicator from "@/components/LoadingIndicator";
import MicrophoneButton from "./MicropohoneButton";

interface Props extends Omit<ModalProps, "title"> {
    author: Comment["author"];
    project: Project["title"];
    authorEmail: Comment["authorEmail"];
    ID: Project["ID"];
    initialComment?: Comment["content"];
    commentId?: Comment["ID"];
    isEditing?: boolean;
}

const INITIAL_COMMENT = "" as Comment["content"];

export const CommentEditorDialog = (props: Props) => {
    const { isOpen, onClose, author, authorEmail, project, ID, initialComment = INITIAL_COMMENT, commentId, isEditing = false } = props;
    const [commentError, setCommentError] = useState<string | null>(null);
    const { comment, createComment, clearComment } = useComment(initialComment);
    const { toggleListening, listening, isSpeechRecognitionSupported } = useSpeech(createComment);
    const { hasMicrophone, microphonePermission } = useMicrophone();
    const { saveComment, isSubmitting } = useCommentsMutation({
        projectID: ID,
        isEditing,
        commentId,
    });
    const showMessage = useMessage();
    const commentTextFieldRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        const frame = requestAnimationFrame(() => {
            commentTextFieldRef.current?.focus();
        });

        return () => cancelAnimationFrame(frame);
    }, [isOpen]);

    const handleError = useCallback(
        (message: string) => {
            setCommentError(message);
            showMessage.error("Error: " + message);
        },
        [showMessage]
    );

    const handleSuccess = useCallback(() => {
        showMessage.success(isEditing ? "Comment updated successfully!" : "Comment posted successfully!");
    }, [showMessage, isEditing]);

    const handleInvalidComment = useCallback(() => {
        setCommentError("Your comment was not published because it contains potentially inappropriate content.");
        showMessage.warning("Your comment was not published due to potentially toxic or abusive content.");
    }, [showMessage]);

    const handleCancel = useCallback(() => {
        createComment(isEditing ? initialComment : INITIAL_COMMENT);
        setCommentError(null);
        onClose();
    }, [createComment, isEditing, initialComment, onClose]);
    const handleSaveComment = useCallback(async () => {
        if (!comment.trim()) {
            handleError("Comment cannot be empty");
            return;
        }

        const commentData = {
            author,
            active: true,
            content: comment,
            authorEmail,
            project,
            projectID: ID,
            created: Date.now(),
        };

        try {
            await saveComment(commentData);

            handleSuccess();
            clearComment();
            onClose();
        } catch (error) {
            handleError(error instanceof Error ? error.message : "Unknown error");
        }
    }, [comment, author, authorEmail, project, ID, saveComment, clearComment, onClose, handleError, handleSuccess]);

    const handleSubmit = useCallback(() => {
        void validateAndSubmitComment(comment, handleSaveComment, handleInvalidComment, handleError);
    }, [comment, handleSaveComment, handleInvalidComment, handleError]);
    return (
        <Modal
            title={isEditing ? "Edit Comment" : "Add a Comment"}
            subtitle={"Your feedback is valuable and helps improve the content"}
            isOpen={isOpen}
            onClose={onClose}
            content={
                <>
                    <Box sx={{ minHeight: "52px" }}>
                        {commentError && (
                            <Alert severity="error" role="alert" aria-live="polite" aria-atomic="true">
                                {commentError}
                            </Alert>
                        )}
                    </Box>
                    <CommentTextField
                        inputRef={commentTextFieldRef}
                        id="comment-text-field"
                        label="Comment"
                        multiline
                        rows={8}
                        value={comment}
                        error={Boolean(commentError)}
                        helperText={commentError ?? " "}
                        aria-invalid={Boolean(commentError)}
                        slotProps={{ htmlInput: { maxLength: MAX_COMMENT_LENGTH } }}
                        onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                                event.preventDefault();
                                handleSubmit();
                            }
                        }}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                            const value = event.target.value;
                            createComment(value);
                            if (!value.trim()) {
                                setCommentError("Comment cannot be empty");
                            } else if (commentError) {
                                setCommentError(null);
                            }
                        }}
                    />
                    <CharacterCounter>
                        {comment.length}/{MAX_COMMENT_LENGTH}
                    </CharacterCounter>
                    {isSubmitting && <LoadingIndicator open centeredInParent prompt={isEditing ? "Updating..." : "Posting..."} size={80} />}
                </>
            }
            actions={
                <ButtonsStack direction="row" justifyContent="center" alignItems="center" spacing={2} id="Buttons stack">
                    <MicrophoneButton listening={listening} onClick={toggleListening} disabled={!isSpeechRecognitionSupported || !hasMicrophone || microphonePermission !== "granted"} />
                    {/* <ActionButton
                        variant="cancel"
                        icon="/icons/cancel.svg"
                        label="Cancel"
                        onClick={() => {
                            createComment(isEditing ? initialComment : "");
                            setCommentError(null);
                        }}
                        disabled={isEditing ? comment === initialComment : !comment}
                    /> */}

                    <ActionButton variant="cancel" icon="/icons/cancel.svg" label="Cancel" onClick={handleCancel} />
                    <ActionButton variant="save" icon="/icons/save.svg" label={isEditing ? "Save" : "Post"} onClick={handleSubmit} /*onClick={() => validateAndSubmitComment(comment, handleSaveComment, handleInvalidComment, handleError)}*/ disabled={comment === initialComment || isSubmitting} />
                </ButtonsStack>
            }
        />
    );
};

export default CommentEditorDialog;
// todo powinno być raczej isListening
//todo dziwnie zachowuje się modaldodawaniakomentarza kiedy zmniejszamy ekran, to jest kiedy  włączamy dolny pasek z console logiem.
// zastanowić sie czy jest sens miać handleInvalidcomment i handleerror osobno
