import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function AdminPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false}/>))

    useEffect(()=>{
        if(props.location.state!==undefined){
            setPageHeader((<PageHeader logged={true} username={props.location.state.username} password={props.location.state.password}/>));
        }
    },[props.location.state])

    return (
        <div id="home-page">
            {pageHeader}
            <h1>Admin Page</h1>
            <h2>Data:</h2>
        </div>
    )
}

export default AdminPage;