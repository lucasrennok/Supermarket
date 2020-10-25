import { Button, TextField } from "@material-ui/core";
import React, { useEffect, useState } from 'react';
import api from "../../services/api";
import DeleteIcon from '../../assets/images/icons/deleteIcon.png'
import EditIcon from '../../assets/images/icons/editIcon.png'
import MagnifierIcon from '../../assets/images/icons/magnifierIcon.png'

import './styles.css'

interface TuplePropTypes{
    arrayThings?: [{"label": string, "disabled": boolean}]
}

const Tuple: React.FC<TuplePropTypes> = (props) => {
    
    return (
        <div>
            Test
            {props.arrayThings && props.arrayThings.map(thing => {
                return (<div className="inputBox">
                    <TextField required className="inputOutline" label={thing.label} variant="standard" onChange={(e)=>console.log(e.target.value)} disabled={thing.disabled}/>
                    <Button><img src={EditIcon} alt="edit" width="15"/></Button>
                </div>)
            })}
        </div>
    );
}

export default Tuple;