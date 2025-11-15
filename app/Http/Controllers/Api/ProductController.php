<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'variants' => function ($q) {
            $q->where('status', 'active')->orderBy('position');
        }])
            ->active();

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Search by name
        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        // Handle limit parameter
        $limit = $request->get('limit', 15);
        if ($limit === 'all') {
            $products = $query->get();
        } else {
            $products = $query->paginate((int)$limit);
        }

        // Add is_favorited flag for each product if user is authenticated
        if (auth('sanctum')->check() || auth('web')->check()) {
            $user = auth('sanctum')->user() ?? auth('web')->user();
            $favoriteProductIds = $user->favorites()->pluck('product_id')->toArray();
            
            if ($limit === 'all') {
                $products->each(function ($product) use ($favoriteProductIds) {
                    $product->is_favorited = in_array($product->id, $favoriteProductIds);
                });
            } else {
                $products->getCollection()->each(function ($product) use ($favoriteProductIds) {
                    $product->is_favorited = in_array($product->id, $favoriteProductIds);
                });
            }
        } else {
            if ($limit === 'all') {
                $products->each(function ($product) {
                    $product->is_favorited = false;
                });
            } else {
                $products->getCollection()->each(function ($product) {
                    $product->is_favorited = false;
                });
            }
        }

        return response()->json($products);
    }

    public function show($id)
    {
        $product = Product::with([
            'category',
            'variants' => function ($q) {
                $q->where('status', 'active')->orderBy('position');
            },
            'reviews.user'
        ])
            ->active()
            ->findOrFail($id);

        // Add is_favorited flag if user is authenticated
        if (auth('sanctum')->check() || auth('web')->check()) {
            $user = auth('sanctum')->user() ?? auth('web')->user();
            $product->is_favorited = $user
                ->favorites()
                ->where('product_id', $product->id)
                ->exists();
        } else {
            $product->is_favorited = false;
        }

        return response()->json($product);
    }
}
