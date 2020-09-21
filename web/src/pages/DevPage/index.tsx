import { AppBar, createMuiTheme, Tab, Tabs, TextField, ThemeProvider } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';
import TabPanel from '../../components/TabPanel/TabPanel';

import './styles.css';


function DevPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="dev"/>))
    const [indexMenu, setIndexMenu] = useState(0);
    const [searchText, setSearchText] = useState('');

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 22
        },
        palette: {
            primary: {
              main: 'rgb(226, 248, 217)',
            },
            secondary: {
              main: '#2371b9',
            },
        },
    });

    const handleChangeTab = (event: any, index: any) => {
        
        setIndexMenu(index);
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
                    <div>
                        <AppBar position="static" color="primary">
                            <Tabs 
                                value={indexMenu} 
                                onChange={handleChangeTab} 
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

                        <div className="boxSuccess">
                            <div className="searchBox">
                                    <TextField className="inputOutline" label="Search" variant="standard" onChange={(e)=>setSearchText(e.target.value)} />
                                    <button type="button" id="loginButton">Search</button>
                                    <button type="button" id="loginButton">+</button>
                            </div>
                            <TabPanel value={indexMenu} index={0}>
                                Item One
                            </TabPanel>

                            <TabPanel value={indexMenu} index={1}>
                                Item Two
                            </TabPanel>

                            <TabPanel value={indexMenu} index={2}>
                                Item Three
                            </TabPanel>

                            <TabPanel value={indexMenu} index={3}>
                                Item Four
                            </TabPanel>
                            
                            <TabPanel value={indexMenu} index={4}>
                                Item Five
                            </TabPanel>
                        </div>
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