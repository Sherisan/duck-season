import { useState } from 'react';
import { fmt, fmtSigned, fmtX } from '../game/format';
import type { BetRow, GameState, PublicBet } from '../game/types';

/** The player's own settled bets, newest first. */
function MyBetRows({ rows }: { rows: BetRow[] }) {
  if (rows.length === 0) return <p className="muted small pad">No bets yet. Place one and watch the duck fly.</p>;
  return (
    <ul className="bet-rows">
      {rows.map((r) => (
        <li key={r.id} className="bet-row">
          <span className={`bet-row__at num ${r.win ? 'text-win' : 'text-loss'}`}>{r.at === null ? '—' : fmtX(r.at)}</span>
          <span className="bet-row__mid">
            <span>{r.win ? 'Cashed out' : 'Shot down'}</span>
            <span className="muted small num">
              #{r.round}
              {r.slot !== null && ` · Bet ${r.slot}`} · {fmt(r.bet)}
            </span>
          </span>
          <span className={`bet-row__profit num ${r.win ? 'text-win' : 'text-loss'}`}>{fmtSigned(r.profit)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Used by the menu's "My bets" page. */
export function BetHistory({ rows }: { rows: BetRow[] }) {
  return (
    <section className="panel panel--flush" aria-label="Your bets">
      <div className="panel__head panel__head--pad">
        <h2>Your last bets</h2>
        <span className="panel__meta">Last {rows.length || 12}</span>
      </div>
      <MyBetRows rows={rows} />
    </section>
  );
}

/** A steady colour for a player's badge, picked from their name. */
const BADGE_COLOURS = ['#5b8fd6', '#d08a3a', '#8a76d6', '#3fae86', '#d0635a', '#b0a03c', '#5aa8c8', '#c46fa0'];
function badgeColour(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return BADGE_COLOURS[h % BADGE_COLOURS.length];
}

/** Badge letters: the first two letters of the (masked) name, e.g. "de***" → "DE". */
const initials = (name: string) => name.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || '?';

/** Everyone's bets in this round, as the server reports them. */
function RoundBetRows({ bets, crashed }: { bets: PublicBet[]; crashed: boolean }) {
  if (bets.length === 0) return <p className="muted small pad">No bets in this round yet.</p>;
  return (
    <ul className="bet-rows">
      {bets.map((b) => {
        const won = b.win !== null && b.cashedOutAt !== null;
        return (
          <li key={`${b.player}-${b.slot}`} className="player-row">
            <span className="player-row__badge" style={{ background: badgeColour(b.player) }} aria-hidden="true">
              {initials(b.player)}
            </span>
            <span className="player-row__name">
              <span>{b.player}</span>
              <span className="muted small num">{fmt(b.amount)}</span>
            </span>
            <span className={`player-row__result num${won ? ' text-win' : crashed ? ' text-loss' : ''}`}>
              {won ? (
                <>
                  <span className="player-row__at">{fmtX(b.cashedOutAt!)}</span> +{fmt(b.win!)}
                </>
              ) : crashed ? (
                `−${fmt(b.amount)}`
              ) : (
                '–'
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** The side panel under the bets: everyone's bets this round, and the player's own history. */
export function BetsPanel({ s }: { s: GameState }) {
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const bets = s.roundBets;
  const total = bets.reduce((sum, b) => sum + b.amount, 0);
  return (
    <section className="panel panel--flush bets-panel" aria-label="Bets">
      <div className="bets-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'all'} className={`bets-tab${tab === 'all' ? ' is-on' : ''}`} onClick={() => setTab('all')}>
          All bets
        </button>
        <button role="tab" aria-selected={tab === 'mine'} className={`bets-tab${tab === 'mine' ? ' is-on' : ''}`} onClick={() => setTab('mine')}>
          My bets
        </button>
      </div>
      {tab === 'all' ? (
        <>
          <div className="bets-summary">
            <span className="muted">
              {bets.length} {bets.length === 1 ? 'bet' : 'bets'} this round
            </span>
            <span className="num bets-summary__total">
              {s.currency ? `${s.currency} ` : ''}
              {fmt(total)}
            </span>
          </div>
          <div className="bets-cols">
            <span>Player</span>
            <span>Result</span>
          </div>
          <RoundBetRows bets={bets} crashed={s.phase === 'crashed'} />
        </>
      ) : (
        <MyBetRows rows={s.rows} />
      )}
    </section>
  );
}
