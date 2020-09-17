import React, { useEffect, useState } from 'react';
import { setConstantValue } from 'typescript';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function Home(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false}/>))

    useEffect(()=>{
        if(props.location.state!==undefined){
            setPageHeader((<PageHeader logged={true} username={props.location.state.username} password={props.location.state.password}/>));
        }
    },[])

    return (
        <div id="home-page">
            {pageHeader}
            <h1>Home Test</h1>
        </div>
    )
}

export default Home;