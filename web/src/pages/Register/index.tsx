import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';

import './styles.css';
import { createMuiTheme, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';

function Register(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('+55 ');

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleRegister(e: FormEvent){
        e.preventDefault();

        if(name===''){
            alert('Name is empty.')
        }else if(email===''){
            alert('E-mail is empty.')
        }else if(username===''){
            alert('Username is empty.')
        }else if(password===''){
            alert('Password is empty.')
        }else if(repeatPassword===''){
            alert('RepeatPassword is empty.')
        }else if(!isValidPhoneNumber(phoneNumber)){
            alert('Phone Number is not valid.')
        }

        if(username.length<6 || password.length<6 || phoneNumber.length<8 || email.length<5 || name.length===0){
            alert('Something is wrong.')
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
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)} />
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="E-mail" variant="standard" onChange={(e)=>setEmail(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Username" variant="standard" onChange={(e)=>setUsername(e.target.value)} />
                        </div>

                        <div className="inputBox">
                            <TextField required type="password"  className="inputOutline" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required type="password" className="inputOutline" label="Repeat Password" variant="standard" onChange={(e)=>setRepeatPassword(e.target.value)}/>
                        </div>

                        <label>Phone Number</label>
                        <PhoneInput
                            id="telephoneInput"
                            placeholder="Enter phone number"
                            value={phoneNumber}
                            onChange={setPhoneNumber}
                        />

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