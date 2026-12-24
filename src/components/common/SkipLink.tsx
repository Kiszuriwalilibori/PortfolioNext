import Box from "@mui/material/Box";
import { skipLinkStyles } from "./SkipLink.styles";

export default function SkipLink() {
    return (
        <Box component="a" href="#main-content" sx={skipLinkStyles}>
            Skip to main content
        </Box>
    );
}
