import { SxProps, Theme } from "@mui/material/styles";

export const retryButtonSx: SxProps<Theme> = {
    minHeight: 44,
    "&.Mui-disabled": {
        backgroundColor: "primary.main",
        color: "primary.contrastText",
        opacity: 1,
    },
};

export const retryStatusSx: SxProps<Theme> = {
    mt: 1,
};
