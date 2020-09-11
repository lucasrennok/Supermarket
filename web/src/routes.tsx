import React from 'react';
import {BrowserRouter,Route} from 'react-router-dom';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Register from './pages/Register';

function Routes(){
    return (
        <BrowserRouter>
            <Route path="/" exact component={Login} />
            <Route path="/admin" exact component={Admin} />
            <Route path="/register" exact component={Register} />
        </BrowserRouter>
    )
}

export default Routes;