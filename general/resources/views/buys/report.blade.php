@extends('layouts.app')

@section('content')
    <section class="content-header">
        <h1 class="pull-left">Relatório de receitas</h1>
        
    </section>
    <div class="content">
        <div class="clearfix"></div>

        @include('flash::message')

        <div class="clearfix"></div>
        <div class="box box-primary">
            <div class="box-body">
                <h2>Selecione as datas limite para obter o relatório:</h2>
                <form class="form-inline">
                    <div class="form-group column">
                        <label for="example-date-input" class="col-2 col-form-label">Data inicial:</label>
                        <div class="col-10">
                            <input class="form-control" type="date" value="" id="initialDate">
                        </div>

                        <label for="example-date-input" class="col-2 col-form-label">Data final:</label>
                        <div class="col-10">
                            <input class="form-control" type="date" value="" id="finalDate">
                        </div>
                    </div>
                </form>
                <br>
                <div class="col-10">
                    <button class="btn btn-primary" id="graphButton" onclick="plotChart()">Gerar Relatório</button>
                </div>

                <br>
                <canvas id="canvas" height="280" width="600"></canvas>
                
                <h2>Total acumulado: <p id="total">545,55</p></h2>
            </div>
        </div>
        <div class="text-center">

        <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/2.6.0/Chart.bundle.js" charset="utf-8"></script>
        <script>
            var initialDate = document.getElementById("initialDate").value;
            initialDate = initialDate.length == 0 ? "2020-01-01" : initialDate;
            var finalDate = document.getElementById("finalDate").value;
            finalDate = finalDate.length == 0 ? "2021-01-01" : finalDate;
            
            var url = "http://localhost:8000/report/generate/"+initialDate+"/"+finalDate;
            var dates = new Array();
            var incoming = new Array();
            var total = 0.0;
            
            fetch(url).then(function (response){
                return response.json();
            }).then(function (json){
                
                json.forEach(function(data){
                    var year = data.date.substring(0, 4);
                    var month = data.date.substring(5, 7);
                    var day = data.date.substring(8, 10);
                    var realDate = day + "/" + month + "/" + year;
                    
                    var index = dates.indexOf(realDate);
                    if(index === -1){
                        dates.push(realDate);
                        incoming.push(data.total_value);
                    }
                    else incoming[index] += data.total_value;

                    total += data.total_value;
                });
                var ctx = document.getElementById("canvas").getContext('2d');
                var myChart = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels:dates,
                        datasets: [{
                            label: 'Rendimento (R$)',
                            data: incoming,
                            borderWidth: 1,
                            backgroundColor: '#F39C12'
                        }]
                    },
                    options: {
                        scales: {
                            yAxes: [{
                                ticks: {
                                    beginAtZero:true
                                }
                            }]
                        }
                    }
                });
                document.getElementById("total").innerHTML = "R$ " + total;
                var button = document.getElementById("graphButton");
                graphButton.addEventListener("click", function(){
                    myChart.destroy();
                });
            })

            function plotChart(){
                var initialDate = document.getElementById("initialDate").value;
                initialDate = initialDate.length == 0 ? "2020-01-01" : initialDate;
                var finalDate = document.getElementById("finalDate").value;
                finalDate = finalDate.length == 0 ? "2021-01-01" : finalDate;
                
                var url = "http://localhost:8000/report/generate/"+initialDate+"/"+finalDate;

                var dates = new Array();
                var incoming = new Array();
                var total = 0.0;
                
                fetch(url).then(function (response){
                    return response.json();
                }).then(function (json){
                    
                    json.forEach(function(data){
                        var year = data.date.substring(0, 4);
                        var month = data.date.substring(5, 7);
                        var day = data.date.substring(8, 10);
                        var realDate = day + "/" + month + "/" + year;
                        
                        var index = dates.indexOf(realDate);
                        if(index === -1){
                            dates.push(realDate);
                            incoming.push(data.total_value);
                        }
                        else incoming[index] += data.total_value;

                        total += data.total_value;
                    });

                    var ctx = document.getElementById("canvas").getContext('2d');
                    ctx.clearRect(0, 0, ctx.width, ctx.height);
                    
                    var myChart = new Chart(ctx, {
                        type: 'bar',
                        data: {
                            labels:dates,
                            datasets: [{
                                label: 'Rendimento (R$)',
                                data: incoming,
                                borderWidth: 1,
                                backgroundColor: '#F39C12'
                            }]
                        },
                        options: {
                            scales: {
                                yAxes: [{
                                    ticks: {
                                        beginAtZero:true
                                    }
                                }]
                            }
                        }
                    });
                    document.getElementById("total").innerHTML = "R$ " + total;
                    var button = document.getElementById("graphButton");
                    graphButton.addEventListener("click", function(){
                        myChart.destroy();
                    });
                })
            }
        </script>
        </div>
    </div>
@endsection