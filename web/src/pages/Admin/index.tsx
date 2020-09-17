import { createMuiTheme, TextField, ThemeProvider } from '@material-ui/core';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
//import {Link} from 'react-router-dom';

import './styles.css';

function Admin(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleDontHaveAccount(){
        alert('Redirecting you to the login page...');
    }

    return (
        <div id="admin-page">
            <ThemeProvider theme={themeFont}>
                <fieldset className="loginForm">
                    <legend>Admin</legend>

                    <div className="inputBox">
                        <TextField required className="inputOutline" label="Username" variant="standard" onChange={(e)=>setUsername(e.target.value)} />
                    </div>

                    <div className="inputBox">
                        <TextField required type="password"  className="inputOutline" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                    </div>

                    <div className="buttonsBox">
                        <button type="submit">Enter</button>
                        
                        <Link to="/">
                            <p id="notTheAdmin" onClick={handleDontHaveAccount}>Are you lost?</p>
                        </Link>
                    </div>
                    
                </fieldset>
            </ThemeProvider>
        </div>
    )
}

export default Admin;