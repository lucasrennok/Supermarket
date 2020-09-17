import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';

import './styles.css';
import { createMuiTheme, FormControl, FormHelperText, Input, InputAdornment, TextareaAutosize, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';

function Register(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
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


    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleRegister(e: FormEvent){
        e.preventDefault();

        if(name.length<6 || name===''){
            setNameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 6</FormHelperText>);
        }else{
            setNameError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(email===''){
            setEmailError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not an acceptable e-email</FormHelperText>)
        }else{
            setEmailError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(username===''){
            setUsernameError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Username already used or length smaller than 6</FormHelperText>)
        }else{
            setUsernameError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(password===''){
            setPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 6</FormHelperText>)
        }else{
            setPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(repeatPassword===''){
            setRepeatPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not the same password</FormHelperText>)
        }else{
            setRepeatPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }
        
        if(!isValidPhoneNumber(phoneNumber)){
            setPhoneNumberError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not an acceptable phone number</FormHelperText>)
        }else{
            setPhoneNumberError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(username.length<6 || password.length<6 || phoneNumber.length<8 || email.length<5 || name.length===0){
            console.log('nothing')
        }else{
            api.post('register', {
                name,
                email,
                username,
                password,
                phoneNumber
            })
            alert('TEST')
        }

        console.log('')
    }

    return (
        <div id="page-register">
            <ThemeProvider theme={themeFont}>
                <form noValidate autoComplete="off">
                    <fieldset id="registerForm">
                        <legend>Register</legend>
                        
                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>
                            {nameError}
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="E-mail" variant="standard" onChange={(e)=>setEmail(e.target.value)}/>
                            {emailError}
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
                        </div>

                    </fieldset>
                </form>
            </ThemeProvider>
        </div>
    )
}

export default Register;