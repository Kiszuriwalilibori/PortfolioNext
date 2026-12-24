"use client";
import Link from "next/link";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

import { NotFoundActions, NotFoundContent, notFoundStyles } from "./not-found.styles";

export default function NotFound() {
    return (
        <Box component="main" id="main-content" tabIndex={-1} sx={notFoundStyles.page}>
            <NotFoundContent>
                <Typography component="p" sx={notFoundStyles.code}>
                    404
                </Typography>

                <Typography component="h1" variant="h5">
                    Page Not Found
                </Typography>

                <Typography color="text.secondary">The page you&apos;re looking for doesn&apos;t exist or may have been moved.</Typography>

                <NotFoundActions>
                    <Button component={Link} href="/" variant="contained">
                        Back to Home
                    </Button>
                </NotFoundActions>
            </NotFoundContent>
        </Box>
    );
}
