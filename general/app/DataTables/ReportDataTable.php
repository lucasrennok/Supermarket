<?php

namespace App\DataTables;

use App\Models\Buy;
use App\Services\DataTablesDefaults;
use Yajra\DataTables\Services\DataTable;
use Yajra\DataTables\EloquentDataTable;
use Yajra\DataTables\Datatables;
use Request;
use DB;

class ReportDataTable extends DataTable{

    public function dataTable($query){
       
        $buys = Buy::select(
            "buys.*",
            DB::raw("(
                SELECT users.name
                FROM users
                WHERE buys.user_id = users.id
            ) as client_name"),
            DB::raw("DATE_FORMAT(buys.date,'%d/%m/%Y') as readable_date")
        )->where('is_delivered', true);
        

        return DataTables::of($buys)
            ->filterColumn('client_name', function($query, $keyword){
                $query->whereRaw("(
                    SELECT users.name
                    FROM users
                    WHERE buys.user_id = users.id
                ) like ?", ["%{$keyword}%"]);
            })
            ->editColumn("total_value", function ($buy) {
                $formated = "R$ " . number_format($buy->total_value, 2, ',', '.');
                return $formated;
            })
            ->filterColumn('readable_date', function($query, $keyword){
                $query->whereRaw("
                    DATE_FORMAT(buys.date,'%d/%m/%Y')
                like ?", ["%{$keyword}%"]);
            })
            ->rawColumns(["client_name"]);
    }

  
    public function query(Buy $model){
        return $model->newQuery();
    }

    public function html(){
        return $this->builder()
            ->columns($this->getColumns())
            ->minifiedAjax()
            ->parameters(DataTablesDefaults::getParameters());
    }


    protected function getColumns(){
        return [
            "readable_date" => ["date" => "readable_date", "render" => "(data!=null)? ((data.length>180)? data.substr(0,180)+'...' : data) : '-'", "title" => "Data"],
            "client_name" => ["name" => "client_name", "render" => "(data!=null)? ((data.length>180)? data.substr(0,180)+'...' : data) : '-'", "title" => "Cliente"],
            "total_value" => ["date" => "total_value", "render" => "(data!=null)? ((data.length>180)? data.substr(0,180)+'...' : data) : '-'", "title" => "Valor Total"],
        ];
    }

    protected function filename(){
        return 'buysdatatable_' . time();
    }
}
