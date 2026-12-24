import { SystemStyleObject, Theme } from "@mui/system";

import { design } from "@/themes/design";

export const skipLinkStyles: SystemStyleObject<Theme> = {
    position: "fixed",
    top: 2,
    left: 2,
    zIndex: "tooltip",

    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",

    minHeight: 48,
    px: 2,
    py: 1,

    bgcolor: "secondary.main",
    color: "secondary.contrastText",

    border: 1,
    borderColor: "secondary.dark",
    borderRadius: 0,
    boxShadow: 2,

    font: "inherit",
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: 1.5,
    textDecoration: "none",

    transform: "translateY(calc(-100% - 16px))",
    transition: "transform 150ms ease-in-out",

    "&:hover": {
        bgcolor: "secondary.light",
        textDecoration: "underline",
    },

    "&:focus-visible": {
        transform: "translateY(0)",
        outline: `3px solid ${design.focusColor}`,
        outlineOffset: "3px",
    },

    "@media (prefers-reduced-motion: reduce)": {
        transition: "none",
    },
};
