/**
 * The game timer. Every function takes the current time in milliseconds, so the
 * clock always follows real time and never depends on how often it is redrawn.
 *
 * A game is plain data, which lets Alpine watch it and the browser save it.
 */

export function createGame({ names, type, settings }, now) {
    const isClock = type === 'clock';

    return {
        type,
        status: 'playing',
        // A timer has no use for the clock settings, so they must not leak in.
        increment: isClock ? settings.incrementSeconds * 1000 : 0,
        delay: isClock ? settings.delaySeconds * 1000 : 0,
        active: 0,
        // When the current turn last started running, or null while it is stopped.
        startedAt: now,
        // Time already spent on the current turn before it was last paused.
        elapsed: 0,
        players: names.map((name, index) => ({
            name,
            remaining: isClock ? settings.initialSeconds * 1000 : 0,
            used: 0,
            turns: index === 0 ? 1 : 0,
            lost: false,
        })),
    };
}

/** How long the current turn has lasted, never past the moment time ran out. */
export function turnElapsed(game, now) {
    const running =
        game.startedAt === null ? 0 : Math.max(0, now - game.startedAt);
    const elapsed = game.elapsed + running;

    return game.type === 'clock'
        ? Math.min(elapsed, game.delay + game.players[game.active].remaining)
        : elapsed;
}

export function isDelayed(game, now) {
    return (
        game.status !== 'finished' &&
        !game.players[game.active].lost &&
        turnElapsed(game, now) < game.delay
    );
}

export function timeRemaining(game, index, now) {
    const { remaining } = game.players[index];

    return index === game.active
        ? remaining - Math.max(0, turnElapsed(game, now) - game.delay)
        : remaining;
}

export function timeUsed(game, index, now) {
    const { used } = game.players[index];

    return index === game.active ? used + turnElapsed(game, now) : used;
}

/** Add the current turn to the active player's totals and stop it running. */
function bankTurn(game, now) {
    const player = game.players[game.active];
    const used = timeUsed(game, game.active, now);

    if (game.type === 'clock') {
        player.remaining = timeRemaining(game, game.active, now);
    }

    player.used = used;
    game.elapsed = 0;
    game.startedAt = null;
}

function finishIfDecided(game) {
    if (game.players.filter((player) => !player.lost).length < 2) {
        game.status = 'finished';
    }
}

/** Mark the active player as lost if their time has run out. */
export function tick(game, now) {
    if (
        game.status === 'playing' &&
        game.type === 'clock' &&
        !game.players[game.active].lost &&
        timeRemaining(game, game.active, now) <= 0
    ) {
        bankTurn(game, now);
        game.players[game.active].lost = true;
        finishIfDecided(game);
    }
}

function startTurn(game, index, now) {
    const player = game.players[game.active];

    if (!player.lost) {
        bankTurn(game, now);
        player.remaining += game.increment;
    }

    game.active = index;
    game.players[index].turns++;
    game.elapsed = 0;
    game.startedAt = now;
}

export function nextIndex(game) {
    for (let step = 1; step <= game.players.length; step++) {
        const index = (game.active + step) % game.players.length;

        if (!game.players[index].lost) {
            return index;
        }
    }

    return null;
}

export function nextPlayer(game, now) {
    tick(game, now);

    if (game.status !== 'playing') {
        return;
    }

    const index = nextIndex(game);

    if (index !== null) {
        startTurn(game, index, now);
    }
}

export function activatePlayer(game, index, now) {
    tick(game, now);

    if (
        game.status === 'playing' &&
        index !== game.active &&
        !game.players[index].lost
    ) {
        startTurn(game, index, now);
    }
}

export function losePlayer(game, index, now) {
    tick(game, now);

    if (game.status === 'finished' || game.players[index].lost) {
        return;
    }

    if (index === game.active) {
        bankTurn(game, now);
    }

    game.players[index].lost = true;
    finishIfDecided(game);

    if (game.status === 'finished') {
        bankTurn(game, now);
    }
}

export function pauseGame(game, now) {
    tick(game, now);

    if (game.status === 'playing') {
        game.elapsed = turnElapsed(game, now);
        game.startedAt = null;
        game.status = 'paused';
    }
}

export function resumeGame(game, now) {
    if (game.status === 'paused') {
        game.startedAt = game.players[game.active].lost ? null : now;
        game.status = 'playing';
    }
}

export function finishGame(game, now) {
    tick(game, now);

    if (game.status !== 'finished') {
        bankTurn(game, now);
        game.status = 'finished';
    }
}

export function averageTurn(player) {
    return player.turns ? player.used / player.turns : 0;
}

/** Everyone who took a turn, quickest average first, then anyone who did not. */
export function rankPlayers(players) {
    return [...players].sort(
        (a, b) =>
            (a.turns === 0) - (b.turns === 0) ||
            averageTurn(a) - averageTurn(b),
    );
}

/**
 * Show a time as 9:59, or 1:02:03 with hours. Countdowns round up, so a clock
 * only reads zero once the time has really gone.
 */
export function formatTime(ms, { countdown = false } = {}) {
    const showTenths = countdown && ms > 0 && ms < 20000;
    const unit = showTenths ? 100 : 1000;
    const units = countdown ? Math.ceil(ms / unit) : Math.floor(ms / unit);
    const total = showTenths ? Math.floor(units / 10) : units;

    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = String(total % 60).padStart(2, '0');

    const text = hours
        ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
        : `${minutes}:${seconds}`;

    return showTenths ? `${text}.${units % 10}` : text;
}
