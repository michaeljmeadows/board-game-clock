@props([
    'label',
])

<button
    type="button"
    aria-label="{{ $label }}"
    title="{{ $label }}"
    {{ $attributes->class(['inline-flex size-11 items-center justify-center rounded-xl transition-colors hover:bg-orange-500/20 active:bg-orange-500/30']) }}
>
    {{ $slot }}
</button>
