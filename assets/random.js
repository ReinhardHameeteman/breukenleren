/**
 * Random exercise generators for groep 6 (safe ranges).
 * Plain script (works via file://).
 */
(function () {
  const DENS = [2, 3, 4, 5, 6, 8];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function unique(count, make, keyFn) {
    const seen = new Set();
    const out = [];
    let guard = 0;
    while (out.length < count && guard++ < 300) {
      const item = make(out.length);
      const key = keyFn(item);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }

  /** Onechte breuk → gemengd getal */
  function improperItems(count, opts) {
    const dens = (opts && opts.dens) || DENS;
    const minW = (opts && opts.minWhole) || 1;
    const maxW = (opts && opts.maxWhole) || 3;
    const pictures = (opts && opts.pictures) || [];
    return unique(
      count,
      (i) => {
        const den = pick(dens);
        const whole = randInt(minW, maxW);
        const rem = randInt(1, den - 1);
        return {
          num: whole * den + rem,
          den,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count / 2) ? true : "hint",
        };
      },
      (it) => `${it.num}/${it.den}`
    );
  }

  /** Gemengd getal → onechte breuk */
  function mixedToImproperItems(count, opts) {
    const dens = (opts && opts.dens) || DENS;
    const minW = (opts && opts.minWhole) || 1;
    const maxW = (opts && opts.maxWhole) || 3;
    const pictures = (opts && opts.pictures) || [];
    return unique(
      count,
      (i) => {
        const den = pick(dens);
        const whole = randInt(minW, maxW);
        const num = randInt(1, den - 1);
        return {
          whole,
          num,
          den,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count / 2) ? true : "hint",
        };
      },
      (it) => `${it.whole}_${it.num}/${it.den}`
    );
  }

  /** Getallenlijn: klik of aflezen */
  function numberLineItems(count, opts) {
    const dens = (opts && opts.dens) || [2, 3, 4, 5];
    const withImproper = opts && opts.withImproper;
    return unique(
      count,
      (i) => {
        const den = pick(dens);
        const whole = randInt(0, 2);
        const num = whole === 0 ? randInt(1, den - 1) : randInt(1, den - 1);
        const max = Math.max(2, whole + 1);
        const improper = !!(withImproper && i % 3 === 2 && whole >= 1);
        return { whole, num, den, max, improper };
      },
      (it) => `${it.whole}_${it.num}/${it.den}_${it.improper ? 1 : 0}`
    );
  }

  /** Aflezen: pijl → gemengd getal (figure tekenen in de les) */
  function readLineItems(count) {
    return unique(
      count,
      () => {
        const den = pick([3, 4, 5]);
        const whole = randInt(1, 2);
        const rem = randInt(1, den - 1);
        const num = whole * den + rem;
        const max = whole + 1;
        return { num, den, whole, rem, max, value: num / den };
      },
      (it) => `${it.num}/${it.den}`
    );
  }

  /** Vergelijken: mix gelijke noemer / gelijke teller / soms even groot */
  function compareItems(count, opts) {
    const dens = (opts && opts.dens) || DENS;
    const pictures = (opts && opts.pictures) || [];
    return unique(
      count,
      (i) => {
        const mode = i === Math.floor(count / 2) ? "eq" : pick(["den", "den", "num", "num"]);
        let a;
        let b;
        if (mode === "eq") {
          const den = pick([2, 3, 4]);
          const num = randInt(1, den - 1);
          const f = 2;
          a = { num, den };
          b = { num: num * f, den: den * f };
          if (Math.random() < 0.5) [a, b] = [b, a];
        } else if (mode === "den") {
          const den = pick(dens);
          let n1 = randInt(1, den - 1);
          let n2 = randInt(1, den - 1);
          while (n2 === n1) n2 = randInt(1, den - 1);
          a = { num: n1, den };
          b = { num: n2, den };
        } else {
          const num = randInt(1, 3);
          const pool = dens.filter((d) => d > num);
          const d1 = pick(pool);
          let d2 = pick(pool.filter((d) => d !== d1));
          if (!d2) d2 = d1 === 4 ? 6 : 4;
          a = { num, den: d1 };
          b = { num, den: d2 };
        }
        return {
          a,
          b,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count * 0.6) ? true : "hint",
        };
      },
      (it) => `${it.a.num}/${it.a.den}|${it.b.num}/${it.b.den}`
    );
  }

  /** Gelijkwaardige breuken: vul ontbrekend getal */
  function equivalentItems(count, opts) {
    const pictures = (opts && opts.pictures) || [];
    const factors = (opts && opts.factors) || [2, 2, 2, 3];
    return unique(
      count,
      (i) => {
        const factor = factors[i] !== undefined ? factors[i] : pick([2, 3]);
        // houd producten klein genoeg voor groep 6
        const den = pick([2, 3, 4, 5].filter((d) => d * factor <= 12));
        const num = randInt(1, den - 1);
        const missing = i % 3 === 2 ? "den" : "num";
        return {
          num,
          den,
          factor,
          missing,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count / 2) ? true : "hint",
        };
      },
      (it) => `${it.num}/${it.den}x${it.factor}:${it.missing}`
    );
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  /** Vereenvoudigen: start van een al-eenvoudige breuk × factor */
  function simplifyItems(count, opts) {
    const pictures = (opts && opts.pictures) || [];
    const factors = (opts && opts.factors) || [2, 2, 2, 2, 2, 2, 3];
    return unique(
      count,
      (i) => {
        const factor = factors[i] !== undefined ? factors[i] : pick([2, 3]);
        let den = pick([2, 3, 4, 5].filter((d) => d * factor <= 12));
        let num = randInt(1, den - 1);
        // basisbreuk moet al zo eenvoudig mogelijk zijn
        let guard = 0;
        while (gcd(num, den) !== 1 && guard++ < 20) {
          num = randInt(1, den - 1);
        }
        if (gcd(num, den) !== 1) {
          num = 1;
          den = pick([2, 3, 4, 5]);
        }
        return {
          num: num * factor,
          den: den * factor,
          simpleNum: num,
          simpleDen: den,
          factor,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count / 2) ? true : "hint",
        };
      },
      (it) => `${it.num}/${it.den}`
    );
  }

  function reduce(num, den) {
    const g = gcd(num, den);
    return { num: num / g, den: den / g };
  }

  function toMixed(num, den) {
    const whole = Math.floor(num / den);
    const rem = num % den;
    if (rem === 0) return { whole, num: 0, den: 1 };
    const r = reduce(rem, den);
    return { whole, num: r.num, den: r.den };
  }

  /**
   * Optel/aftreksommetjes met gelijke noemer — ZONDER vereenvoudigen.
   * Antwoord houdt dezelfde noemer. kinds: plain | sub | mixed | mixedAdd
   */
  function addLikeItems(count, opts) {
    const pictures = (opts && opts.pictures) || [];
    const kinds = (opts && opts.kinds) || [];
    return unique(
      count,
      (i) => {
        const kind = kinds[i] || pick(["plain", "sub", "mixed"]);
        const den = pick([4, 5, 6, 8]);
        let item;

        if (kind === "sub") {
          const a = randInt(Math.ceil(den / 2), den - 1);
          const b = randInt(1, a - 1);
          item = {
            op: "sub",
            a: { num: a, den },
            b: { num: b, den },
            expect: { whole: 0, num: a - b, den },
            bridge: "",
          };
        } else if (kind === "mixed") {
          // som > 1 → gemengd getal, zelfde noemer (niet inkorten)
          let a = randInt(Math.ceil(den / 2), den - 1);
          let b = randInt(den - a + 1, den - 1);
          let raw = a + b;
          // vermijd exacte helen (rest 0)
          if (raw % den === 0) {
            b = Math.max(1, b - 1);
            raw = a + b;
          }
          item = {
            op: "add",
            a: { num: a, den },
            b: { num: b, den },
            expect: { whole: Math.floor(raw / den), num: raw % den, den },
            bridge: "Tip: meer dan 1 hele? Schrijf als gemengd getal (helen + rest).",
          };
        } else if (kind === "mixedAdd") {
          const whole = randInt(1, 2);
          const aNum = randInt(1, den - 2);
          let bNum = randInt(1, den - 1);
          let raw = whole * den + aNum + bNum;
          if (raw % den === 0) bNum = Math.max(1, bNum - 1);
          raw = whole * den + aNum + bNum;
          item = {
            op: "add",
            a: { whole, num: aNum, den },
            b: { num: bNum, den },
            expect: { whole: Math.floor(raw / den), num: raw % den, den },
            bridge: "Tip: tel helen en tellers. De noemer blijft hetzelfde.",
          };
        } else {
          // plain add, result < 1, zelfde noemer
          const a = randInt(1, Math.floor(den / 2));
          const b = randInt(1, den - a - 1);
          item = {
            op: "add",
            a: { num: a, den },
            b: { num: b, den },
            expect: { whole: 0, num: a + b, den },
            bridge: "",
          };
        }

        item.picture = pictures[i] !== undefined ? pictures[i] : i < 3 ? true : "hint";
        return item;
      },
      (it) => `${it.op}:${asKey(it.a)}|${asKey(it.b)}`
    );
  }

  function asKey(f) {
    return `${f.whole || 0}_${f.num}/${f.den}`;
  }

  /**
   * Gelijknamig maken: ene noemer past in de andere.
   * change.den * factor = keep.den
   */
  function likeDenomItems(count, opts) {
    const pictures = (opts && opts.pictures) || [];
    const factors = (opts && opts.factors) || [2, 2, 2, 2, 3, 2, 3];
    return unique(
      count,
      (i) => {
        const factor = factors[i] !== undefined ? factors[i] : pick([2, 3]);
        const smallDen = pick([2, 3, 4].filter((d) => d * factor <= 12));
        const bigDen = smallDen * factor;
        const changeNum = randInt(1, smallDen - 1);
        const keepNum = randInt(1, bigDen - 1);
        return {
          change: { num: changeNum, den: smallDen },
          keep: { num: keepNum, den: bigDen },
          factor,
          picture: pictures[i] !== undefined ? pictures[i] : i < Math.ceil(count / 2) ? true : "hint",
        };
      },
      (it) => `${it.change.num}/${it.change.den}->${it.keep.den}|${it.keep.num}`
    );
  }

  window.BreukRandom = {
    pick,
    randInt,
    shuffle,
    unique,
    gcd,
    reduce,
    toMixed,
    improperItems,
    mixedToImproperItems,
    numberLineItems,
    readLineItems,
    compareItems,
    equivalentItems,
    simplifyItems,
    addLikeItems,
    likeDenomItems,
    DENS,
  };
})();
