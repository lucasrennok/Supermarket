import React, { FormEvent, useEffect, useState } from 'react';
import 'react-phone-number-input/style.css';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';

import './styles.css';
import { createMuiTheme, FormHelperText, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';
import { isValidEmail } from '../../utils/isValidEmail';
import { Redirect } from 'react-router-dom';
import { Alert, AlertTitle } from '@material-ui/lab';

interface RegisterProps{
    typeUser: string,
    redirect: boolean,
    adminuser?: string,
    adminpass?: string
}

const RegisterForm: React.FC<RegisterProps> = (props) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [imgURL, setImgURL] = useState('https://www.iconfinder.com/data/icons/small-n-flat/24/user-alt-512.png');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('+55 ');

    const [nameError, setNameError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [emailError, setEmailError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [usernameError, setUsernameError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [passwordError, setPasswordError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [repeatPasswordError, setRepeatPasswordError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [phoneNumberError, setPhoneNumberError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);

    const [outputAfterRegister, setOutputAfterRegister] = useState(<div></div>);

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    useEffect(()=>{
        setOutputAfterRegister(<div></div>);
    },[props.typeUser])

    function handleRegister(e: FormEvent){
        e.preventDefault();

        let errorFound = false;

        if(name.length<1 || name===''){
            errorFound = true;
            setNameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 1</FormHelperText>);
        }else{
            setNameError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(!isValidEmail(email)){
            errorFound = true;
            setEmailError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not an acceptable e-email</FormHelperText>)
        }else{
            setEmailError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(username==='' || username.length<6){
            errorFound = true;
            setUsernameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 6</FormHelperText>)
        }else{
            setUsernameError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(password==='' || password.length<6){
            errorFound = true;
            setPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 6</FormHelperText>)
        }else{
            setPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(repeatPassword!==password){
            errorFound = true;
            setRepeatPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not the same password</FormHelperText>)
        }else{
            setRepeatPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }
        
        if(!isValidPhoneNumber(phoneNumber)){
            errorFound = true;
            setPhoneNumberError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not an acceptable phone number</FormHelperText>)
        }else{
            setPhoneNumberError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(!errorFound){
            api.post('register', {
                name,
                email,
                username,
                password,
                phone: phoneNumber,
                type: props.typeUser,
                image_url: imgURL,
                adminuser: props.adminuser,
                adminpass: props.adminpass
            }).then(response => {
                const data = response.data;
                
                if(data.error===1){
                    if(data.email===1){
                        setEmailError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ E-mail already used.</FormHelperText>)
                    }
                    if(data.username===1){
                        setUsernameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Username already used.</FormHelperText>)
                    }
                    if(data.phone===1){
                        setPhoneNumberError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Phone number already used.</FormHelperText>)
                    }
                }else if(data.error===0){
                    if(props.redirect){
                        setOutputAfterRegister(<Redirect to={"/"+props.typeUser} />);
                    }else{
                        setOutputAfterRegister(
                        <div className="alertBox">
                            <Alert className="alertBox" variant="outlined" severity="success" color="info">
                                <AlertTitle><strong>Success</strong></AlertTitle>        
                                Successfully registered!
                            </Alert>
                        </div>);
                    }
                }
            })
        }
    }

    return (
        <div id="registerFormComp">
            <ThemeProvider theme={themeFont}>
                <form noValidate autoComplete="off">
                    <fieldset id="registerForm">
                    <legend>REGISTER {props.typeUser.toUpperCase()}</legend>
                        
                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>
                            {nameError}
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="E-mail" variant="standard" onChange={(e)=>setEmail(e.target.value)}/>
                            {emailError}
                        </div>
                        
                        <div className="inputBox" id="imageURL">
                            <img src={imgURL} alt="userPhoto"/>
                            <TextField className="inputOutline" label="Image URL" variant="standard" onChange={(e)=>setImgURL(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Username" variant="standard" onChange={(e)=>setUsername(e.target.value)} />
                            {usernameError}
                        </div>

                        <div className="inputBox">
                            <TextField required type="password"  className="inputOutline" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                            {passwordError}
                        </div>

                        <div className="inputBox">
                            <TextField required type="password" className="inputOutline" label="Repeat Password" variant="standard" onChange={(e)=>setRepeatPassword(e.target.value)}/>
                            {repeatPasswordError}
                        </div>

                        <label>Phone Number</label>
                        <PhoneInput
                            id="telephoneInput"
                            placeholder="Enter phone number"
                            value={phoneNumber}
                            onChange={setPhoneNumber}
                        />
                        {phoneNumberError}

                        <div className="buttonsBox">
                            <button type="submit" onClick={handleRegister}>Submit</button>
                            {outputAfterRegister}
                        </div>

                    </fieldset>
                </form>
            </ThemeProvider>
        </div>
    )
}

export default RegisterForm;