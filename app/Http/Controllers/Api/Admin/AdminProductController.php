<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AdminProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'variants' => function($q) use ($request) {
            // For billing counter, only show active variants
            if ($request->has('status') && $request->status === 'active') {
                $q->where('status', 'active');
            }
            $q->orderBy('position');
        }])
            ->orderBy('position');

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Search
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

        return response()->json($products);
    }

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'position' => 'nullable|integer',
            'available_from' => 'nullable|date_format:H:i',
            'available_till' => 'nullable|date_format:H:i',
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'image' => 'nullable|image|max:2048',
            'variants' => 'nullable|array',
            'variants.*.name' => 'required|string',
            'variants.*.price' => 'required|numeric|min:0',
            'variants.*.position' => 'nullable|integer',
        ]);

        $product = DB::transaction(function () use ($request) {
            $data = $request->except(['image', 'variants']);
            
            // Handle image upload
            if ($request->hasFile('image')) {
                $imagePath = $request->file('image')->store('products', 'public');
                $data['image'] = $imagePath;
            }

            $product = Product::create($data);

            // Create variants
            if ($request->has('variants')) {
                foreach ($request->variants as $index => $variantData) {
                    $product->variants()->create([
                        'name' => $variantData['name'],
                        'price' => $variantData['price'],
                        'special_price' => $variantData['special_price'] ?? null,
                        'special_price_from' => $variantData['special_price_from'] ?? null,
                        'special_price_till' => $variantData['special_price_till'] ?? null,
                        'position' => $variantData['position'] ?? $index,
                        'status' => $variantData['status'] ?? 'active',
                    ]);
                }
            }

            return $product;
        });

        $product->load(['category', 'variants']);

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product,
        ], 201);
    }

    public function show($id)
    {
        $product = Product::with(['category', 'variants'])
            ->findOrFail($id);

        return response()->json($product);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'position' => 'nullable|integer',
            'available_from' => 'nullable|date_format:H:i',
            'available_till' => 'nullable|date_format:H:i',
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'image' => 'nullable|image|max:2048',
        ]);

        DB::transaction(function () use ($request, $product) {
            $data = $request->except(['image', 'variants']);

            // Handle image upload
            if ($request->hasFile('image')) {
                // Delete old image
                if ($product->image) {
                    Storage::disk('public')->delete($product->image);
                }
                $imagePath = $request->file('image')->store('products', 'public');
                $data['image'] = $imagePath;
            }

            $product->update($data);
        });

        $product->load(['category', 'variants']);

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product,
        ]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        
        // Delete image if exists
        if ($product->image) {
            Storage::disk('public')->delete($product->image);
        }
        
        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully',
        ]);
    }

    public function toggleActive(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $newStatus = $product->status === 'active' ? 'inactive' : 'active';
        $product->update(['status' => $newStatus]);

        return response()->json([
            'message' => 'Product status updated successfully',
            'product' => $product,
        ]);
    }

    public function storeVariant(Request $request, $productId)
    {
        $request->validate([
            'name' => 'required|string',
            'price' => 'required|numeric|min:0',
            'special_price' => 'nullable|numeric|min:0',
            'special_price_from' => 'nullable|date',
            'special_price_till' => 'nullable|date|after:special_price_from',
            'position' => 'nullable|integer',
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        $product = Product::findOrFail($productId);
        
        $variant = $product->variants()->create($request->all());

        return response()->json([
            'message' => 'Variant created successfully',
            'variant' => $variant,
        ], 201);
    }

    public function updateVariant(Request $request, $productId, $variantId)
    {
        $request->validate([
            'name' => 'sometimes|string',
            'price' => 'sometimes|numeric|min:0',
            'special_price' => 'nullable|numeric|min:0',
            'special_price_from' => 'nullable|date',
            'special_price_till' => 'nullable|date|after:special_price_from',
            'position' => 'nullable|integer',
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
        ]);

        $variant = ProductVariant::where('product_id', $productId)
            ->findOrFail($variantId);
        
        $variant->update($request->all());

        return response()->json([
            'message' => 'Variant updated successfully',
            'variant' => $variant,
        ]);
    }

    public function destroyVariant($productId, $variantId)
    {
        $variant = ProductVariant::where('product_id', $productId)
            ->findOrFail($variantId);
        
        $variant->delete();

        return response()->json([
            'message' => 'Variant deleted successfully',
        ]);
    }
}
