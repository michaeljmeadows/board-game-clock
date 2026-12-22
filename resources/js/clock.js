import { load, save } from './storage';
import {
    activatePlayer,
    averageTurn,
    createGame,
    finishGame,
    formatTime,
    isDelayed,
    losePlayer,
    nextIndex,
    nextPlayer,
    pauseGame,
    rankPlayers,
    resumeGame,
    tick,
    timeRemaining,
    timeUsed,
} from './timer';
import { keepAwake } from './wake-lock';

// Long enough to swallow a double tap, short enough for a very quick turn.
const DOUBLE_TAP = 350;
const REDRAW_EVERY = 50;
const SAVE_EVERY = 1000;
const MAXIMUM_SECONDS = 99 * 3600 + 59 * 60 + 59;
const UNIT_SECONDS = { hours: 3600, minutes: 60, seconds: 1 };

export default (defaults) => ({
    screen: 'setup',
    dark: document.documentElement.classList.contains('dark'),
    setup: {
        names: Array.from(
            { length: defaults.initialNumberOfPlayers },
            (_, index) => `Player ${index + 1}`,
        ),
        type: 'clock',
        initialSeconds: defaults.initialSeconds,
        incrementSeconds: defaults.incrementSeconds,
        delaySeconds: defaults.delaySeconds,
        showTimes: true,
    },
    game: null,
    now: Date.now(),
    lastTap: 0,
    lastSave: 0,
    question: { title: '', text: '', confirm: '', action: null, resume: false },

    init() {
        this.restore();

        this.$watch('setup', () => save('setup', this.setup));
        this.$watch('dark', () => {
            document.documentElement.classList.toggle('dark', this.dark);
            save('dark', this.dark);
        });

        setInterval(() => this.redraw(), REDRAW_EVERY);

        for (const event of ['pagehide', 'visibilitychange']) {
            window.addEventListener(event, () => {
                this.redraw();
                this.saveGame();
            });
        }
    },

    // Saving

    restore() {
        const setup = load('setup');

        if (Array.isArray(setup?.names) && setup.names.length) {
            this.setup = { ...this.setup, ...setup };
        }

        const saved = load('game');

        if (saved?.game?.players?.length && saved.screen) {
            this.game = saved.game;
            this.screen = saved.screen;
        }
    },

    /** Save the game as if paused now, so a refresh never costs anyone time. */
    saveGame() {
        this.lastSave = Date.now();

        if (!this.game) {
            save('game', null);
            return;
        }

        const game = JSON.parse(JSON.stringify(this.game));
        pauseGame(game, this.lastSave);
        save('game', {
            game,
            screen: game.status === 'finished' ? 'results' : 'game',
        });
    },

    // Running

    redraw() {
        if (this.game?.status !== 'playing') {
            return;
        }

        this.now = Date.now();
        const wasLost = this.activePlayer.lost;
        tick(this.game, this.now);

        if (wasLost !== this.activePlayer.lost) {
            this.changed();
        } else if (this.now - this.lastSave >= SAVE_EVERY) {
            this.saveGame();
        }
    },

    /** Call after anything alters the game. */
    changed() {
        this.now = Date.now();

        if (this.game?.status === 'finished' && this.screen !== 'results') {
            this.show('results');
        }

        keepAwake(this.game?.status === 'playing');
        this.saveGame();
    },

    show(screen) {
        this.screen = screen;
        this.lastTap = Date.now();
        window.scrollTo(0, 0);
    },

    isDoubleTap() {
        const now = Date.now();

        if (now - this.lastTap < DOUBLE_TAP) {
            return true;
        }

        this.lastTap = now;

        return false;
    },

    // Playing

    start() {
        if (this.isDoubleTap()) {
            return;
        }

        this.startNewGame();
    },

    startNewGame() {
        this.game = createGame(
            {
                names: this.setup.names.map(
                    (name, index) => name.trim() || `Player ${index + 1}`,
                ),
                type: this.setup.type,
                settings: this.setup,
            },
            Date.now(),
        );
        this.show('game');
        this.changed();
    },

    reset() {
        this.game = null;
        this.show('setup');
        this.changed();
    },

    end() {
        finishGame(this.game, Date.now());
        this.changed();
    },

    lose(index) {
        losePlayer(this.game, index, Date.now());
        this.changed();
    },

    next() {
        if (this.isDoubleTap()) {
            return;
        }

        if (this.game.status === 'paused') {
            resumeGame(this.game, Date.now());
        } else {
            nextPlayer(this.game, Date.now());
        }

        this.changed();
    },

    activate(index) {
        if (this.isDoubleTap()) {
            return;
        }

        activatePlayer(this.game, index, Date.now());
        this.changed();
    },

    togglePause() {
        if (this.game.status === 'paused') {
            resumeGame(this.game, Date.now());
        } else {
            pauseGame(this.game, Date.now());
        }

        this.changed();
    },

    // Asking first

    /** Check before losing a game in progress, stopping the clock meanwhile. */
    ask(title, text, confirm, action) {
        if (!this.game || this.game.status === 'finished') {
            action();
            return;
        }

        const resume = this.game.status === 'playing';
        pauseGame(this.game, Date.now());
        this.changed();

        // Time can run out in the instant before the question appears.
        if (this.game.status === 'finished') {
            return;
        }

        this.question = { title, text, confirm, action, resume };
        this.$refs.question.returnValue = '';
        this.$refs.question.showModal();
    },

    answered() {
        const { action, resume } = this.question;

        if (this.$refs.question.returnValue === 'yes') {
            action();
        }

        if (resume && this.game) {
            resumeGame(this.game, Date.now());
            this.changed();
        }
    },

    askReset() {
        this.ask(
            'Back to setup?',
            'This game will be lost.',
            'Back to setup',
            () => this.reset(),
        );
    },

    askNewGame() {
        this.ask(
            'Start a new game?',
            'Every clock will start again.',
            'New game',
            () => this.startNewGame(),
        );
    },

    askEnd() {
        this.ask(
            'End the game?',
            'You will see the final times.',
            'End game',
            () => this.end(),
        );
    },

    askLose(index) {
        this.ask(
            `${this.game.players[index].name} is out?`,
            'They will miss the rest of the game.',
            'Mark out',
            () => this.lose(index),
        );
    },

    // Showing

    get activePlayer() {
        return this.game.players[this.game.active];
    },

    get isPaused() {
        return this.game.status === 'paused';
    },

    get timesVisible() {
        return this.game.type === 'clock' || this.setup.showTimes;
    },

    /** The state that colours a player: lost, delayed or playing. */
    stateOf(index) {
        if (this.game.players[index].lost) {
            return 'lost';
        }

        if (index !== this.game.active) {
            return 'waiting';
        }

        if (this.isPaused) {
            return 'paused';
        }

        return isDelayed(this.game, this.now) ? 'delayed' : 'playing';
    },

    timeOf(index) {
        return this.game.type === 'clock'
            ? formatTime(timeRemaining(this.game, index, this.now), {
                  countdown: true,
              })
            : formatTime(timeUsed(this.game, index, this.now));
    },

    get hint() {
        if (this.isPaused) {
            return 'Paused. Tap to resume';
        }

        const next = nextIndex(this.game);
        const name = next === null ? '' : this.game.players[next].name;

        if (this.activePlayer.lost) {
            return `Out! Tap for ${name}`;
        }

        return next === this.game.active
            ? 'Tap to end your turn'
            : `Tap for ${name}`;
    },

    /** Read aloud by screen readers when the turn or its state changes. */
    get announcement() {
        const { name, lost } = this.activePlayer;

        if (this.isPaused) {
            return 'Paused';
        }

        return lost ? `${name} is out` : `${name}'s turn`;
    },

    get results() {
        return rankPlayers(this.game.players).map((player) => ({
            ...player,
            remaining: formatTime(player.remaining, { countdown: true }),
            used: formatTime(player.used),
            average: formatTime(averageTurn(player)),
        }));
    },

    // Setting up

    addPlayer() {
        const { names } = this.setup;

        if (names.length < defaults.maximumPlayers) {
            let number = names.length + 1;

            while (names.includes(`Player ${number}`)) {
                number++;
            }

            names.push(`Player ${number}`);
        }
    },

    removePlayer(index = this.setup.names.length - 1) {
        if (this.setup.names.length > defaults.minimumPlayers) {
            this.setup.names.splice(index, 1);
        }
    },

    setSeconds(key, seconds) {
        const minimum = key === 'initialSeconds' ? 1 : 0;

        this.setup[key] = Math.min(MAXIMUM_SECONDS, Math.max(minimum, seconds));
    },

    /** Step to the next whole minute or second, so 10:30 goes to 11:00. */
    step(key, size, direction) {
        const steps = this.setup[key] / size;

        this.setSeconds(
            key,
            (direction > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1) *
                size,
        );
    },

    part(key, unit) {
        const seconds = this.setup[key];

        return {
            hours: Math.floor(seconds / 3600),
            minutes: Math.floor((seconds % 3600) / 60),
            seconds: seconds % 60,
        }[unit];
    },

    setPart(key, unit, input) {
        const limit = unit === 'hours' ? 99 : 59;
        const typed = Math.min(limit, Math.max(0, parseInt(input.value) || 0));

        this.setSeconds(
            key,
            this.setup[key] +
                (typed - this.part(key, unit)) * UNIT_SECONDS[unit],
        );
        // Alpine skips the redraw when the total has not changed.
        input.value = this.padPart(key, unit);
    },

    padPart(key, unit) {
        const value = String(this.part(key, unit));

        return unit === 'hours' ? value : value.padStart(2, '0');
    },
});
