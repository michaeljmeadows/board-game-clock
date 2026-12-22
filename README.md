## Board Game Clock

A website that lets users create an n-player chess clock/timer. It is a single Laravel page, with the clock itself running entirely in the browser using Alpine.js and Tailwind CSS.

### Instructions
1. Set the number of players using the increase/decrease buttons. Naming them is optional.
1. Choose a Clock or a Timer.
1. Click "Start". The setup is remembered for next time.

#### Clock settings
A game clock gives each player a specific amount of time to complete all of their moves, like the clock in a game of chess.
1. The initial time is the amount of time given to each player at the start of the game.
1. The increment is an amount of time added to a player's clock after they have completed a turn. This is often done to prevent a player from simply losing on time.
1. The delay is an amount of time that must pass before a player's clock starts ticking on their turn.

#### Timer settings
The timer simply records the time taken by each player on their turns. Choose whether to show the times during the game.

#### Game
- The active player's clock fills most of the screen. Tap it to finish the turn and start the next player's.
- The clock is orange while time is running, amber during a delay and red when the player is out.
- An arbitrary player can be chosen for the next turn by tapping their clock in the list.
- The game can be paused, and is paused automatically if the page is refreshed or closed.
- If a player loses during the game, mark them as out with "Player out" or the red "X" beside their name.
- The arrow in the top left returns to the setup, the hourglass starts a new game and the chequered flag ends the game.
- The game ends automatically when only one player is left.
- The screen stays awake during a game, in browsers that support it.

#### Losing on time
- If a player runs out of time, they are out and their clock turns red.
- The clock must still be tapped to start the next player's turn (or another player can be chosen from the list).

### FAQ

#### Why does the average time per move in the final statistics table not correspond with remaining clock time?

When playing with a clock (not a timer), increments and delays can confuse what may (inaccurately) appear to be the average time per move. The app tracks the total time taken, including any delay, independent of the clock to calculate an accurate average time per move.

### Development

Requires PHP 8.4 and Node 22+.

```
composer setup
composer dev
```

Run the tests with:

```
npm test
composer test
```

The timing rules are in `resources/js/timer.js` and the page logic is in `resources/js/clock.js`.

### Deployment

```
git pull --ff-only && docker compose up -d --build
```

The container listens on port 8000 over plain HTTP and joins the external `web` network. Run it behind a reverse proxy that terminates TLS. It needs no database and no `.env` file.
