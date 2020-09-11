import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import 'react-phone-number-input/style.css'
import PhoneInput from 'react-phone-number-input'

import './styles.css';

function Register(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [state, setState] = useState('');
    const [city, setCity] = useState('');
    const [phoneNumber, setPhoneNumber] = useState();

    function handleRegister(){
       
    }

    return (
        <div id="page-register">
            <fieldset id="registerForm">
                <legend>Register</legend>

                <label>Name</label>
                <input type="text" onChange={(e) => setName(e.target.value)}></input>

                <label>E-mail</label>
                <input type="text" onChange={(e) => setEmail(e.target.value)}></input>

                <label>Password</label>
                <input type="password" onChange={(e) => setPassword(e.target.value)}></input>

                <label>Repeat Password</label>
                <input type="password" onChange={(e) => setRepeatPassword(e.target.value)}></input>
                
                <div id="place">
                    <label>State</label>
                    <input type="text" onChange={(e) => setState(e.target.value)}></input>
                    
                    <label>City</label>
                    <input type="text" onChange={(e) => setCity(e.target.value)}></input>
                </div>

                
                <label>Phone Number</label>
                <PhoneInput
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={setPhoneNumber}/>

                <div id="buttonsBox">
                    <button type="submit" onClick={handleRegister}>Submit</button>
                </div>

            </fieldset>

        </div>
    )
}

export default Register;