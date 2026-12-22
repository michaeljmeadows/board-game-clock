<template x-if="screen === 'results' && game">
    <main class="mx-auto w-full max-w-3xl flex-1 px-4 py-4 sm:px-6">
        <h2 class="text-center text-4xl font-black">{{ __('Game over!') }}</h2>
        <p class="mt-1 text-center opacity-80">
            {{ __('Quickest average turn first') }}
        </p>

        <div class="panel mt-6 px-2! sm:px-5!">
            <table class="w-full text-base sm:text-xl">
                <thead>
                    <tr class="text-sm sm:text-base">
                        <th scope="col" class="p-2 text-left">
                            {{ __('Player') }}
                        </th>
                        <th
                            scope="col"
                            class="p-2 text-right"
                            x-text="game.type === 'clock' ? 'Left' : 'Used'"
                        ></th>
                        <th scope="col" class="p-2 text-right">
                            {{ __('Turns') }}
                        </th>
                        <th scope="col" class="p-2 text-right">
                            {{ __('Average') }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <template
                        x-for="(player, index) in results"
                        :key="index"
                    >
                        <tr
                            class="border-t border-orange-900/15 dark:border-orange-100/10"
                        >
                            <th
                                scope="row"
                                class="w-full max-w-0 p-2 text-left font-extrabold"
                            >
                                <span
                                    class="block truncate"
                                    x-text="player.name"
                                ></span>
                                <span
                                    x-show="player.lost"
                                    class="block text-sm text-red-700 dark:text-red-400"
                                >
                                    {{ __('Out') }}
                                </span>
                            </th>
                            <td
                                class="p-2 text-right tabular-nums"
                                x-text="game.type === 'clock' ? player.remaining : player.used"
                            ></td>
                            <td
                                class="p-2 text-right tabular-nums"
                                x-text="player.turns"
                            ></td>
                            <td
                                class="p-2 text-right font-extrabold tabular-nums"
                                x-text="player.average"
                            ></td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </div>

        <div class="mt-8 grid gap-4 sm:grid-cols-2">
            <x-button class="min-h-14" @click="start()">
                {{ __('Play again') }}
                <x-fas-hourglass-start class="size-5" />
            </x-button>
            <x-button tone="plain" class="min-h-14" @click="reset()">
                <x-fas-sliders class="size-5" />
                {{ __('Change setup') }}
            </x-button>
        </div>
    </main>
</template>
