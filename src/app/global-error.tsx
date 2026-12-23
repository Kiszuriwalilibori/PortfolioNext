"use client";

import { useEffect } from "react";

interface GlobalErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
    useEffect(() => {
        console.error("Global application error:", {
            message: error.message,
            digest: error.digest,
            error,
        });
    }, [error]);

    return (
        <html lang="en">
            <body
                style={{
                    margin: 0,
                    minHeight: "100vh",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "24px",
                    boxSizing: "border-box",
                    color: "#171717",
                    fontFamily: "Arial, Helvetica, sans-serif",
                    textAlign: "center",
                }}
            >
                <main
                    role="alert"
                    style={{
                        width: "100%",
                        maxWidth: "520px",
                        backgroundColor: "#ffffff",
                    }}
                >
                    <div style={{ backgroundColor: "#ffffff" }}>
                        <p
                            style={{
                                margin: "0 0 16px",
                                fontSize: "64px",
                                fontWeight: 700,
                                lineHeight: 1,
                            }}
                        >
                            500
                        </p>

                        <h1
                            style={{
                                margin: "0 0 16px",
                                fontSize: "24px",
                            }}
                        >
                            A Critical Error Occurred
                        </h1>

                        <p
                            style={{
                                margin: "0 0 24px",
                                color: "#666666",
                                lineHeight: 1.6,
                            }}
                        >
                            The application encountered a critical error and cannot display this page. Please try again.
                        </p>

                        {error.digest && (
                            <p
                                style={{
                                    margin: "0 0 24px",
                                    color: "#666666",
                                    fontSize: "12px",
                                }}
                            >
                                Error ID: {error.digest}
                            </p>
                        )}

                        <button
                            onClick={reset}
                            style={{
                                padding: "12px 24px",
                                border: 0,
                                borderRadius: "4px",
                                backgroundColor: "#d3101c",
                                color: "#ffffff",
                                fontSize: "14px",
                                fontWeight: 600,
                                cursor: "pointer",
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </main>
            </body>
        </html>
    );
}
