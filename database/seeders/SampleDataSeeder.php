<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SampleDataSeeder extends Seeder
{
    /**
     * Run the database seeder.
     */
    public function run(): void
    {
        // Create admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@appleaday.com'],
            [
                'first_name' => 'Admin',
                'last_name' => 'User',
                'password' => Hash::make('admin123'),
                'mobile_no' => '+91 9876543210',
                'role' => 'admin',
                'status' => 'active',
            ]
        );
        $admin->assignRole('admin');
        $this->command->info('Admin user created: admin@appleaday.com / admin123');

        // Create staff user
        $staff = User::firstOrCreate(
            ['email' => 'staff@appleaday.com'],
            [
                'first_name' => 'Kitchen',
                'last_name' => 'Staff',
                'password' => Hash::make('staff123'),
                'mobile_no' => '+91 9876543211',
                'role' => 'staff',
                'status' => 'active',
            ]
        );
        $staff->assignRole('staff');
        $this->command->info('Staff user created: staff@appleaday.com / staff123');

        // Create test students
        $students = [
            ['first_name' => 'Gunjan', 'last_name' => 'Sharma', 'email' => 'gunjan@example.com', 'mobile_no' => '+91 9876543220'],
            ['first_name' => 'Raj', 'last_name' => 'Kumar', 'email' => 'raj@example.com', 'mobile_no' => '+91 9876543221'],
            ['first_name' => 'Priya', 'last_name' => 'Singh', 'email' => 'priya@example.com', 'mobile_no' => '+91 9876543222'],
            ['first_name' => 'Amit', 'last_name' => 'Patel', 'email' => 'amit@example.com', 'mobile_no' => '+91 9876543223'],
        ];

        foreach ($students as $studentData) {
            $student = User::firstOrCreate(
                ['email' => $studentData['email']],
                [
                    'first_name' => $studentData['first_name'],
                    'last_name' => $studentData['last_name'],
                    'password' => Hash::make('password'),
                    'mobile_no' => $studentData['mobile_no'],
                    'role' => 'student',
                    'status' => 'active',
                ]
            );
            $student->assignRole('student');
        }
        $this->command->info('Test students created!');

        // Create categories
        $categoryImages = [
            'categories/X0EXsu0GkeDFlzyR2dTTtcQNbjLRDlPYUpMYdzX4.jpg',
            'categories/ec5ii81p2JZGrBR2cgXWN1XzQJyaazydulc6eadm.jpg',
            'categories/5qw9lnLiW4lAJSIUH1LvNMfStHqpfdd0MT5JxUmc.jpg',
            'categories/YjVZD2AeVNwYXLhzrKtLKoOF5WQbzATeOLDSFPxo.jpg',
        ];

        $categories = [
            [
                'name' => 'Breakfast',
                'slug' => 'breakfast',
                'description' => 'Start your day with our delicious breakfast items',
                'position' => 1,
                'image' => $categoryImages[0] ?? null,
                'available_from' => '06:00',
                'available_till' => '11:00',
                'status' => 'active',
            ],
            [
                'name' => 'Lunch',
                'slug' => 'lunch',
                'description' => 'Hearty meals to satisfy your appetite',
                'position' => 2,
                'image' => $categoryImages[1] ?? null,
                'available_from' => '11:00',
                'available_till' => '16:00',
                'status' => 'active',
            ],
            [
                'name' => 'Snacks',
                'slug' => 'snacks',
                'description' => 'Quick bites and snacks',
                'position' => 3,
                'image' => $categoryImages[2] ?? null,
                'available_from' => '10:00',
                'available_till' => '22:00',
                'status' => 'active',
            ],
            [
                'name' => 'Beverages',
                'slug' => 'beverages',
                'description' => 'Refreshing drinks to quench your thirst',
                'position' => 4,
                'image' => $categoryImages[3] ?? null,
                'status' => 'active',
            ],
        ];

        $createdCategories = [];
        foreach ($categories as $categoryData) {
            $category = Category::firstOrCreate(
                ['slug' => $categoryData['slug']],
                $categoryData
            );
            $createdCategories[] = $category;
        }
        $this->command->info('Categories created!');

        // Create products
        $products = [
            // Breakfast items
            [
                'category' => 'Breakfast',
                'name' => 'Aloo Paratha',
                'description' => 'Traditional North Indian flatbread stuffed with spiced potato filling, served with butter and pickle',
                'position' => 1,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Single', 'price' => 30.00, 'position' => 1],
                    ['name' => 'Double', 'price' => 50.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Breakfast',
                'name' => 'Paneer Paratha',
                'description' => 'Whole wheat flatbread stuffed with spiced cottage cheese, served with curd and pickle',
                'position' => 2,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Single', 'price' => 40.00, 'position' => 1],
                    ['name' => 'Double', 'price' => 70.00, 'position' => 2],
                ],
            ],
            
            // Lunch items
            [
                'category' => 'Lunch',
                'name' => 'Dal Tadka with Rice',
                'description' => 'Yellow lentils tempered with spices, served with steamed basmati rice',
                'position' => 1,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Regular', 'price' => 60.00, 'position' => 1],
                    ['name' => 'Large', 'price' => 90.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Lunch',
                'name' => 'Rajma Chawal',
                'description' => 'Kidney beans curry cooked in thick gravy, served with rice',
                'position' => 2,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Regular', 'price' => 70.00, 'position' => 1],
                    ['name' => 'Large', 'price' => 100.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Lunch',
                'name' => 'Chole Bhature',
                'description' => 'Spicy chickpea curry served with fluffy fried bread',
                'position' => 3,
                'status' => 'active',
                'variants' => [
                    ['name' => '1 Bhatura', 'price' => 50.00, 'position' => 1],
                    ['name' => '2 Bhature', 'price' => 80.00, 'position' => 2],
                ],
            ],

            // Snacks
            [
                'category' => 'Snacks',
                'name' => 'Idli with Sambhar',
                'description' => 'Steamed rice cakes served with lentil soup and chutney',
                'position' => 1,
                'status' => 'active',
                'variants' => [
                    ['name' => '2 Pieces', 'price' => 30.00, 'position' => 1],
                    ['name' => '4 Pieces', 'price' => 50.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Snacks',
                'name' => 'Poha',
                'description' => 'Flattened rice cooked with peanuts, curry leaves and spices',
                'position' => 2,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Regular', 'price' => 35.00, 'position' => 1],
                    ['name' => 'Large', 'price' => 55.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Snacks',
                'name' => 'Samosa',
                'description' => 'Crispy fried pastry filled with spiced potatoes and peas',
                'position' => 3,
                'status' => 'active',
                'variants' => [
                    ['name' => '1 Piece', 'price' => 15.00, 'position' => 1],
                    ['name' => '2 Pieces', 'price' => 25.00, 'position' => 2],
                ],
            ],

            // Beverages
            [
                'category' => 'Beverages',
                'name' => 'Masala Chai',
                'description' => 'Indian spiced tea with milk and aromatic spices',
                'position' => 1,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Small', 'price' => 15.00, 'position' => 1],
                    ['name' => 'Large', 'price' => 25.00, 'position' => 2],
                ],
            ],
            [
                'category' => 'Beverages',
                'name' => 'Lassi',
                'description' => 'Refreshing yogurt-based drink, sweet or salted',
                'position' => 2,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Sweet', 'price' => 30.00, 'position' => 1],
                    ['name' => 'Salted', 'price' => 30.00, 'position' => 2],
                    ['name' => 'Mango', 'price' => 40.00, 'position' => 3],
                ],
            ],
            [
                'category' => 'Beverages',
                'name' => 'Fresh Juice',
                'description' => 'Freshly squeezed seasonal fruit juice',
                'position' => 3,
                'status' => 'active',
                'variants' => [
                    ['name' => 'Orange', 'price' => 35.00, 'position' => 1],
                    ['name' => 'Mosambi', 'price' => 35.00, 'position' => 2],
                    ['name' => 'Watermelon', 'price' => 30.00, 'position' => 3],
                ],
            ],
        ];

        foreach ($products as $productData) {
            $category = collect($createdCategories)->firstWhere('name', $productData['category']);
            
            if ($category) {
                $product = Product::firstOrCreate(
                    ['name' => $productData['name']],
                    [
                        'category_id' => $category->id,
                        'name' => $productData['name'],
                        'description' => $productData['description'],
                        'position' => $productData['position'],
                        'status' => $productData['status'],
                    ]
                );

                // Create variants
                foreach ($productData['variants'] as $variantData) {
                    ProductVariant::firstOrCreate(
                        [
                            'product_id' => $product->id,
                            'name' => $variantData['name'],
                        ],
                        [
                            'price' => $variantData['price'],
                            'position' => $variantData['position'],
                            'status' => 'active',
                        ]
                    );
                }
            }
        }

        $this->command->info('Products and variants created!');
        $this->command->info('Sample data seeded successfully!');
    }
}
