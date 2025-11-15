<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Favorite;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $favorites = $user->favorites()
            ->with(['media', 'variants' => function ($q) {
                $q->where('is_active', true);
            }])
            ->where('is_active', true)
            ->paginate($request->get('per_page', 15));

        return response()->json($favorites);
    }

    public function toggle(Request $request, $productId)
    {
        $request->validate([
            'product_id' => 'sometimes|exists:products,id',
        ]);

        $user = $request->user();

        $favorite = Favorite::where('user_id', $user->id)
            ->where('product_id', $productId)
            ->first();

        if ($favorite) {
            $favorite->delete();
            $message = 'Product removed from favorites';
            $is_favorited = false;
        } else {
            Favorite::create([
                'user_id' => $user->id,
                'product_id' => $productId,
            ]);
            $message = 'Product added to favorites';
            $is_favorited = true;
        }

        return response()->json([
            'message' => $message,
            'is_favorited' => $is_favorited,
        ]);
    }
}
