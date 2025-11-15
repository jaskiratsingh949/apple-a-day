<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\AppNotification;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    /**
     * Mock payment gateway
     */
    public function mockPayment(Request $request)
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'amount' => 'required|numeric|min:0',
            'simulate_failure' => 'nullable|boolean',
        ]);

        $order = Order::findOrFail($request->order_id);

        // Simulate payment processing delay
        sleep(1);

        // Simulate failure if requested (for testing)
        $success = !$request->boolean('simulate_failure');

        $payment = Payment::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'amount' => $request->amount,
            'currency' => 'INR',
            'provider' => 'mock',
            'status' => $success ? 'success' : 'failed',
            'transaction_id' => 'MOCK-' . strtoupper(uniqid()),
            'payment_reference' => 'REF-' . time(),
            'paid_at' => $success ? now() : null,
            'payload' => [
                'simulated' => true,
                'request_time' => now()->toDateTimeString(),
            ],
        ]);

        if ($success) {
            $order->update([
                'payment_status' => 'success',
                'order_status' => $order->order_status === 'pending' ? 'received' : $order->order_status,
            ]);

            // Create notification
            AppNotification::create([
                'user_id' => $order->user_id,
                'title' => 'Payment Successful',
                'message' => "Payment of ₹{$request->amount} for order {$order->order_code} was successful.",
                'type' => 'payment',
                'read_status' => false,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Payment processed successfully',
                'payment' => $payment,
                'order' => $order,
            ]);
        } else {
            $order->update([
                'payment_status' => 'failed',
            ]);

            // Create notification
            AppNotification::create([
                'user_id' => $order->user_id,
                'title' => 'Payment Failed',
                'message' => "Payment for order {$order->order_code} failed. Please try again.",
                'type' => 'payment',
                'read_status' => false,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment failed. Please try again.',
                'payment' => $payment,
            ], 422);
        }
    }

    public function verifyPayment(Request $request, $transactionId)
    {
        $payment = Payment::where('transaction_id', $transactionId)
            ->with('order')
            ->firstOrFail();

        return response()->json([
            'payment' => $payment,
            'order' => $payment->order,
        ]);
    }
}
