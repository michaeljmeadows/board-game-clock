@props([
    'key',
    'title',
    'description',
    'presets',
    'step',
    'stepName',
])

<fieldset class="min-w-0">
    <legend class="text-lg font-extrabold">{{ $title }}</legend>
    <p class="text-sm opacity-80">{{ $description }}</p>

    <div class="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2">
        @foreach ($presets as $seconds => $label)
            <button
                type="button"
                @click="setSeconds('{{ $key }}', {{ $seconds }})"
                :aria-pressed="setup.{{ $key }} === {{ $seconds }}"
                :class="setup.{{ $key }} === {{ $seconds }} ? 'tone-orange' : 'tone-plain'"
                class="raised min-h-11 rounded-xl px-1 text-xs font-bold whitespace-nowrap min-[360px]:text-sm"
            >
                {{ $label }}
            </button>
        @endforeach
    </div>

    <div class="mt-4 flex items-start justify-between gap-1">
        <x-button
            tone="plain"
            class="size-11 min-h-11 shrink-0 px-0!"
            :aria-label="__('Decrease :title by :step', ['title' => mb_strtolower($title), 'step' => $stepName])"
            @click="step('{{ $key }}', {{ $step }}, -1)"
        >
            <x-fas-minus class="size-4" />
        </x-button>

        <div class="flex items-start gap-1">
            @foreach (['hours' => __('Hours'), 'minutes' => __('Mins'), 'seconds' => __('Secs')] as $unit => $label)
                @unless ($loop->first)
                    <span aria-hidden="true" class="pt-1.5 text-xl font-bold">
                        :
                    </span>
                @endunless

                <label class="flex flex-col items-center text-xs font-semibold">
                    <input
                        type="text"
                        inputmode="numeric"
                        maxlength="2"
                        autocomplete="off"
                        aria-label="{{ $title }}, {{ $unit }}"
                        :value="padPart('{{ $key }}', '{{ $unit }}')"
                        @focus="$el.select()"
                        @change="setPart('{{ $key }}', '{{ $unit }}', $el)"
                        class="field h-11 w-10 text-center text-xl font-bold tabular-nums min-[360px]:w-13"
                    />
                    <span aria-hidden="true" class="mt-1 opacity-80">
                        {{ $label }}
                    </span>
                </label>
            @endforeach
        </div>

        <x-button
            tone="plain"
            class="size-11 min-h-11 shrink-0 px-0!"
            :aria-label="__('Increase :title by :step', ['title' => mb_strtolower($title), 'step' => $stepName])"
            @click="step('{{ $key }}', {{ $step }}, 1)"
        >
            <x-fas-plus class="size-4" />
        </x-button>
    </div>
</fieldset>
