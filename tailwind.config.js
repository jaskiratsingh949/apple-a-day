import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';
import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'Poppins', 'system-ui', '-apple-system', 'sans-serif'],
            },
            colors: {
                // Apple A Day Brand Colors
                'brand-green': '#60b246',
                'brand-orange': '#FFA726',
                'brand-red': '#E23744',
                'brand-gray': '#686b78',
                'brand-light-gray': '#f5f5f5',
            },
        },
    },

    plugins: [forms, daisyui],

    daisyui: {
        themes: [
            {
                appleaday: {
                    primary: '#60b246',         // Fresh Green - Main brand color
                    'primary-content': '#ffffff',
                    secondary: '#FFA726',       // Warm Orange - For highlights and tabs
                    'secondary-content': '#ffffff',
                    accent: '#E23744',          // Alert Red - For important actions
                    neutral: '#686b78',         // Text Gray
                    'base-100': '#ffffff',      // White background
                    'base-200': '#f5f5f5',      // Light gray background
                    'base-300': '#e2e8f0',      // Border gray
                    info: '#3182ce',
                    success: '#60b246',         // Green for success states
                    warning: '#FFA726',         // Orange for warnings
                    error: '#E23744',           // Red for errors
                },
            },
        ],
        base: true,
        styled: true,
        utils: true,
    },
};
