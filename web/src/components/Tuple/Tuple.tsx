import { Button, TextField } from "@material-ui/core";
import React, { useEffect, useState } from 'react';
import api from "../../services/api";
import DeleteIcon from '../../assets/images/icons/deleteIcon.png'
import EditIcon from '../../assets/images/icons/editIcon.png'
import MagnifierIcon from '../../assets/images/icons/magnifierIcon.png'

import './styles.css'

interface TuplePropTypes{
    arrayThings?: [{"label": string, "data": any, "disabled": boolean, "image": boolean}],
    type: string,
    PKTable: any,
    valuePK: any,
    adminuser?: string,
    adminpass?: string
}

const Tuple: React.FC<TuplePropTypes> = (props) => {
    const [allData, setAllData] = useState({})

    function handleEditTuple(){
        Object.keys(allData).forEach((key: string) => {
            //@ts-ignore
            let dataOfKey = allData[key]
            api.post('alter'+props.type, {
                // pk: props.PKTable,
                valuePk: props.valuePK,
                change: key,
                valueChange: dataOfKey,
                user: props.adminuser,
                pass: props.adminpass
            }).then(response => {
                const data = response.data;
                //output Alert
            })
        })
    }

    return (
        <div id="tupleComp">
            {props.arrayThings && props.arrayThings.map(thing => {
                return (<div className="inputBox" key={thing.label}>
                    {thing.image && <img src={thing.data} alt="image" />}
                    <TextField required className="editInputs" defaultValue={thing.data} label={thing.label} variant="standard" onChange={(e)=>{setAllData({...allData, [thing.label]: e.target.value})}} disabled={thing.disabled}/>
                </div>)
            })}
            <Button id="confirmButton" onClick={()=>{handleEditTuple()}}><img src={EditIcon} alt="edit" width="15"/>Send New Data</Button>
        </div>
    );
}

export default Tuple;