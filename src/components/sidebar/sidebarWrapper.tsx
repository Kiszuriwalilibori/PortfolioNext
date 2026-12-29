"use client";

import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

export const SidebarWrapper = ({
    mobileSidebar,
    desktopSidebar,
}: Readonly<{
    mobileSidebar: React.ReactNode;
    desktopSidebar: React.ReactNode;
}>) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    return isMobile ? mobileSidebar : desktopSidebar;
};

export default SidebarWrapper;
