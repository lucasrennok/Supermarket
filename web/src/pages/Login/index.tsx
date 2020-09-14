import { TextField } from '@material-ui/core';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

import './styles.css';

function Login(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loginCorrect, setLoginCorrect] = useState(undefined);

    function handleLogin(){
        if(username===''){
            alert('Nothing at username area.');
        }else if(password===''){
            alert('Nothing at password area.');
        }else{
            api.get('?username='+encodeURIComponent(username)+'&password='+encodeURIComponent(password)).then(response => {
                const {success} = response.data;
                setLoginCorrect(success);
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

            {loginCorrect===undefined? 
                <div></div> : 
                loginCorrect===false? 
                    <div>Username or password incorrect.</div> :
                    <div>Logged!</div>}
        </div>
    )
}

export default Login;