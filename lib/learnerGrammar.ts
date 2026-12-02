// Grammar rules for mistakes A2–B1 Vietnamese learners make often and
// LanguageTool tends to miss: a past-time word with a present-tense verb
// ("Yesterday I see"), a missing "to be" ("I very sad"), "will to go", and a
// singular noun after a number ("two day"). Vietnamese has no verb endings,
// no "to be" before adjectives and no plural -s, so these carry over.
//
// The rules read the text with `compromise` (a small, free NLP library that
// tags parts of speech and conjugates verbs). It is loaded only when the
// learner asks for feedback. Every rule prefers missing a mistake to flagging
// a correct sentence.

import { makeFix, type Fix } from "./feedback.ts";

type Term = {
  text: string;
  normal: string;
  root?: string;
  pre: string;
  post: string;
  tags: string[];
  offset: { start: number; length: number };
};
type Sentence = { text: string; terms: Term[] };

type Conjugation = { PastTense?: string };
type Nlp = {
  (text: string): {
    compute: (what: string) => void;
    json: (opts: object) => Sentence[];
  };
  methods: () => {
    two: {
      transform: {
        verb: { conjugate: (infinitive: string, model: object) => Conjugation };
        noun: { toPlural: (noun: string, model: object) => string };
      };
    };
  };
  model: () => object;
};

let loading: Promise<Nlp> | null = null;

function loadNlp(): Promise<Nlp> {
  loading ??= import("compromise/two").then((m) => m.default as unknown as Nlp);
  return loading;
}

/** Words that put a sentence in the past. */
const PAST_MARKER =
  /\b(yesterday|ago|last\s+(night|evening|week|weekend|month|year|summer|winter|spring|autumn|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|once upon a time|in\s+(18|19|20)\d\d)\b/i;
/** Words that mean the sentence is not (only) about the past: then a present verb may be right. */
const NOT_PAST = /\b(every|usually|always|often|sometimes|now|today|tomorrow|tonight|will|next)\b/i;
/** Speech in quotes keeps its own tense ("Yesterday he said: “I am sad.”"). */
const QUOTE = /["“”]/;

const SUBJECT_PRONOUNS = new Set(["i", "you", "he", "she", "it", "we", "they"]);
const INTENSIFIERS = new Set(["very", "so", "really", "too", "quite", "extremely"]);
const PLURAL_WORDS = new Set(["many", "several", "few", "these", "those", "both"]);
const DETERMINERS = new Set(["the", "my", "your", "his", "her", "its", "our", "their", "this", "that"]);

const has = (t: Term | undefined, tag: string) => !!t && t.tags.includes(tag);
/** Punctuation right after a word ends the phrase a rule looks at. */
const breaks = (t: Term) => /[,.;:!?—–()"“”]/.test(t.post);

function matchCase(original: string, replacement: string): string {
  return /^\p{Lu}/u.test(original) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
}

/** "Yesterday I see a ghost" → "saw". */
function pastTense(text: string, s: Sentence, nlp: Nlp): Fix[] {
  const marker = s.text.match(PAST_MARKER)?.[0];
  if (!marker || NOT_PAST.test(s.text) || QUOTE.test(s.text)) return [];
  const { conjugate } = nlp.methods().two.transform.verb;
  const model = nlp.model();
  const hint = (from: string, to: string) =>
    `Câu có “${marker}” (chuyện đã xảy ra) nên động từ chia ở thì quá khứ: ${from} → ${to}.`;
  const fixes: Fix[] = [];

  s.terms.forEach((t, i) => {
    if (!has(t, "Verb") || !has(t, "PresentTense")) return;
    if (["Modal", "Auxiliary", "Gerund", "Participle", "PastTense", "Particle"].some((tag) => has(t, tag))) return;
    if (/['’]/.test(t.text)) return; // contractions: handled below

    // Only a verb that follows its subject: "I see", "the girl walk", "… and run".
    let j = i - 1;
    while (j >= 0 && has(s.terms[j], "Adverb") && !breaks(s.terms[j])) j--;
    const prev = s.terms[j];
    if (!prev || breaks(prev)) return;
    const afterSubject =
      SUBJECT_PRONOUNS.has(prev.normal) ||
      (has(prev, "Noun") && !has(prev, "Pronoun") && !has(prev, "Possessive")) ||
      ((prev.normal === "and" || prev.normal === "then") && fixes.length > 0);
    if (!afterSubject) return;

    let past: string | undefined;
    if (t.normal === "am" || t.normal === "is") past = "was";
    else if (t.normal === "are") past = "were";
    else if (t.normal === "have" || t.normal === "has") {
      if (has(s.terms[i + 1], "Participle") || has(s.terms[i + 1], "PastTense")) return; // "have seen": not a simple fix
      past = "had";
    } else past = conjugate(t.root ?? t.normal, model).PastTense;
    if (!past || past.toLowerCase() === t.normal) return;
    const to = matchCase(t.text, past);
    fixes.push(makeFix(text, "grammar", t.offset.start, t.text, [to], hint(t.text, to)));
  });

  // "Yesterday I don't go" → "didn't".
  const start = s.terms[0]?.offset.start ?? 0;
  for (const m of s.text.matchAll(/\b(do|does)(n['’]?t)\b/gi)) {
    const to = matchCase(m[0], `didn${m[2].includes("’") ? "’" : "'"}t`);
    fixes.push(makeFix(text, "grammar", start + m.index, m[0], [to], hint(m[0], to)));
  }
  return fixes;
}

/** "I very sad" → "I am very sad"; "My mother very happy" → "My mother is very happy". */
function missingBe(text: string, s: Sentence, pastText: boolean): Fix[] {
  const fixes: Fix[] = [];
  const terms = s.terms;
  const hint = "Tiếng Anh cần “to be” trước tính từ (khác tiếng Việt): I am sad, she is kind, they are happy (quá khứ: was / were).";

  terms.forEach((subject, i) => {
    const before = terms[i - 1];
    const pronoun = SUBJECT_PRONOUNS.has(subject.normal);
    const noun =
      !pronoun &&
      has(subject, "Noun") &&
      !has(subject, "Pronoun") &&
      !!before &&
      DETERMINERS.has(before.normal) &&
      (i < 2 || breaks(terms[i - 2]) || has(terms[i - 2], "Conjunction"));
    if (!pronoun && !noun) return;
    if (pronoun && before && !breaks(before) && !has(before, "Conjunction")) return; // "made it very easy"
    if (breaks(subject)) return;

    let j = i + 1;
    const intensifier = terms[j] && INTENSIFIERS.has(terms[j].normal) && !breaks(terms[j]) ? terms[j] : undefined;
    if (intensifier) j++;
    else if (noun) return; // "the girl kind" is too unsure without "very"
    const adjective = terms[j];
    if (!has(adjective, "Adjective") || has(adjective, "Verb") || has(adjective, "Noun")) return;

    const plural = ["you", "we", "they"].includes(subject.normal) || has(subject, "Plural");
    const present = subject.normal === "i" ? "am" : plural ? "are" : "is";
    const past = plural ? "were" : "was";
    const [first, second] = pastText ? [past, present] : [present, past];
    const end = intensifier ? intensifier.offset.start + intensifier.offset.length : subject.offset.start + subject.offset.length;
    const flagged = text.slice(subject.offset.start, end);
    const rest = intensifier ? ` ${intensifier.text}` : "";
    fixes.push(
      makeFix(text, "grammar", subject.offset.start, flagged, [`${subject.text} ${first}${rest}`, `${subject.text} ${second}${rest}`], hint),
    );
  });
  return fixes;
}

/** "two day" → "two days", "many tree" → "many trees". */
function pluralNoun(text: string, s: Sentence, nlp: Nlp): Fix[] {
  const { toPlural } = nlp.methods().two.transform.noun;
  const model = nlp.model();
  const fixes: Fix[] = [];
  s.terms.forEach((count, i) => {
    const noun = s.terms[i + 1];
    if (!noun || breaks(count)) return;
    const isCount =
      PLURAL_WORDS.has(count.normal) ||
      (has(count, "Cardinal") && !has(count, "Ordinal") && !["one", "1", "a", "an", "zero", "0"].includes(count.normal));
    if (!isCount) return;
    if (!has(noun, "Noun") || !has(noun, "Singular") || has(noun, "Plural")) return;
    if (["Pronoun", "ProperNoun", "Possessive", "Value", "Uncountable"].some((tag) => has(noun, tag))) return;
    if (/s$|['’]/.test(noun.normal)) return;
    if (has(s.terms[i + 2], "Noun") && !breaks(noun)) return; // "two bus tickets": a noun used as a modifier
    const plural = toPlural(noun.normal, model);
    if (!plural || plural === noun.normal) return;
    const to = matchCase(noun.text, plural);
    fixes.push(
      makeFix(text, "grammar", noun.offset.start, noun.text, [to], `Sau “${count.text}”, danh từ cần ở dạng số nhiều: ${count.text} ${to}.`),
    );
  });
  return fixes;
}

/** "will to go" → "will go". Needs no tagging. */
export function modalTo(text: string): Fix[] {
  return [...text.matchAll(/\b(will|would|can|could|must|should|may|might)\s+to(?=\s+[a-z])/gi)].map((m) =>
    makeFix(
      text,
      "grammar",
      m.index,
      m[0],
      [m[1]],
      `Sau “${m[1].toLowerCase()}”, động từ đi ngay phía sau, không có “to”: ${m[1].toLowerCase()} go, ${m[1].toLowerCase()} help.`,
    ),
  );
}

/** True if most verbs in the text are in the past: the ending is told in the past. */
function toldInPast(sentences: Sentence[]): boolean {
  let past = 0;
  let present = 0;
  for (const t of sentences.flatMap((s) => s.terms)) {
    if (!has(t, "Verb") || has(t, "Modal")) continue;
    if (has(t, "PastTense")) past++;
    else if (has(t, "PresentTense")) present++;
  }
  return past > present;
}

/** All learner-grammar fixes for a text, in text order. Empty if the library cannot load. */
export async function learnerFixes(text: string): Promise<Fix[]> {
  const fixes = modalTo(text);
  try {
    const nlp = await loadNlp();
    const doc = nlp(text);
    doc.compute("root");
    const sentences = doc.json({ offset: true, terms: { offset: true } });
    const past = toldInPast(sentences);
    for (const s of sentences) {
      fixes.push(...pastTense(text, s, nlp), ...missingBe(text, s, past), ...pluralNoun(text, s, nlp));
    }
  } catch {
    // The rules are a bonus: LanguageTool and the local checks still run.
  }
  return fixes.sort((a, b) => a.offset - b.offset);
}
