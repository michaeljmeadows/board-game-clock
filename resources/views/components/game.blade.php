<template x-if="screen === 'game' && game">
    <main
        class="flex flex-1 flex-col gap-5 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 landscape:h-[calc(100svh-4rem)] landscape:flex-none landscape:flex-row"
    >
        <p class="sr-only" aria-live="polite" x-text="announcement"></p>

        <section class="flex flex-col gap-5 landscape:min-w-0 landscape:flex-3">
            <button
                type="button"
                @click="next()"
                :class="{
                    'tone-orange': stateOf(game.active) === 'playing',
                    'tone-amber': stateOf(game.active) === 'delayed',
                    'tone-red': stateOf(game.active) === 'lost',
                    'tone-plain': stateOf(game.active) === 'paused',
                }"
                class="raised face h-[42svh] min-h-52 w-full touch-manipulation rounded-[2rem] select-none md:portrait:h-[54svh] landscape:h-auto landscape:min-h-0 landscape:flex-1"
            >
                <span
                    class="flex h-full flex-col items-center justify-center gap-[4cqb] px-4 py-3"
                >
                    <span
                        x-text="activePlayer.name"
                        class="max-w-full truncate text-[clamp(1.25rem,10cqb,3rem)] leading-tight font-extrabold"
                    ></span>
                    <span
                        x-show="timesVisible"
                        x-text="timeOf(game.active)"
                        :data-long="timeOf(game.active).length > 6"
                        class="face-time font-black"
                    ></span>
                    <span
                        x-text="hint"
                        class="max-w-full truncate text-[clamp(1rem,7cqb,1.75rem)] leading-tight font-bold"
                    ></span>
                </span>
            </button>

            <div class="grid grid-cols-2 gap-3">
                <x-button tone="plain" @click="togglePause()">
                    <x-fas-pause x-show="!isPaused" class="size-4" />
                    <x-fas-play x-show="isPaused" class="size-4" />
                    <span x-text="isPaused ? 'Resume' : 'Pause'"></span>
                </x-button>
                <x-button
                    tone="plain"
                    x-bind:disabled="activePlayer.lost"
                    @click="askLose(game.active)"
                >
                    <x-fas-user-xmark
                        class="size-5 text-red-700 dark:text-red-400"
                    />
                    {{ __('Player out') }}
                </x-button>
            </div>
        </section>

        <ol
            aria-label="{{ __('Players') }}"
            class="grid auto-rows-min grid-cols-2 content-start gap-2 sm:gap-3 md:portrait:grid-cols-4 landscape:flex-2 landscape:overflow-y-auto landscape:p-1"
        >
            <template x-for="(player, index) in game.players" :key="index">
                <li
                    class="flex min-w-0 items-center rounded-2xl border-2"
                    :aria-current="index === game.active ? 'true' : null"
                    :class="{
                        'border-orange-500 bg-orange-500/20': ['playing', 'paused'].includes(stateOf(index)),
                        'border-amber-400 bg-amber-400/20': stateOf(index) === 'delayed',
                        'border-red-600 bg-red-600/15': stateOf(index) === 'lost',
                        'border-orange-900/20 bg-white/60 dark:border-orange-100/15 dark:bg-night-raised/70':
                            stateOf(index) === 'waiting',
                    }"
                >
                    <button
                        type="button"
                        @click="activate(index)"
                        :disabled="index === game.active || player.lost || isPaused"
                        class="min-h-14 min-w-0 flex-1 touch-manipulation rounded-xl py-2 pl-3 text-left"
                    >
                        <span
                            x-text="player.name"
                            class="block truncate text-sm font-bold sm:text-base"
                        ></span>
                        <span
                            x-show="timesVisible && !player.lost"
                            x-text="timeOf(index)"
                            class="block text-xl leading-tight font-black tabular-nums sm:text-2xl"
                        ></span>
                        <span
                            x-show="player.lost"
                            class="block text-xl leading-tight font-black text-red-700 sm:text-2xl dark:text-red-400"
                        >
                            {{ __('Out') }}
                        </span>
                    </button>
                    <button
                        type="button"
                        x-show="!player.lost"
                        @click="askLose(index)"
                        :aria-label="`${player.name} is out`"
                        class="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-red-700 hover:bg-red-500/15 dark:text-red-400"
                    >
                        <x-fas-xmark class="size-4" />
                    </button>
                </li>
            </template>
        </ol>
    </main>
</template>
