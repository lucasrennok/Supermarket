import React, { FormEvent, useState } from 'react';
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
    // const [country, setCountry] = useState('Brazil');
    // const [state, setState] = useState('');
    // const [city, setCity] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('+55 ');

    function handleRegister(e: FormEvent){
        e.preventDefault();

        console.log(CountryDropdown)
    }

    return (
        <div id="page-register">
            <form noValidate autoComplete="off">
                <fieldset id="registerForm">
                    <legend>Register</legend>

                    <TextField required size="medium" className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>

                    <TextField required size="medium" className="inputOutline" label="E-mail" variant="standard" onChange={(e)=>setEmail(e.target.value)}/>

                    <TextField required size="medium" type="password"  className="inputOutline" label="Password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                
                    <TextField required size="medium" type="password" className="inputOutline" label="Repeat Password" variant="standard" onChange={(e)=>setRepeatPassword(e.target.value)}/>
                    
                    {/* <div id="countryState">
                        <div className="placeBox">
                            <label>Country</label>
                            
                            <CountryDropdown
                                value={country}
                                onChange={(val) => {setCountry(val); console.log(repeatPassword)}} 
                            />
                        </div>

                        <div className="placeBox">
                            <label>State</label>
                            <RegionDropdown
                                country={country}
                                value={state}
                                onChange={(val) => setState(val)} 
                            />
                        </div>
                    </div>
                        
                    <TextField required size="medium" className="inputOutline" label="City" variant="standard" onChange={(e)=>setCity(e.target.value)}/> */}


                    <label>Phone Number</label>
                    <PhoneInput
                        placeholder="Enter phone number"
                        value={phoneNumber}
                        onChange={setPhoneNumber}
                    />

                    <div id="buttonsBox">
                        <button type="submit" onClick={handleRegister}>Submit</button>
                    </div>

                </fieldset>
            </form>

        </div>
    )
}

export default Register;