#!/usr/bin/env node
/**
 * Answers one question: is this container able to encode AVIF fast enough to
 * turn `image/avif` back on in next.config.js?
 *
 * Run it INSIDE the running container, after deploying:
 *   docker exec <container> node /app/scripts/verify-sharp.js
 *
 * Background: Next does `require(process.env.NEXT_SHARP_PATH || "sharp")`. If that
 * fails it silently falls back to the Squoosh WASM encoder, where a single cold AVIF
 * transform took >100s in production and got killed by Cloudflare's 100s origin
 * timeout (524). There is no runtime error and no failed health check when this
 * happens — only slow images — so it has to be checked explicitly.
 */

const PASS = "PASS";
const FAIL = "FAIL";
const results = [];
let sharp;

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  console.log(`  [${ok ? PASS : FAIL}] ${name}${detail ? ` — ${detail}` : ""}`);
}

console.log("\n=== sharp / AVIF readiness check ===\n");

// 1. Which path will Next actually use?
const sharpPath = process.env.NEXT_SHARP_PATH;
record(
  "NEXT_SHARP_PATH is set",
  Boolean(sharpPath),
  sharpPath || "unset — Next will fall back to bare require('sharp'), which pnpm's isolated layout may not resolve from inside next/",
);

// 2. Load it exactly the way Next does.
try {
  sharp = require(sharpPath || "sharp");
  record("sharp loads", true, `resolved: ${require.resolve(sharpPath || "sharp")}`);
} catch (err) {
  record("sharp loads", false, err.message);
  console.log("\n=> Squoosh WASM fallback is in effect. Do NOT enable image/avif.\n");
  process.exit(1);
}

// 3. Which native binary — a wrong-libc build is the usual Alpine failure.
try {
  const v = sharp.versions || {};
  record(
    "libvips bound",
    Boolean(v.vips),
    `vips=${v.vips || "?"} sharp=${v.sharp || "?"} platform=${process.platform}/${process.arch}`,
  );
} catch (err) {
  record("libvips bound", false, err.message);
}

// 4. Does this build support AVIF at all? Older/partial sharp builds do not,
//    and Next warns then silently emits something else.
const hasAvif = Boolean(sharp.format && sharp.format.heif && sharp.format.heif.output);
record(
  "AVIF output supported by this build",
  hasAvif,
  hasAvif ? "heif/av1 output available" : "this sharp build cannot write AVIF",
);

// 5. The real test: encode timing on a realistic hero-sized image. Squoosh needed
//    >100s for even a 96px thumbnail; native sharp should be well under a second.
(async () => {
  try {
    const src = await sharp({
      create: { width: 1200, height: 1600, channels: 3, background: { r: 90, g: 60, b: 180 } },
    })
      .webp()
      .toBuffer();

    const timed = async (label, fn) => {
      const t = Date.now();
      const out = await fn();
      return { label, ms: Date.now() - t, bytes: out.length };
    };

    const webp = await timed("webp", () => sharp(src).resize(768).webp({ quality: 80 }).toBuffer());
    console.log(`  [info] webp  1200x1600 -> 768w : ${webp.ms}ms, ${webp.bytes}B`);

    let avif = null;
    if (hasAvif) {
      avif = await timed("avif", () => sharp(src).resize(768).avif({ quality: 55 }).toBuffer());
      console.log(`  [info] avif  1200x1600 -> 768w : ${avif.ms}ms, ${avif.bytes}B`);
    }

    // Cloudflare kills the origin request at 100s. Anything in the seconds range
    // here means concurrent requests will still pile up on a saturated box, so
    // the bar is deliberately far below that.
    const AVIF_BUDGET_MS = 2000;
    const fast = avif && avif.ms < AVIF_BUDGET_MS;
    if (avif) {
      record(`AVIF encode under ${AVIF_BUDGET_MS}ms`, fast, `${avif.ms}ms`);
    }

    const allOk = results.every((r) => r.ok);
    console.log("");
    if (allOk && fast) {
      console.log("=> sharp is active and AVIF is cheap here.");
      console.log("   Safe to set formats: ['image/avif', 'image/webp'] in next.config.js.\n");
      process.exit(0);
    }
    console.log("=> NOT ready. Leave formats as ['image/webp'] until the failures above are fixed.\n");
    process.exit(1);
  } catch (err) {
    console.log(`  [${FAIL}] encode test threw — ${err.message}`);
    console.log("\n=> NOT ready. Leave formats as ['image/webp'].\n");
    process.exit(1);
  }
})();
