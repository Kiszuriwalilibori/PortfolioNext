"use client";

import { Project } from "@/types";
import Typography from "@mui/material/Typography";
import { getTitleStyles } from "./PageTitle.styles";

interface Props {
    title: Project["title"];
    isWhite?: boolean;
}

export const PageTitle = (props: Props) => {
    const { title, isWhite = false } = props;
    return (
        <Typography variant="pageTitle" component="h1" sx={getTitleStyles(isWhite)}>
            {title}
        </Typography>
    );
};

export default PageTitle;
