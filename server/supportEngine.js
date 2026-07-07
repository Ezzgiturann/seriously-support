const crisisPatterns = [
  /intihar/i,
  /kendimi\s+(oldur|öldür)/i,
  /yasamak\s+istem/i,
  /yaşamak\s+istem/i,
  /canima\s+kiy/i,
  /canıma\s+kıy/i,
  /kendime\s+zarar/i,
  /olmek\s+ist/i,
  /ölmek\s+ist/i,
];

const emotionSignals = [
  {
    label: 'kaygı',
    patterns: [/kayg/i, /anksiyete/i, /panik/i, /endise/i, /endişe/i, /gergin/i],
    reflection: 'Kaygının yükseldiği ve bedenini de zihnini de yorduğu bir yerden yazıyor olabilirsin.',
    question: 'Bu kaygı en çok hangi anlarda yükseliyor?',
  },
  {
    label: 'üzüntü',
    patterns: [/uzgun/i, /üzgün/i, /mutsuz/i, /agla/i, /ağla/i, /bosluk/i, /boşluk/i],
    reflection: 'İçinde ağır bir üzüntü ya da boşluk taşıyor gibi duyuluyor.',
    question: 'Bu duygunun bugün özellikle dokunduğu bir olay var mı?',
  },
  {
    label: 'yalnızlık',
    patterns: [/yalniz/i, /yalnız/i, /kimse/i, /anlamiyor/i, /anlamıyor/i],
    reflection: 'Anlaşılmamak ve yalnız hissetmek insanın içini epey daraltabilir.',
    question: 'Şu an yanında olmasını istediğin destek nasıl bir şey olurdu?',
  },
  {
    label: 'öfke',
    patterns: [/ofke/i, /öfke/i, /sinir/i, /kizgin/i, /kızgın/i, /patla/i],
    reflection: 'İçinde biriken öfke ve sıkışmışlık var gibi geliyor.',
    question: 'Bu öfkenin altında kırgınlık, haksızlık ya da yorgunluk gibi başka bir duygu var mı?',
  },
  {
    label: 'yorgunluk',
    patterns: [/yorgun/i, /tukend/i, /tükend/i, /bitkin/i, /dayanam/i],
    reflection: 'Uzun süredir taşıdığın bir yük var ve artık enerjin azalmış gibi.',
    question: 'Bugün yükünü yüzde 10 bile hafifletecek küçük bir şey ne olabilir?',
  },
];

const groundingSteps = [
  'Ayaklarının yere temasını fark et.',
  'Etrafında gördüğün üç şeyi sessizce adlandır.',
  'Nefesini zorlamadan biraz yavaşlat.',
  'Şu an güvende olduğunu hatırlatan küçük bir ayrıntı seç.',
];

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function hasCrisisSignal(message) {
  return crisisPatterns.some((pattern) => pattern.test(message));
}

function detectEmotion(message) {
  return emotionSignals.find((signal) => signal.patterns.some((pattern) => pattern.test(message)));
}

function buildSupportReply(message) {
  const signal = detectEmotion(message);

  if (!signal) {
    return {
      tone: 'supportive',
      reply:
        'Bunu burada paylaşman önemli. Seni hemen çözmeye çalışmadan önce biraz daha anlamak isterim: Şu an içinden geçen şeyi tek cümleyle anlatsan ne derdin?',
      suggestions: ['Duygunu adlandır', 'Olanı sırayla anlat', 'Şu an neye ihtiyaç duyduğunu düşün'],
    };
  }

  return {
    tone: signal.label,
    reply: `${signal.reflection} Bunu tek başına taşımaya çalışman yorucu olabilir. ${signal.question}`,
    suggestions: groundingSteps,
  };
}

function buildCrisisReply() {
  return {
    tone: 'crisis',
    reply:
      'Bunu yazman çok önemli. Şu an kendine zarar verme ihtimalin varsa lütfen bu sohbetten önce acil destek al: bulunduğun ülkenin acil hattını ara; Türkiye’deysen 112. Mümkünse hemen yanında güvenilir bir kişiye haber ver ve yalnız kalmamaya çalış. İstersen tek kelimeyle cevap ver: şu an güvende misin?',
    suggestions: ['Yalnız kalma', 'Acil hattı ara', 'Yakındaki güvendiğin birine haber ver'],
  };
}

export function createSupportResponse(payload) {
  const message = normalizeText(payload?.message);
  const history = Array.isArray(payload?.history) ? payload.history.slice(-8) : [];

  if (message.length < 2) {
    return {
      valid: false,
      errors: { message: 'Biraz daha yazabilir misin?' },
    };
  }

  if (message.length > 2000) {
    return {
      valid: false,
      errors: { message: 'Mesaj 2000 karakterden kısa olmalı.' },
    };
  }

  const response = hasCrisisSignal(message) ? buildCrisisReply() : buildSupportReply(message);

  return {
    valid: true,
    data: {
      userMessage: message,
      assistantMessage: response.reply,
      tone: response.tone,
      suggestions: response.suggestions,
      historyLength: history.length,
    },
  };
}
