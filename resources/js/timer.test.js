import { describe, expect, it } from 'vitest';
import {
    activatePlayer,
    averageTurn,
    createGame,
    finishGame,
    formatTime,
    isDelayed,
    losePlayer,
    nextPlayer,
    pauseGame,
    rankPlayers,
    resumeGame,
    tick,
    timeRemaining,
    timeUsed,
} from './timer';

const START = 1_000_000;

function game({ players = 3, type = 'clock', ...settings } = {}) {
    return createGame(
        {
            names: Array.from({ length: players }, (_, i) => `Player ${i + 1}`),
            type,
            settings: {
                initialSeconds: 60,
                incrementSeconds: 0,
                delaySeconds: 0,
                ...settings,
            },
        },
        START,
    );
}

describe('keeping time', () => {
    it('follows real time however rarely it is redrawn', () => {
        const g = game();

        expect(timeRemaining(g, 0, START + 45_678)).toBe(14_322);
        expect(timeUsed(g, 0, START + 45_678)).toBe(45_678);
        expect(timeRemaining(g, 1, START + 45_678)).toBe(60_000);
    });

    it('ignores the device clock moving backwards', () => {
        expect(timeRemaining(game(), 0, START - 5_000)).toBe(60_000);
    });

    it('stops at zero when a hidden tab wakes up late', () => {
        const g = game();
        tick(g, START + 500_000);

        expect(g.players[0]).toMatchObject({
            lost: true,
            remaining: 0,
            used: 60_000,
        });
        expect(g.status).toBe('playing');
        expect(timeUsed(g, 0, START + 900_000)).toBe(60_000);
    });
});

describe('increment and delay', () => {
    it('adds the increment after a turn', () => {
        const g = game({ incrementSeconds: 5 });
        nextPlayer(g, START + 10_000);

        expect(g.players[0].remaining).toBe(55_000);
        expect(g.players[1].remaining).toBe(60_000);
        expect(g.active).toBe(1);
    });

    it('gives no increment to a player who has lost', () => {
        const g = game({ incrementSeconds: 5 });
        tick(g, START + 60_000);
        nextPlayer(g, START + 61_000);

        expect(g.players[0].remaining).toBe(0);
        expect(g.active).toBe(1);
    });

    it('holds the clock during the delay but counts it as time used', () => {
        const g = game({ delaySeconds: 10 });

        expect(isDelayed(g, START + 9_999)).toBe(true);
        expect(timeRemaining(g, 0, START + 9_999)).toBe(60_000);
        expect(isDelayed(g, START + 10_000)).toBe(false);

        nextPlayer(g, START + 12_000);

        expect(g.players[0].remaining).toBe(58_000);
        expect(averageTurn(g.players[0])).toBe(12_000);
    });

    it('ignores clock settings when used as a timer', () => {
        const g = game({
            type: 'timer',
            delaySeconds: 10,
            incrementSeconds: 5,
        });

        expect(isDelayed(g, START + 1)).toBe(false);
        tick(g, START + 500_000);
        nextPlayer(g, START + 500_000);
        expect(g.players[0]).toMatchObject({ used: 500_000, lost: false });
    });
});

describe('turns', () => {
    it('goes round the table and skips players who have lost', () => {
        const g = game({ players: 4 });
        losePlayer(g, 1, START);
        nextPlayer(g, START + 1_000);
        expect(g.active).toBe(2);
        nextPlayer(g, START + 2_000);
        nextPlayer(g, START + 3_000);
        expect(g.active).toBe(0);
        expect(g.players.map((p) => p.turns)).toEqual([2, 0, 1, 1]);
    });

    it('lets a chosen player go next, unless they have lost', () => {
        const g = game();
        activatePlayer(g, 2, START + 1_000);
        expect(g.active).toBe(2);

        losePlayer(g, 0, START + 1_500);
        activatePlayer(g, 0, START + 2_000);
        expect(g.active).toBe(2);
    });

    it('works for one player', () => {
        const g = game({ players: 1 });
        nextPlayer(g, START + 1_000);
        expect(g.players[0]).toMatchObject({ turns: 2, remaining: 59_000 });
    });
});

describe('pausing', () => {
    it('stops the clock and picks up where it left off', () => {
        const g = game({ delaySeconds: 5 });
        pauseGame(g, START + 3_000);
        expect(isDelayed(g, START + 90_000)).toBe(true);

        resumeGame(g, START + 100_000);
        expect(timeRemaining(g, 0, START + 104_000)).toBe(58_000);
        expect(timeUsed(g, 0, START + 104_000)).toBe(7_000);
    });

    it('does not pass the turn while paused', () => {
        const g = game();
        pauseGame(g, START);
        nextPlayer(g, START + 1_000);
        activatePlayer(g, 2, START + 1_000);
        expect(g.active).toBe(0);
    });

    it('does not restart a player who has lost', () => {
        const g = game();
        losePlayer(g, 0, START + 1_000);
        pauseGame(g, START + 2_000);
        resumeGame(g, START + 3_000);
        expect(timeUsed(g, 0, START + 9_000)).toBe(1_000);
    });

    it('survives being saved and loaded', () => {
        const g = game();
        pauseGame(g, START + 3_000);
        expect(JSON.parse(JSON.stringify(g))).toEqual(g);
    });
});

describe('the end of a game', () => {
    it('finishes when one player is left and then ignores everything', () => {
        const g = game({ players: 2 });
        losePlayer(g, 1, START + 4_000);
        expect(g.status).toBe('finished');
        expect(g.players[0].used).toBe(4_000);

        const before = structuredClone(g);
        nextPlayer(g, START + 9_000);
        activatePlayer(g, 0, START + 9_000);
        losePlayer(g, 0, START + 9_000);
        resumeGame(g, START + 9_000);
        finishGame(g, START + 9_000);
        expect(g).toEqual(before);
    });

    it('does not hang when a lone player loses', () => {
        const g = game({ players: 1 });
        losePlayer(g, 0, START + 1_000);
        nextPlayer(g, START + 2_000);
        expect(g.status).toBe('finished');
    });

    it('counts the unfinished turn when ended early or while paused', () => {
        const ended = game();
        finishGame(ended, START + 4_000);
        expect(ended.players[0]).toMatchObject({
            used: 4_000,
            remaining: 56_000,
        });

        const paused = game();
        pauseGame(paused, START + 4_000);
        finishGame(paused, START + 50_000);
        expect(paused.players[0].used).toBe(4_000);
    });

    it('ranks by average turn, with players who never went last', () => {
        const ranked = rankPlayers([
            { name: 'none', used: 0, turns: 0 },
            { name: 'slow', used: 9_000, turns: 1 },
            { name: 'quick', used: 10_000, turns: 5 },
        ]);
        expect(ranked.map((p) => p.name)).toEqual(['quick', 'slow', 'none']);
    });
});

describe('showing times', () => {
    it.each([
        [600_000, '10:00'],
        [599_001, '10:00'],
        [599_000, '9:59'],
        [20_000, '0:20'],
        [19_999, '0:20.0'],
        [19_900, '0:19.9'],
        [1, '0:00.1'],
        [0, '0:00'],
        [3_723_000, '1:02:03'],
    ])('counts down %i as %s', (ms, text) => {
        expect(formatTime(ms, { countdown: true })).toBe(text);
    });

    it.each([
        [0, '0:00'],
        [1_999, '0:01'],
        [3_600_000, '1:00:00'],
    ])('counts up %i as %s', (ms, text) => {
        expect(formatTime(ms)).toBe(text);
    });
});
