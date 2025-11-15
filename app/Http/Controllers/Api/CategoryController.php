<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Category::active()
            ->orderBy('position');

        if ($request->boolean('with_products')) {
            $query->with(['activeProducts' => function ($q) {
                $q->limit(6);
            }]);
        }

        $categories = $query->get();

        return response()->json($categories);
    }

    public function show($id)
    {
        $category = Category::with([
            'activeProducts' => function ($q) {
                $q->with(['variants' => function ($vq) {
                    $vq->where('status', 'active');
                }]);
            }
        ])
            ->active()
            ->findOrFail($id);

        return response()->json($category);
    }
}
