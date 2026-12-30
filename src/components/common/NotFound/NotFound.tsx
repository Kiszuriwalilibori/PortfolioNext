import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { boxSx, typographySx } from "./NotFound.styles";

interface Props {
    message: string;
}

export function NotFound({ message }: Props) {
    return (
        <Box sx={boxSx}>
            <Typography variant="h1" sx={typographySx}>
                {message}
            </Typography>
        </Box>
    );
}

export default NotFound;
