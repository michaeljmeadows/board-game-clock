@props([
    'tone' => 'orange',
])

<button
    {{ $attributes->merge(['type' => 'button'])->class(['raised', "tone-{$tone}", 'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-lg font-extrabold']) }}
>
    {{ $slot }}
</button>
