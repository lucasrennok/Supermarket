import React from 'react';
import {BrowserRouter,Route} from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import AdminPage from './pages/AdminPage';
import DevPage from './pages/DevPage';
import EditUserPage from './pages/EditUserPage';

function Routes(){
    return (
        <BrowserRouter>
            <Route path="/" exact component={() => Login('user')} />
            <Route path="/user" exact component={() => Login('user')} />
            <Route path="/user/register" component={() => Register('user')} />
            <Route path="/admin" component={() => Login('admin')} />
            <Route path="/dev" component={() => Login('dev')} />

            <Route path="/userpage" component={(e: Object) => Home(e)} />
            <Route path="/adminpage" component={(e: Object) => AdminPage(e)} />
            <Route path="/devpage" component={(e: Object) => DevPage(e)} />

            <Route path="/edituser" component={(e: Object) => EditUserPage(e)} />
        </BrowserRouter>
    )
}

export default Routes;