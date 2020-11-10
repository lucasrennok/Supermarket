import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './styles.css'
import api from '../../services/api';

interface PageHeaderProps{
    logged: boolean;
    typeUser: string;
    username?: string;
    password?: string;
    update?: boolean;
}

const PageHeader: React.FC<PageHeaderProps> = (props) => {
    const [imageUrl, setImageUrl] = useState('https://www.iconfinder.com/data/icons/small-n-flat/24/user-alt-512.png');

    useEffect(()=>{
        if(props.username!==undefined && props.password!==undefined){
            api.get('/login?user='+encodeURIComponent(props.username)+'&password='+encodeURIComponent(props.password)+'&type='+props.typeUser).then(response => {
                const dataUser = response.data;
                
                if(dataUser.error===0){
                    setImageUrl(dataUser['user'].image_url)
                }
            })
        }
    },[props.username, props.password, props.update])

    return(
        <header className="header">
            <h1>Organic Marketplace</h1>
            
            <div className="buttonsBox">
            {props.logged?
                <Link to={{pathname: "/edituser", state:{"username": props.username, "password": props.password, "type": props.typeUser, "lastpage": "/"+props.typeUser+"page"}}}>
                    <button type="button" id="loginSuccessButton">
                        {props.username}
                        <img src={imageUrl} alt="userIcon" />    
                    </button>
                </Link>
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