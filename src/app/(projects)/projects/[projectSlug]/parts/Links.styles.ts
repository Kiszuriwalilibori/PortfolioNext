import { SystemStyleObject, Theme } from "@mui/system";

export const projectLinkSx: SystemStyleObject<Theme> = {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    height: "48px",
    borderRadius: "4px",
    textDecoration: "none",
    transition: "background-color 150ms ease",
    "&:hover": {
        backgroundColor: "action.hover",
    },
    "& svg": {
        display: "inline-block",
        height: "1em",
        overflow: "visible",
        verticalAlign: "-0.125em",
        color: "primary.dark",
        marginRight: 1,
    },
};
