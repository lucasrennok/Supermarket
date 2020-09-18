import React from 'react';
import {BrowserRouter,Route} from 'react-router-dom';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Register from './pages/Register';
import Home from './pages/Home';
import AdminPage from './pages/AdminPage';

function Routes(){
    return (
        <BrowserRouter>
            <Route path="/" exact component={Login} />
            <Route path="/admin" component={Admin} />
            <Route path="/register" component={Register} />
            <Route path="/home" component={(e: Object) => Home(e)} />
            <Route path="/adminpage" component={(e: Object) => AdminPage(e)} />
        </BrowserRouter>
    )
}

export default Routes;