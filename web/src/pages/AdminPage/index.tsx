import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';

import './styles.css';

function AdminPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="admin"/>))

    useEffect(()=>{
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser="admin" username={props.location.state.username} password={props.location.state.password}/>));
            }
        }
    },[props.location.state])

    return (
        <div id="admin-page">
            {pageHeader}
            {pageHeader.props.logged?
                <div>
                    <h1>HELLO MY FRIEND</h1>
                </div>
                :
                <div className="boxError">
                    <h1>Admin Page</h1>
                    <h2>ERROR 404</h2>
                    <h3>Page not found.</h3>
                </div>
            }
        </div>
    )
}

export default AdminPage;