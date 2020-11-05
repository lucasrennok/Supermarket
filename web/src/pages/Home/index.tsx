import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function Home(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="user"/>))

    useEffect(()=>{
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser="user" username={props.location.state.username} password={props.location.state.password} imageIcon={props.location.state.imageIcon}/>));
            }
        }
    },[props.location.state])

    return (
        <div id="home-page">
            {pageHeader}
            <h1>Home Test</h1>
        </div>
    )
}

export default Home;