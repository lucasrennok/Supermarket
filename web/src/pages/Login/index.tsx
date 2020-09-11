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
        <div id="page-login">
            <fieldset id="loginForm">
                <legend>Login</legend>

                <label>Username</label>
                <input type="text" onChange={(e) => setUsername(e.target.value)}></input>

                <label>Password</label>
                <input type="password" onChange={(e) => setPassword(e.target.value)}></input>

                <div id="buttonsBox">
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