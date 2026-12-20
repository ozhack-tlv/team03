// Ready-made lessons for common school topics (English grammar for now).
// Each lesson is written as a clear explanation with examples, and checked against a reliable source
// (English Wikipedia articles on grammar). When a topic matches a lesson, the site uses it instead of
// searching the encyclopedia, because an encyclopedia article is not a good way to LEARN a grammar rule.
// To add a topic: add an object to LESSONS with names (aliases), the text and the source.

export type Lesson = {
  names: string[]; // ways students might write the topic (English or Hebrew spelling)
  text: string; // sentences, separated by spaces
  source: { title: string; url: string };
};

const SRC = (title: string, slug: string) => ({
  title: `${title} (English Wikipedia)`,
  url: `https://en.wikipedia.org/wiki/${slug}`,
});

export const LESSONS: Lesson[] = [
  {
    names: ["present simple", "simple present", "פרסנט סימפל", "פרזנט סימפל", "הווה פשוט", "זמן הווה פשוט"],
    source: SRC("Simple present", "Simple_present"),
    text: `Present Simple, או הווה פשוט, מתאר דברים שקורים תמיד, בקביעות, או עובדות כלליות.
    למשל: I play football every day. אני משחק כדורגל כל יום.
    וגם עובדות: The sun rises in the east. השמש זורחת במזרח.
    הכלל החשוב: עם I, you, we, they משתמשים בפועל כמו שהוא, בלי שינוי.
    אבל עם he, she, it מוסיפים לפועל את הסיומת s. למשל: she plays, he works, it rains.
    אם הפועל מסתיים באותיות o, ch, sh, s, x או z, מוסיפים es.
    למשל: go הופך ל-goes, watch הופך ל-watches, wash הופך ל-washes, ו-fix הופך ל-fixes.
    אם הפועל מסתיים באות y אחרי עיצור, מחליפים את ה-y ב-ies. למשל: study הופך ל-studies, ו-carry הופך ל-carries.
    אבל אם לפני ה-y יש תנועה, פשוט מוסיפים s. למשל: play הופך ל-plays.
    שני פעלים מיוחדים: have הופך ל-has, ו-be משתנה: I am, he is, we are.
    בשאלות ובשלילה משתמשים ב-do וב-does. למשל: Does she play? She does not play.
    שימו לב: אחרי does הפועל חוזר לצורה הרגילה, בלי s. אומרים Does she play, ולא Does she plays.`,
  },
  {
    names: ["past simple", "simple past", "פאסט סימפל", "פסט סימפל", "עבר פשוט", "זמן עבר פשוט"],
    source: SRC("Simple past", "Simple_past"),
    text: `Past Simple, או עבר פשוט, מתאר דבר שקרה והסתיים בעבר. למשל: I visited my grandmother yesterday.
    בפעלים רגילים מוסיפים לפועל את הסיומת ed. למשל: work הופך ל-worked, ו-play הופך ל-played.
    אם הפועל כבר מסתיים באות e, מוסיפים רק d. למשל: like הופך ל-liked.
    אם הפועל מסתיים באות y אחרי עיצור, מחליפים את ה-y ב-ied. למשל: study הופך ל-studied.
    בפועל קצר שמסתיים בתנועה ועיצור, מכפילים את העיצור האחרון. למשל: stop הופך ל-stopped.
    יש גם פעלים יוצאי דופן שצריך ללמוד בעל פה. go הופך ל-went, see הופך ל-saw, ו-have הופך ל-had.
    עוד דוגמאות: eat הופך ל-ate, ו-buy הופך ל-bought.
    בשאלות ובשלילה משתמשים ב-did. למשל: Did you see him? I did not see him.
    שימו לב: אחרי did הפועל חוזר לצורה הרגילה. אומרים Did she go, ולא Did she went.
    מילים שעוזרות לזהות את הזמן הזה: yesterday, last week, ago, in 2020.`,
  },
  {
    names: ["present continuous", "present progressive", "פרסנט קונטיניוס", "פרזנט קונטיניוס", "פרסנט קונטיניואוס", "הווה מתמשך", "הווה ממושך", "הווה continuous"],
    source: SRC("Present continuous", "Present_continuous"),
    text: `Present Continuous, או הווה מתמשך, מתאר פעולה שקורה ברגע זה, או פעולה זמנית.
    הצורה היא am, is או are, ואחריהם הפועל עם הסיומת ing. למשל: I am reading, she is eating, they are playing.
    עם I משתמשים ב-am, עם he, she, it משתמשים ב-is, ועם we, you, they משתמשים ב-are.
    אם הפועל מסתיים באות e שלא נשמעת, מורידים אותה לפני ה-ing. למשל: make הופך ל-making.
    בפועל קצר שמסתיים בתנועה ועיצור, מכפילים את העיצור. למשל: run הופך ל-running, ו-sit הופך ל-sitting.
    ובפעלים שמסתיימים ב-ie, הופכים אותם ל-ying. למשל: lie הופך ל-lying.
    אפשר להשתמש בזמן הזה גם לתוכנית ברורה בעתיד הקרוב. למשל: I am meeting him tomorrow.
    בשאלה מקדימים את am, is או are. למשל: Is she reading? ובשלילה מוסיפים not. למשל: She is not reading.
    שימו לב: פעלים שמתארים מצב, כמו know, like ו-want, בדרך כלל לא באים בזמן הזה. אומרים I know, ולא I am knowing.`,
  },
  {
    names: ["plural nouns", "plurals", "english plurals", "plural", "רבים באנגלית", "צורת רבים", "שמות עצם ברבים"],
    source: SRC("English plurals", "English_plurals"),
    text: `ברוב שמות העצם באנגלית יוצרים רבים פשוט בהוספת s. למשל: cat הופך ל-cats, ו-book הופך ל-books.
    אם המילה מסתיימת ב-s, x, z, ch או sh, מוסיפים es. למשל: bus הופך ל-buses, box הופך ל-boxes, ו-watch הופך ל-watches.
    אם המילה מסתיימת באות y אחרי עיצור, מחליפים את ה-y ב-ies. למשל: baby הופך ל-babies.
    אבל אם לפני ה-y יש תנועה, פשוט מוסיפים s. למשל: boy הופך ל-boys.
    בהרבה מילים שמסתיימות ב-f או ב-fe, מחליפים ל-ves. למשל: knife הופך ל-knives, ו-leaf הופך ל-leaves.
    בחלק מהמילים שמסתיימות באות o אחרי עיצור מוסיפים es. למשל: potato הופך ל-potatoes. אבל photo הופך ל-photos.
    ויש רבים יוצאי דופן שצריך לזכור. man הופך ל-men, woman הופך ל-women, ו-child הופך ל-children.
    עוד כאלה: foot הופך ל-feet, tooth הופך ל-teeth, mouse הופך ל-mice, ו-person הופך ל-people.
    ויש מילים שלא משתנות בכלל ברבים, כמו sheep ו-fish.`,
  },
  {
    names: ["comparative", "comparatives", "superlative", "superlatives", "comparative and superlative", "comparison of adjectives", "דרגות השוואה", "דרגות ההשוואה", "קומפרטיב", "סופרלטיב"],
    source: SRC("Degrees of comparison of adjectives and adverbs", "Degrees_of_comparison_of_adjectives_and_adverbs"),
    text: `משווים בין דברים באנגלית בעזרת שתי דרגות. Comparative משווה בין שניים, ו-Superlative אומר מי הכי.
    בשם תואר קצר, בן הברה אחת, מוסיפים er בהשוואה ו-est בהכי. למשל: tall, taller, the tallest.
    בהשוואה משתמשים במילה than. למשל: She is taller than me.
    ב-Superlative מוסיפים לפני המילה את the. למשל: He is the tallest in the class.
    אם שם התואר מסתיים באות e, מוסיפים רק r או st. למשל: nice, nicer, the nicest.
    אם הוא מסתיים באות y אחרי עיצור, מחליפים ל-ier או ל-iest. למשל: happy, happier, the happiest.
    בתואר קצר שמסתיים בתנועה ועיצור, מכפילים את העיצור. למשל: big, bigger, the biggest.
    בשם תואר ארוך, בן שתי הברות או יותר, לא מוסיפים סיומת. משתמשים ב-more וב-most. למשל: beautiful, more beautiful, the most beautiful.
    ויש שלושה תארים יוצאי דופן שצריך לזכור. good, better, the best. bad, worse, the worst. far, farther, the farthest.`,
  },
  {
    names: ["articles", "a an the", "a or an", "a and an", "the article", "english articles", "תווית היידוע", "תוית היידוע", "אותיות היידוע"],
    source: SRC("English articles", "English_articles"),
    text: `באנגלית יש שלוש מילים קטנות שבאות לפני שם עצם: a, an ו-the.
    המילים a ו-an משמשות כשמדברים על משהו כללי, או כשמזכירים אותו בפעם הראשונה. למשל: I saw a dog.
    משתמשים ב-a לפני מילה שמתחילה בצליל של עיצור. למשל: a book, a car.
    ומשתמשים ב-an לפני מילה שמתחילה בצליל של תנועה. למשל: an apple, an egg.
    שימו לב: זה תלוי בצליל ולא באות. אומרים an hour כי ה-h לא נשמעת, ואומרים a university כי זה מתחיל בצליל של y.
    המילה the משמשת כשמדברים על משהו מסוים, שכבר מכירים. למשל: I saw a dog. The dog was big.
    משתמשים ב-the גם בדברים שיש רק אחד מהם, כמו the sun ו-the moon.
    ולפעמים לא משתמשים באף מילה. ברבים כלליים ובדברים שלא סופרים, אומרים I like cats, ו-Water is important.`,
  },
];

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// A lesson matches when the topic (as the students wrote it) contains one of its names.
export function findLesson(topic: string): Lesson | null {
  const t = ` ${normalize(topic)} `;
  for (const lesson of LESSONS) {
    if (lesson.names.some((name) => t.includes(` ${normalize(name)} `))) return lesson;
  }
  return null;
}

export const lessonText = (lesson: Lesson) => lesson.text.replace(/\s+/g, " ").trim();
