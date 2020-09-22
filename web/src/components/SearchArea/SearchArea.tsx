import { Button, createMuiTheme, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField, ThemeProvider } from "@material-ui/core";
import React, { useEffect, useState } from 'react';
import api from "../../services/api";
import DeleteIcon from '../../assets/images/icons/deleteIcon.png'
import EditIcon from '../../assets/images/icons/editIcon.png'
import MagnifierIcon from '../../assets/images/icons/magnifierIcon.png'

import './styles.css'

interface SearchAreaPropTypes{
    text: string,
    typeSearch: number,
    orderBy: string,
    order: string,
    adminuser: string,
    adminpass: string
}

const SearchArea: React.FC<SearchAreaPropTypes> = (props) => {
    const [sortColumn, setSortColumn] = useState(props.orderBy);
    const [typeSort, setTypeSort] = useState(props.order)
    const [dataRows, setDataRows] = useState([<TableRow key='rowCleaned'></TableRow>])
    
    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 19,
        },
    });

    useEffect(()=>{
        const stringGetSearch = '/allusers?user='+encodeURIComponent(props.adminuser)+'&password='+encodeURIComponent(props.adminpass)+'&columnOrder='+encodeURIComponent(sortColumn)+'&order='+encodeURIComponent(typeSort)
        if(props.typeSearch===0){
            //reset
            api.get(stringGetSearch).then(response => {
                const dataUsers = response.data.users;
                let auxVector = [<TableRow key='rowCleaned'></TableRow>];
                for(let i=0; i<dataUsers.length; i++){
                    auxVector[auxVector.length] = (
                        <TableRow key={'row-number-'+i}  >
                            <TableCell key={'user-'+i+'-username'} align='left' padding='default'>
                                {dataUsers[i].username}
                            </TableCell>
                            <TableCell key={'user-'+i+'-name'} align='left' padding='default'>
                                {dataUsers[i].name}
                            </TableCell>
                            <TableCell key={'user-'+i+'-email'} align='left' padding='default'>
                                {dataUsers[i].email}
                            </TableCell>
                            <TableCell key={'user-'+i+'-phone'} align='left' padding='default'>
                                {dataUsers[i].phone}
                            </TableCell>
                            <TableCell key={'user-'+i+'-type'} align='left' padding='default'>
                                {dataUsers[i].type}
                            </TableCell>
                            <TableCell key={'user-'+i+'-delete'} onClick={() => {console.log('deletar')}} align='right' padding='none'>
                                <Button><img src={DeleteIcon} width="15"/></Button>
                            </TableCell>
                            <TableCell key={'user-'+i+'-edit'} onClick={() => {console.log('editar')}} align='right' padding='none'>
                                <Button><img src={EditIcon} width="15"/></Button>
                            </TableCell>
                            <TableCell key={'user-'+i+'-search'} onClick={() => {console.log('consultar')}} align='right' padding='none'>
                                <Button><img src={MagnifierIcon} width="15"/></Button>
                            </TableCell>
                        </TableRow>
                    )
                }
                setDataRows(auxVector);
            });
        }
    },[sortColumn, typeSort]);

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
            { id: 'name', numeric: false, disablePadding: false, label: 'Name' },
            { id: 'description', numeric: false, disablePadding: false, label: 'Description' },
            { id: 'category', numeric: false, disablePadding: false, label: 'Category' },
            { id: 'provider', numeric: false, disablePadding: false, label: 'Provider' },
        ],
        [ //Offers
            { id: 'id', numeric: false, disablePadding: false, label: 'ID' },
            { id: 'price', numeric: false, disablePadding: false, label: 'Price' },
            { id: 'quantity', numeric: false, disablePadding: false, label: 'Quantity' },
            { id: 'product', numeric: false, disablePadding: false, label: 'Product' },
            { id: 'provider', numeric: false, disablePadding: false, label: 'Provider' },
            { id: 'status', numeric: false, disablePadding: false, label: 'Status' },
        ],
        [ //History
            { id: 'id', numeric: false, disablePadding: false, label: 'ID_Request' },
            { id: 'time', numeric: false, disablePadding: false, label: 'Time' },
            { id: 'username', numeric: false, disablePadding: false, label: 'Username' },
            { id: 'type', numeric: false, disablePadding: false, label: 'Type' },
            { id: 'action', numeric: false, disablePadding: false, label: 'Action' },
        ]
    ];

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
        </TableContainer>
    );
}

export default SearchArea;