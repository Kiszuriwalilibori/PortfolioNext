import { SxProps, Theme } from "@mui/material/styles";

export const getDividerStyles = (theme: Theme): SxProps<Theme> => ({
    backgroundColor: theme.palette.divider,
});
