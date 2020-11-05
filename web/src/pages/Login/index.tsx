import { createMuiTheme, FormHelperText, TextField, ThemeProvider } from '@material-ui/core';
import { Alert, AlertTitle } from '@material-ui/lab';
import React, { useState } from 'react';
import { Link, Redirect } from 'react-router-dom';
import api from '../../services/api';

import './styles.css';

function Login(type: string){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [loginError, setLoginError] = useState(undefined);
    
    const [usernameError, setUsernameError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [passwordError, setPasswordError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleLogin(){
        let errorFound = false;
        if(username===''){
            errorFound = true;
            setUsernameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Username empty.</FormHelperText>)
        }else{
            setUsernameError(<FormHelperText className="errorHelper" error></FormHelperText>)
        }
        if(password===''){
            errorFound = true;
            setPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Password empty.</FormHelperText>)
        }else{
            setPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>)
        }

        if(!errorFound){
            api.get('/login?user='+encodeURIComponent(username)+'&password='+encodeURIComponent(password)+'&type='+type).then(response => {
                const dataUser = response.data;
                
                setImageUrl(dataUser['user'].image_url)
                setLoginError(dataUser.error);
            })
        }
    }

    return (
        <div id="login-page">
            <ThemeProvider theme={themeFont}>
                <fieldset className="loginForm">
                    <legend>{type.toUpperCase()}</legend>

                    <div className="inputBoxLogin">
                        <TextField required className="inputOutlineLogin" label="Username" variant="standard" onChange={(e)=>setUsername(e.target.value)} />
                        {usernameError}
                    </div>

                    <div className="inputBoxLogin">
                        <TextField required type="password"  className="inputOutlineLogin" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                        {passwordError}
                    </div>

                    <div className="buttonsBox">
                        <button type="submit" onClick={handleLogin}>Enter</button>
                        {type==='user'?
                        <Link to="/user/register">
                            <button type="button">Register</button>
                        </Link>
                        :
                        <Link to="/user">
                            <p id="notTheAdmin" onClick={()=>{window.alert('Redirecting you to the login page...')}}>Are you lost?</p>
                        </Link>}
                    </div>

                </fieldset>

                {loginError===undefined? 
                    <div>
                    </div> : 
                    loginError===1? 
                        <div>
                            <Alert className="alertBox" variant="outlined" severity="error" color="info">
                                <AlertTitle><strong>Error</strong></AlertTitle>
                                Username or password incorrect!
                            </Alert>
                        </div> 
                        :
                        loginError===2?
                            <div className="alertBox">
                                <Alert className="alertBox" variant="outlined" severity="error" color="info">
                                    <AlertTitle><strong>Error</strong></AlertTitle>
                                    Unauthorized!
                                </Alert>
                            </div>
                            :
                            <div className="alertBox">
                                <Alert className="alertBox" variant="outlined" severity="success" color="info">
                                    <AlertTitle><strong>Success</strong></AlertTitle>
                                    Logged!
                                </Alert>
                                <Redirect to={{pathname: "/"+type+"page", state:{"username": username, "password": password, "imageIcon": imageUrl}}} />
                            </div>
                }
            </ThemeProvider>
        </div>
    )
}

export default Login;