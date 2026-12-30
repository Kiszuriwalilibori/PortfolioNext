import { SxProps, Theme } from "@mui/material/styles";

export const getTitleStyles = (isWhite: boolean): SxProps<Theme> => ({
    color: isWhite ? "common.white" : undefined,
});
