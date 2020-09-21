import { createMuiTheme, TableCell, TableHead, TableRow, TableSortLabel, ThemeProvider } from "@material-ui/core";
import React, { useState } from 'react';

import './styles.css'

interface SearchAreaPropTypes{
    text: string,
    typeSearch: number,
    orderBy: string,
    order: string
}

const SearchArea: React.FC<SearchAreaPropTypes> = (props) => {
    const [sortColumn, setSortColumn] = useState(props.orderBy);
    const [typeSort, setTypeSort] = useState(props.order)
    const [dataRows, setDataRows] = useState(<TableRow></TableRow>)
    
    const themeFont = createMuiTheme({
        typography: {
            fontFamily: 'Poppins, Arial',
            fontSize: 19,
        },
    });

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
        <TableHead>
            <ThemeProvider theme={themeFont}>
            <TableRow>
                {tableHeaderNamesColumns[props.typeSearch].map((tableHeaderColumn) => (
                <TableCell
                    key={tableHeaderColumn.id}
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
                    {sortColumn === tableHeaderColumn.id ? (
                        <span>
                        {typeSort === 'desc' ? '_Sorted Descending_' : '_Sorted Ascending_'}
                        </span>
                    ) : null}
                    </TableSortLabel>
                </TableCell>
                ))}
            </TableRow>
            {dataRows}
            </ThemeProvider>
        </TableHead>
    );
}

export default SearchArea;