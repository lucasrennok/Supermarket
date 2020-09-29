import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';

import './styles.css';
import { createMuiTheme, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';
import { Alert, AlertTitle } from '@material-ui/lab';

interface EditProps{
    adminuser: string,
    adminpass: string
}

const EditForm: React.FC<EditProps> = (props) => {
    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleEditForm(e: FormEvent){
        e.preventDefault();

        let errorFound = true;
       
        if(!errorFound){
        
        }
    }

    return (
        <div id="categoryFormComp">
            <ThemeProvider theme={themeFont}>
                <form noValidate autoComplete="off">
                    <fieldset id="categoryForm">
                    <legend>CREATE CATEGORY</legend>
                        
                        {/* <div className="inputBox">
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Description" variant="standard" onChange={(e)=>setDescription(e.target.value)}/>
                        </div> */}
                        
                        <div className="buttonsBox">
                            <button type="submit" onClick={handleEditForm}>Submit</button>
                        </div>

                    </fieldset>
                </form>
            </ThemeProvider>
        </div>
    )
}

export default EditForm;