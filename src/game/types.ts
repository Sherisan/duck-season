export type Phase = 'waiting' | 'flying' | 'crashed';

export interface Bet {
  amount: number;
  /** Auto cash-out multiplier, or null to cash out by hand. */
  target: number | null;
  cashedAt: number | null;
  auto: boolean;
  /** Sent, waiting for the server to accept it. */
  pending?: boolean;
  /** A cash-out or cancel is on its way to the server. */
  cashing?: boolean;
  /** What the server paid. */
  win?: number;
}

export interface SlotResult {
  win: boolean;
  text: string;
}

/** One of the two bet panels. String fields hold what the player typed. */
export interface Slot {
  amountStr: string;
  targetStr: string;
  cashOn: boolean;
  autoOn: boolean;
  bet: Bet | null;
  queued: boolean;
  result: SlotResult | null;
}

export type RoundsOption = 10 | 25 | 50 | 100 | 'inf';

export interface AutoLimits {
  rounds: RoundsOption;
  left: number;
  profitStr: string;
  lossStr: string;
  net: number;
  active: boolean;
  lastNonce: number;
}

export interface Stats {
  rounds: number;
  wagered: number;
  profit: number;
  best: number;
}

/** A bet in the current round, anyone's: the name is the player's (masked for others by the server). */
export interface PublicBet {
  roundId: number;
  player: string;
  slot: number;
  amount: number;
  cashedOutAt: number | null;
  win: number | null;
}

export interface BetRow {
  id: number;
  round: number;
  /** 1 or 2; unknown for bets loaded from the server's history. */
  slot: number | null;
  bet: number;
  /** Cash-out or crash multiplier; null when the server's history doesn't say. */
  at: number | null;
  win: boolean;
  profit: number;
}

export interface Celebration {
  label: string;
  total: number;
  at: number;
  mult: number;
}

export interface FlightPoint {
  t: number;
  m: number;
  /** Where the duck was, for the flight trail. */
  x: number;
  y: number;
}

/** A shot the hunter fired and missed: where he aimed, and when. */
export interface Miss {
  at: number;
  /** Where the shot passes: just clear of the duck. */
  x: number;
  y: number;
  /** Where the duck was when he fired. */
  duckX: number;
  duckY: number;
  /** Which side of the duck the shot passes: 1 = under its belly, -1 = over its head. */
  side: 1 | -1;
}

export interface RevealedRound {
  nonce: number;
  serverSeed: string;
  /** Multiplier of his first shot, fixed by the seeds. */
  crash: number;
  /** Where the duck was actually hit (higher than crash if the player dodged). */
  hitAt: number;
}

export interface GameState {
  phase: Phase;
  /** performance.now() of the latest frame. */
  now: number;
  waitEnd: number;
  t0: number;
  mult: number;
  crashAt: number;
  crashX: number;
  crashY: number;
  /** The duck in flight (steered by the player, or on its default path). */
  duckX: number;
  duckY: number;
  /** Duck velocity, for tilting and facing it the way it is going. */
  duckVX: number;
  duckVY: number;
  /** Centre of the hunter's sight, which chases the duck. */
  aimX: number;
  aimY: number;
  /** True once the player has steered the duck this round. */
  steering: boolean;
  /** Shots he has missed this round, latest last. */
  misses: Miss[];
  /** The duck's air, 1 = full; it drains above `airLine` while the player steers it there. */
  air: number;
  airLine: number;
  /** How the round ended: shot down, or fainted from lack of air. */
  cause: 'shot' | 'faint';
  points: FlightPoint[];
  history: number[];
  nonce: number;
  nextHash: string;
  clientSeed: string;
  revealed: RevealedRound | null;
  balance: number;
  /** Connected to the game server. */
  online: boolean;
  currency: string;
  slots: Slot[];
  lim: AutoLimits;
  stats: Stats;
  rows: BetRow[];
  rowId: number;
  /** Every player's bets in the current round (from the server), in the order they were placed. */
  roundBets: PublicBet[];
  toast: string | null;
  celebrate: Celebration | null;
  burstAt: number;
  lastCashAt: number;
  soundOn: boolean;
  cloudX: number;
}
