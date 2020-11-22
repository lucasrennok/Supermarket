<?php

namespace App\Http\Controllers;

use App\DataTables\BuyDataTable;
use App\DataTables\ReportDataTable;
use App\Http\Requests;
use App\Http\Requests\CreateBuyRequest;
use App\Http\Requests\UpdateBuyRequest;
use App\Repositories\BuyRepository;
use App\Repositories\CartRepository;
use App\Models\BuyProduct;
use App\Models\Product;
use App\Models\Cart;
use Flash;
use App\Http\Controllers\AppBaseController;
use Carbon\Carbon;
use Response;
use Illuminate\Support\Facades\DB;

class BuyController extends AppBaseController{
    /** @var  BuyRepository */
    private $buyRepository;
    private $cartRepository;


    public function __construct(BuyRepository $buyRepo, CartRepository $cartRepo)
    {
        $this->buyRepository = $buyRepo;
        $this->cartRepository = $cartRepo;
    }

    /**
     * Display a listing of the Buy.
     *
     * @param BuyDataTable $buyDataTable
     * @return Response
     */
    public function index(BuyDataTable $buyDataTable)
    {
        return $buyDataTable->render('buys.index');
    }

    public function report(ReportDataTable $ReportDataTable){
        return $ReportDataTable->render('buys.report');
    }

    public function generateReport($initalDate, $finalDate){
        $buy = DB::table('buys')->where('is_delivered', '=', 1)->where('date', '>=', $initalDate)->where('date', '<=', $finalDate)->get();
        return response()->json($buy);
    }

    /**
     * Store a newly created Buy in storage.
     *
     * @param CreateBuyRequest $request
     *
     * @return Response
     */
    public function store(CreateBuyRequest $request)
    {
        $input = $request->all();
        $buyInput["user_id"] = request()->user_id;
        $cart = Cart::where('user_id', $buyInput["user_id"])->first();
        $buyInput["is_delivered"] = false;
        $buyInput["total_value"] = 0;
        foreach($cart->products as $product => $quantity){
            $product_model = Product::find($product);
            $price = $product_model->price * $quantity;
            $buyInput["total_value"] += $price;
        }
        $buyInput["date"] = Carbon::now('America/Sao_Paulo');

        $buy = $this->buyRepository->create($buyInput);

        foreach($cart->products as $product => $quantity){
            $product_model = Product::find($product);
            $buy_product_input["buy_id"] = $buy->id;
            $buy_product_input["product_id"] = $product;
            $buy_product_input["product_quantity"] = $quantity;
            $buy_product_input["product_price"] = $product_model->price;
            BuyProduct::create($buy_product_input);
            // $product_model->stock -= $buy_product_input["product_quantity"];
            $product_model->save();
        }
        $this->destroy($buyInput["user_id"]);

        return response()->json([
            "buy" => true
        ], 200);
    }

    /**
     * Display the specified Buy.
     *
     * @param  int $id
     *
     * @return Response
     */
    public function show($id)
    {
        $buy = $this->buyRepository->find($id);

        if (empty($buy)) {
            Flash::error('Compra não encontrada.');

            return redirect(route('buys.index'));
        }

        return view('buys.show')->with('buy', $buy);
    }

    public function deliver($id)
    {
        $buy = $this->buyRepository->find($id);
        $buy->is_delivered = true;
        $buy->save();
        return redirect(route('buys.delivered'));
    }

    /**
     * Remove the specified Cart.
     *
     * @param  int $id_user
     *
     * @return Response
     */
    public function destroy($id_user)
    {
        $cart = Cart::where('user_id', $id_user)->first();

        if (empty($cart)) {
            Flash::error('Carrinho não encontrado');

            return redirect(route('store.index'));
        }
        $cart_id = $cart->id;
        $cart_rmv = $this->cartRepository->find($cart_id);

        $this->cartRepository->delete($cart_id);

        Flash::success('Produto deletado com sucesso.');

        return redirect(route('store.index'));
    }
}
