import { Button, createMuiTheme, FormHelperText, TextField, ThemeProvider } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader/PageHeader';
import Tuple from '../../components/Tuple/Tuple';
import api from '../../services/api';
import EditIcon from '../../assets/images/icons/editIcon.png'

import './styles.css';
import { Alert, AlertTitle } from '@material-ui/lab';
import { Link, Redirect } from 'react-router-dom';

function EditUserPage(props: any){
    const [pageHeader, setPageHeader] = useState((<PageHeader logged={false} typeUser="user"/>))
    const [tuplesEdit, setTuplesEdit] = useState([false, <h3>Something went wrong...</h3>])
    const [password, setPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [passwordError, setPasswordError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    const [repeatPasswordError, setRepeatPasswordError] = useState(<FormHelperText className="errorHelper" error></FormHelperText>);
    
    const [outputPassword, setOutputPassword] = useState(<div></div>);

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 22
        },
        palette: {
            primary: {
              main: '#2371b9',
            },
            secondary: {
              main: 'rgb(226, 248, 217)',
            },
        },
    });

    useEffect(()=>{
        if(props.location.state!==undefined){
            if(props.location.state.username!==undefined && props.location.state.password!==undefined && props.location.state.type!==undefined){
                setPageHeader((<PageHeader logged={true} typeUser={props.location.state.type} username={props.location.state.username} password={props.location.state.password} update={false}/>));
            }
            api.get('/getuser?user='+encodeURIComponent(props.location.state.username)+'&password='+encodeURIComponent(props.location.state.password)+'&columnOrder='+encodeURIComponent('username')+'&order='+encodeURIComponent('asc')+'&textSearch='+encodeURIComponent(props.location.state.username)+'&filter='+encodeURIComponent('all')+'&exact=true')
                .then(response => {
                    let data = response.data
                    if(data.user!==undefined && data.user.length === 1){
                        // Abrir a consulta
                        let array: [{"label": string, "data": any, "disabled": boolean, "image": boolean}]
                        const jsonData = data.user[0]
                        array = [{"label": "label", "data": "data", "disabled": false, "image": false}]
                        array.pop()
                        Object.keys(jsonData).forEach(key => {
                            if(key!=='type'){
                                if(key!=='image_url'){
                                    array.push({"label": key, "data": jsonData[key], "disabled": false, "image": false})
                                }else{
                                    array.push({"label": key, "data": jsonData[key], "disabled": false, "image": true})
                                }
                            }
                        })
                        if(array.length>0){
                            setTuplesEdit([true, <Tuple arrayThings={array} type={'user'} PKTable={'username'} valuePK={props.location.state.username} adminuser={props.location.state.username} adminpass={props.location.state.password}>After</Tuple>])
                        }
                    }
                })
        }
    },[props.location.state])

    function handleEditPassword(){
        let errorFound = false;

        if(password==='' || password.length<6){
            errorFound = true;
            setPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Length smaller than 6</FormHelperText>)
        }else{
            setPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(repeatPassword!==password){
            errorFound = true;
            setRepeatPasswordError(<FormHelperText className="errorHelper" error><strong>ERROR:</strong>~ Not the same password</FormHelperText>)
        }else{
            setRepeatPasswordError(<FormHelperText className="errorHelper" error></FormHelperText>);
        }

        if(!errorFound){
            api.post('alteruser', {
                valuePk: props.location.state.username,
                change: 'password',
                valueChange: password,
                user: props.location.state.username,
                pass: props.location.state.password
            }).then(response => {
                const data = response.data;
                //output Alert
                if(data.error>0){
                    setOutputPassword(
                        <div className="alertBox" key="errorPK">
                            <Alert className="alertBox" variant="outlined" severity="error" color="info">
                                <AlertTitle><strong>Failed</strong></AlertTitle>        
                                Something went wrong!
                            </Alert>
                    </div>);
                }else{
                    setOutputPassword(<Redirect to={{pathname:"/"+props.location.state.type+'page', state:{"username": props.location.state.username, "password": password}}}/>)
                }
            })
        }
        
    }

    return (
        <div id="edit-user-page">
            <ThemeProvider theme={themeFont}>
                {pageHeader}
                <Link to={{pathname:"/"+props.location.state.type+'page', state:{"username": props.location.state.username, "password": props.location.state.password}}}>
                    <button type="button" id="returnButtonEditt">{'<- Return'}</button>
                </Link>
                {pageHeader.props.logged?
                    <div className="boxSuccess">
                        {tuplesEdit[1]}
                        {tuplesEdit[0] &&
                            (<div id="passEdit">
                                <div className="inputBox">
                                    <TextField required type="password"  className="editInputs" label="new password" variant="standard" onChange={(e)=>setPassword(e.target.value)}/>
                                    {passwordError}
                                </div>

                                <div className="inputBox">
                                    <TextField required type="password" className="editInputs" label="repeat new password" variant="standard" onChange={(e)=>setRepeatPassword(e.target.value)}/>
                                    {repeatPasswordError}
                                </div>

                                <Button id="confirmButtonPass" onClick={()=>{handleEditPassword()}}><img src={EditIcon} alt="edit" width="15"/>Change Password</Button>
                                {outputPassword}
                            </div>)
                        }
                    </div>
                    :
                    <div className="boxError">
                        <h1>Edit User Page</h1>
                        <h2>ERROR 401</h2>
                        <h3>You are not logged.</h3>
                    </div>
                }
            </ThemeProvider>
        </div>
    )
}

export default EditUserPage;