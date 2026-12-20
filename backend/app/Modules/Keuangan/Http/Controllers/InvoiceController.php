<?php

namespace App\Modules\Keuangan\Http\Controllers;

use App\Http\Controllers\Api\CrudController;
use App\Models\Invoice;

class InvoiceController extends CrudController
{
    protected string $model = Invoice::class;
    protected array $rules = ['member_id'=>'required|exists:members,id','components'=>'nullable|array','total'=>'required|integer|min:0','due_date'=>'nullable|date','status'=>'nullable|string','notes'=>'nullable|string'];
    protected array $with = ['member'];

    public function store(\Illuminate\Http\Request $request): \Illuminate\Http\JsonResponse
    {
        $data = $request->validate($this->rules);
        $data['invoice_number'] = 'INV-IC-'.now()->year.'-'.str_pad((string) (\App\Models\Invoice::count() + 1), 4, '0', STR_PAD_LEFT);
        return response()->json(['data' => \App\Models\Invoice::create($data)], 201);
    }

    public function payQris(int $id, \App\Modules\Keuangan\SumopodPaymentService $payment): \Illuminate\Http\JsonResponse
    {
        $invoice = \App\Models\Invoice::findOrFail($id);
        abort_if($invoice->status === 'lunas', 422, 'Tagihan sudah lunas.');
        return response()->json(['data' => ['payment_link_url' => $payment->createQrisPayment($invoice)]]);
    }

    public function status(int $id): \Illuminate\Http\JsonResponse
    {
        $invoice = \App\Models\Invoice::findOrFail($id);
        return response()->json(['data' => ['status' => $invoice->status, 'paid_at' => $invoice->paid_at]]);
    }
}
