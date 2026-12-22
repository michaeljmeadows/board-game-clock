const PREFIX = 'board-game-clock';

/** Read a saved value. Private browsing can refuse storage, so never throw. */
export function load(key) {
    try {
        return JSON.parse(localStorage.getItem(`${PREFIX}:${key}`));
    } catch {
        return null;
    }
}

export function save(key, value) {
    try {
        localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));
    } catch {
        // The clock still works, it just will not be remembered.
    }
}
