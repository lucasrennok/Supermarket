import { AppBar, createMuiTheme, FormControl, FormControlLabel, FormLabel, Radio, RadioGroup, Tab, Tabs, TextField, ThemeProvider } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';
import RegisterForm from '../../components/RegisterForm/RegisterForm';
import SearchArea from '../../components/SearchArea/SearchArea';
import TabPanel from '../../components/TabPanel/TabPanel';

import './styles.css';


function DevPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="dev"/>))
    const [indexMenu, setIndexMenu] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [searchTextAux, setSearchTextAux] = useState('');
    const [registerUser, setRegisterUser] = useState({
        activeText: '<- Return',
        desactiveText: '+',
        typeUser: 'user',
        active: false
    });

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
        setRegisterUser({...registerUser, active: false})
        setSearchText('');
        setSearchTextAux('');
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
                                    {registerUser.active? 
                                    <p></p>
                                    :
                                    <div className="searchBox">
                                        <TextField color='secondary' value={searchTextAux} className="inputOutline" label="Search" variant="standard" onChange={(e)=>setSearchTextAux(e.target.value)} />
                                        <button type="button" id="loginButton" onClick={()=>{setSearchText(searchTextAux)}}>Search</button>
                                    </div>
                                    }
                                    {indexMenu<=1 &&
                                    (<button type="button" id="loginButton" onClick={()=>{setRegisterUser({...registerUser, active: !registerUser.active})}}>
                                        {registerUser.active? registerUser.activeText:registerUser.desactiveText}
                                    </button>)
                                    }
                            </div>

                            <TabPanel value={indexMenu} index={0}>
                                {registerUser.active? 
                                <div>
                                    <FormControl component="fieldset">
                                        <FormLabel component="legend">User Type</FormLabel>
                                        <RadioGroup id="userTypeOptions" name="userOption" value={registerUser.typeUser} onChange={(e)=>{setRegisterUser({...registerUser, typeUser: e.target.value})}}>
                                            <FormControlLabel value="user" control={<Radio color="primary"/>} label="User" />
                                            <FormControlLabel value="admin" control={<Radio color="primary"/>} label="Admin" />
                                            <FormControlLabel value="dev" control={<Radio color="primary"/>} label="Dev" />
                                        </RadioGroup>
                                    </FormControl>
                                    <RegisterForm redirect={false} typeUser={registerUser.typeUser} adminuser={props.location.state.username} adminpass={props.location.state.password}/>
                                </div>
                                :
                                <SearchArea order='asc' orderBy='username' text={indexMenu===0? searchText:''} typeSearch={0} adminuser={props.location.state.username} adminpass={props.location.state.password}/>
                                }
                                Item One
                            </TabPanel>

                            <TabPanel value={indexMenu} index={1}>
                                <SearchArea order='asc' orderBy='name' text={indexMenu===1? searchText:''} typeSearch={1} adminuser={props.location.state.username} adminpass={props.location.state.password} />
                                Item Two
                            </TabPanel>

                            <TabPanel value={indexMenu} index={2}>
                                <SearchArea order='asc' orderBy='name' text={indexMenu===2? searchText:''} typeSearch={2} adminuser={props.location.state.username} adminpass={props.location.state.password} />
                                Item Three
                            </TabPanel>

                            <TabPanel value={indexMenu} index={3}>
                                <SearchArea order='asc' orderBy='id' text={indexMenu===3? searchText:''} typeSearch={3} adminuser={props.location.state.username} adminpass={props.location.state.password} />
                                Item Four
                            </TabPanel>
                            
                            <TabPanel value={indexMenu} index={4}>
                                {/* <SearchArea order='asc' orderBy='id' text={indexMenu===4? searchText:''} typeSearch={4} adminuser={props.location.state.username} adminpass={props.location.state.password} /> */}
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