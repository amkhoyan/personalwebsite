// Loads engine.wasm (written in Blood, source in /engine) and gives it plain JavaScript arrays.
// Slices cross over as a pointer and a length.
const COLUMNS = 48; // springs across one liquid surface
const TILE = 128 * 128;
const MAX_PIXELS = 1024 * 640;

export async function loadEngine() {
  const url = new URL("engine.wasm", import.meta.url);
  let wasm;
  try {
    wasm = await WebAssembly.instantiateStreaming(fetch(url));
  } catch {
    // Some servers send .wasm with the wrong type, which streaming refuses.
    wasm = await WebAssembly.instantiate(await (await fetch(url)).arrayBuffer());
  }
  const e = wasm.instance.exports;
  e.__wasm_call_ctors?.();

  const alloc = floats => {
    const ptr = e.blood_alloc(floats * 4, 16) >>> 0;
    if (!ptr) throw new Error("engine: out of memory");
    new Float32Array(e.memory.buffer, ptr, floats).fill(0);
    return ptr;
  };
  // Memory can move when it grows, so look at it afresh each time.
  const put = (ptr, values) => new Float32Array(e.memory.buffer, ptr, values.length).set(values);
  const take = (ptr, n) => Array.from(new Float32Array(e.memory.buffer, ptr, n));

  const a = alloc(512), b = alloc(512), c = alloc(512), d = alloc(512);
  const tile = alloc(TILE), pixels = alloc(MAX_PIXELS);
  const chunk = (flat, n) => Array.from({ length: flat.length / n }, (_, i) => flat.slice(i * n, i * n + n));

  return {
    maxPixels: MAX_PIXELS,

    // needs: [min width, min height] per card. previous: last rects, or null.
    deal(weights, needs, previous, w, h, seed) {
      const n = weights.length;
      put(a, weights);
      put(b, needs.flat());
      put(c, previous ? previous.flat() : new Array(n * 4).fill(0));
      e.cards_deal(a, n, b, n * 2, c, n * 4, w, h, seed, 400, d, n * 4);
      return chunk(take(d, n * 4), 4);
    },

    flightTime: n => e.cards_flight_time(n),

    // Returns [x, y, w, h, tilt, turn, order] per card.
    flight(from, to, deck, t) {
      const n = from.length;
      put(a, from.flat());
      put(b, to.flat());
      put(c, deck);
      e.cards_flight(a, n * 4, b, n * 4, c, 4, t, d, n * 7);
      return chunk(take(d, n * 7), 7);
    },

    light: t => e.cards_light(tile, TILE, t),

    surface() {
      const h = alloc(COLUMNS), v = alloc(COLUMNS);
      return {
        step: tilt => e.cards_ripple(h, COLUMNS, v, COLUMNS, tilt),
        poke: (at, force) => e.cards_poke(v, COLUMNS, at, force),
        still() { put(h, new Array(COLUMNS).fill(0)); put(v, new Array(COLUMNS).fill(0)); },
        free() { e.blood_free(h, COLUMNS * 4); e.blood_free(v, COLUMNS * 4); },
        paint(ctx, w, height, rest, t, shift) {
          e.cards_paint(pixels, w * height, w, rest, h, COLUMNS, tile, TILE, t, shift, shift * 3);
          ctx.putImageData(new ImageData(new Uint8ClampedArray(e.memory.buffer, pixels, w * height * 4), w, height), 0, 0);
        },
      };
    },
  };
}
