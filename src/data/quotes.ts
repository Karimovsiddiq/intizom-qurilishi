import type { QuoteItem, TaskStatus } from '../types';

/**
 * Modular Quote Pool structured for 100+ quotes across 3 categories (`green`, `yellow`, `red`)
 * and 3 languages (`uz`, `ru`, `en`).
 * Phase 1 includes 24 curated quotes (8 per category × 3 languages = 72 localized lines).
 * Phase 3 can append directly to QUOTES without changing any UI or Shuffle Bag logic.
 */
export const QUOTES: QuoteItem[] = [
  // GREEN — Consistency, discipline, compounding growth
  {
    id: 'g-01',
    category: 'green',
    text: {
      uz: 'Kichik, ammo to‘xtovsiz qadamlar eng baland tog‘larni ham zabt etadi.',
      ru: 'Маленькие, но неизменные шаги покоряют даже самые высокие вершины.',
      en: 'Small, unbroken steps quietly outclimb every burst of motivation.',
    },
    author: { uz: 'Sabr daftari', ru: 'Тетрадь терпения', en: 'Sabr Journal' },
  },
  {
    id: 'g-02',
    category: 'green',
    text: {
      uz: 'Bugungi sokin g‘alabangiz ertangi kuchli xarakteringizning poydevoridir.',
      ru: 'Сегодняшняя тихая победа — фундамент твоего завтрашнего характера.',
      en: 'Today’s quiet victory is the stone beneath tomorrow’s character.',
    },
  },
  {
    id: 'g-03',
    category: 'green',
    text: {
      uz: 'Lola bir kunda ochilmaydi, lekin har bir quyoshli kun uni gulga yaqinlashtiradi.',
      ru: 'Тюльпан не раскрывается за день, но каждый тёплый рассвет приближает цветение.',
      en: 'A tulip never blooms in a day, yet every steady dawn draws it open.',
    },
  },
  {
    id: 'g-04',
    category: 'green',
    text: {
      uz: 'Intizom — bu o‘zingizga bergan eng go‘zal va’daga sodiq qolishdir.',
      ru: 'Дисциплина — это верность самому важному обещанию, данному себе.',
      en: 'Discipline is simply keeping the promise you made when no one watched.',
    },
  },
  {
    id: 'g-05',
    category: 'green',
    text: {
      uz: 'Sokinlikda qilingan mehnat bir kun kelib eng baland ovozda gapiradi.',
      ru: 'Труд, проделанный в тишине, однажды заговорит громче всех слов.',
      en: 'Work built in silence eventually speaks louder than ambition.',
    },
  },
  {
    id: 'g-06',
    category: 'green',
    text: {
      uz: 'Har bir yashil kun — kelajakdagi o‘zingiz uchun qoldirilgan ishonch kapitali.',
      ru: 'Каждый зелёный день — это капитал доверия к самому себе.',
      en: 'Every green mark is compound interest deposited into self-trust.',
    },
  },
  {
    id: 'g-07',
    category: 'green',
    text: {
      uz: 'Tezlik emas, yo‘nalish va bardavomlik taqdirni o‘zgartiradi.',
      ru: 'Не скорость, а направление и постоянство меняют судьбу.',
      en: 'Direction and duration reshape a life far more than speed.',
    },
  },
  {
    id: 'g-08',
    category: 'green',
    text: {
      uz: 'O‘zingizni yenggan kun — haqiqiy erkinlik boshlangan kundir.',
      ru: 'День, когда ты преодолел себя, — начало настоящей свободы.',
      en: 'The day you govern your impulse is the day freedom begins.',
    },
  },

  // YELLOW — Partial effort, warning, patience & balance
  {
    id: 'y-01',
    category: 'yellow',
    text: {
      uz: 'Yarim qadam ham harakatdir, biroq ikki yarimlik to‘liq intizomni bermaydi.',
      ru: 'Полшага — тоже движение, но два полушага не заменят цельной дисциплины.',
      en: 'A half step keeps the ember warm, yet two halves quietly become a debt.',
    },
  },
  {
    id: 'y-02',
    category: 'yellow',
    text: {
      uz: 'Sariq chiroq — to‘xtash emas, diqqatni jamlab to‘liq finishga yetish signalidir.',
      ru: 'Жёлтый сигнал — не стоп, а напоминание собраться и дойти до конца.',
      en: 'Amber is not defeat; it is a calm call to finish what you started.',
    },
  },
  {
    id: 'y-03',
    category: 'yellow',
    text: {
      uz: 'Shoshilmang, lekin to‘xtamang ham. Ertaga shu vazifani yashil rang bilan yoping.',
      ru: 'Не спеши, но и не останавливайся. Завтра закрой этот шаг зелёным.',
      en: 'Do not rush, yet do not drift. Answer today’s yellow with tomorrow’s green.',
    },
  },
  {
    id: 'y-04',
    category: 'yellow',
    text: {
      uz: 'Mayda murosalar asta-sekin odatga aylanadi — bugun chegarani mahkam tuting.',
      ru: 'Мелкие компромиссы тихо становятся привычкой — береги границу сегодня.',
      en: 'Tiny compromises harden into habits. Protect your edge early.',
    },
  },
  {
    id: 'y-05',
    category: 'yellow',
    text: {
      uz: 'Boshlash jasorat, oxiriga yetkazish esa ustalikdir.',
      ru: 'Начать — смелость, но довести до конца — мастерство.',
      en: 'Starting takes courage; finishing takes craftsmanship.',
    },
  },
  {
    id: 'y-06',
    category: 'yellow',
    text: {
      uz: 'Kuch kam bo‘lsa ham, ruhingizni pasaytirmang — ertaga to‘liq qaytishingiz mumkin.',
      ru: 'Даже если сил немного, держи ритм — завтра вернёшься с полной силой.',
      en: 'Even on low energy, guard the thread so tomorrow can weave it strong.',
    },
  },
  {
    id: 'y-07',
    category: 'yellow',
    text: {
      uz: 'Grafik tekis turgan payt — eng muhim qarorlar pishayotgan paytdir.',
      ru: 'Боковое движение на графике — время, когда созревает следующий прорыв.',
      en: 'Consolidation looks flat from afar, yet it prepares the next breakout.',
    },
  },
  {
    id: 'y-08',
    category: 'yellow',
    text: {
      uz: 'Qisman urinish sizni tirik ushlab turadi; endi unga qat’iyat qo‘shing.',
      ru: 'Частичное усилие сохраняет огонь; теперь добавь к нему решимость.',
      en: 'Partial effort kept the flame alive. Add resolve before it dims.',
    },
  },

  // RED — Recovery, Qazo, mercy, resilience
  {
    id: 'r-01',
    category: 'red',
    text: {
      uz: 'Yiqilish — yo‘lning tugashi emas; qazo — o‘zingizga berilgan ikkinchi imkoniyat.',
      ru: 'Падение — не конец пути. Qazo — это честный шанс вернуть равновесие.',
      en: 'A fall is not the end of the line. Qazo is how you honor your return.',
    },
  },
  {
    id: 'r-02',
    category: 'red',
    text: {
      uz: 'Eng kuchli odam xato qilmagan emas, balki har qizil kundan keyin qaytgan odamdir.',
      ru: 'Силён не тот, кто не оступался, а тот, кто вернулся после красного дня.',
      en: 'Strength is not perfection; it is refusing to leave a red day unanswered.',
    },
  },
  {
    id: 'r-03',
    category: 'red',
    text: {
      uz: 'Tushkunlikka berilmang. Bitta qoplangan qazo ikki kungi g‘amni yuvib yuboradi.',
      ru: 'Не кори себя. Один закрытый долг Qazo возвращает ясность и силу.',
      en: 'Drop the guilt, keep the standard. One recovered session restores momentum.',
    },
  },
  {
    id: 'r-04',
    category: 'red',
    text: {
      uz: 'Bozorda ham eng katta ko‘tarilish chuqur pasayishdan keyin boshlanadi.',
      ru: 'Даже на рынке самый сильный разворот начинается после глубокой просадки.',
      en: 'Every lasting reversal in discipline begins right after the deepest dip.',
    },
  },
  {
    id: 'r-05',
    category: 'red',
    text: {
      uz: 'Bugun kechagi og‘irlikni yengib, yangi sahifa ochish uchun eng to‘g‘ri kun.',
      ru: 'Сегодня — лучший день, чтобы закрыть вчерашний пропуск и перелистнуть страницу.',
      en: 'Today is the cleanest page available for rewriting yesterday’s dip.',
    },
  },
  {
    id: 'r-06',
    category: 'red',
    text: {
      uz: 'Sabr — bo‘ron o‘tguncha ildizni mahkam ushlab turish san’atidir.',
      ru: 'Терпение — искусство удерживать корни, пока проходит буря.',
      en: 'Patience is holding your roots firm until the storm passes over.',
    },
  },
  {
    id: 'r-07',
    category: 'red',
    text: {
      uz: 'Qorong‘i tun qanchalik uzun bo‘lmasin, tong baribir lola rangida otadi.',
      ru: 'Какой бы длинной ни была ночь, рассвет всё равно придёт цветом тюльпана.',
      en: 'However dark the night, dawn still breaks in the color of a tulip.',
    },
  },
  {
    id: 'r-08',
    category: 'red',
    text: {
      uz: 'Kichik qaytish ham qaytishdir. Kamida bitta seansni qoplab, ruhni tiklang.',
      ru: 'Даже малое возвращение — это возвращение. Восполни хотя бы одну сессию.',
      en: 'A small comeback is still a comeback. Recover one session and reclaim the curve.',
    },
  },
];

export function getQuotesByCategory(category: TaskStatus): QuoteItem[] {
  return QUOTES.filter((q) => q.category === category);
}
