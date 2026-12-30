import theme from "@/themes";
import { SxProps, Theme } from "@mui/material/styles";

export const dialogPaperSx: SxProps<Theme> = {
    minWidth: 420,
};

export const boxContentSx: SxProps<Theme> = {
    textAlign: "center",
    px: 3,
    py: 2,
};

export const titleSx: SxProps<Theme> = {
    mt: 2,
};

export const dialogActionsSx: SxProps<Theme> = {
    justifyContent: "space-between",
    gap: 2,
    px: 3,
    pb: 3,
    pt: 2,
    "& > :not(style) ~ :not(style)": {
        marginLeft: 0,
    },
    [theme.breakpoints.down("sm")]: {
        flexDirection: "column",
        alignItems: "center",
    },
};
export const dialogTitleSx: SxProps<Theme> = {
    [theme.breakpoints.down("sm")]: {
        textAlign: "center",
    },
};
