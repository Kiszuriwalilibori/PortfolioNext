"use client";

import Button from "@mui/material/Button";
import { styled } from "@mui/material/styles";
import { Theme } from "@mui/material/styles";

const PROJECT_BUTTON_SIZE = "44px";

export const NextButton = styled(Button)(({ theme }: { theme: Theme }) => ({
    position: "fixed",
    right: theme.spacing(2),
    top: "50vh",
    color: theme.palette.common.black,
    width: PROJECT_BUTTON_SIZE,
    height: PROJECT_BUTTON_SIZE,
    minWidth: "unset",
    borderRadius: "50%",
    backgroundColor: theme.palette.error.main,
    zIndex: 1000,
    "&:hover": {
        backgroundColor: theme.palette.error.light,
    },
    "@media (min-width:1612px)": {
        right: "calc(50vw - 750px - 56px)",
    },
}));
