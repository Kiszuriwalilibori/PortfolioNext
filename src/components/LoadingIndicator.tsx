"use client";

import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";

import { backdropSx, boxSx, circularProgressSx, paperSx, typographySx } from "./LoadingIndicator.styles";

type LoadingIndicatorProps = {
    open?: boolean;
    prompt?: string;
    size?: number;
    centeredInParent?: boolean;
};

const SPINNER_ANIMATION_DURATION = "1.4s";

export default function LoadingIndicator({ open = true, prompt = "Loading...", size = 120, centeredInParent = false }: LoadingIndicatorProps) {
    const theme = useTheme();

    return (
        <Backdrop
            open={open}
            sx={backdropSx(centeredInParent, theme.zIndex.modal)}
            // a11y
            tabIndex={-1}
        >
            <Box
                role="status"
                aria-live="polite"
                aria-busy={open}
                aria-label={prompt}
                sx={boxSx(size)}
            >
                {/* Kolorowy spinner – dekoracyjny */}
                <CircularProgress
                    size={size}
                    thickness={3}
                    aria-hidden="true"
                    sx={circularProgressSx(SPINNER_ANIMATION_DURATION)}
                />

                {/* Szkliste wnętrze */}
                <Paper
                    elevation={0}
                    aria-hidden="true"
                    sx={paperSx(size)}
                >
                    <Typography
                        variant="caption"
                        sx={typographySx}
                    >
                        {prompt}
                    </Typography>
                </Paper>

                {/* SVG gradient */}
                <svg width="0" height="0" aria-hidden="true" focusable="false">
                    <defs>
                        <linearGradient id="mui-spinner-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#00E5FF" />
                            <stop offset="25%" stopColor="#7C4DFF" />
                            <stop offset="50%" stopColor="#FF4081" />
                            <stop offset="75%" stopColor="#FF9100" />
                            <stop offset="100%" stopColor="#00E676" />
                        </linearGradient>
                    </defs>
                </svg>
            </Box>
        </Backdrop>
    );
}

