import { Button, createMuiTheme, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, ThemeProvider } from "@material-ui/core";
import React, { useEffect, useState } from 'react';
import api from "../../services/api";
import DeleteIcon from '../../assets/images/icons/deleteIcon.png'
import MagnifierIcon from '../../assets/images/icons/magnifierIcon.png'

import './styles.css'
import Tuple from "../Tuple/Tuple";

interface SearchAreaPropTypes{
    text: string,
    typeSearch: number,
    typeSearchName: string,
    orderBy: string,
    order: string,
    adminuser: string,
    adminpass: string,
    filter: string
}

const SearchArea: React.FC<SearchAreaPropTypes> = (props) => {
    const [sortColumn, setSortColumn] = useState(props.orderBy);
    const [typeSort, setTypeSort] = useState(props.order)
    const [dataRows, setDataRows] = useState([<TableRow key="rowCleaned"></TableRow>])
    const [showTuple, setShowTuple] = useState([false,<div>Before</div>])
    const [deleted, setDeleted] = useState(false)
    
    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 19,
        },
    });

    useEffect(()=>{
        //reset
        api.get('/get'+props.typeSearchName+'?user='+encodeURIComponent(props.adminuser)+'&password='+encodeURIComponent(props.adminpass)+'&columnOrder='+encodeURIComponent(sortColumn)+'&order='+encodeURIComponent(typeSort)+'&textSearch='+encodeURIComponent(props.text)+'&filter='+encodeURIComponent(props.filter)).then(response => {
            let dataToUse: any;
            let primaryKeySave = '';
            for(let valueData in response.data){
                if(valueData==='pk'){
                    primaryKeySave = response.data[valueData];
                }else if(valueData!=='error'){
                    dataToUse = response.data[valueData]
                }
            }
            let auxVector = [];
            for(let i=0; i<dataToUse.length; i++){
                let primaryKeyValue = '';
                let tableCells = [];
                for(let value in dataToUse[i]){
                    if(value!=='image_url'){
                        tableCells[tableCells.length] = (
                            <TableCell key={'col'+props.typeSearch+'-'+i+'-'+value} align='left' padding='default'>
                                {dataToUse[i][value]}
                            </TableCell>
                        )
                    }
                    if(value===primaryKeySave){
                        primaryKeyValue = dataToUse[i][value];
                    }
                }
                if(props.typeSearchName!=='history'){
                    tableCells = [...tableCells,
                        <TableCell key={'col'+props.typeSearch+'-'+i+'-delete'} onClick={() => {handleDeleteThis(primaryKeyValue)}} align='right' padding='none'>
                            <Button><img src={DeleteIcon} alt="delete" width="15"/></Button>
                        </TableCell>,
                        <TableCell key={'col'+props.typeSearch+'-'+i+'-show'} onClick={() => {handleShowThis(primaryKeyValue, primaryKeySave)}} align='right' padding='none'>
                            <Button><img src={MagnifierIcon} alt="show" width="15"/></Button>
                        </TableCell>
                    ]
                }
                auxVector[auxVector.length] = (
                    <TableRow key={'row-number-'+i}  >
                        {tableCells}
                    </TableRow>
                )
            }
            setDataRows(auxVector);
        });
    },[sortColumn, typeSort, props.text, showTuple[0], deleted]);

    const tableHeaderNamesColumns = [
        [ //Users
            { id: 'username', numeric: false, disablePadding: false, label: 'Username' },
            { id: 'name', numeric: false, disablePadding: false, label: 'Name' },
            { id: 'email', numeric: false, disablePadding: false, label: 'E-mail' },
            { id: 'phone', numeric: false, disablePadding: false, label: 'Phone' },
            { id: 'type', numeric: false, disablePadding: false, label: 'Type' },
        ],
        [ //Categories            
            { id: 'name', numeric: false, disablePadding: false, label: 'Name' },
            { id: 'description', numeric: false, disablePadding: false, label: 'Description' },
        ],
        [ //Products
            { id: 'id', numeric: false, disablePadding: false, label: 'ID' },
            { id: 'name', numeric: false, disablePadding: false, label: 'Name' },
            { id: 'description', numeric: false, disablePadding: false, label: 'Description' },
            { id: 'category', numeric: false, disablePadding: false, label: 'Category' }
        ],
        [ //Offers
            { id: 'id', numeric: false, disablePadding: false, label: 'ID' },
            { id: 'price', numeric: false, disablePadding: false, label: 'Price' },
            { id: 'quantity', numeric: false, disablePadding: false, label: 'Quantity' },
            { id: 'product_id', numeric: false, disablePadding: false, label: 'Product ID' },
            { id: 'quantity_type', numeric: false, disablePadding: false, label: 'Type Quantity' },
            { id: 'provider', numeric: false, disablePadding: false, label: 'Provider' },
            { id: 'status', numeric: false, disablePadding: false, label: 'Status' },
        ],
        [ //History
            { id: 'id', numeric: false, disablePadding: false, label: 'ID_Request' },
            { id: 'created_at', numeric: false, disablePadding: false, label: 'Time' },
            { id: 'username', numeric: false, disablePadding: false, label: 'Username' },
            { id: 'action', numeric: false, disablePadding: false, label: 'Action' },
        ]
    ];

    function handleDeleteThis(valuePKToDel: string){
        api.delete('/delete'+props.typeSearchName+'?user='+encodeURIComponent(props.adminuser)+'&password='+encodeURIComponent(props.adminpass)+'&pktodel='+encodeURIComponent(valuePKToDel))
        .then(() => {
            setDeleted(!deleted)
        })
    }

    function handleShowThis(valuePKToShow: string, PKTable: string){
        api.get('/get'+props.typeSearchName+'?user='+encodeURIComponent(props.adminuser)+'&password='+encodeURIComponent(props.adminpass)+'&columnOrder='+encodeURIComponent(sortColumn)+'&order='+encodeURIComponent(typeSort)+'&textSearch='+encodeURIComponent(valuePKToShow)+'&filter='+encodeURIComponent(PKTable)+'&exact=true')
            .then(response => {
                let data = response.data
                if(data[props.typeSearchName].length !== 1){
                    // alert
                    alert("This no more exists at the database.")
                }else{
                    // Abrir a consulta
                    console.log('certo', data[props.typeSearchName])
                    let array: [{"label": string, "data": any, "disabled": boolean, "image": boolean}]
                    const jsonData = data[props.typeSearchName][0]
                    array = [{"label": "label", "data": "data", "disabled": false, "image": false}]
                    array.pop()
                    Object.keys(jsonData).forEach(key => {
                        if(key!=='image_url'){
                            array.push({"label": key, "data": jsonData[key], "disabled": false, "image": false})
                        }else{
                            array.push({"label": key, "data": jsonData[key], "disabled": false, "image": true})
                        }
                    })
                    if(array.length>0){
                        setShowTuple([true, <Tuple arrayThings={array} type={props.typeSearchName} PKTable={PKTable} valuePK={valuePKToShow} adminuser={props.adminuser} adminpass={props.adminpass}>After</Tuple>])
                    }else{
                        setShowTuple([true, <div>ERROR! NOT FOUND</div>])
                    }
                }
            })
    }

    function createSortHandler(nameToSort: string){
        if(nameToSort===sortColumn){
            if(typeSort==='asc'){
                setTypeSort('desc')
            }else{
                setTypeSort('asc')
            }
        }else{
            setSortColumn(nameToSort);
            setTypeSort('asc')
        }
    }

    return (
        <TableContainer>
            {showTuple[0]===false?
                <Table key='table'>
                    <TableHead key='tableHead'>
                        <ThemeProvider theme={themeFont}>
                        <TableRow key='first-row'>
                            {tableHeaderNamesColumns[props.typeSearch].map((tableHeaderColumn) => (
                            <TableCell
                                key={tableHeaderColumn.id+props.typeSearch}
                                align={tableHeaderColumn.numeric ? 'right' : 'left'}
                                padding={tableHeaderColumn.disablePadding ? 'none' : 'default'}
                                // @ts-ignore
                                sortDirection={sortColumn === tableHeaderColumn.id ? typeSort : false}
                            >
                                <TableSortLabel
                                    active={sortColumn === tableHeaderColumn.id}
                                    // @ts-ignore
                                    direction={sortColumn === tableHeaderColumn.id ? typeSort : 'asc'}
                                    onClick={() => {createSortHandler(tableHeaderColumn.id)}}
                                >
                                <strong>{tableHeaderColumn.label}</strong>
                                </TableSortLabel>
                            </TableCell>
                            ))}
                        </TableRow>
                        </ThemeProvider>
                    </TableHead>
                    <TableBody key='tableBody'>
                        {dataRows}
                    </TableBody>
                </Table>
                :
                <div id="return">
                    <button type="button" id="returnButton" onClick={()=>{setShowTuple([false, <div>Before</div>])}}>
                        {'<-'} Return
                    </button>
                    {showTuple[1]}
                </div>
            }
        </TableContainer>
    );
}

export default SearchArea;