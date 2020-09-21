import { Box, createMuiTheme, ThemeProvider, Typography } from "@material-ui/core";
import React from 'react';

import './styles.css'

interface TabPanelPropTypes{
    index: number,
    value: number
}

const TabPanel: React.FC<TabPanelPropTypes> = (props) => {
    const { children, value, index, ...other } = props;
  
    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 19,
        },
    });

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            className="tabPanel"
            {...other}
        >
        <ThemeProvider theme={themeFont}>
            {value === index && (
            <Box bgcolor="#F0F0F7" display="flex" p={3} alignContent="center" justifyContent="center" borderRadius="0 0 2rem 2rem">
                <Typography component={'span'}>{children}</Typography>
            </Box>
            )}
        </ThemeProvider>
        </div>
    );
}

export default TabPanel;