import React from 'react';
import './styles.css'

interface PageHeaderProps{
    logged: boolean;
    username?: string;
    password?: string;
}

const PageHeader: React.FC<PageHeaderProps> = (props) => {
    console.log(props.logged);
    return(
        <header className="header">
            <h1>Organic Marketplace</h1>
        </header>
    );
}

export default PageHeader;