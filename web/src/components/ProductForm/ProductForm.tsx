import React, { FormEvent, useState } from 'react';
import 'react-phone-number-input/style.css';

import './styles.css';
import { createMuiTheme, TextField, ThemeProvider } from '@material-ui/core';
import api from '../../services/api';
import { Alert, AlertTitle } from '@material-ui/lab';

interface ProductProps{
    adminuser: string,
    adminpass: string
}

const ProductForm: React.FC<ProductProps> = (props) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [outputAfterRegister, setOutputAfterRegister] = useState(<div></div>);

    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 18,
        },
    });

    function handleCreateProduct(e: FormEvent){
        e.preventDefault();

        let errorFound = false;
        if(name.length===0 && description.length===0 && imageUrl.length===0 && category.length===0){
            errorFound = true;
            setOutputAfterRegister(
                <div className="alertBox">
                    <Alert className="alertBox" variant="outlined" severity="error" color="info">
                        <AlertTitle><strong>Error</strong></AlertTitle>        
                        Some input is empty.
                    </Alert>
                </div>
            );
        }

        if(!errorFound){
            api.post('createproduct', {
                name,
                description,
                image_url: imageUrl,
                category,
                user: props.adminuser,
                password: props.adminpass
            }).then(response => {
                const data = response.data;
                
                if(data.error>0){
                    setOutputAfterRegister(
                        <div className="alertBox">
                            <Alert className="alertBox" variant="outlined" severity="error" color="info">
                                <AlertTitle><strong>Error</strong></AlertTitle>        
                                Something went wrong.
                            </Alert>
                        </div>
                    );
                }else{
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
        <div id="productFormComp">
            <ThemeProvider theme={themeFont}>
                <form noValidate autoComplete="off">
                    <fieldset id="productForm">
                    <legend>CREATE PRODUCT</legend>
                        
                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Name" variant="standard" onChange={(e)=>setName(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Description" variant="standard" onChange={(e)=>setDescription(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Image URL" variant="standard" onChange={(e)=>setImageUrl(e.target.value)}/>
                        </div>

                        <div className="inputBox">
                            <TextField required className="inputOutline" label="Category" variant="standard" onChange={(e)=>setCategory(e.target.value)}/>
                        </div>
                        
                        <div className="buttonsBox">
                            <button type="submit" onClick={handleCreateProduct}>Submit</button>
                            {outputAfterRegister}
                        </div>

                    </fieldset>
                </form>
            </ThemeProvider>
        </div>
    )
}

export default ProductForm;