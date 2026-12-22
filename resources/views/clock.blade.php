<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8" />
        <meta
            name="viewport"
            content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <meta
            name="description"
            content="A free, customisable n-player browser-based board game clock."
        />
        <meta name="author" content="Michael Meadows" />
        <meta name="theme-color" content="#120c09" />

        <title>{{ __('Board Game Clock') }}</title>

        <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/apple-touch-icon.png"
        />
        <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/favicon-32x32.png"
        />
        <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/favicon-16x16.png"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="manifest" href="/site.webmanifest" />

        {{-- Set before the first paint, so light mode never flashes dark. --}}
        <script>
            try {
                if (localStorage.getItem('board-game-clock:dark') === 'false') {
                    document.documentElement.classList.remove('dark');
                }
            } catch {}
        </script>

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>

    <body
        x-data="clock(@js(compact('initialNumberOfPlayers', 'minimumPlayers', 'maximumPlayers', 'initialSeconds', 'incrementSeconds', 'delaySeconds')))"
        class="min-h-svh font-sans text-ink antialiased dark:text-orange-50"
    >
        <noscript>
            <p class="p-8 text-center text-xl">
                {{ __('The clock needs JavaScript to run.') }}
            </p>
        </noscript>

        <div x-cloak class="flex min-h-svh flex-col">
            <x-header />
            <x-setup :$minimumPlayers :$maximumPlayers />
            <x-game />
            <x-results />
        </div>

        <x-question />
    </body>
</html>
