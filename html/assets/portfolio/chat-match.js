/* Picks the best chat answer for a typed question. No AI: words, phrases and small typos.
   Topics and words live in chat-kb.js. Tests: node --test tests/ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RM_CHAT_MATCH = api;
})(typeof self !== 'undefined' ? self : this, () => {
  const MIN_SCORE = 3;
  const GREETING = /^(hi|hello|hey|yo|good (morning|afternoon|evening|day)|kumusta|musta|boss|sir|maam|mam|magandang \w+|maayong \w+)\b/;
  const THANKS = /^(thanks|thank you|salamat|ty|thx|tnx)\b/;
  const PRICE = /\b(magkano|how much|h?w much|price|prices|pricing|pirce|cost|costs|rates?|presyo|paquote|quote|estimate|budget|minimum|moq|pila|tagpila|hm)\b/;
  // "pila ka adlaw / bulan" asks how long, not how much
  const HOW_LONG = /\bpila ka (adlaw|bulan|oras|semana|tuig)\b/;

  // A WiFi customer with a problem, not someone shopping for a network
  const HELP = [
    /\b(no|wala|walang|walay|wla|wlang)\s?(pong|po|na|kay)?\s?(internet|net|signal|connection)\b/,
    /\b(lost|lose|forgot|forget|nawala|nakalimutan|nalimtan|nawagtang)\b.*\b(code|voucher|codes)\b/,
    /\b(code|voucher|pisowifi|vendo|coin ?slot)\b.*\b(not work\w*|doesn ?t work|invalid|expired|ayaw|error|ate|gumagana|mugana|kumonek|nawala|lumabas)\b/,
    /\b(not work\w*|invalid|expired|ayaw|gumagana|mugana|ate|kumonek|lumabas)\b.*\b(code|voucher|pisowifi|vendo|coin ?slot|money)\b/,
    /\b(paid|nagbayad|bayad na|naghulog|nihulog|hulog)\b.*\b(internet|wifi|code|connect\w*)\b/,
  ];
  // Fixing a line at home reads like a customer problem but is a job for the network topic
  const OWN_LINE = /\b(starlink|pldt|converge|globe|dito|router|mikrotik|failover)\b/;

  function normalize(text) {
    return String(text).toLowerCase()
      .replace(/\b(?:do not|don't|dont|not)\s+(?:about|need|want)\b[^,.;]*/g, ' ')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/wi-fi/g, 'wifi').replace(/piso ?-?wifi/g, 'pisowifi').replace(/down ?-?payment/g, 'downpayment')
      .replace(/[^a-z0-9&\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // True when the words differ by one typed mistake (two for long words)
  function nearly(a, b) {
    const max = Math.min(a.length, b.length) >= 9 ? 2 : 1;
    if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > max || a[0] !== b[0]) return false;
    let prev2 = null;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        const same = a[i - 1] === b[j - 1] ? 0 : 1;
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + same);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
      }
      prev2 = prev; prev = row;
    }
    return prev[b.length] <= max;
  }

  function scoreTopic(topic, padded, words, known) {
    let score = 0;
    for (const raw of topic.keywords) {
      const weak = raw[0] === '~'; // helps another word, never enough alone
      const kw = normalize(weak ? raw.slice(1) : raw);
      if (kw.includes(' ')) {
        if (padded.includes(' ' + kw + ' ')) score += 4 + 2 * (kw.split(' ').length - 1);
      } else if (words.includes(kw) || words.includes(kw + 's')) {
        score += weak ? 1.5 : 4;
      } else if (!weak && words.some((w) => !known.has(w) && nearly(w, kw))) {
        score += 3;
      }
    }
    return score;
  }

  /** Returns { topic }, { greeting: true }, { thanks: true } or null when unsure. */
  function match(query, kb) {
    const clean = normalize(query);
    if (!clean) return null;
    const words = clean.split(' ');
    const padded = ' ' + clean + ' ';
    const byId = (id) => ({ topic: kb.topics.find((t) => t.id === id) });

    if (GREETING.test(clean) && words.length <= 3) return { greeting: true };
    if (THANKS.test(clean) && words.length <= 5) return { thanks: true };
    if (!OWN_LINE.test(clean) && HELP.some((re) => re.test(clean))) return byId('wifi-help');
    if ((kb.unknown || []).some((p) => padded.includes(' ' + normalize(p) + ' '))) return PRICE.test(clean) ? byId('pricing') : null;

    const known = new Set(kb.topics.flatMap((t) => t.keywords.map((k) => normalize(k.replace('~', '')))));
    const asksPrice = PRICE.test(clean) && !HOW_LONG.test(clean);
    let best = null;
    let bestScore = 0;
    for (const topic of kb.topics) {
      let score = scoreTopic(topic, padded, words, known);
      if (score && topic.first) score += 25; // terms and visits beat the service they are asked about
      if (topic.id === 'pricing' && asksPrice) score += 20;
      if (score > bestScore) { bestScore = score; best = topic; }
    }
    return bestScore >= MIN_SCORE ? { topic: best } : null;
  }

  return { match, normalize };
});
