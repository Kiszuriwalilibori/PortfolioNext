"use client";

import Divider from "@mui/material/Divider";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import { getDividerStyles } from "./StackDivider.styles";

export default function StackDivider() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    return <Divider orientation={isMobile ? "horizontal" : "vertical"} flexItem sx={getDividerStyles(theme)} />;
}
