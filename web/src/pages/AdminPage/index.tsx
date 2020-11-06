import { AppBar, Select, createMuiTheme, MenuItem, Tab, Tabs, TextField, ThemeProvider } from '@material-ui/core';
import TabPanel from '../../components/TabPanel/TabPanel';
import React, { useEffect, useState } from 'react';
import CategoryForm from '../../components/CategoryForm/CategoryForm';
import PageHeader from '../../components/PageHeader/PageHeader';
import ProductForm from '../../components/ProductForm/ProductForm';
import RegisterForm from '../../components/RegisterForm/RegisterForm';
import SearchArea from '../../components/SearchArea/SearchArea';
import FiltersIcon from '../../assets/images/icons/filtersIcon.png'

import './styles.css';

function AdminPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="admin"/>))
    const [indexMenu, setIndexMenu] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [searchTextAux, setSearchTextAux] = useState('');
    const [createSomething, setCreateSomething] = useState({
        activeText: '<- Return',
        desactiveText: '+',
        typeUser: 'user',
        active: false
    });
    const [updateProfileImage, setUpdateProfileImage] = useState(false)

    const [filters, setFilters] = useState([<MenuItem value="all">All</MenuItem>])
    const [filterSelected, setFilterSelected] = useState('all')

    const constFilters = [
        [
            <MenuItem key="user0" value="all">All</MenuItem>,
            <MenuItem key="user1" value="username">Username</MenuItem>,
            <MenuItem key="user2" value="name">Name</MenuItem>,
            <MenuItem key="user3" value="email">E-mail</MenuItem>,
            <MenuItem key="user4" value="phone">Phone</MenuItem>,
            <MenuItem key="user5" value="type">Type</MenuItem>,
        ],
        [
            <MenuItem key="categories0" value="all">All</MenuItem>,
            <MenuItem key="categories1" value="name">Name</MenuItem>,
            <MenuItem key="categories2" value="description">Description</MenuItem>,
        ],
        [
            <MenuItem key="products0" value="all">All</MenuItem>,
            <MenuItem key="products1" value="id">ID</MenuItem>,
            <MenuItem key="products2" value="name">Name</MenuItem>,
            <MenuItem key="products3" value="description">Description</MenuItem>,
            <MenuItem key="products4" value="category">Category</MenuItem>,
            <MenuItem key="products5" value="provider">Provider</MenuItem>,
        ],
        [
            <MenuItem key="offers0" value="all">All</MenuItem>,
            <MenuItem key="offers1" value="id">ID</MenuItem>,
            <MenuItem key="offers2" value="price">Price</MenuItem>,
            <MenuItem key="offers3" value="quantity">Quantity</MenuItem>,
            <MenuItem key="offers4" value="product">Product</MenuItem>,
            <MenuItem key="offers5" value="provider">Provider</MenuItem>,
            <MenuItem key="offers6" value="status">Status</MenuItem>,
        ]
    ]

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
        setCreateSomething({...createSomething, active: false})
        setSearchText('');
        setSearchTextAux('');
        setIndexMenu(index);
    };

    useEffect(()=>{
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser="admin" username={props.location.state.username} password={props.location.state.password} update={updateProfileImage}/>));
            }
        }
    },[props.location.state])

    useEffect(()=>{
        setUpdateProfileImage(!updateProfileImage);
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser="admin" username={props.location.state.username} password={props.location.state.password} update={updateProfileImage}/>));
            }
        }
        
        setFilterSelected('all');
        setFilters(constFilters[indexMenu])
    },[indexMenu]);

    useEffect(()=>{
        setSearchText('');
        setSearchTextAux('');
    },[filterSelected]);

    return (
        <div id="admin-page">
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
                            </Tabs>
                        </AppBar>

                        <div className="boxSuccess">
                            <div className="searchBoxAdmin">
                                    {createSomething.active? 
                                    <p></p>
                                    :
                                    <div className="searchBoxAdmin">
                                        <TextField color='secondary' value={searchTextAux} className="inputOutline" label="Search" variant="standard" onChange={(e)=>setSearchTextAux(e.target.value)} />
                                        <img src={FiltersIcon} alt="filters icon" width="18" />
                                        <Select color="secondary" id="select" value={filterSelected} onChange={(e: any)=>{setFilterSelected(e.target.value);}} autoWidth>
                                            {filters}
                                        </Select>
                                        <button type="button" id="searchButton" onClick={()=>{setSearchText(searchTextAux)}}>Search</button>
                                    </div>
                                    }
                                    {indexMenu<=2 &&
                                    (<button type="button" id="createButton" onClick={()=>{setCreateSomething({...createSomething, active: !createSomething.active})}}>
                                        {createSomething.active? createSomething.activeText:createSomething.desactiveText}
                                    </button>)
                                    }
                            </div>
                            
                            <TabPanel value={indexMenu} index={0}>
                                {createSomething.active? 
                                <div>
                                    <RegisterForm redirect={false} typeUser={createSomething.typeUser} adminuser={props.location.state.username} adminpass={props.location.state.password}/>
                                </div>
                                :
                                <SearchArea order='asc' orderBy='username' text={indexMenu===0? searchText:''} typeSearch={0} typeSearchName="user" adminuser={props.location.state.username} adminpass={props.location.state.password} filter={filterSelected}/>
                                }
                            </TabPanel>

                            <TabPanel value={indexMenu} index={1}>
                                {createSomething.active? 
                                <div>
                                    <CategoryForm adminuser={props.location.state.username} adminpass={props.location.state.password}/>
                                </div>
                                :
                                <SearchArea order='asc' orderBy='name' text={indexMenu===1? searchText:''} typeSearch={1} typeSearchName="category" adminuser={props.location.state.username} adminpass={props.location.state.password}  filter={filterSelected}/>
                                }
                            </TabPanel>

                            <TabPanel value={indexMenu} index={2}>
                                {createSomething.active? 
                                <div>
                                    <ProductForm adminuser={props.location.state.username} adminpass={props.location.state.password}/>
                                </div>
                                :
                                <SearchArea order='asc' orderBy='id' text={indexMenu===2? searchText:''} typeSearch={2} typeSearchName="product" adminuser={props.location.state.username} adminpass={props.location.state.password}  filter={filterSelected}/>
                                }
                            </TabPanel>

                            <TabPanel value={indexMenu} index={3}>
                                <SearchArea order='asc' orderBy='id' text={indexMenu===3? searchText:''} typeSearch={3} typeSearchName="offer" adminuser={props.location.state.username} adminpass={props.location.state.password}  filter={filterSelected}/>
                            </TabPanel>
                        </div>
                    </div>
                    :
                    <div className="boxError">
                        <h1>Admin Page</h1>
                        <h2>ERROR 404</h2>
                        <h3>Page not found.</h3>
                    </div>
                }
            </ThemeProvider>
        </div>
    )
}

export default AdminPage;