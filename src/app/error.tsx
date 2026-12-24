"use client";

import { useEffect } from "react";
import Link from "next/link";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { ErrorActions, ErrorContent, errorStyles } from "@/app/error.styles";

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
    useEffect(() => {
        console.error("Application error:", {
            message: error.message,
            digest: error.digest,
            error,
        });
    }, [error]);

    return (
        <Box component="main" id="main-content" tabIndex={-1} role="alert" sx={errorStyles.page}>
            <ErrorContent>
                <Typography component="p" sx={errorStyles.code}>
                    500
                </Typography>

                <Typography component="h1" variant="h5">
                    Something Went Wrong
                </Typography>

                <Typography color="text.secondary">An unexpected error occurred. Please try again or return to the home page.</Typography>

                {error.digest && (
                    <Typography variant="caption" color="text.secondary">
                        Error ID: {error.digest}
                    </Typography>
                )}

                <ErrorActions>
                    <Button variant="contained" onClick={reset}>
                        Try Again
                    </Button>

                    <Button component={Link} href="/" variant="outlined">
                        Back to Home
                    </Button>
                </ErrorActions>
            </ErrorContent>
        </Box>
    );
}
