import { AppBar, createMuiTheme, Tab, Tabs, ThemeProvider } from '@material-ui/core';
import { TabPanel } from '@material-ui/lab';
import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function DevPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="dev"/>))
    const [value, setValue] = React.useState(0);

    const themeFont = createMuiTheme({
        palette: {
            primary: {
              main: 'rgb(226, 248, 217)',
            },
            secondary: {
              main: '#2371b9',
            },
          },
    });

    const handleChange = (event: any, newValue: any) => {
        // console.log(newValue)
        setValue(newValue);
    };

    useEffect(()=>{
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser="dev" username={props.location.state.username} password={props.location.state.password}/>));
            }
        }
    },[props.location.state])

    return (
        <div id="dev-page">
            <ThemeProvider theme={themeFont}>
                {pageHeader}
                {pageHeader.props.logged?
                    <div className="boxSuccess">
                        <AppBar position="static" color="primary">
                            <Tabs 
                                value={value} 
                                onChange={handleChange} 
                                indicatorColor="secondary"
                                textColor="secondary"
                            >
                                <Tab label="Users" />
                                <Tab label="Categories" />
                                <Tab label="Products" />
                                <Tab label="Offers" />
                                <Tab label="History" />
                            </Tabs>
                        </AppBar>
                    </div>
                    :
                    <div className="boxError">
                        <h1>Dev Page</h1>
                        <h2>ERROR 404</h2>
                        <h3>Page not found.</h3>
                    </div>
                }
            </ThemeProvider>
        </div>
    )
}

export default DevPage;