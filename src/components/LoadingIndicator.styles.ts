import { SxProps, Theme } from "@mui/material/styles";

export const backdropSx = (centeredInParent: boolean, zIndex: number): SxProps<Theme> => ({
    position: centeredInParent ? "absolute" : "fixed",
    inset: 0,
    zIndex: zIndex + 999,
    backgroundColor: "transparent",
});

export const boxSx = (size: number): SxProps<Theme> => ({
    position: "relative",
    width: size,
    height: size,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
});

export const circularProgressSx = (duration: string): SxProps<Theme> => ({
    position: "absolute",
    color: "transparent",
    animationDuration: duration,
    "& .MuiCircularProgress-circle": {
        strokeLinecap: "round",
        stroke: "url(#mui-spinner-gradient)",
    },
});

export const paperSx = (size: number): SxProps<Theme> => ({
    width: size * 0.82,
    height: size * 0.82,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    px: 2,
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.2)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    boxShadow: `
        inset 0 1px 1px rgba(255,255,255,0.22),
        0 8px 24px rgba(0,0,0,0.18)
    `,
});

export const typographySx: SxProps<Theme> = {
    color: "#111",
    fontWeight: 600,
    lineHeight: 1.3,
    letterSpacing: 0.3,
    textShadow: "0 1px 1px rgba(255,255,255,0.35)",
};
