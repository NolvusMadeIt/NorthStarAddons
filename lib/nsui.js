// Decoder for NorthStarUI import strings ("!NSUI1!" + LibDeflate EncodeForPrint(raw deflate(serialized table))).
// Matches NorthStarUI Core/Serialize.lua exactly. Plain data only, never runs code.
export const NSUI_PREFIX = '!NSUI1!';
const MAP = (() => { const m = {}; const a = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789()'; for (let i = 0; i < a.length; i++) m[a[i]] = i; return m; })();

export function decodeForPrint(str) {
  str = str.trim();
  const out = []; let cache = 0, bits = 0;
  for (const ch of str) {
    const v = MAP[ch]; if (v === undefined) return null;
    cache += v * 2 ** bits; bits += 6;
    while (bits >= 8) { const b = cache % 256; out.push(b); cache = (cache - b) / 256; bits -= 8; }
  }
  return new Uint8Array(out);
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  throw new Error('This browser cannot unpack import strings (no DecompressionStream).');
}

// Lua strings are byte strings; lengths in the format are byte counts.
export function deserialize(bytes) {
  const td = new TextDecoder('utf-8');
  let pos = 0; const n = bytes.length;
  const findByte = (b, from) => { for (let i = from; i < n; i++) if (bytes[i] === b) return i; return -1; };
  const ascii = (a, b) => { let s = ''; for (let i = a; i < b; i++) s += String.fromCharCode(bytes[i]); return s; };
  function read(depth) {
    const c = String.fromCharCode(bytes[pos]);
    if (c === 's') { const colon = findByte(58, pos + 1); if (colon < 0) throw new Error('broken text value'); const len = parseInt(ascii(pos + 1, colon), 10); if (!(len >= 0)) throw new Error('broken text length'); if (colon + 1 + len > n) throw new Error('text cut short'); const v = td.decode(bytes.subarray(colon + 1, colon + 1 + len)); pos = colon + 1 + len; return v; }
    if (c === 'n') { const semi = findByte(59, pos + 1); if (semi < 0) throw new Error('broken number'); const v = Number(ascii(pos + 1, semi)); if (Number.isNaN(v)) throw new Error('broken number'); pos = semi + 1; return v; }
    if (c === 'T') { pos++; return true; }
    if (c === 'F') { pos++; return false; }
    if (c === '{') {
      if (depth > 40) throw new Error('nested too deeply');
      const t = {}; pos++;
      for (;;) { if (pos >= n) throw new Error('table not closed'); if (bytes[pos] === 125) { pos++; return t; } const k = read(depth + 1); if (typeof k === 'object') throw new Error('bad key'); const v = read(depth + 1); t[k] = v; }
    }
    throw new Error('unknown data at ' + (pos + 1));
  }
  const v = read(0);
  if (pos !== n) throw new Error('extra data at the end');
  return v;
}

export async function decodeNSUI(str) {
  if (typeof str !== 'string' || !str) throw new Error('Nothing to import.');
  str = str.replace(/\s+/g, '');
  if (!str.startsWith(NSUI_PREFIX)) throw new Error("This isn't a NorthStarUI string.");
  const bytes = decodeForPrint(str.slice(NSUI_PREFIX.length));
  if (!bytes) throw new Error("The string is damaged (couldn't decode it).");
  let raw; try { raw = await inflateRaw(bytes); } catch { throw new Error("The string is damaged (couldn't unpack it)."); }
  let payload; try { payload = deserialize(raw); } catch (e) { throw new Error('The string is damaged (' + e.message + ').'); }
  if (!payload || (payload.kind !== 'profile' && payload.kind !== 'module')) throw new Error('Unknown kind of string.');
  if (typeof payload.data !== 'object') throw new Error('The string has no settings in it.');
  return payload;
}
