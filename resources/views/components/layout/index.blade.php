@props([
    'title' => 'Chris Sutton, lead web developer',
    'description' => 'Chris Sutton is a lead web developer in Taunton, Somerset, working mostly in PHP and Laravel.',
])
<!DOCTYPE html>
<html lang="en-GB" class="scroll-smooth antialiased">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title }}</title>
        <meta name="description" content="{{ $description }}">
        <meta name="theme-color" content="#2a226f">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">

        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400;600;700&display=swap" rel="stylesheet">

        <script src="https://cdn.tailwindcss.com"></script>
        <script>
            tailwind.config = {
                theme: {
                    extend: {
                        colors: {
                            indigo: { DEFAULT: '#2a226f', deep: '#1b1550', pale: '#dcd9f5' },
                            coral: { DEFAULT: '#ff7a59', pale: '#ffb199' },
                        },
                        fontFamily: { sans: ['Epilogue', 'sans-serif'] },
                    },
                },
            }
        </script>
        <style>
            body {
                background: #2a226f;
            }
            :focus-visible {
                outline: 3px solid #ffb199;
                outline-offset: 4px;
            }
        </style>
    </head>
    <body class="flex min-h-screen flex-col font-sans text-white">
        <x-header/>
        <main class="flex-auto">
            {{ $slot }}
        </main>
        <x-footer/>
        @stack('scripts')
    </body>
</html>
