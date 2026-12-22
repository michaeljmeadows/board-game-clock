let wanted = false;
let lock = null;

async function update() {
    if (!wanted) {
        const held = lock;
        lock = null;
        await held?.release().catch(() => {});
        return;
    }

    if (lock || !navigator.wakeLock || document.visibilityState !== 'visible') {
        return;
    }

    try {
        const request = await navigator.wakeLock.request('screen');

        // The game may have stopped, or a second request won, while waiting.
        if (!wanted || lock) {
            await request.release();
            return;
        }

        lock = request;
        request.addEventListener('release', () => {
            if (lock === request) {
                lock = null;
            }
        });
    } catch {
        // Refused, for example by low power mode.
    }
}

/** Keep the screen on, or let it sleep again. */
export function keepAwake(awake) {
    if (wanted !== awake) {
        wanted = awake;
        update();
    }
}

// Browsers drop the lock when the page is hidden, so ask again on return.
document.addEventListener('visibilitychange', update);
