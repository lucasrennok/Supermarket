import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';
import PhoneInput from 'react-phone-number-input';

import './styles.css';
import { TextField } from '@material-ui/core';

function Register(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('+55 ');

    function handleRegister(e: FormEvent){
        e.preventDefault();

        console.log('')
    }

    return (
        <div id="page-register">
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

        </div>
    )
}

export default Register;