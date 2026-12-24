import { HINT_AFTER, VERSIONS, type Game, type Item } from './data';
import { compareItems, type Result } from './game';

const SQUARES: Record<Result, string> = {
    equal: '🟩',
    higher: '🟧',
    lower: '🟧',
    partial: '🟨',
    different: '🟥',
    unknown: '⬜',
};

/** Longer games are cut off in the middle so the message stays readable in a chat. */
const MAX_ROWS = 8;

/**
 * Spoiler-free summary of a solved daily game: no item names or values, only how close each guess came.
 * `guesses` are in the order they were made and end with the answer.
 */
export function shareText(game: Game, target: Item, guesses: Item[], dateKey: string, url: string): string {
    const results = guesses.map((g) => compareItems(game, g, target));
    const total = game.columns.length;
    const correct = results.map((r) => r.filter((x) => x === 'equal').length);
    const firstWith = (share: number) => correct.findIndex((n) => n >= total * share) + 1;
    const count = guesses.length;

    // The answer itself scores every field (it is always the last guess)
    const stats = [
        `🎯 Opening guess: ${correct[0]}/${total} fields correct`,
        `🥈 First with 50%+ correct: guess ${firstWith(0.5)}`,
        `🥇 First with 75%+ correct: guess ${firstWith(0.75)}`,
    ];
    if (count > 1) stats.push(`🔥 Closest miss: ${Math.max(...correct.slice(0, -1))}/${total}`);
    stats.push(count > HINT_AFTER ? '💡 Hint unlocked' : '🧠 No hint needed');

    let rows = results.map((r) => r.map((x) => SQUARES[x]).join(''));
    if (rows.length > MAX_ROWS) {
        const skipped = rows.length - MAX_ROWS;
        rows = [...rows.slice(0, MAX_ROWS - 1), `… ${skipped} more …`, rows[rows.length - 1]];
    }

    return [
        `${VERSIONS[game.version].label} ${game.gameName} ${dateKey}`,
        `Solved in ${count} ${count === 1 ? 'guess' : 'guesses'}`,
        '',
        ...stats,
        '',
        ...rows,
        '',
        url,
    ].join('\n');
}
