import React from 'react';
import 'react-phone-number-input/style.css';
import RegisterForm from '../../components/RegisterForm/RegisterForm'
import './styles.css';

function Register(type: string){
    return (
        <div id="page-register">
            <RegisterForm typeUser={type} redirect={true}/>
        </div>
    )
}

export default Register;