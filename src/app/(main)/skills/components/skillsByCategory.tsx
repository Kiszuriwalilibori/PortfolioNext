import Box from "@mui/material/Box";

import { useId } from "react";
import { skillsByCategorySx } from "./skillsByCategory.styles";

interface Props {
    skillsSelectedByCategory: string[];
    heading: string;
}

function SkillsByCategory(props: Props) {
    const { skillsSelectedByCategory, heading } = props;
    const ID = useId();

    return (
        <Box sx={skillsByCategorySx}>
            <h3>{heading}</h3>
            <ul>
                {skillsSelectedByCategory.map(skill => {
                    return <li key={`${ID}-${skill}`}> {skill}</li>;
                })}
            </ul>
        </Box>
    );
}

export default SkillsByCategory;

