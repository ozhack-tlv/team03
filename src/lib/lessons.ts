// Ready-made lessons for common school topics (English grammar for now).
// Each lesson is written as a clear explanation with examples, and checked against a reliable source
// (English Wikipedia articles on grammar). When a topic matches a lesson, the site uses it instead of
// searching the encyclopedia, because an encyclopedia article is not a good way to LEARN a grammar rule.
// To add a topic: add an object to LESSONS with names (aliases), the text and the source.

import { SUBJECTS } from "./subjects";

export type Lesson = {
  names: string[]; // ways students might write the topic (English or Hebrew spelling)
  text: string; // sentences, separated by spaces
  source: { title: string; url: string };
  subject?: string; // "מתמטיקה" | "אנגלית" | "ספרות": a lesson with a subject is preferred when that subject is chosen
  extra5?: string; // extra material added only for 5 units
};

const SRC = (title: string, slug: string) => ({
  title: `${title} (English Wikipedia)`,
  url: `https://en.wikipedia.org/wiki/${slug}`,
});

const SRC_HE = (title: string, slug: string) => ({
  title: `${title} (ויקיפדיה, לקריאה נוספת)`,
  url: `https://he.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
});

export const LESSONS: Lesson[] = [
  {
    subject: "מתמטיקה",
    names: ["נקודות קיצון", "נקודת קיצון", "קיצון", "מקסימום ומינימום", "מינימום ומקסימום"],
    source: SRC_HE("נקודת קיצון", "נקודת_קיצון"),
    text: `נקודת קיצון היא נקודה שבה הפונקציה עוברת מעלייה לירידה, וזה מקסימום, או מירידה לעלייה, וזה מינימום.
    שלב ראשון: מוצאים את תחום ההגדרה של הפונקציה.
    שלב שני: גוזרים את הפונקציה ומקבלים f'(x).
    שלב שלישי: משווים את הנגזרת לאפס, f'(x) = 0. הפתרונות הם הנקודות החשודות כקיצון.
    שלב רביעי: בודקים את סימן הנגזרת משני צדי כל נקודה חשודה. אם הנגזרת עוברת מפלוס למינוס, זה מקסימום. אם היא עוברת ממינוס לפלוס, זה מינימום.
    שלב חמישי: מציבים את ה-x שמצאנו בפונקציה המקורית כדי לקבל את ערך ה-y של הנקודה.
    דוגמה: f(x) = x² - 4x + 3. הנגזרת היא f'(x) = 2x - 4. נשווה לאפס: 2x - 4 = 0, ולכן x = 2.
    משמאל ל-2 הנגזרת שלילית ומימין לו חיובית, ולכן זה מינימום. מציבים ומקבלים f(2) = -1, ולכן נקודת המינימום היא (2, -1).
    שימו לב: נגזרת שווה לאפס לא מבטיחה קיצון. בפונקציה x³ הנגזרת מתאפסת ב-x = 0, אבל אין שם שינוי סימן, ולכן אין קיצון.
    בפונקציות עם שבר בודקים גם נקודות שבהן הנגזרת לא מוגדרת.`,
    extra5: `בשאלות מתקדמות אפשר להשתמש גם בנגזרת השנייה. אם f''(x) גדולה מאפס בנקודה החשודה, זה מינימום, ואם היא קטנה מאפס, זה מקסימום.
    כשיש בפונקציה פרמטר, משתמשים בתנאי f'(x0) = 0 כדי למצוא את הפרמטר, ואז בודקים שאכן יש קיצון.`,
  },
  {
    subject: "מתמטיקה",
    names: ["נגזרות", "נגזרת", "כללי גזירה", "גזירה"],
    source: SRC_HE("נגזרת", "נגזרת"),
    text: `הנגזרת של פונקציה מתארת את קצב השינוי שלה, ובגרף היא השיפוע של המשיק לפונקציה בכל נקודה.
    נגזרת של קבוע שווה אפס. למשל: הנגזרת של 7 היא 0.
    נגזרת של חזקה: (x^n)' = n · x^(n-1). למשל: הנגזרת של x³ היא 3x², והנגזרת של 5x היא 5.
    נגזרת של סכום היא סכום הנגזרות. למשל: הנגזרת של x² + 3x היא 2x + 3.
    נגזרת של מכפלה: (u · v)' = u' · v + u · v'.
    נגזרת של מנה: (u / v)' = (u' · v - u · v') / v².
    דוגמה: f(x) = x² · (x + 1). לפי כלל המכפלה f'(x) = 2x · (x + 1) + x² · 1 = 3x² + 2x.`,
    extra5: `נגזרת של פונקציה מורכבת: (f(g(x)))' = f'(g(x)) · g'(x). למשל: הנגזרת של (2x + 1)³ היא 3 · (2x + 1)² · 2.
    נגזרת של סינוס היא קוסינוס, ונגזרת של קוסינוס היא מינוס סינוס. נגזרת של e בחזקת x היא e בחזקת x, ונגזרת של ln x היא 1 חלקי x.`,
  },
  {
    subject: "מתמטיקה",
    names: ["משוואה ריבועית", "משוואות ריבועיות", "נוסחת השורשים", "משוואת ריבועית"],
    source: SRC_HE("משוואה ריבועית", "משוואה_ריבועית"),
    text: `משוואה ריבועית היא משוואה בצורה ax² + bx + c = 0, כאשר a שונה מאפס.
    כדי לפתור אותה משתמשים בנוסחת השורשים: x = (-b ± √(b² - 4ac)) / 2a.
    הביטוי שמתחת לשורש נקרא דיסקרימיננטה, ומסמנים אותו Δ = b² - 4ac.
    אם Δ גדולה מאפס, יש שני פתרונות שונים. אם Δ שווה אפס, יש פתרון אחד. אם Δ קטנה מאפס, אין פתרונות ממשיים.
    דוגמה: x² - 5x + 6 = 0. כאן a = 1, b = -5, c = 6. מחשבים Δ = 25 - 24 = 1.
    אז x = (5 ± 1) / 2, ומקבלים x = 3 או x = 2.
    משפט וייטה: סכום השורשים שווה ל-(-b / a), ומכפלת השורשים שווה ל-(c / a). בדוגמה: 3 + 2 = 5, ו-3 · 2 = 6.
    אפשר גם לפתור בפירוק לגורמים: x² - 5x + 6 = (x - 2)(x - 3).`,
  },
  {
    subject: "מתמטיקה",
    names: ["טריגונומטריה", "טריגו", "סינוס וקוסינוס", "סינוס קוסינוס"],
    source: SRC_HE("טריגונומטריה", "טריגונומטריה"),
    text: `במשולש ישר זווית, הצלע שמול הזווית הישרה נקראת יתר, והיא הצלע הארוכה ביותר.
    לפי משפט פיתגורס: a² + b² = c², כאשר c הוא היתר.
    סינוס של זווית הוא היחס בין הניצב שמול הזווית ליתר. קוסינוס הוא היחס בין הניצב שליד הזווית ליתר. טנגנס הוא היחס בין הניצב שמול הזווית לניצב שלידה.
    דוגמה: במשולש עם ניצבים 3 ו-4 היתר הוא 5. סינוס הזווית שמול הניצב 3 הוא 3 חלקי 5.
    זהות חשובה: sin²α + cos²α = 1.
    וגם: tan α = sin α / cos α.`,
    extra5: `במשולש כללי משתמשים במשפט הסינוסים: a / sin A = b / sin B = c / sin C = 2R, כאשר R הוא רדיוס המעגל החוסם.
    ובמשפט הקוסינוסים: c² = a² + b² - 2ab · cos C. כאשר הזווית C ישרה, מקבלים את משפט פיתגורס.
    שטח משולש אפשר לחשב גם כך: S = ½ · a · b · sin C.`,
  },
  {
    subject: "מתמטיקה",
    names: ["סדרה חשבונית", "סדרות חשבוניות", "סדרה הנדסית", "סדרות הנדסיות", "סדרות", "סדרה"],
    source: SRC_HE("סדרה חשבונית", "סדרה_חשבונית"),
    text: `בסדרה חשבונית ההפרש בין שני איברים סמוכים קבוע, ומסמנים אותו d. האיבר הכללי הוא a_n = a_1 + (n - 1) · d.
    סכום n האיברים הראשונים הוא S_n = n · (a_1 + a_n) / 2.
    דוגמה: בסדרה 2, 5, 8 ההפרש הוא d = 3, ולכן האיבר העשירי הוא 2 + 9 · 3 = 29.
    בסדרה הנדסית היחס בין שני איברים סמוכים קבוע, ומסמנים אותו q. האיבר הכללי הוא a_n = a_1 · q^(n - 1).
    סכום n האיברים הראשונים הוא S_n = a_1 · (q^n - 1) / (q - 1), כאשר q שונה מ-1.
    דוגמה: בסדרה 3, 6, 12 היחס הוא q = 2, ולכן האיבר הרביעי הוא 3 · 2³ = 24.
    כדי לזהות סוג סדרה: אם מחסרים ומקבלים תמיד אותו מספר, היא חשבונית. אם מחלקים ומקבלים תמיד אותו מספר, היא הנדסית.`,
    extra5: `בסדרה הנדסית אינסופית שבה q קטן מ-1 בערך מוחלט, יש סכום אינסופי: S = a_1 / (1 - q).
    למשל: 1 + ½ + ¼ + ... הוא 1 / (1 - ½) = 2.`,
  },
  {
    subject: "ספרות",
    names: ["אמצעים ספרותיים", "אמצעי ספרותי", "ניתוח סיפור", "ניתוח יצירה", "ניתוח שיר", "דימוי ומטפורה"],
    source: SRC_HE("אמצעי ספרותי", "אמצעי_ספרותי"),
    text: `אמצעים ספרותיים הם הכלים שהסופר משתמש בהם כדי לספר ולהעביר רעיון. בתשובה במבחן צריך לציין את האמצעי, לצטט דוגמה מהטקסט, ולהסביר מה היא תורמת.
    דימוי הוא השוואה בין שני דברים בעזרת מילת השוואה כמו "כ" או "כמו". למשל: "הוא רץ כמו רוח".
    מטפורה היא השאלה בלי מילת השוואה. למשל: "הוא היה אריה בקרב".
    האנשה היא ייחוס תכונות של אדם לדבר שאינו אדם. למשל: "השמש חייכה אלינו".
    סמל הוא דבר מוחשי שמייצג רעיון. למשל: יונה מסמלת שלום.
    ניגוד הוא הצבה של שני דברים הפוכים זה לצד זה כדי להדגיש את ההבדל.
    אירוניה היא מצב שבו המשמעות האמיתית הפוכה ממה שנאמר, או מה שקורה הפוך ממה שציפינו.
    בעלילה יש חמישה שלבים: פתיחה, סיבוך, שיא, התרה וסיום.
    דמות אפשר להציג בתיאור ישיר, שבו המספר אומר איך היא, או בתיאור עקיף, דרך מעשיה, דיבורה ומראהּ.
    המספר יכול לספר בגוף ראשון, כשהוא דמות בסיפור, או בגוף שלישי. מספר יודע כול מכיר גם את מחשבות הדמויות.`,
  },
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

// Words that may appear next to a lesson name without changing the topic ("הסבר על נקודות קיצון").
const FILLER = new Set(
  "הסבר סיכום סיכומים על של את חומר כללי כללים חוקים חוק נושא שיעור שיעורים tense זמן הזמן explain summary rules".split(" "),
);
const subjectWord = (w: string) => SUBJECTS.some((x) => normalize(x) === w || normalize(x) === w.replace(/^[בלה]/, ""));

// A lesson matches only when the topic IS the lesson's topic: its name, plus at most filler words
// ("הסבר", "במתמטיקה"...). So "סדרה על מלחמת העולם" does not get the arithmetic series lesson.
// If a subject was chosen, a lesson of another subject never matches.
export function findLesson(topic: string, subject?: string | null): Lesson | null {
  const words = normalize(topic).split(" ").filter(Boolean);
  const matches = LESSONS.filter((lesson) => {
    if (subject && (lesson.subject ?? "אנגלית") !== subject) return false;
    return lesson.names.some((name) => {
      const nameWords = normalize(name).split(" ");
      const at = words.findIndex((_, k) => nameWords.every((nw, m) => words[k + m] === nw));
      if (at < 0) return false;
      const rest = [...words.slice(0, at), ...words.slice(at + nameWords.length)];
      return rest.every((w) => FILLER.has(w) || subjectWord(w));
    });
  });
  return matches[0] ?? null;
}

// units: 3, 4 or 5 (null = not in units yet). 5 units get the extra material too.
export function lessonText(lesson: Lesson, units?: number | null) {
  const text = units === 5 && lesson.extra5 ? `${lesson.text} ${lesson.extra5}` : lesson.text;
  return text.replace(/\s+/g, " ").trim();
}
