import { ReadingLevel } from "./types";

// Words that are capitalized but aren't character names
const SKIP_WORDS = new Set([
  "I", "The", "A", "An", "And", "But", "Or", "In", "On", "At", "To", "For",
  "Of", "With", "He", "She", "They", "It", "We", "My", "His", "Her", "Their",
  "Our", "Was", "Were", "Is", "Are", "Had", "Have", "Has", "Did", "Do", "Does",
  "Then", "When", "Where", "What", "Who", "How", "Why", "That", "This", "These",
  "Those", "There", "Here", "Some", "All", "No", "Not", "So", "As", "If", "By",
  "After", "Before", "During", "While", "Since", "Until", "Because", "Although",
  "Even", "Just", "Also", "Very", "Really", "Now", "Soon", "Later", "Again",
  "Back", "Still", "Already", "Once", "Suddenly", "Finally", "Next", "First",
  "One", "Two", "Three", "Chapter", "Part", "Book", "Page",
]);

const EMOTION_PATTERNS: [RegExp, string][] = [
  [/\b(lonely|alone|by himself|by herself|by themselves)\b/i, "lonely"],
  [/\b(scared|afraid|frightened|terrified|nervous|worried)\b/i, "scared"],
  [/\b(happy|excited|joyful|delighted|thrilled|glad)\b/i, "happy"],
  [/\b(sad|upset|unhappy|miserable|heartbroken|crying|cried)\b/i, "sad"],
  [/\b(angry|mad|furious|annoyed|frustrated)\b/i, "angry"],
  [/\b(brave|courageous|bold|daring)\b/i, "brave"],
  [/\b(surprised|shocked|amazed|astonished|stunned)\b/i, "surprised"],
  [/\b(confused|lost|puzzled|unsure)\b/i, "confused"],
  [/\b(proud|confident)\b/i, "proud"],
  [/\b(curious|wondering|interested)\b/i, "curious"],
];

const EVENT_PATTERNS: [RegExp, string][] = [
  [/\b(met|meeting|meet)\b/i, "meeting"],
  [/\b(found|discover|discovered)\b/i, "discovering something"],
  [/\b(escaped|ran away|ran from|fled)\b/i, "escaping"],
  [/\b(helped|saving|saved|rescue|rescued)\b/i, "helping"],
  [/\b(fought|battle|battled|defeated|won|lost)\b/i, "a conflict"],
  [/\b(learned|realized|understood|figured out)\b/i, "learning something new"],
  [/\b(arrived|reached|got to|came to)\b/i, "arriving somewhere new"],
  [/\b(left|departed|went away|said goodbye)\b/i, "leaving"],
  [/\b(started|began|beginning)\b/i, "a new beginning"],
  [/\b(problem|trouble|danger|challenge)\b/i, "a problem"],
  [/\b(friend|friendship|together)\b/i, "friendship"],
  [/\b(magic|magical|spell|power|special)\b/i, "something magical"],
  [/\b(secret|mystery|mysterious|hidden)\b/i, "a mystery"],
  [/\b(journey|travel|adventure|quest)\b/i, "an adventure"],
  [/\b(family|home|parent|mother|father|sister|brother)\b/i, "family"],
];

function extractNames(summary: string): string[] {
  const sentences = summary.split(/[.!?]+/);
  const candidates = new Map<string, number>();

  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/);
    for (let i = 0; i < words.length; i++) {
      const clean = words[i].replace(/[^a-zA-Z'-]/g, "");
      if (
        clean.length > 1 &&
        clean[0] === clean[0].toUpperCase() &&
        clean[0] !== clean[0].toLowerCase() &&
        !SKIP_WORDS.has(clean) &&
        // Skip first word of sentence unless it also appears capitalized elsewhere
        (i > 0 || sentences.length === 1)
      ) {
        candidates.set(clean, (candidates.get(clean) ?? 0) + 1);
      }
    }
  }

  // Also catch names that appear at sentence start but elsewhere too
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/);
    if (words.length > 0) {
      const first = words[0].replace(/[^a-zA-Z'-]/g, "");
      if (candidates.has(first)) {
        candidates.set(first, (candidates.get(first) ?? 0) + 1);
      }
    }
  }

  return Array.from(candidates.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
    .slice(0, 4);
}

function extractEmotions(summary: string): string[] {
  return EMOTION_PATTERNS.filter(([re]) => re.test(summary)).map(([, label]) => label);
}

function extractEvents(summary: string): string[] {
  return EVENT_PATTERNS.filter(([re]) => re.test(summary)).map(([, label]) => label);
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

interface GeneratorContext {
  bookTitle: string;
  author: string;
  pagesRead: number;
  chapterTitle: string;
  readingLevel: ReadingLevel;
  readingSummary: string;
}

export function generateQuestions(ctx: GeneratorContext): string[] {
  const { readingSummary, readingLevel, chapterTitle, bookTitle } = ctx;
  const names = extractNames(readingSummary);
  const emotions = extractEmotions(readingSummary);
  const events = extractEvents(readingSummary);

  const primaryChar = names[0] ?? null;
  const secondaryChar = names[1] ?? null;
  const emotion = emotions[0] ?? null;
  const event = events[0] ?? null;

  const isAdvanced = readingLevel === "Advanced" || readingLevel === "Middle School";
  const isEarly = readingLevel === "Early Reader";

  const chapterRef = chapterTitle ? ` in "${chapterTitle}"` : "";
  const bookRef = bookTitle ? ` in ${bookTitle}` : "";

  // --- Q1: Recall ---
  const recallOptions: string[] = [];

  if (primaryChar && emotion) {
    recallOptions.push(
      isEarly
        ? `Why did ${primaryChar} feel ${emotion}? Use what happened in the story to explain.`
        : `What caused ${primaryChar} to feel ${emotion}${chapterRef}? Describe the events that led to this.`
    );
  }
  if (primaryChar && event) {
    recallOptions.push(
      isEarly
        ? `What happened when ${primaryChar} was part of ${event}? Tell it in order.`
        : `Walk through what happened during ${event}${chapterRef}. What did ${primaryChar} do, and what was the result?`
    );
  }
  if (primaryChar && secondaryChar) {
    recallOptions.push(
      isEarly
        ? `What happened between ${primaryChar} and ${secondaryChar} in the story?`
        : `Describe the interaction between ${primaryChar} and ${secondaryChar}${chapterRef}. How did things change between them?`
    );
  }
  recallOptions.push(
    isEarly
      ? `What were the three most important things that happened in the pages you just read?`
      : `Summarize the key events from the section you read${chapterRef}. What happened from beginning to end?`
  );

  // --- Q2: Character / Detail ---
  const characterOptions: string[] = [];

  if (primaryChar && emotion) {
    characterOptions.push(
      isAdvanced
        ? `What does ${primaryChar}'s reaction — feeling ${emotion} — tell us about ${primaryChar}'s personality or values?`
        : isEarly
        ? `How do you think ${primaryChar} felt? Have you ever felt ${emotion} like that?`
        : `Why do you think ${primaryChar} felt ${emotion}? What does that tell you about them?`
    );
  }
  if (primaryChar && secondaryChar) {
    characterOptions.push(
      isAdvanced
        ? `How would you compare ${primaryChar} and ${secondaryChar}? What are their most important differences?`
        : isEarly
        ? `Are ${primaryChar} and ${secondaryChar} friends? How can you tell?`
        : `How are ${primaryChar} and ${secondaryChar} different from each other? Give examples from the story.`
    );
  }
  if (primaryChar) {
    characterOptions.push(
      isAdvanced
        ? `Pick one specific detail — a word, action, or decision — that reveals something important about ${primaryChar}'s character.`
        : isEarly
        ? `What kind of person (or animal) is ${primaryChar}? Pick one word to describe them.`
        : `What kind of character is ${primaryChar}? Use something from the story to back up your answer.`
    );
  }
  characterOptions.push(
    isAdvanced
      ? `Which character${bookRef} feels most real to you, and what specific detail makes them feel that way?`
      : isEarly
      ? `Who is your favorite character so far? What do you like about them?`
      : `Which character stands out the most in the pages you read? What makes them interesting?`
  );

  // --- Q3: Prediction / Reflection ---
  const predictionOptions: string[] = [];

  if (primaryChar && event) {
    predictionOptions.push(
      isAdvanced
        ? `Given ${primaryChar}'s experience with ${event}, what themes or bigger ideas do you think the author is exploring?`
        : isEarly
        ? `What do you think ${primaryChar} will do next after ${event}?`
        : `After ${event}, what do you think ${primaryChar} will do differently? What might change for them?`
    );
  }
  if (primaryChar && emotion) {
    predictionOptions.push(
      isAdvanced
        ? `${primaryChar} felt ${emotion} in this section. How might that feeling shape ${primaryChar}'s choices going forward?`
        : isEarly
        ? `Do you think ${primaryChar} will still feel ${emotion} later in the book? Why or why not?`
        : `${primaryChar} felt ${emotion}. How do you think that feeling will affect what ${primaryChar} does next?`
    );
  }
  if (secondaryChar) {
    predictionOptions.push(
      isAdvanced
        ? `What role do you predict ${secondaryChar} will play later in the story? What clues support your prediction?`
        : isEarly
        ? `What do you think ${secondaryChar} will do next in the story?`
        : `What do you think will happen with ${secondaryChar} later in the book? What makes you think so?`
    );
  }
  predictionOptions.push(
    isAdvanced
      ? `What questions did this section of reading leave you with? What do you most want to understand better?`
      : isEarly
      ? `What do you think will happen next in the book? Make your best guess!`
      : `What do you predict will happen next? Use clues from what you read to explain your thinking.`
  );

  return [
    pickRandom(recallOptions),
    pickRandom(characterOptions),
    pickRandom(predictionOptions),
  ];
}
