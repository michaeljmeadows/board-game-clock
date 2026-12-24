let wanted = false;
let lock = null;

async function releaseLock() {
    const held = lock;
    lock = null;
    await held?.release().catch(() => {});
}

function canRequest() {
    return (
        !lock && !!navigator.wakeLock && document.visibilityState === 'visible'
    );
}

function holdLock(request) {
    lock = request;
    request.addEventListener('release', () => {
        if (lock === request) {
            lock = null;
        }
    });
}

async function requestLock() {
    try {
        const request = await navigator.wakeLock.request('screen');

        // The game may have stopped, or a second request won, while waiting.
        if (!wanted || lock) {
            await request.release();
            return;
        }

        holdLock(request);
    } catch {
        // Refused, for example by low power mode.
    }
}

async function update() {
    if (!wanted) {
        await releaseLock();
        return;
    }

    if (canRequest()) {
        await requestLock();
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
