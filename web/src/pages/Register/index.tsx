import React, { useState } from 'react';
import 'react-phone-number-input/style.css'
import PhoneInput from 'react-phone-number-input'
import { CountryDropdown, RegionDropdown } from 'react-country-region-selector';
import Autocomplete from '@material-ui/lab/Autocomplete';

import './styles.css';
import { TextField } from '@material-ui/core';

function Register(){
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [country, setCountry] = useState('');
    const [state, setState] = useState('');
    const [city, setCity] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('+55 ');

    function handleRegister(){
       
    }

    return (
        <div id="page-register">
            <fieldset id="registerForm">
                <legend>Register</legend>

                <label>Name</label>
                <input type="text" onChange={(e) => setName(e.target.value)}/>

                <label>E-mail</label>
                <input type="text" onChange={(e) => setEmail(e.target.value)}/>

                <label>Password</label>
                <input type="password" onChange={(e) => setPassword(e.target.value)}/>

                <label>Repeat Password</label>
                <input type="password" onChange={(e) => setRepeatPassword(e.target.value)}/>
                
                <div id="countryState">
                    <div className="placeBox">
                        <label>Country</label>
                        <CountryDropdown
                            value={country}
                            onChange={(val) => setCountry(val)} />
                    </div>

                    <div className="placeBox">
                        <label>State</label>
                        <RegionDropdown
                            country={country}
                            value={state}
                            onChange={(val) => setState(val)} />
                    </div>
                </div>

                <Autocomplete
                    id="combo-box-demo"
                    options={['a','b']}
                    getOptionLabel={(option) => option}
                    style={{ width: 300 }}
                    renderInput={(params) => <TextField {...params} label="Combo box" variant="outlined" />}
                    />
                    
                <label>City</label>
                <input type="text" onChange={(e) => setCity(e.target.value)}/>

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