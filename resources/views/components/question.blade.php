<dialog
    x-ref="question"
    @close="answered()"
    aria-labelledby="question-title"
    aria-describedby="question-text"
    class="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl bg-white p-6 text-ink shadow-2xl backdrop:bg-black/60 dark:bg-night-raised dark:text-orange-50"
>
    <h2
        id="question-title"
        x-text="question.title"
        class="text-2xl font-black break-words"
    ></h2>
    <p id="question-text" x-text="question.text" class="mt-2 text-lg"></p>
    <form method="dialog" class="mt-6 grid grid-cols-2 gap-3">
        <x-button type="submit" value="no" tone="plain" autofocus>
            {{ __('Cancel') }}
        </x-button>
        <x-button type="submit" value="yes" tone="red">
            <span x-text="question.confirm"></span>
        </x-button>
    </form>
</dialog>
