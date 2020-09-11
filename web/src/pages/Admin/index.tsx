import React, { useState } from 'react';
//import {Link} from 'react-router-dom';

import './styles.css';

function Admin(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    return (
        <div id="page-landing">
            <fieldset id="loginForm">
                <legend>Login</legend>

                <label>Username</label>
                <input type="text" onChange={(e) => setUsername(e.target.value)}></input>

                <label>Password</label>
                <input type="password" onChange={(e) => setPassword(e.target.value)}></input>

                <button type="submit">Enter</button>
                <p>Don't have an account?</p>
            </fieldset>
        </div>
    )
}

export default Admin;