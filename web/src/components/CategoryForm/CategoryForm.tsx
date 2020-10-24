import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';

import './styles.css';
import { createMuiTheme, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';
import { Alert, AlertTitle } from '@material-ui/lab';

interface CategoryProps{
    adminuser: string,
    adminpass: string
}

const CategoryForm: React.FC<CategoryProps> = (props) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [outputAfterRegister, setOutputAfterRegister] = useState(<div></div>);

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleCreateCategory(e: FormEvent){
        e.preventDefault();

        let errorFound = false;
        if(name.length===0 || name===undefined){
            errorFound = true;
            setOutputAfterRegister(
                <div className="alertBox">
                    <Alert className="alertBox" variant="outlined" severity="error" color="info">
                        <AlertTitle><strong>Error</strong></AlertTitle>        
                        Name is empty.
                    </Alert>
                </div>
            );
        }

        if(!errorFound){
            api.post('createcategory', {
                name,
                description,
                username: props.adminuser,
                password: props.adminpass
            }).then(response => {
                const data = response.data;
                
                if(data.error===1){
                    setOutputAfterRegister(
                        <div className="alertBox">
                            <Alert className="alertBox" variant="outlined" severity="error" color="info">
                                <AlertTitle><strong>Error</strong></AlertTitle>        
                                Something is wrong.
                            </Alert>
                        </div>
                    );
                }else if(data.error===0){
                    setOutputAfterRegister(
                        <div className="alertBox">
                            <Alert className="alertBox" variant="outlined" severity="success" color="info">
                                <AlertTitle><strong>Success</strong></AlertTitle>        
                                Successfully created!
                            </Alert>
                        </div>
                    );
                }
            })
        }
    }

    return (
        <div id="categoryFormComp">
            <ThemeProvider theme={themeFont}>
                <form noValidate autoComplete="off">
                    <fieldset id="categoryForm">
                    <legend>CREATE CATEGORY</legend>
                        
                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Description" variant="standard" onChange={(e)=>setDescription(e.target.value)}/>
                        </div>
                        
                        <div className="buttonsBox">
                            <button type="submit" onClick={handleCreateCategory}>Submit</button>
                            {outputAfterRegister}
                        </div>

                    </fieldset>
                </form>
            </ThemeProvider>
        </div>
    )
}

export default CategoryForm;