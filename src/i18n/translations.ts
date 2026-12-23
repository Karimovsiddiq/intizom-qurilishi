import type { Language, TaskCategory } from '../types';

export interface TranslationDictionary {
  appName: string;
  appTagline: string;
  phaseBadge: string;
  nav: {
    dashboard: string;
    tasks: string;
    charts: string;
    garden: string;
    settings: string;
  };
  actions: {
    addTask: string;
    editTask: string;
    deleteTask: string;
    save: string;
    cancel: string;
    close: string;
    resetDemo: string;
    resetConfirm: string;
    clearLog: string;
    today: string;
    viewChart: string;
    newQuote: string;
    exportJson: string;
  };
  statuses: {
    green: string;
    greenShort: string;
    greenHint: string;
    yellow: string;
    yellowShort: string;
    yellowHint: string;
    red: string;
    redShort: string;
    redHint: string;
    unlogged: string;
  };
  categories: Record<TaskCategory, string>;
  kpi: {
    disciplineIndex: string;
    dailyDelta: string;
    todayProgress: string;
    qazoActive: string;
    bestStreak: string;
    yellowBalance: string;
    bloomLevel: string;
  };
  qazo: {
    badge: string;
    title: string;
    subtitle: string;
    recoverOne: string;
    recoverTwo: string;
    recoveredTag: string;
    alertBannerTitle: string;
    alertBannerDesc: string;
    noneActive: string;
    debtLabel: string;
    conversionAlert: string;
    yellowProgress: string;
    consecutiveReds: string;
  };
  charts: {
    overallTitle: string;
    overallSubtitle: string;
    taskTitle: string;
    areaMode: string;
    candleMode: string;
    allTime: string;
    high: string;
    low: string;
    change: string;
    netDelta: string;
    noData: string;
    deltaLabel: string;
    indexLabel: string;
    convertedLabel: string;
    qazoBonusLabel: string;
  };
  tasks: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    formTitleAdd: string;
    formTitleEdit: string;
    nameLabel: string;
    namePlaceholder: string;
    descLabel: string;
    descPlaceholder: string;
    targetLabel: string;
    targetPlaceholder: string;
    categoryLabel: string;
    iconLabel: string;
    deleteConfirm: string;
    streakLabel: string;
    rateLabel: string;
    historyTitle: string;
    selectTaskHint: string;
  };
  garden: {
    title: string;
    subtitle: string;
    phaseNote: string;
    interactHint: string;
    quoteTitle: Record<'green' | 'yellow' | 'red', string>;
    bloomStage: string;
    stages: {
      seed: string;
      bud: string;
      opening: string;
      radiant: string;
    };
    poolInfo: string;
    openQuote: string;
    resetCamera: string;
    cycleLabel: string;
    dayUnit: string;
    completedTulips: string;
    cycleHint: string;
    totalDisciplinedDays: string;
  };
  settings: {
    title: string;
    subtitle: string;
    storageLocal: string;
    storageHint: string;
    pwaReady: string;
    languageTitle: string;
    languageDesc: string;
    backupTitle: string;
    backupDesc: string;
    exportBtn: string;
    exportHint: string;
    importBtn: string;
    importHint: string;
    importSuccess: string;
    importError: string;
    dangerTitle: string;
    dangerDesc: string;
    loadDemoBtn: string;
    loadDemoHint: string;
    resetAllBtn: string;
    resetAllHint: string;
    resetAllSuccess: string;
    statsTasks: string;
    statsLogs: string;
    statsTulips: string;
    confirmDemoTitle: string;
    confirmDemoDesc: string;
    confirmDemoAction: string;
    confirmResetTitle: string;
    confirmResetDesc: string;
    confirmResetAction: string;
    confirmDeleteTitle: string;
    confirmDeleteDesc: string;
    confirmDeleteAction: string;
  };
  auth: {
    cardTitle: string;
    cardSubtitle: string;
    modeLocal: string;
    modeCloud: string;
    modeNotConfigured: string;
    notConfiguredHint: string;
    signedOutHint: string;
    signedInAs: string;
    signInBtn: string;
    signUpBtn: string;
    signOutBtn: string;
    syncNowBtn: string;
    syncing: string;
    syncSuccess: string;
    syncError: string;
    lastSynced: string;
    neverSynced: string;
    modalTitleSignIn: string;
    modalTitleSignUp: string;
    modalSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    switchToSignUp: string;
    switchToSignIn: string;
    signInSuccess: string;
    signUpSuccess: string;
    signUpConfirmEmail: string;
    signOutSuccess: string;
    confirmSignOutTitle: string;
    confirmSignOutDesc: string;
    confirmSignOutAction: string;
    uploadLocalTitle: string;
    uploadLocalDesc: string;
    uploadLocalBtn: string;
    uploadLocalSuccess: string;
    skipUploadBtn: string;
    validationEmail: string;
    validationPassword: string;
  };
  reminders: {
    cardTitle: string;
    cardSubtitle: string;
    toggleLabel: string;
    toggleHint: string;
    dailyTimeLabel: string;
    dailyTimeHint: string;
    permissionLabel: string;
    permGranted: string;
    permDenied: string;
    permDefault: string;
    permUnsupported: string;
    deniedHint: string;
    unsupportedHint: string;
    testBtn: string;
    testTitle: string;
    testBody: string;
    testSent: string;
    testFailed: string;
    enabledToast: string;
    disabledToast: string;
    dailyNotifTitle: string;
    dailyNotifBody: string;
    taskNotifTitle: string;
    taskNotifBody: string;
    taskTimeLabel: string;
    taskTimeHint: string;
    clearTime: string;
  };
  rules: {
    title: string;
    green: string;
    yellow: string;
    red: string;
    qazo: string;
  };
  weekdays: string[];
  monthsShort: string[];
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  uz: {
    appName: 'Intizom: Qurilishi',
    appTagline: 'Sabr, tartib va kunlik o‘sish tizimi',
    phaseBadge: 'Phase 1 · Local',
    nav: {
      dashboard: 'Boshqaruv',
      tasks: 'Vazifalar',
      charts: 'Grafiklar',
      garden: 'Lola bog‘i',
      settings: 'Sozlamalar',
    },
    actions: {
      addTask: 'Vazifa qo‘shish',
      editTask: 'Tahrirlash',
      deleteTask: 'O‘chirish',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      close: 'Yopish',
      resetDemo: 'Demo ma’lumotlarni tiklash',
      resetConfirm: 'Barcha joriy ma’lumotlar demo holatga qaytarilsinmi?',
      clearLog: 'Tozalash',
      today: 'Bugun',
      viewChart: 'Grafikni ko‘rish',
      newQuote: 'Keyingi hikmat',
      exportJson: 'JSON eksport',
    },
    statuses: {
      green: 'To‘liq',
      greenShort: 'Yashil',
      greenHint: '+1 indeks · bajarildi',
      yellow: 'Qisman',
      yellowShort: 'Sariq',
      yellowHint: '0 indeks · 2 sariq = 1 qizil',
      red: 'Qoldirildi',
      redShort: 'Qizil',
      redHint: '−1 indeks · 2 ketma-ket = Qazo',
      unlogged: 'Belgilanmagan',
    },
    categories: {
      body: 'Tana',
      spirit: 'Ruh',
      mind: 'Aql',
      craft: 'Hunar',
    },
    kpi: {
      disciplineIndex: 'Intizom indeksi',
      dailyDelta: 'Bugungi o‘zgarish',
      todayProgress: 'Bugungi holat',
      qazoActive: 'Faol Qazo',
      bestStreak: 'Eng uzun seriya',
      yellowBalance: 'Kutilayotgan sariqlar',
      bloomLevel: 'Lola ochilishi',
    },
    qazo: {
      badge: 'QAZO',
      title: 'Qazo rejimi faol',
      subtitle: '2 ketma-ket qizil tufayli ushbu vazifani tiklash talab etiladi.',
      recoverOne: '1 tasini qoplash (+1)',
      recoverTwo: 'Ikkalasini qoplash (+2)',
      recoveredTag: 'Qazo qoplandi',
      alertBannerTitle: 'Tiklash kutilmoqda',
      alertBannerDesc: 'ta vazifada Qazo rejimi faol. Kamida 1 seansni qoplab, qarzni yoping.',
      noneActive: 'Qazo qarzi yo‘q',
      debtLabel: 'Qarz',
      conversionAlert: '2 sariq → 1 qizilga aylandi (−1)',
      yellowProgress: 'Sariq',
      consecutiveReds: 'Ketma-ket qizil',
    },
    charts: {
      overallTitle: 'Umumiy Intizom Indeksi',
      overallSubtitle: 'Barcha vazifalar bo‘yicha kunlik trading momentum grafigi',
      taskTitle: 'Shaxsiy o‘sish grafigi',
      areaMode: 'Chiziq',
      candleMode: 'Shamcha',
      allTime: 'Barchasi',
      high: 'Maks',
      low: 'Min',
      change: 'O‘zgarish',
      netDelta: 'Kunlik delta',
      noData: 'Hozircha ma’lumot yo‘q — birinchi belgini qo‘ying.',
      deltaLabel: 'Delta',
      indexLabel: 'Indeks',
      convertedLabel: 'Sariqdan qizilga',
      qazoBonusLabel: 'Qazo bonusi',
    },
    tasks: {
      title: 'Kunlik vazifalar',
      subtitle: 'Har kuni Yashil, Sariq yoki Qizil belgilab intizomni quring.',
      emptyTitle: 'Hali vazifalar yo‘q',
      emptyDesc: 'Birinchi odatni qo‘shing va o‘sish grafigini boshlang.',
      formTitleAdd: 'Yangi vazifa qo‘shish',
      formTitleEdit: 'Vazifani tahrirlash',
      nameLabel: 'Vazifa nomi',
      namePlaceholder: 'Masalan: Turnik va otjimaniya',
      descLabel: 'Qisqa izoh',
      descPlaceholder: 'Qachon va qanday bajariladi...',
      targetLabel: 'Kunlik me’yor',
      targetPlaceholder: 'Masalan: 3×20 yoki 30 daqiqa',
      categoryLabel: 'Yo‘nalish',
      iconLabel: 'Belgi',
      deleteConfirm: 'Ushbu vazifa va uning barcha yozuvlari o‘chirilsinmi?',
      streakLabel: 'Seriya',
      rateLabel: 'Bajarilish',
      historyTitle: 'So‘nggi kunlar tarixi',
      selectTaskHint: 'Shaxsiy grafik va Qazo holatini ko‘rish uchun vazifani tanlang.',
    },
    garden: {
      title: '3D Lola Bog‘i',
      subtitle: 'Sabr va izchilligingiz timsoli — bosish yoki yaqinlashtirish hikmatni ochadi.',
      phaseNote: 'Phase 3 da to‘liq guldasta va 100+ hikmat kengaytiriladi',
      interactHint: 'Aylantirish uchun suring · Hikmat uchun bosing yoki yaqinlashtiring',
      quoteTitle: {
        green: 'Barqarorlik hikmati',
        yellow: 'Sabr eslatmasi',
        red: 'Qayta boshlash nafasi',
      },
      bloomStage: 'Ochilish bosqichi',
      stages: {
        seed: 'Tinch g‘uncha',
        bud: 'Uyg‘onayotgan g‘uncha',
        opening: 'Ochilayotgan lola',
        radiant: 'To‘liq ochilgan lola',
      },
      poolInfo: 'Shuffle Bag — takrorlanmas hikmatlar',
      openQuote: 'Hikmatni ochish',
      resetCamera: 'Kamerani tiklash',
      cycleLabel: 'Lola',
      dayUnit: 'kun',
      completedTulips: 'Ochilgan lolalar',
      cycleHint: 'Har 10 ta intizomli kunda 1 ta lola to‘liq ochiladi',
      totalDisciplinedDays: 'Jami intizomli kun',
    },
    settings: {
      title: 'Sozlamalar',
      subtitle: 'Til, zaxira nusxa (JSON) va ma’lumotlarni boshqarish.',
      storageLocal: 'LocalStorage rejimi faol (Phase 1)',
      storageHint: 'Ma’lumotlar brauzerda saqlanadi. Phase 2 da Supabase ulanadi.',
      pwaReady: 'PWA o‘rnatishga tayyor',
      languageTitle: 'Interfeys tili',
      languageDesc: 'Ilova matnlari va hikmatlar tanlangan tilga darhol o‘tadi.',
      backupTitle: 'Zaxira nusxa (JSON Export / Import)',
      backupDesc: 'Barcha vazifa, yozuv va sozlamalarni fayl sifatida saqlang yoki tiklang.',
      exportBtn: 'JSON eksport',
      exportHint: 'Joriy ma’lumotlarni .json faylga yuklab olish',
      importBtn: 'JSON import',
      importHint: 'Avval saqlangan .json zaxira nusxani tiklash',
      importSuccess: 'Zaxira nusxa muvaffaqiyatli tiklandi',
      importError: 'Fayl noto‘g‘ri formatda — JSON zaxira nusxani tekshiring',
      dangerTitle: 'Ma’lumotlarni boshqarish',
      dangerDesc: 'Bu amallar joriy saqlangan ma’lumotlarni almashtiradi yoki o‘chiradi.',
      loadDemoBtn: 'Demo ma’lumotlarni yuklash',
      loadDemoHint: '14 kunlik sinov tarixi va Qazo misolini qayta yuklash',
      resetAllBtn: '0 dan boshlash (Hammasini tozalash)',
      resetAllHint: 'Barcha demo vazifalar va yozuvlarni o‘chirib, toza boshlash',
      resetAllSuccess: 'Barcha ma’lumotlar tozalandi — 0 dan boshlashingiz mumkin',
      statsTasks: 'Vazifalar',
      statsLogs: 'Yozuvlar',
      statsTulips: 'Ochilgan lolalar',
      confirmDemoTitle: 'Demo ma’lumotlarni yuklaysizmi?',
      confirmDemoDesc: 'Ishonchingiz komilmi? Bu amal joriy ma’lumotlaringizni 14 kunlik demo tarix bilan almashtiradi.',
      confirmDemoAction: 'Ha, demo yuklash',
      confirmResetTitle: 'Barcha ma’lumotlarni tozalaysizmi?',
      confirmResetDesc: 'Ishonchingiz komilmi? Barcha vazifalar va kunlik yozuvlar butunlay o‘chirilib, 0 dan toza boshlanadi.',
      confirmResetAction: 'Ha, 0 dan boshlash',
      confirmDeleteTitle: 'Vazifani o‘chirasizmi?',
      confirmDeleteDesc: 'Ushbu vazifa va uning barcha kunlik yozuvlari o‘chiriladi.',
      confirmDeleteAction: 'Ha, o‘chirish',
    },
    auth: {
      cardTitle: 'Hisob va Bulut Sinxronizatsiyasi',
      cardSubtitle: 'Qurilmalararo Supabase sinxronizatsiyasi va oflayn kesh.',
      modeLocal: 'Lokal (LocalStorage)',
      modeCloud: 'Bulut (Supabase)',
      modeNotConfigured: 'Supabase ulanmagan',
      notConfiguredHint: '.env.local faylida VITE_SUPABASE_URL va VITE_SUPABASE_PUBLISHABLE_KEY kalitlarini kiriting.',
      signedOutHint: 'Ma’lumotlaringizni telefon va kompyuterda sinxronlash uchun hisobga kiring.',
      signedInAs: 'Kirilgan hisob',
      signInBtn: 'Kirish',
      signUpBtn: 'Hisob yaratish',
      signOutBtn: 'Chiqish',
      syncNowBtn: 'Hozir sinxronlash',
      syncing: 'Sinxronlanmoqda...',
      syncSuccess: 'Bulut bilan muvaffaqiyatli sinxronlandi',
      syncError: 'Sinxronlashda xatolik — lokal ma’lumotlar saqlandi',
      lastSynced: 'So‘nggi sinxron',
      neverSynced: 'Hali sinxronlanmagan',
      modalTitleSignIn: 'Hisobga kirish',
      modalTitleSignUp: 'Yangi hisob yaratish',
      modalSubtitle: 'Sabr va intizomingiz barcha qurilmalarda xavfsiz saqlanadi.',
      emailLabel: 'Email manzil',
      emailPlaceholder: 'siz@misol.uz',
      passwordLabel: 'Parol',
      passwordPlaceholder: 'Kamida 6 ta belgi',
      switchToSignUp: 'Hisobingiz yo‘qmi? Ro‘yxatdan o‘ting',
      switchToSignIn: 'Hisobingiz bormi? Kirish',
      signInSuccess: 'Xush kelibsiz! Bulut ulanishi faol',
      signUpSuccess: 'Hisob yaratildi',
      signUpConfirmEmail: 'Ro‘yxatdan o‘tish muvaffaqiyatli! Email manzilingizni tasdiqlang.',
      signOutSuccess: 'Hisobdan chiqdingiz — lokal rejim faol',
      confirmSignOutTitle: 'Hisobdan chiqasizmi?',
      confirmSignOutDesc: 'Lokal nusxa qurilmadagi brauzerda qoladi, lekin bulut sinxronizatsiyasi to‘xtaydi.',
      confirmSignOutAction: 'Ha, chiqish',
      uploadLocalTitle: 'Lokal ma’lumotlarni bulutga yuklaysizmi?',
      uploadLocalDesc: 'Bulut hisobingiz bo‘sh, lekin ushbu qurilmada saqlangan ma’lumotlar bor. Ularni bulutga ko‘chiraylikmi?',
      uploadLocalBtn: 'Bulutga yuklash',
      uploadLocalSuccess: 'Lokal ma’lumotlar bulutga muvaffaqiyatli yuklandi',
      skipUploadBtn: 'Keyinroq',
      validationEmail: 'Iltimos, to‘g‘ri email manzil kiriting.',
      validationPassword: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.',
    },
    reminders: {
      cardTitle: 'Eslatmalar',
      cardSubtitle: 'Ixtiyoriy brauzer bildirishnomalari (standart holatda o‘chiq).',
      toggleLabel: 'Kunlik eslatmalarni yoqish',
      toggleHint: 'Har kuni bir marta, belgilangan vaqtda muloyim eslatma yuboriladi.',
      dailyTimeLabel: 'Kunlik belgilash vaqti',
      dailyTimeHint: '24 soatlik formatda (masalan: 21:00)',
      permissionLabel: 'Bildirishnoma ruxsati',
      permGranted: 'Ruxsat berilgan',
      permDenied: 'Rad etilgan',
      permDefault: 'So‘ralmagan',
      permUnsupported: 'Qo‘llab-quvvatlanmaydi',
      deniedHint: 'Brauzer sozlamalaridan ushbu sayt uchun bildirishnomalarga ruxsat bering.',
      unsupportedHint: 'Ushbu brauzer Notification API ni qo‘llab-quvvatlamaydi.',
      testBtn: 'Sinov xabarini yuborish',
      testTitle: 'Intizom: Qurilishi',
      testBody: 'Eslatmalar muvaffaqiyatli ishlayapti. Bugungi qadamingizni belgilashni unutmang.',
      testSent: 'Sinov bildirishnomasi yuborildi',
      testFailed: 'Bildirishnoma yuborilmadi — ruxsatni tekshiring',
      enabledToast: 'Eslatmalar yoqildi',
      disabledToast: 'Eslatmalar o‘chirildi',
      dailyNotifTitle: 'Kunlik intizom vaqti',
      dailyNotifBody: 'Bugungi vazifalaringizni Yashil / Sariq / Qizil bilan belgilang.',
      taskNotifTitle: 'Vazifa eslatmasi',
      taskNotifBody: 'Bugungi rejadagi vazifa vaqti keldi',
      taskTimeLabel: 'Eslatma vaqti (ixtiyoriy)',
      taskTimeHint: 'Brauzer eslatmasi faqat sozlamalarda yoqilgan bo‘lsa ishlaydi.',
      clearTime: 'Tozalash',
    },
    rules: {
      title: 'Intizom qoidalari',
      green: 'Yashil (+1): Vazifa to‘liq bajarildi, grafik yuqoriga chiqadi.',
      yellow: 'Sariq (0): Qisman bajarildi. Har 2 ta sariq = 1 qizil (−1).',
      red: 'Qizil (−1): Bajarilmadi, indeks pasayadi.',
      qazo: 'Qazo: Ketma-ket 2 qizildan so‘ng keyingi kun tiklash majburiyati yoqiladi.',
    },
    weekdays: ['Yak', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'],
    monthsShort: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'],
  },
  ru: {
    appName: 'Intizom: Qurilishi',
    appTagline: 'Система терпения, порядка и ежедневного роста',
    phaseBadge: 'Phase 1 · Local',
    nav: {
      dashboard: 'Обзор',
      tasks: 'Задачи',
      charts: 'Графики',
      garden: 'Сад тюльпанов',
      settings: 'Настройки',
    },
    actions: {
      addTask: 'Добавить задачу',
      editTask: 'Изменить',
      deleteTask: 'Удалить',
      save: 'Сохранить',
      cancel: 'Отмена',
      close: 'Закрыть',
      resetDemo: 'Сбросить демо-данные',
      resetConfirm: 'Сбросить текущие данные и загрузить демо-историю?',
      clearLog: 'Сбросить',
      today: 'Сегодня',
      viewChart: 'Открыть график',
      newQuote: 'Следующая мудрость',
      exportJson: 'Экспорт JSON',
    },
    statuses: {
      green: 'Выполнено',
      greenShort: 'Зелёный',
      greenHint: '+1 индекс · полностью',
      yellow: 'Частично',
      yellowShort: 'Жёлтый',
      yellowHint: '0 индекс · 2 жёлтых = 1 красный',
      red: 'Пропущено',
      redShort: 'Красный',
      redHint: '−1 индекс · 2 подряд = Qazo',
      unlogged: 'Не отмечено',
    },
    categories: {
      body: 'Тело',
      spirit: 'Дух',
      mind: 'Разум',
      craft: 'Ремесло',
    },
    kpi: {
      disciplineIndex: 'Индекс дисциплины',
      dailyDelta: 'Изменение за день',
      todayProgress: 'Сегодняшний прогресс',
      qazoActive: 'Активный Qazo',
      bestStreak: 'Лучшая серия',
      yellowBalance: 'Накоплено жёлтых',
      bloomLevel: 'Раскрытие тюльпана',
    },
    qazo: {
      badge: 'QAZO',
      title: 'Режим Qazo активен',
      subtitle: 'После 2 красных подряд требуется восстановление пропусков.',
      recoverOne: 'Восполнить 1 (+1)',
      recoverTwo: 'Восполнить оба (+2)',
      recoveredTag: 'Qazo закрыт',
      alertBannerTitle: 'Требуется восстановление',
      alertBannerDesc: 'задач в режиме Qazo. Восполните минимум 1 сессию, чтобы закрыть долг.',
      noneActive: 'Долгов Qazo нет',
      debtLabel: 'Долг',
      conversionAlert: '2 жёлтых → 1 красный (−1)',
      yellowProgress: 'Жёлтый',
      consecutiveReds: 'Красных подряд',
    },
    charts: {
      overallTitle: 'Общий индекс дисциплины',
      overallSubtitle: 'Живой биржевой график ежедневного импульса по всем привычкам',
      taskTitle: 'Личный график роста',
      areaMode: 'Линия',
      candleMode: 'Свечи',
      allTime: 'Все',
      high: 'Макс',
      low: 'Мин',
      change: 'Изм.',
      netDelta: 'Дельта дня',
      noData: 'Пока нет данных — поставьте первую отметку.',
      deltaLabel: 'Дельта',
      indexLabel: 'Индекс',
      convertedLabel: 'Из жёлтых в красный',
      qazoBonusLabel: 'Бонус Qazo',
    },
    tasks: {
      title: 'Ежедневные задачи',
      subtitle: 'Отмечайте Зелёный, Жёлтый или Красный каждый день.',
      emptyTitle: 'Задач пока нет',
      emptyDesc: 'Добавьте первую привычку, чтобы начать график роста.',
      formTitleAdd: 'Новая задача',
      formTitleEdit: 'Редактировать задачу',
      nameLabel: 'Название',
      namePlaceholder: 'Например: Отжимания и турник',
      descLabel: 'Краткое описание',
      descPlaceholder: 'Когда и как выполняется...',
      targetLabel: 'Цель на день',
      targetPlaceholder: 'Например: 3×20 или 30 мин',
      categoryLabel: 'Категория',
      iconLabel: 'Иконка',
      deleteConfirm: 'Удалить эту задачу и всю её историю?',
      streakLabel: 'Серия',
      rateLabel: 'Успешность',
      historyTitle: 'История последних дней',
      selectTaskHint: 'Выберите задачу, чтобы увидеть её личный график и Qazo.',
    },
    garden: {
      title: '3D Сад тюльпанов',
      subtitle: 'Символ терпения и постоянства — нажмите или приблизьте для мудрости.',
      phaseNote: 'В Phase 3 добавится букет и 100+ цитат',
      interactHint: 'Перетаскивайте для вращения · Нажмите или приблизьте для цитаты',
      quoteTitle: {
        green: 'Мудрость постоянства',
        yellow: 'Напоминание терпения',
        red: 'Дыхание нового старта',
      },
      bloomStage: 'Стадия цветения',
      stages: {
        seed: 'Закрытый бутон',
        bud: 'Пробуждение бутона',
        opening: 'Раскрывающийся тюльпан',
        radiant: 'Сияющее цветение',
      },
      poolInfo: 'Shuffle Bag — цитаты без повторов',
      openQuote: 'Открыть цитату',
      resetCamera: 'Сбросить вид',
      cycleLabel: 'Тюльпан',
      dayUnit: 'дн.',
      completedTulips: 'Расцветшие тюльпаны',
      cycleHint: 'Каждые 10 дисциплинированных дней полностью расцветает 1 тюльпан',
      totalDisciplinedDays: 'Всего сильных дней',
    },
    settings: {
      title: 'Настройки',
      subtitle: 'Язык, резервное копирование (JSON) и управление данными.',
      storageLocal: 'Режим LocalStorage (Phase 1)',
      storageHint: 'Данные хранятся локально. В Phase 2 подключится Supabase.',
      pwaReady: 'Готово к установке как PWA',
      languageTitle: 'Язык интерфейса',
      languageDesc: 'Весь интерфейс и цитаты мгновенно переключаются на выбранный язык.',
      backupTitle: 'Резервная копия (JSON Экспорт / Импорт)',
      backupDesc: 'Сохраняйте и восстанавливайте задачи, отметки и настройки в файле.',
      exportBtn: 'Экспорт JSON',
      exportHint: 'Скачать текущие данные в формате .json',
      importBtn: 'Импорт JSON',
      importHint: 'Восстановить данные из файла .json',
      importSuccess: 'Резервная копия успешно восстановлена',
      importError: 'Неверный формат файла — проверьте JSON резервную копию',
      dangerTitle: 'Управление данными',
      dangerDesc: 'Эти действия заменяют или полностью очищают текущие данные.',
      loadDemoBtn: 'Загрузить демо-данные',
      loadDemoHint: 'Загрузить 14-дневную тестовую историю с примером Qazo',
      resetAllBtn: 'Начать с 0 (Очистить всё)',
      resetAllHint: 'Удалить все демо-задачи и отметки для чистого старта',
      resetAllSuccess: 'Все данные очищены — можно начинать с нуля',
      statsTasks: 'Задачи',
      statsLogs: 'Отметки',
      statsTulips: 'Тюльпаны',
      confirmDemoTitle: 'Загрузить демо-данные?',
      confirmDemoDesc: 'Вы уверены? Это заменит ваши текущие данные 14-дневной демо-историей.',
      confirmDemoAction: 'Да, загрузить демо',
      confirmResetTitle: 'Очистить все данные?',
      confirmResetDesc: 'Вы уверены? Все задачи и отметки будут удалены, чтобы начать полностью с 0.',
      confirmResetAction: 'Да, начать с 0',
      confirmDeleteTitle: 'Удалить задачу?',
      confirmDeleteDesc: 'Эта задача и вся её история отметок будут удалены.',
      confirmDeleteAction: 'Да, удалить',
    },
    auth: {
      cardTitle: 'Аккаунт и Облачная Синхронизация',
      cardSubtitle: 'Синхронизация через Supabase между устройствами с офлайн-кэшем.',
      modeLocal: 'Локальный (LocalStorage)',
      modeCloud: 'Облако (Supabase)',
      modeNotConfigured: 'Supabase не настроен',
      notConfiguredHint: 'Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY в файл .env.local.',
      signedOutHint: 'Войдите, чтобы синхронизировать привычки между телефоном и ПК.',
      signedInAs: 'Аккаунт',
      signInBtn: 'Войти',
      signUpBtn: 'Создать аккаунт',
      signOutBtn: 'Выйти',
      syncNowBtn: 'Синхронизировать',
      syncing: 'Синхронизация...',
      syncSuccess: 'Успешно синхронизировано с облаком',
      syncError: 'Ошибка синхронизации — локальная копия сохранена',
      lastSynced: 'Последняя синхронизация',
      neverSynced: 'Ещё не синхронизировано',
      modalTitleSignIn: 'Вход в аккаунт',
      modalTitleSignUp: 'Создать аккаунт',
      modalSubtitle: 'Ваша дисциплина всегда под рукой на любом устройстве.',
      emailLabel: 'Электронная почта',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Пароль',
      passwordPlaceholder: 'Минимум 6 символов',
      switchToSignUp: 'Нет аккаунта? Зарегистрироваться',
      switchToSignIn: 'Уже есть аккаунт? Войти',
      signInSuccess: 'С возвращением! Облачная синхронизация активна',
      signUpSuccess: 'Аккаунт создан',
      signUpConfirmEmail: 'Регистрация успешна! Подтвердите вашу почту по ссылке в письме.',
      signOutSuccess: 'Вы вышли — включён локальный режим',
      confirmSignOutTitle: 'Выйти из аккаунта?',
      confirmSignOutDesc: 'Локальная копия останется в браузере, но синхронизация с облаком остановится.',
      confirmSignOutAction: 'Да, выйти',
      uploadLocalTitle: 'Загрузить локальные данные в облако?',
      uploadLocalDesc: 'Облачный аккаунт пуст, но на этом устройстве есть данные. Перенести их в облако?',
      uploadLocalBtn: 'Загрузить в облако',
      uploadLocalSuccess: 'Локальные данные успешно загружены в облако',
      skipUploadBtn: 'Позже',
      validationEmail: 'Введите корректный адрес электронной почты.',
      validationPassword: 'Пароль должен содержать минимум 6 символов.',
    },
    reminders: {
      cardTitle: 'Напоминания',
      cardSubtitle: 'Необязательные уведомления браузера (выключены по умолчанию).',
      toggleLabel: 'Включить ежедневные напоминания',
      toggleHint: 'Отправляется один раз в день в выбранное время без спама.',
      dailyTimeLabel: 'Время ежедневной отметки',
      dailyTimeHint: '24-часовой формат (например: 21:00)',
      permissionLabel: 'Статус разрешения',
      permGranted: 'Разрешено',
      permDenied: 'Запрещено',
      permDefault: 'Не запрошено',
      permUnsupported: 'Не поддерживается',
      deniedHint: 'Разрешите уведомления для этого сайта в настройках браузера.',
      unsupportedHint: 'Этот браузер не поддерживает Notification API.',
      testBtn: 'Отправить тестовое уведомление',
      testTitle: 'Intizom: Qurilishi',
      testBody: 'Напоминания работают отлично. Не забудьте отметить сегодняшний день.',
      testSent: 'Тестовое уведомление отправлено',
      testFailed: 'Не удалось отправить — проверьте разрешение браузера',
      enabledToast: 'Напоминания включены',
      disabledToast: 'Напоминания выключены',
      dailyNotifTitle: 'Время ежедневной дисциплины',
      dailyNotifBody: 'Отметьте сегодняшние привычки: Зелёный / Жёлтый / Красный.',
      taskNotifTitle: 'Напоминание о задаче',
      taskNotifBody: 'Пора выполнить запланированную привычку',
      taskTimeLabel: 'Время напоминания (необязательно)',
      taskTimeHint: 'Работает, если напоминания включены в Настройках.',
      clearTime: 'Очистить',
    },
    rules: {
      title: 'Правила дисциплины',
      green: 'Зелёный (+1): Выполнено полностью, график растёт.',
      yellow: 'Жёлтый (0): Частично. Каждые 2 жёлтых = 1 красный (−1).',
      red: 'Красный (−1): Пропуск, индекс снижается.',
      qazo: 'Qazo: 2 красных подряд включают обязательное восстановление.',
    },
    weekdays: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    monthsShort: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
  },
  en: {
    appName: 'Intizom: Qurilishi',
    appTagline: 'A system of patience, order, and daily compounding',
    phaseBadge: 'Phase 1 · Local',
    nav: {
      dashboard: 'Dashboard',
      tasks: 'Tasks',
      charts: 'Charts',
      garden: 'Tulip Garden',
      settings: 'Settings',
    },
    actions: {
      addTask: 'Add Task',
      editTask: 'Edit',
      deleteTask: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      resetDemo: 'Reset Demo Data',
      resetConfirm: 'Reset all current data back to the demo seed history?',
      clearLog: 'Clear',
      today: 'Today',
      viewChart: 'View Chart',
      newQuote: 'Next Quote',
      exportJson: 'Export JSON',
    },
    statuses: {
      green: 'Full',
      greenShort: 'Green',
      greenHint: '+1 index · completed',
      yellow: 'Partial',
      yellowShort: 'Yellow',
      yellowHint: '0 index · 2 yellows = 1 red',
      red: 'Missed',
      redShort: 'Red',
      redHint: '−1 index · 2 in a row = Qazo',
      unlogged: 'Unlogged',
    },
    categories: {
      body: 'Body',
      spirit: 'Spirit',
      mind: 'Mind',
      craft: 'Craft',
    },
    kpi: {
      disciplineIndex: 'Discipline Index',
      dailyDelta: 'Today’s Delta',
      todayProgress: 'Today’s Check-in',
      qazoActive: 'Active Qazo',
      bestStreak: 'Best Streak',
      yellowBalance: 'Pending Yellows',
      bloomLevel: 'Tulip Bloom',
    },
    qazo: {
      badge: 'QAZO',
      title: 'Qazo Mode Active',
      subtitle: 'Triggered by 2 consecutive reds. Recover at least 1 missed session.',
      recoverOne: 'Recover 1 (+1)',
      recoverTwo: 'Recover Both (+2)',
      recoveredTag: 'Qazo Recovered',
      alertBannerTitle: 'Recovery Needed',
      alertBannerDesc: 'task(s) are in Qazo mode. Make up at least 1 session to clear the debt.',
      noneActive: 'No active Qazo debt',
      debtLabel: 'Debt',
      conversionAlert: '2 yellows → converted to 1 red (−1)',
      yellowProgress: 'Yellow',
      consecutiveReds: 'Consecutive Reds',
    },
    charts: {
      overallTitle: 'Overall Discipline Index',
      overallSubtitle: 'Live trading-style momentum chart across all habits',
      taskTitle: 'Individual Growth Chart',
      areaMode: 'Area',
      candleMode: 'Candles',
      allTime: 'All',
      high: 'High',
      low: 'Low',
      change: 'Change',
      netDelta: 'Daily Delta',
      noData: 'No data yet — log your first daily check-in.',
      deltaLabel: 'Delta',
      indexLabel: 'Index',
      convertedLabel: 'Yellow→Red penalty',
      qazoBonusLabel: 'Qazo recovery',
    },
    tasks: {
      title: 'Daily Habits',
      subtitle: 'Log Green, Yellow, or Red daily to compound your discipline.',
      emptyTitle: 'No habits yet',
      emptyDesc: 'Add your first habit to start building your growth chart.',
      formTitleAdd: 'Create New Habit',
      formTitleEdit: 'Edit Habit',
      nameLabel: 'Habit Name',
      namePlaceholder: 'e.g. Push-ups & Mobility',
      descLabel: 'Short Note',
      descPlaceholder: 'When and how you do it...',
      targetLabel: 'Daily Target',
      targetPlaceholder: 'e.g. 3×20 or 30 min',
      categoryLabel: 'Category',
      iconLabel: 'Icon',
      deleteConfirm: 'Delete this habit and all its logged history?',
      streakLabel: 'Streak',
      rateLabel: 'Consistency',
      historyTitle: 'Recent Check-in History',
      selectTaskHint: 'Select a habit to inspect its personal chart and Qazo status.',
    },
    garden: {
      title: '3D Tulip Garden',
      subtitle: 'A quiet symbol of patience — click or zoom in to reveal a quote.',
      phaseNote: 'Phase 3 expands into a full bouquet & 100+ quotes',
      interactHint: 'Drag to orbit · Click or zoom in for a quote',
      quoteTitle: {
        green: 'Wisdom of Consistency',
        yellow: 'A Note on Patience',
        red: 'Breath for a Fresh Start',
      },
      bloomStage: 'Bloom Stage',
      stages: {
        seed: 'Resting Bud',
        bud: 'Awakening Bud',
        opening: 'Opening Tulip',
        radiant: 'Radiant Bloom',
      },
      poolInfo: 'Shuffle Bag — non-repeating quotes',
      openQuote: 'Reveal Quote',
      resetCamera: 'Reset View',
      cycleLabel: 'Tulip',
      dayUnit: 'days',
      completedTulips: 'Bloomed Tulips',
      cycleHint: '1 full tulip blooms every 10 disciplined days',
      totalDisciplinedDays: 'Total disciplined days',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Language, JSON backup & restore, and data reset controls.',
      storageLocal: 'LocalStorage mode active (Phase 1)',
      storageHint: 'Saved locally in your browser. Ready to swap to Supabase in Phase 2.',
      pwaReady: 'Installable PWA ready',
      languageTitle: 'Interface Language',
      languageDesc: 'Instantly updates all UI labels and motivational quotes.',
      backupTitle: 'Backup & Restore (JSON Export / Import)',
      backupDesc: 'Save your tasks, daily logs, and preferences to a file or restore anytime.',
      exportBtn: 'Export JSON',
      exportHint: 'Download a full .json backup of your current state',
      importBtn: 'Import JSON',
      importHint: 'Restore tasks and history from a saved .json file',
      importSuccess: 'Backup restored successfully',
      importError: 'Invalid backup file — please choose a valid Intizom JSON export',
      dangerTitle: 'Data Management',
      dangerDesc: 'These actions replace or clear your currently stored local data.',
      loadDemoBtn: 'Load Demo Data',
      loadDemoHint: 'Load the 14-day sample history including an active Qazo alert',
      resetAllBtn: 'Start from 0 (Reset All Data)',
      resetAllHint: 'Clear all demo tasks and logs so you can start completely fresh',
      resetAllSuccess: 'All data cleared — ready for a fresh start',
      statsTasks: 'Tasks',
      statsLogs: 'Logs',
      statsTulips: 'Bloomed Tulips',
      confirmDemoTitle: 'Load Demo Data?',
      confirmDemoDesc: 'Are you sure? This will replace your current data with the 14-day demo dataset.',
      confirmDemoAction: 'Yes, Load Demo',
      confirmResetTitle: 'Start from 0?',
      confirmResetDesc: 'Are you sure? This will clear all tasks and daily logs so you can start completely fresh.',
      confirmResetAction: 'Yes, Reset All',
      confirmDeleteTitle: 'Delete Habit?',
      confirmDeleteDesc: 'This habit and all of its logged history will be permanently removed.',
      confirmDeleteAction: 'Yes, Delete',
    },
    auth: {
      cardTitle: 'Account & Cloud Sync',
      cardSubtitle: 'Cross-device Supabase synchronization with offline-first cache.',
      modeLocal: 'Local (LocalStorage)',
      modeCloud: 'Cloud (Supabase)',
      modeNotConfigured: 'Supabase not configured',
      notConfiguredHint: 'Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local to enable cloud sync.',
      signedOutHint: 'Sign in to sync your habits and tulip garden across desktop and mobile.',
      signedInAs: 'Signed in as',
      signInBtn: 'Sign In',
      signUpBtn: 'Create Account',
      signOutBtn: 'Sign Out',
      syncNowBtn: 'Sync Now',
      syncing: 'Syncing...',
      syncSuccess: 'Synced cleanly with Supabase Cloud',
      syncError: 'Sync failed — local backup kept safe',
      lastSynced: 'Last synced',
      neverSynced: 'Not synced yet',
      modalTitleSignIn: 'Sign In',
      modalTitleSignUp: 'Create Account',
      modalSubtitle: 'Your patience and progress stay safely synced across devices.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      switchToSignUp: 'Need an account? Sign up',
      switchToSignIn: 'Already have an account? Sign in',
      signInSuccess: 'Welcome back! Cloud sync is active',
      signUpSuccess: 'Account created',
      signUpConfirmEmail: 'Account created! Please check your email to confirm before signing in.',
      signOutSuccess: 'Signed out — switched back to local mode',
      confirmSignOutTitle: 'Sign out of your account?',
      confirmSignOutDesc: 'Your local cache will stay on this device, but automatic cloud sync will pause.',
      confirmSignOutAction: 'Yes, Sign Out',
      uploadLocalTitle: 'Upload local data to cloud?',
      uploadLocalDesc: 'Your cloud account is empty, but local data exists on this device. Upload it now?',
      uploadLocalBtn: 'Upload to Cloud',
      uploadLocalSuccess: 'Local data uploaded to cloud successfully',
      skipUploadBtn: 'Maybe Later',
      validationEmail: 'Please enter a valid email address.',
      validationPassword: 'Password must be at least 6 characters.',
    },
    reminders: {
      cardTitle: 'Reminders',
      cardSubtitle: 'Optional browser notifications (off by default).',
      toggleLabel: 'Enable daily reminders',
      toggleHint: 'Triggers once per day at your selected time without repeating.',
      dailyTimeLabel: 'Daily check-in time',
      dailyTimeHint: '24-hour format (e.g. 21:00)',
      permissionLabel: 'Permission status',
      permGranted: 'Allowed',
      permDenied: 'Blocked',
      permDefault: 'Not requested',
      permUnsupported: 'Unsupported',
      deniedHint: 'Please allow notifications for this site in your browser settings.',
      unsupportedHint: 'Your browser does not support the Notification API.',
      testBtn: 'Send Test Notification',
      testTitle: 'Intizom: Qurilishi',
      testBody: 'Reminders are working cleanly. Remember to log today’s step.',
      testSent: 'Test notification sent',
      testFailed: 'Could not send notification — check permission',
      enabledToast: 'Reminders enabled',
      disabledToast: 'Reminders disabled',
      dailyNotifTitle: 'Daily Discipline Check-in',
      dailyNotifBody: 'Log today’s habits with Green, Yellow, or Red.',
      taskNotifTitle: 'Habit Reminder',
      taskNotifBody: 'It’s time for your scheduled habit',
      taskTimeLabel: 'Reminder time (optional)',
      taskTimeHint: 'Fires when browser reminders are enabled in Settings.',
      clearTime: 'Clear',
    },
    rules: {
      title: 'Engine Rules',
      green: 'Green (+1): Completed in full. Moves the chart upward.',
      yellow: 'Yellow (0): Partial effort. Every 2 yellows = 1 red (−1).',
      red: 'Red (−1): Missed completely. Pulls the index downward.',
      qazo: 'Qazo: 2 consecutive reds activate next-day debt recovery.',
    },
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};
