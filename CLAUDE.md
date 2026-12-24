# Board Game Clock

A website that gives any number of board game players a shared chess clock or turn timer. It is one
Laravel page; the clock runs entirely in the browser with Alpine.js and Tailwind CSS. There are no
accounts and no database. `README.md` describes how the game behaves.

## Working agreement

- Work on `main`. Show the whole diff, then make one commit and push once it is accepted.
- Commits are a single conventional subject line, for example `fix: Keep the clock paused on refresh`.
  No body and no trailers. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `style`, `chore`.
- Ask before adding or upgrading a dependency.
- Build the simplest thing that works. Do not add TypeScript or PHP layers.

## Commands

- `composer dev` serves the app with Vite
- `npm test` runs the timer tests
- `composer test` checks Pint and runs PHPUnit
- `composer code-standards` fixes style with Pint and runs PHPStan (level 10)
- `npx prettier --check resources vite.config.js` checks JavaScript, CSS and Blade formatting
- `npm run build` builds assets

## Layout

- `resources/js/timer.js`: the timing rules, working on plain data. Anything that needs the current time
  takes it in milliseconds. No DOM, Alpine, storage or `Date.now()`.
- `resources/js/clock.js`: the Alpine component that joins the rules to the page.
- `resources/js/storage.js` and `wake-lock.js`: wrappers for browser features that may be refused.
- `resources/views/clock.blade.php` and `components/`: the page. `routes/web.php` holds the player
  limits and default times; `clock.js` holds the other defaults.

## Saved data

Players' browsers hold `board-game-clock:setup`, `:game` and `:dark` in `localStorage`. Data saved by
an older version must stay readable: do not rename keys or fields or change their units (setup in
seconds, game in milliseconds). Give new fields a fallback; `restore()` does this for `setup` but not
for `game`. `clock.blade.php` also reads `:dark` directly, before the first paint.

## JavaScript

- Functions of about 20 lines or fewer. The `clock.js` component object is exempt; its methods are not.
- Early returns, descriptive names, and comments only where the logic is not obvious.
- Named exports, except the Alpine component. 4-space indent, single quotes, semicolons.

## PHP

- `declare(strict_types=1)`, typed parameters and returns, methods of 20 lines or fewer.
- No `else`; `protected` over `private`; no `final`.

## Testing

- Timing rules are tested in `timer.test.js` beside the code. Pass times in; never wait for real time.
- PHPUnit with `#[Test]` and snake_case method names without a `test_` prefix.

British English in the interface and docs. New static copy in Blade goes through `__()`;
text inside Alpine expressions stays plain.
