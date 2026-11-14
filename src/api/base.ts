/** This game's id in the GameEngineAPI "Games" catalogue (dev tokens, the hub's game). */
export const GAME_ID = 'duck-season';

/**
 * Where the GameEngineAPI lives. Production builds set VITE_API_BASE in .env.production.
 * Left empty, requests go to this page's own origin: in dev, Vite proxies /api and the
 * hubs to the API on localhost:5003 (see vite.config.ts).
 */
export const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? '').replace(/\/$/, '');
