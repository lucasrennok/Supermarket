import React from 'react';
import { Link } from 'react-router-dom';
import './styles.css'

interface PageHeaderProps{
    logged: boolean;
    typeUser: string;
    username?: string;
    password?: string;
}

const PageHeader: React.FC<PageHeaderProps> = (props) => {
    return(
        <header className="header">
            <h1>Organic Marketplace</h1>
            
            <div className="buttonsBox">
            {props.logged?
                <button type="button" id="loginButton">{props.username}</button>
                :
                <Link to={"/"+props.typeUser}>
                    <button type="button" id="loginButton">Login</button>
                </Link>
            }
            </div>
        </header>
    );
}

export default PageHeader;