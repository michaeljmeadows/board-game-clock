<header
    class="flex items-center justify-between gap-2 px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:px-6"
>
    <div x-show="screen !== 'setup'" class="flex items-center gap-1">
        <x-icon-button :label="__('Back to setup')" @click="askReset()">
            <x-fas-arrow-left class="size-5" />
        </x-icon-button>
        <x-icon-button :label="__('New game')" @click="askNewGame()">
            <x-fas-hourglass-start class="size-5" />
        </x-icon-button>
        <x-icon-button
            x-show="screen === 'game'"
            :label="__('End game')"
            @click="askEnd()"
        >
            <x-fas-flag-checkered class="size-5" />
        </x-icon-button>
    </div>

    <h1
        class="text-xl font-black tracking-tight sm:block sm:text-2xl"
        :class="screen === 'setup' ? 'pl-2' : 'hidden'"
    >
        {{ __('Board Game Clock') }}
    </h1>

    <div class="flex items-center gap-1">
        <a
            href="https://github.com/michaeljmeadows/board-game-clock"
            aria-label="{{ __('View the code on GitHub') }}"
            title="{{ __('View the code on GitHub') }}"
            class="inline-flex size-11 items-center justify-center rounded-xl transition-colors hover:bg-orange-500/20"
        >
            <x-fab-github class="size-6" />
        </a>
        <x-icon-button
            :label="__('Dark mode')"
            x-bind:aria-pressed="dark"
            @click="dark = !dark"
        >
            <x-fas-sun x-show="dark" class="size-5 text-yellow-300" />
            <x-fas-moon x-show="!dark" class="size-5 text-sky-800" />
        </x-icon-button>
    </div>
</header>
