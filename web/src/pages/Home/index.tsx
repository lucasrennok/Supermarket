import React, { useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function Home(){
    
    return (
        <div id="home-page">
            <PageHeader logged={false}/>
            <h1>Home Test</h1>
        </div>
    )
}

export default Home;