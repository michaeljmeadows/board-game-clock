@props([
    'minimumPlayers',
    'maximumPlayers',
])

<main
    x-show="screen === 'setup'"
    class="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6"
>
    <div class="grid items-start gap-4 py-2 md:grid-cols-2">
        <section class="panel min-w-0" aria-labelledby="players-title">
            <div class="flex items-center justify-between gap-2">
                <h2 id="players-title" class="text-2xl font-black">
                    {{ __('Players') }}
                </h2>
                <div class="flex items-center gap-2">
                    <x-button
                        tone="plain"
                        class="size-11 min-h-11 px-0!"
                        aria-label="{{ __('Decrease number of players') }}"
                        x-bind:disabled="setup.names.length <= {{ $minimumPlayers }}"
                        @click="removePlayer()"
                    >
                        <x-fas-minus class="size-4" />
                    </x-button>
                    <output
                        aria-label="{{ __('Number of players') }}"
                        x-text="setup.names.length"
                        class="w-10 text-center text-2xl font-black tabular-nums"
                    ></output>
                    <x-button
                        tone="plain"
                        class="size-11 min-h-11 px-0!"
                        aria-label="{{ __('Increase number of players') }}"
                        x-bind:disabled="setup.names.length >= {{ $maximumPlayers }}"
                        @click="addPlayer()"
                    >
                        <x-fas-plus class="size-4" />
                    </x-button>
                </div>
            </div>

            <ol class="mt-4 grid gap-2">
                <template x-for="(name, index) in setup.names" :key="index">
                    <li class="flex items-center gap-1">
                        <input
                            type="text"
                            maxlength="32"
                            autocomplete="off"
                            x-model="setup.names[index]"
                            :aria-label="`Name of player ${index + 1}`"
                            :placeholder="`Player ${index + 1}`"
                            class="field h-11 min-w-0 flex-1 px-3 text-lg font-semibold"
                        />
                        <button
                            type="button"
                            x-show="setup.names.length > {{ $minimumPlayers }}"
                            @click="removePlayer(index)"
                            :aria-label="`Remove ${name || `player ${index + 1}`}`"
                            class="inline-flex size-11 items-center justify-center rounded-xl text-red-700 hover:bg-red-500/15 dark:text-red-400"
                        >
                            <x-fas-xmark class="size-5" />
                        </button>
                    </li>
                </template>
            </ol>
        </section>

        <section class="panel min-w-0" aria-labelledby="time-title">
            <h2 id="time-title" class="text-2xl font-black">
                {{ __('Time') }}
            </h2>

            <div class="mt-4 grid grid-cols-2 gap-2">
                @foreach (['clock' => __('Clock'), 'timer' => __('Timer')] as $type => $label)
                    <button
                        type="button"
                        @click="setup.type = '{{ $type }}'"
                        :aria-pressed="setup.type === '{{ $type }}'"
                        :class="setup.type === '{{ $type }}' ? 'tone-orange' : 'tone-plain'"
                        class="raised inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl text-lg font-extrabold"
                    >
                        @if ($type === 'clock')
                            <x-fas-hourglass-half class="size-4" />
                        @else
                            <x-fas-stopwatch class="size-4" />
                        @endif
                        {{ $label }}
                    </button>
                @endforeach
            </div>

            <div x-show="setup.type === 'clock'" class="mt-5 grid gap-6">
                <x-time-field
                    key="initialSeconds"
                    :title="__('Initial time')"
                    :description="__('How long each player has for the whole game.')"
                    :presets="[300 => '5 min', 600 => '10 min', 1800 => '30 min', 3600 => '1 hour']"
                    :step="60"
                    step-name="1 minute"
                />
                <x-time-field
                    key="incrementSeconds"
                    :title="__('Increment')"
                    :description="__('Bonus time added after each turn.')"
                    :presets="[0 => 'None', 5 => '5 sec', 10 => '10 sec', 30 => '30 sec']"
                    :step="1"
                    step-name="1 second"
                />
                <x-time-field
                    key="delaySeconds"
                    :title="__('Delay')"
                    :description="__('A pause at the start of each turn before the clock runs.')"
                    :presets="[0 => 'None', 5 => '5 sec', 10 => '10 sec', 30 => '30 sec']"
                    :step="1"
                    step-name="1 second"
                />
            </div>

            <div x-show="setup.type === 'timer'" class="mt-5">
                <p>
                    {{ __('Counts how long each player takes. Nobody runs out of time.') }}
                </p>
                <label
                    class="mt-4 flex min-h-11 items-center gap-3 text-lg font-bold"
                >
                    <input
                        type="checkbox"
                        x-model="setup.showTimes"
                        class="size-6 accent-orange-600"
                    />
                    {{ __('Show times during the game') }}
                </label>
            </div>
        </section>
    </div>

    <div
        class="start-bar sticky bottom-0 -mx-4 px-4 pt-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6"
    >
        <x-button class="min-h-16 w-full text-2xl!" @click="start()">
            {{ __('Start') }}
            <x-fas-hourglass-start class="size-5" />
        </x-button>
    </div>
</main>
