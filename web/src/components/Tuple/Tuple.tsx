import { Button, TextField } from "@material-ui/core";
import React, { useEffect, useState } from 'react';
import api from "../../services/api";
import EditIcon from '../../assets/images/icons/editIcon.png'

import './styles.css'
import { Redirect } from "react-router-dom";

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
    const [redirectLoginPage, setRedirectLoginPage] = useState([<div></div>]);

    function handleEditTuple(){
        Object.keys(allData).forEach(async (key: string) => {
            //@ts-ignore
            let dataOfKey = allData[key]
            if(props.PKTable !== key){
                await api.post('alter'+props.type, {
                    valuePk: props.valuePK,
                    change: key,
                    valueChange: dataOfKey,
                    user: props.adminuser,
                    pass: props.adminpass
                }).then(response => {
                    const data = response.data;

                    //output Alert
                })
            }
        })
        //@ts-ignore
        let dataOfKey = allData[props.PKTable]
        if(dataOfKey!==undefined){
            api.post('alter'+props.type, {
                valuePk: props.valuePK,
                change: props.PKTable,
                valueChange: dataOfKey,
                user: props.adminuser,
                pass: props.adminpass
            }).then(response => {
                const data = response.data;
                //output Alert
                if(props.adminuser === props.valuePK){
                    setRedirectLoginPage([<Redirect to="/dev" />]);
                }
            })
        }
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
            {redirectLoginPage}
        </div>
    );
}

export default Tuple;