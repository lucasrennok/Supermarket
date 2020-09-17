import { TextField } from '@material-ui/core';
import React, { useState } from 'react';
import { Link, Redirect } from 'react-router-dom';
import api from '../../services/api';

import './styles.css';

function Login(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState(undefined);

    function handleLogin(){
        if(username===''){
            alert('Nothing at username area.');
        }else if(password===''){
            alert('Nothing at password area.');
        }else{
            api.get('/login?user='+encodeURIComponent(username)+'&password='+encodeURIComponent(password)).then(response => {
                const dataUser = response.data;

                console.log(response.data)
                setLoginError(dataUser.error);
            })
        }
    }

    return (
        <div id="login-page">
            <fieldset className="loginForm">
                <legend>Login</legend>

                <div className="inputBox">
                    <TextField required className="inputOutline" label="Username" variant="standard" onChange={(e)=>setUsername(e.target.value)} />
                </div>

                <div className="inputBox">
                    <TextField required type="password"  className="inputOutline" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                </div>

                <div className="buttonsBox">
                    <button type="submit" onClick={handleLogin}>Enter</button>
                    <Link to="/register">
                        <button type="button">Register</button>
                    </Link>
                </div>

            </fieldset>

            {loginError===undefined? 
                <div></div> : 
                loginError===1? 
                    <div>Username or password incorrect.</div> 
                    :
                    <div>
                        Logged!
                        <Redirect to={{pathname: "/home", state:{"username": username, "password": password}}} />
                    </div>
            }
        </div>
    )
}

export default Login;