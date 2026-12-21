"use client";

import { SnackbarProvider } from "notistack";
import { ReactNode, useEffect, useRef } from "react";

interface SnackbarProviderWrapperProps {
    children: ReactNode;
}
const MAX_VISIBLE_SNACKBARS = 3;
const SNACKBAR_AUTO_HIDE_DURATION_MS = 3000;

export default function SnackbarProviderWrapper({ children }: SnackbarProviderWrapperProps) {
    const containerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        containerRef.current = document.getElementById("snackbar-container");
    }, []);

    const domRoot = containerRef.current ?? undefined;

    return (
        <SnackbarProvider
            maxSnack={MAX_VISIBLE_SNACKBARS}
            autoHideDuration={SNACKBAR_AUTO_HIDE_DURATION_MS}
            anchorOrigin={{
                vertical: "top",
                horizontal: "center",
            }}
            domRoot={domRoot}
        >
            {children}
        </SnackbarProvider>
    );
}
