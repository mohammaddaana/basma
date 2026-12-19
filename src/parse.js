/* Parser: free text or an extracted CV file -> structured CV. Runs locally. */
const Parse = (() => {
  const B = '(?<![\\p{L}\\p{N}])', E = '(?![\\p{L}\\p{N}])';
  // Hamza/ya/ta-marbuta tolerant Arabic patterns.
  const H = s => s.replace(/ا/g, '[اأإآ]').replace(/ي/g, '[يى]').replace(/ه(?=[\s|)\\$]|$)/g, '[هة]');
  const R = (s, f = 'iu') => new RegExp(H(s), f);
  const norm = s => s.toLowerCase().replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim();
  const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
  const isAr = s => /\p{Script=Arabic}/u.test(s);
  const clean = s => (s || '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').replace(/(?:\s*\|\s*)+(?=\||$)/g, '').replace(/^[\s،,.:;؛|\-–—]+|[\s،,.:;؛|\-–—]+$/g, '').trim();

  const MONTH = '(?:يناير|كانون الثاني|فبراير|شباط|مارس|اذار|ابريل|نيسان|مايو|ايار|يونيو|يونيه|حزيران|يوليو|يوليه|تموز|اغسطس|سبتمبر|ايلول|اكتوبر|تشرين الاول|نوفمبر|تشرين الثاني|ديسمبر|كانون الاول|اب|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
  const DATE = `(?:${MONTH}\\s+)?(?:19|20)\\d{2}|\\d{1,2}[/.-](?:19|20)\\d{2}`;
  const NOW = '(?:الان|اليوم|هلا|هلق|حاليا|حاليًا|للان|present|now|today|current(?:ly)?|date)';
  const RANGE = R(`${B}(?:(من|منذ|بين|from|since|between)\\s+)?(?:سنه\\s+|عام\\s+)?(${DATE})(?:\\s*\\)?(?:\\s*(?:الى|ولحد|لحد|لغايه|حتى|ل|-|–|—|to|until|till|and|و)\\s*){1,2}(?:سنه\\s+|عام\\s+)?(${DATE}|${NOW}))?`);

  const OCC = '(?:طالبه|طالب|مهندس|مهندسه|مطور|مطوره|محاسب|محاسبه|مصمم|مصممه|مدير|مديره|معلم|معلمه|مدرس|مدرسه|طبيب|طبيبه|ممرض|ممرضه|صيدلاني|صيدلانيه|محامي|محاميه|مبرمج|مبرمجه|محلل|محلله|باحث|باحثه|فني|فنيه|مسوق|مسوقه|موظف|موظفه|اخصائي|اخصائيه|استشاري|مستشار|مستشاره|كاتب|كاتبه|مترجم|مترجمه|مساعد|مساعده|منسق|منسقه|مشرف|مشرفه|خريج|خريجه|خبير|خبيره|متدرب|متدربه|رئيس|قائد|student|engineer|developer|designer|manager|teacher|accountant|analyst|doctor|nurse|consultant|specialist|intern|graduate|programmer|researcher|senior|junior|lead|data|software|web|marketing|sales|product|project)';
  const TRIG = {
    summary: '(?:نبذه(?: عني)?|ملخص|عن نفسي|الهدف الوظيفي|summary|about me|profile|objective)\\s*:',
    hobbies: '(?:من )?(?:هواياتي|هوايتي|اهتماماتي|هواياتي هي|بحب|احب|hobbies|hobby|interests|i enjoy|i like|i love)',
    langs: '(?:اللغات|لغاتي|لغات|اتحدث|اتكلم|بحكي|بتكلم|languages?|i speak|fluent in)',
    courses: '(?:(?:حاصل|حاصله|حصلت|اخذت|عندي|لدي)\\s+(?:على\\s+)?(?:دورات|دوره|كورسات|كورس)|دورات|الدورات|دوره|كورسات|الكورسات|كورس|اخذت دورات|اخذت دوره|اخذت كورسات|اخذت كورس|courses?|trainings?|i took courses? (?:in|on))',
    certs: '(?:(?:انا )?(?:حاصل|حاصله|حصلت|حصل|عندي|لدي|معي|ماخذ)\\s+(?:على\\s+)?(?:شهادات|شهاده)(?:\\s+في)?|الشهادات|شهادات|شهاده|certifications?|certificates?|certified in|i (?:hold|have|earned|got) (?:an? |the )?(?:certifications?|certificates?)(?: in)?)',
    skills: '(?:مهاراتي|المهارات|مهارات|بعرف|اعرف|اتقن|بتقن|اجيد|بجيد|skills?|i know|proficient (?:in|with)|experienced (?:in|with))',
    projects: '(?:مشاريعي|المشاريع|مشاريع|مشروعي|مشروع|projects?)',
  };
  const TAIL = '\\s*(?:(?:هي|هم|اللي (?:انا )?(?:بعرفها|بحكيها|بتقنها|بعرفهم|اخذتها|عندي)|التي (?:اعرفها|اتقنها|اتحدثها|حصلت عليها)|في|in|are|is|include|including)' + E + ')?\\s*[:\\-]?\\s*';
  const trig = {}; for (const k in TRIG) trig[k] = R('^' + TRIG[k] + E + TAIL);
  const FILLER = R(`${B}(?:مثلا|مثلًا|يعني|شو اسمه|شو اسمها|اشي هيك|شي هيك|وهيك|هيك اشي|زي هيك|تقريبا|بصراحه|طبعا|كمان|برضو|ايضا|بعدين|ثم|احكي|اللي هي|قبلها|بعدها|قبل هيك|بعد هيك|before that|after that)${E}`, 'giu');
  const SPLIT_BEFORE = R(`(?<!(?:على|في|on|in))\\s+(?=(?:و)?(?:هواياتي|اهتماماتي|اللغات|لغاتي|دورات|الدورات|كورسات|حاصل على|حاصله على|حصلت على|حصل على|مهاراتي|اشتغلت|عملت|بشتغل|درست|تخرجت|ساكن|ساكنه|مقيم|مقيمه|my hobbies|languages|courses|i worked|i studied|i graduated|skills)${E})`, 'giu');
  const EXP = R(`(?:^|\\s)(?:اشتغلت|اشتغل|بشتغل|عملت|اعمل|بعمل|موظف|موظفه|i (?:have )?worked|i work|i am working|i'm working|worked|i have been|i've been|currently)${E}`);
  const EDU = R(`${B}(?:طالبه|طالب|ادرس|بدرس|درست|تخرجت|خريج|خريجه|بكالوريوس|ماجستير|دكتوراه|دبلوم|جامعه|الجامعه|كليه|معهد|توجيهي|ثانويه|university|college|bachelor|master|phd|diploma|student|studied|studying|graduated|b\\.?sc|m\\.?sc|degree)${E}`);
  const ACH = R(`^(?:حيث |where |and )?(?:i )?(?:طورت|قللت|زدت|بنيت|اسست|قدت|اقود|بقود|اشرفت|اشرف|حققت|صممت|نفذت|ادرت|بدير|ادير|ساهمت|رفعت|خفضت|حسنت|انشات|اطلقت|دربت|اطور|بطور|مسؤول|مسؤوله|led|lead|built|build|developed|develop|reduced|increased|designed|managed|manage|created|improved|implemented|launched|delivered|maintained|trained|achieved|responsible|worked on|collaborated)${E}`);
  const INTRO = R(`^(?:انا|اسمي|i am|i'm|im|my name is|this is)${E}\\s*`);
  const AGE = R(`(?:عمري|العمر|age|aged)\\s*:?\\s*(\\d{2})(?:\\s*(?:سنه|عام|عاما|years?(?: old)?))?|(\\d{2})\\s*(?:years old|سنه من العمر)`);
  const LOC = R(`(?:ساكن في|ساكنه في|اسكن في|بسكن في|مقيم في|مقيمه في|اعيش في|عايش في|عايشه في|based in|living in|located in|i live in|lives in)\\s+([^،,.\\d]+)`);
  const COUNTRY = R(`^(?:الاردن|فلسطين|السعوديه|مصر|سوريا|لبنان|العراق|الامارات|قطر|الكويت|البحرين|سلطنه عمان|المغرب|الجزائر|تونس|ليبيا|اليمن|jordan|palestine|saudi arabia|ksa|egypt|syria|lebanon|iraq|uae|qatar|kuwait|bahrain|oman|morocco)$`);
  const FEMALE = R(`${B}(?:طالبه|حاصله|مهندسه|مطوره|خريجه|مصممه|محاسبه|معلمه|مبرمجه|محلله|باحثه|ساكنه|مقيمه|موظفه)${E}`);
  const HEAD = [
    ['summary', 'نبذه|نبذه مهنيه|الملخص|ملخص|ملخص مهني|عني|نبذه عني|الهدف الوظيفي|profile|summary|professional summary|about|about me|objective'],
    ['exp', 'الخبرات|الخبره|الخبرات العمليه|الخبره العمليه|الخبرات المهنيه|الخبره المهنيه|experience|work experience|professional experience|employment|employment history'],
    ['edu', 'التعليم|المؤهلات العلميه|المؤهل العلمي|الدراسه|education|academic background|qualifications'],
    ['skills', 'المهارات|مهارات|المهارات التقنيه|skills|technical skills|core skills|software skills|software|tools|key skills'],
    ['certs', 'الشهادات|الشهادات المهنيه|certifications|certificates|licenses|licenses & certifications'],
    ['projects', 'competitions|awards|honors|achievements|الجوائز|المسابقات|الانجازات'],
    ['courses', 'الدورات|الدورات التدريبيه|التدريب|courses|training|trainings'],
    ['langs', 'اللغات|languages'],
    ['projects', 'المشاريع|projects|personal projects'],
    ['hobbies', 'الهوايات|الاهتمامات|الهوايات والاهتمامات|hobbies|interests'],
    ['personal', 'المعلومات الشخصيه|معلومات التواصل|التواصل|contact|contact information|personal information|personal details'],
  ];
  const HEADS = HEAD.map(([k, v]) => [k, R(`^(?:${v.split('|').sort((a, b) => b.length - a.length).join('|')})${E}\\s*:?\\s*(.*)$`)]);

  const TECH = {'جافا':'Java','بايثون':'Python','بايثن':'Python','جافاسكربت':'JavaScript','جافا سكربت':'JavaScript','كمبيوتر فيجن':'Computer Vision','الرؤيه الحاسوبيه':'Computer Vision','مشين ليرنينج':'Machine Learning','ماشين ليرنينج':'Machine Learning','ماشين ليرننج':'Machine Learning','ديب ليرنينج':'Deep Learning','داتا ساينس':'Data Science','داتا اناليسز':'Data Analysis','رياكت':'React','رياكت جي اس':'React','نود جي اس':'Node.js','فلاتر':'Flutter','اندرويد':'Android','اكسل':'Excel','بوربوينت':'PowerPoint','فوتوشوب':'Photoshop','اليستريتور':'Illustrator','فيجما':'Figma','سي شارب':'C#','سي بلس بلس':'C++','اس كيو ال':'SQL','لينكس':'Linux','دوكر':'Docker','جيت':'Git','جيت هب':'GitHub','بي اتش بي':'PHP','لارافيل':'Laravel','ازور':'Azure','اوفيس':'Microsoft Office','فايب كود':'Vibe Coding','فايب كودنج':'Vibe Coding','فايب كودينج':'Vibe Coding','برومبت انجنيرنج':'Prompt Engineering','ان ال بي':'NLP','باور بي اي':'Power BI','تابلو':'Tableau','كوتلن':'Kotlin','سويفت':'Swift','دارت':'Dart','انجولر':'Angular','فيو':'Vue','ام اس اوفيس':'Microsoft Office','سايبر سيكيورتي':'Cyber Security','امن سيبراني':'الأمن السيبراني'};
  const TECHN = Object.fromEntries(Object.entries(TECH).map(([k, v]) => [norm(k), v]));
  const CERTS = {'AI-900':'Microsoft Azure AI Fundamentals','AZ-900':'Microsoft Azure Fundamentals','DP-900':'Microsoft Azure Data Fundamentals','PL-900':'Microsoft Power Platform Fundamentals','SC-900':'Microsoft Security, Compliance, and Identity Fundamentals','AI-102':'Microsoft Azure AI Engineer Associate','DP-100':'Microsoft Azure Data Scientist Associate','AZ-104':'Microsoft Azure Administrator','PL-300':'Microsoft Power BI Data Analyst'};
  const LANGS = [['عربي|عربيه|العربيه|العربي|arabic','العربية','Arabic'],['انجليزي|انجليزيه|الانجليزيه|الانجليزي|انكليزي|الانكليزيه|english','الإنجليزية','English'],['فرنسي|فرنسيه|الفرنسيه|french','الفرنسية','French'],['الماني|المانيه|الالمانيه|german','الألمانية','German'],['تركي|تركيه|التركيه|turkish','التركية','Turkish'],['اسباني|اسبانيه|الاسبانيه|spanish','الإسبانية','Spanish'],['ايطالي|الايطاليه|italian','الإيطالية','Italian'],['صيني|الصينيه|chinese','الصينية','Chinese'],['كوري|الكوريه|korean','الكورية','Korean'],['ياباني|اليابانيه|japanese','اليابانية','Japanese'],['روسي|الروسيه|russian','الروسية','Russian'],['هندي|الهنديه|hindi','الهندية','Hindi'],['اوردو|الاورديه|urdu','الأردية','Urdu']];
  const LANG_RE = R(`${B}و?(${LANGS.map(l => l[0]).join('|')})${E}`, 'giu');
  const LEVELS = [['لغه ام|اللغه الام|لغتي الام|اللغه الاصليه|الام|ام|native|mother tongue','اللغة الأم','Native'],['جيد جدا|جيد جدًا|جيده جدا|very good','جيد جدًا','Very good'],['بطلاقه|طلاقه|ممتاز|ممتازه|متقدم|متقدمه|fluently|fluent|excellent|advanced|proficient','ممتاز','Fluent'],['جيد|جيده|good','جيد','Good'],['متوسط|متوسطه|intermediate','متوسط','Intermediate'],['مبتدئ|مبتدئه|ضعيف|اساسي|basic|beginner','مبتدئ','Basic']];
  const LEVEL_RE = LEVELS.map(([p, a, e]) => [R(`${B}(?:${p})${E}`), a, e]);
  const HOB = {'ابرمج':'البرمجة','برمج':'البرمجة','اقرا':'القراءة','بقرا':'القراءة','اكتب':'الكتابة','ارسم':'الرسم','اسافر':'السفر','اطبخ':'الطبخ','اصور':'التصوير','اسبح':'السباحة','اركض':'الجري','العب':'لعب','بلعب':'لعب','اطور':'تطوير','بطور':'تطوير','اصمم':'التصميم','بصمم':'التصميم','اتعلم':'تعلّم','بتعلم':'تعلّم','اشاهد':'مشاهدة','اتابع':'متابعة','اتطوع':'التطوع'};
  const WAW_KEEP = R('^(?:يب|ورد|ووردبريس|يندوز|اجهات|سائل|اتساب|ظائف|ثائق|رش|رشه|حدات|صف|ساطه|اقع|زاره|كاله)');
  const PLACEHOLDER = R('^(?:هيك|فلان|فلانه|كذا|وهكذا|الخ|اشي|etc|\\.\\.\\.|…)$');

  function range(s, present) {
    const m = RANGE.exec(s);
    if (!m) return { rest: s, start: '', end: '' };
    let start = clean(m[2]), end = m[3] ? clean(m[3]) : '';
    if (end && R(`^${NOW}$`).test(end)) end = present;
    if (!end && /منذ|since/i.test(m[1] || '')) end = present;
    const rest = clean((s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s(?:من|from|since|منذ|في|in|سنه|سنة)\s*$/i, ''));
    return { rest, start: fixMonth(start), end: fixMonth(end) };
  }
  const fixMonth = s => /^[a-z]/i.test(s) ? cap(s) : s;
  function contacts(text, d) {
    const take = (re, f) => { text = text.replace(re, (m, ...g) => f(m, ...g) === false ? m : ' '); };
    take(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, m => d.p.email ||= m);
    take(/(?:https?:\/\/|www\.)\S+|(?:linkedin\.com|github\.com)\/\S+/gi, m => d.p.link ||= m.replace(/[),.]+$/, ''));
    take(/(?:\+|00)?\d[\d\s()-]{7,16}\d/g, m => { if (m.replace(/\D/g, '').length < 9 || /(?:^|\D)(?:19|20)\d{2}(?:\D|$)[\s\S]*(?:19|20)\d{2}/.test(m) && /[-–/]/.test(m)) return false; d.p.phone ||= m.trim(); });
    return text.replace(R(`${B}و?(?:ايميلي|بريدي|البريد الالكتروني|الايميل|رقمي|رقم هاتفي|هاتفي|الهاتف|جوالي|موبايلي|email|e-mail|phone|mobile|tel|linkedin|github)\\s*(?:هو|is)?\\s*:?(?=\\s|$)`, 'giu'), ' ');
  }
  // Phones that look like year ranges must survive: redo phone capture conservatively.
  function splitItems(s, waw) {
    let parts = s.split(/\s*[،,;؛|•·\/]\s*|\s+(?:and|&)\s+/i);
    if (waw) parts = parts.flatMap(p => {
      const out = []; for (const seg of p.split(/\s+و\s*(?=\S)/u)) {
        if (out.length && WAW_KEEP.test(seg)) out[out.length - 1] += ' و' + seg; else out.push(seg);
      } return out;
    });
    return parts.map(x => clean(x.replace(/^(?:و|and)\s+/i, ''))).filter(x => x && !PLACEHOLDER.test(norm(x)) && x.length < 90);
  }
  const techName = s => TECHN[norm(s)] || s;
  function certName(s) {
    s = s.replace(/\b([A-Za-z]{2,3})\s?-?\s?(\d{3})\b/, (m, a, b) => a.toUpperCase() + '-' + b);
    const code = (s.match(/\b[A-Z]{2,3}-\d{3}\b/) || [])[0];
    if (code && CERTS[code] && clean(s.replace(code, '')).length < 3) return `${CERTS[code]} (${code})`;
    return s.replace(R(`\\s+(?:من|from|by)\\s+`), ' — ');
  }
  function hobby(s, lang) {
    if (lang !== 'ar') return cap(s);
    const w = s.split(/\s+/), n = HOB[norm(w[0])];
    if (!n) return techName(s);
    if (w.length === 1) return n;
    return (/^ال/.test(n) ? n.slice(2) : n) + ' ' + w.slice(1).join(' ');
  }
  function addLangs(d, s) {
    const ms = [...s.matchAll(LANG_RE)];
    if (!ms.length) { splitItems(s, true).forEach(x => d.langs.push({ name: x, level: '' })); return; }
    ms.forEach((m, i) => {
      const between = s.slice(m.index + m[0].length, ms[i + 1]?.index ?? s.length);
      const L = LANGS.find(l => R(`^(?:${l[0]})$`).test(m[1]));
      const lv = LEVEL_RE.find(([re]) => re.test(between));
      const name = d.lang === 'ar' ? L[1] : L[2];
      if (!d.langs.some(x => x.name === name)) d.langs.push({ name, level: lv ? (d.lang === 'ar' ? lv[1] : lv[2]) : '' });
    });
  }
  function addItems(d, type, s) {
    if (!s) return;
    if (type === 'langs') return addLangs(d, s);
    if (type === 'projects') { const [n, ...r] = s.split(/\s*[:：\-–—]\s+/); return d.projects.push({ name: cap(clean(n)), desc: clean(r.join(' - ')) }); }
    for (let x of splitItems(s, type !== 'certs')) {
      if (type === 'certs') { x = x.replace(R(`^(?:شهاده|شهادات|certificate|certification)\\s+(?:في\\s+|in\\s+)?`), ''); if (x) d.certs.push(certName(x)); }
      else if (type === 'hobbies') d.hobbies.push(hobby(x, d.lang));
      else { const t = techName(x); d[type].push(t); }
    }
  }
  function parseExp(c, d, present) {
    let { rest, start, end } = range(c, present);
    let role = '', org = '', m;
    if (isAr(rest)) {
      m = R(`(?:اشتغلت|اشتغل|بشتغل|عملت|اعمل|بعمل|موظف|موظفه)\\s+(?:حاليا\\s+)?(?:(.+?)\\s+)?(?:في|لدى|عند|مع|لصالح)\\s+(.+)$`).exec(rest);
    } else {
      m = /(?:have\s+been\s+working|have\s+been|'ve\s+been|am\s+working|'m\s+working|worked|work|working|am|was|served)\s+(?:currently\s+)?(?:as\s+)?(?:(.+?)\s+)?(?:at|for|with)\s+(.+)$/i.exec(rest);
    }
    if (m) {
      role = clean(m[1] || ''); org = clean(m[2] || '');
      if (R('^(?:في|at|for|لدى)\\s').test(role)) { org = role.replace(/^\S+\s+/, '') + ' ' + org; role = ''; }
      const sp = R(`\\s+(?:(?:كـ?|بوظيفه\\s+|بمنصب\\s+|بصفه\\s+)(?=${OCC})|as\\s+(?:an?\\s+)?)`).exec(org);
      if (sp) { role ||= clean(org.slice(sp.index + sp[0].length)); org = clean(org.slice(0, sp.index)); }
      org = clean(org.replace(R(`\\s+(?:حاليا|currently|now|where.*|حيث.*)$`), ''));
      role = clean(role.replace(/^كـ?\s*(?=\S)/, s => R(`^كـ?\\s*${OCC}`).test(role) ? '' : s).replace(/^(?:an?|the)\s+/i, ''));
    } else return false;
    if (!end && R(`(?:حاليا|currently|have been|'ve been|بشتغل|اعمل|بعمل|${NOW})`).test(c)) end = present;
    d.exp.push({ role: cap(role), org, start, end, loc: '', bullets: [] });
    return true;
  }
  function bullet(s) {
    s = clean(s.replace(R('^(?:حيث|و|where i|where|and i|and|i)\\s+'), '').replace(/^و(?=\S)/, ''));
    return isAr(s) ? s : cap(s);
  }
  const ORG_AR = R(`((?:ال)?(?:جامعه|كليه|معهد|اكاديميه)\\s+[^\\s،,.()\\d]+(?:\\s+(?!(?:من|في|بمعدل|معدل|بتقدير|سنه|عام|تخصص|حتى|الى|لحد|و|منذ)${E})[^\\s،,.()\\d]+){0,3})`);
  const ORG_EN = /((?:[A-Z][\w&.'-]*\s+){0,4}(?:University|College|Institute|School|Academy)(?:\s+(?:of|for)(?:\s+(?:and\s+)?[A-Z][\w&.'-]*)+)?|(?:the\s+)?(?:University|College|Institute) of(?:\s+[A-Z][\w&.'-]*)+)/;
  function parseEdu(c, d, present, merge) {
    let { rest, start, end } = range(c, present), grade = '', degree = '', org = '', m;
    if (!end && start && !R('منذ|since|من|from').test(c)) { end = start; start = ''; }
    rest = rest.replace(R(`(?:بمعدل|معدل|بتقدير|تقدير|gpa|with (?:a )?gpa of|grade)\\s*:?\\s*((?:\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+(?:\\.\\d+)?)?%?)|جيد جدا|جيد جدًا|ممتاز|امتياز|جيد|مقبول|excellent|very good|good)`), (x, g) => { grade = g.replace(R('^جيد جدا$'), 'جيد جدًا'); return ' '; });
    if ((m = ORG_AR.exec(rest) || ORG_EN.exec(rest))) { org = clean(m[1]); rest = rest.replace(m[1], ' '); }
    const student = R(`${B}(?:طالبه|طالب|ادرس|بدرس|student|studying)${E}`).test(rest);
    if ((m = R(`(بكالوريوس|بكالوريس|ماجستير|دكتوراه|دبلوم|توجيهي|ثانويه عامه|bachelor(?:'s)?(?: degree)?|master(?:'s)?(?: degree)?|ph\\.?d|diploma|b\\.?sc\\.?|m\\.?sc\\.?|mba)(?:\\s+(?:في|of|in))?\\s*([^،,]*)`).exec(rest))) degree = clean(m[1] + ' ' + clean(m[2]));
    else degree = clean(rest.replace(R(`${B}(?:انا|طالبه|طالب|ادرس|بدرس|درست|تخرجت|خريج|خريجه|تخصص|تخصصي|student|studying|studied|graduated|i|am|an?|of|in|at|from|من|في|ب)${E}`, 'giu'), ' '));
    degree = clean(degree.replace(R(`\\s+(?:في|من|at|from|in)$`), ''));
    if (student && !end) end = present;
    const cur = d.edu[d.edu.length - 1];
    if (merge && cur && (!cur.org || !org) && (!cur.degree || !degree)) Object.assign(cur, Object.fromEntries(Object.entries({ degree, org, start, end, grade }).filter(([k, v]) => v && !cur[k])));
    else if (degree || org) d.edu.push({ degree: cap(degree), org, start, end, grade });
    return student;
  }
  function parseTitle(c, d, present, ctx) {
    c = c.replace(/^(?:an?|the)\s+/i, '');
    const m = R(`\\s+(?:في|لدى|عند|من|at|in|from|based in|with|living in)\\s+`).exec(c);
    let title = clean(m ? c.slice(0, m.index) : c), rest = m ? c.slice(m.index) : '';
    d.p.title = isAr(title) ? title : title.replace(/(^|\s)\w/g, x => x.toUpperCase());
    if (!rest) return;
    if (EDU.test(rest) || EDU.test(title) && R('^(?:طالبه|طالب|student)').test(title)) {
      if (R('^(?:طالبه|طالب|student)').test(title)) {
        const org = (ORG_AR.exec(rest) || ORG_EN.exec(rest) || [])[1];
        d.edu.push({ degree: clean(title.replace(R(`^(?:طالبه|طالب|student)(?:\\s+(?:of|in))?`), '')), org: clean(org || ''), start: '', end: present, grade: '' });
        return;
      }
      parseEdu(rest, d, present); return;
    }
    const loc = R(`^\\s*(?:من|from|based in|living in|in)\\s+([^\\d]+)$`).exec(rest);
    if (loc && !R(`(?:شركه|company|${DATE})`).test(rest)) { d.p.location = clean(loc[1]); ctx.loc = true; return; }
    const org = R(`^\\s*(?:في|لدى|عند|at|with)\\s+(.+)$`).exec(rest);
    if (org) d.exp.push({ role: d.p.title, org: clean(org[1]), start: '', end: present, loc: '', bullets: [] });
  }
  function intro(c, d, present, ctx) {
    let rest = c.replace(INTRO, '');
    const words = rest.split(/\s+/), name = [];
    if (isAr(rest)) {
      for (const w of words) { if (name.length >= 4 || /\d/.test(w) || R(`^(?:${OCC}|عمري|من|ساكن|ساكنه|مقيم|مقيمه|بشتغل|اشتغل|اعمل|حاصل|حاصله|خريج|خريجه|و.*|كـ?${OCC})$`).test(w)) break; name.push(w); }
    } else {
      for (const w of words) { if (name.length >= 4 || !/^[A-Z][\w'-]*$/.test(w)) break; name.push(w); }
    }
    if (name.length) d.p.name ||= name.join(' ');
    rest = clean(words.slice(name.length).join(' ').replace(/^(?:and|a|an|و)\s+/i, ''));
    if (rest) handle(rest, d, present, ctx);
  }
  function handle(c, d, present, ctx) {
    c = clean(c.replace(FILLER, ' '));
    if (!c) return;
    let m;
    const c2 = c.replace(/^و\s*/, '').replace(/^(?:and|also)\s+/i, '');
    for (const k of ['summary', 'hobbies', 'langs', 'courses', 'certs', 'skills', 'projects']) {
      if ((m = trig[k].exec(c2))) {
        const rest = c2.slice(m[0].length);
        if (k === 'summary') { d.summary = clean(d.summary + ' ' + rest); ctx.mode = 'summary'; return; }
        if (k === 'projects' && EXP.test(c2) && !/^مشروع|^project/i.test(norm(c2))) break;
        ctx.mode = k; addItems(d, k, rest); return;
      }
    }
    if ((m = AGE.exec(c))) { d.p.age = m[1] || m[2]; c = clean(c.replace(m[0], ' ')); if (!c) return; }
    if ((m = LOC.exec(c))) { d.p.location = clean(m[1]); ctx.loc = true; c = clean(c.replace(m[0], ' ')); if (!c) return; }
    if (INTRO.test(c) && !EXP.test(c.split(/\s+/).slice(0, 3).join(' '))) { ctx.mode = null; return intro(c, d, present, ctx); }
    if (EXP.test(c) && parseExp(c, d, present)) { ctx.mode = 'exp'; return; }
    if (['hobbies', 'langs', 'courses', 'certs', 'skills'].includes(ctx.mode) && !EDU.test(c)) return addItems(d, ctx.mode, c);
    if (ACH.test(c2)) {
      if (d.exp.length && (ctx.mode === 'exp' || ctx.lastExp)) d.exp[d.exp.length - 1].bullets.push(bullet(c2));
      else d.projects.push({ name: bullet(c2), desc: '' });
      return;
    }
    const firstWords = c2.replace(/^(?:an?|the|ك)\s+/i, '').split(/\s+/).slice(0, 4).join(' ');
    if (!d.p.title && R(`(?:^|\\s)${OCC}${E}`).test(firstWords) && c2.split(/\s+/).length <= 12 && !R(`^(?:درست|تخرجت|studied|graduated)`).test(c2)) { parseTitle(c2, d, present, ctx); ctx.mode = null; return; }
    if (EDU.test(c)) { parseEdu(c, d, present, ctx.mode === 'edu'); ctx.mode = 'edu'; return; }
    if (ctx.loc && COUNTRY.test(norm(c))) { d.p.location = clean(d.p.location + '، ' + c); return; }
    if (['hobbies', 'langs', 'courses', 'certs', 'skills'].includes(ctx.mode)) return addItems(d, ctx.mode, c);
    if (ctx.mode === 'exp' && d.exp.length) return d.exp[d.exp.length - 1].bullets.push(bullet(c));
    if (ctx.mode === 'summary') { d.summary = clean(d.summary + ' ' + c); return; }
    if (ctx.first && !d.p.name && c.split(/\s+/).length <= 4 && !/\d/.test(c)) { d.p.name = c; return; }
    ctx.unused.push(c);
  }
  // Lines under a recognised CV heading (uploaded files).
  const BUL = /^[•\-*▪●◦·–\uE000-\uF8FF■□►➢✓✔]\s*/;
  const hasDate = s => !!s && R(DATE).test(s);
  function headed(line, type, d, present, ctx, next, next2) {
    const isBullet = BUL.test(line), ended = ctx.prevEnded; ctx.prevEnded = /[.!?؟]$/.test(line.trim());
    line = clean(line.replace(BUL, ''));
    const prevB = ctx.prevBullet; ctx.prevBullet = isBullet;
    if (!line) return;
    // A wrapped line from a PDF continues the previous bullet.
    if (prevB && !ended && !isBullet && ['exp', 'projects'].includes(type) && !hasDate(line) && !hasDate(next) && !(next && !BUL.test(next) && hasDate(next2)) && !/:$/.test(line)) {
      const cur = type === 'exp' ? d.exp[d.exp.length - 1] : null, b = cur?.bullets;
      if (b?.length) { b[b.length - 1] = clean(b[b.length - 1] + ' ' + (isAr(line) ? line : line[0].toLowerCase() + line.slice(1))); ctx.prevBullet = true; return; }
      const p = d.projects[d.projects.length - 1]; if (type === 'projects' && p) { p.desc = clean(p.desc + ' ' + line); ctx.prevBullet = true; return; }
    }
    if (type === 'summary') { d.summary = clean(d.summary + ' ' + line); return; }
    if (type === 'personal') return handle(line.replace(/^[^:]{1,20}:\s*/, m => R('العنوان|الموقع|location|address|city').test(m) ? 'ساكن في ' : R('الاسم|name').test(m) ? 'اسمي ' : ''), d, present, ctx);
    if (['skills', 'courses', 'certs', 'hobbies', 'langs'].includes(type)) return addItems(d, type, line.replace(/^[^:،,]{1,30}:\s*/, ''));
    if (type === 'projects') {
      const p = d.projects[d.projects.length - 1];
      if ((isBullet || line.split(/\s+/).length > 10) && p) p.desc = clean(p.desc + ' ' + line); else addItems(d, 'projects', line);
      return;
    }
    if (type === 'exp') {
      let cur = d.exp[d.exp.length - 1];
      const words = line.split(/\s+/).length;
      if (isBullet || words > 12 || (ACH.test(line) && cur)) { if (!cur) d.exp.push(cur = { role: '', org: '', start: '', end: '', loc: '', bullets: [] }); cur.bullets.push(bullet(line)); ctx.prevBullet = true; return; }
      let { rest, start, end } = range(line, present);
      if (!end && start && R('حاليا|present|current|الان').test(line)) end = present;
      if (!rest && cur) { cur.start ||= start; cur.end ||= end; return; }
      if (EXP.test(rest) && parseExp(line, d, present)) return;
      const parts = rest.split(R(`\\s+[-–—|@/]\\s+|\\s+/\\s*|\\s+at\\s+|\\s+(?:في|لدى)\\s+|\\s*[,،|]\\s*`)).map(clean).filter(Boolean);
      if (cur && !cur.bullets.length && (!cur.org || !cur.start) && parts.length === 1 && !(cur.org && cur.role)) { if (!cur.org) cur.org = parts[0]; else cur.loc = parts[0]; cur.start ||= start; cur.end ||= end; return; }
      d.exp.push({ role: cap(parts[0] || ''), org: parts[1] || '', start, end, loc: parts[2] || '', bullets: [] });
      return;
    }
    if (type === 'edu') {
      const cur = d.edu[d.edu.length - 1];
      const r = range(line, present);
      if (!r.rest && cur) { cur.start ||= r.start; cur.end ||= r.end || r.start; return; }
      parseEdu(line, d, present, !!cur && !cur.bullets);
    }
  }
  function summaryFor(d, female) {
    const ar = d.lang === 'ar', join = a => a.length < 2 ? a.join('') : ar ? a.slice(0, -1).join('، ') + ' و' + a[a.length - 1] : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
    const s = [], e = d.edu[0], x = d.exp[0];
    if (ar) {
      let a = d.p.title || '';
      if (a && R('^(?:طالبه|طالب)').test(a) && e?.org) a += ' في ' + e.org;
      else if (a && x?.org) a += ' لدى ' + x.org;
      if (d.certs.length) a += (a ? '، ' : '') + (female ? 'حاصلة' : 'حاصل') + ' على ' + (d.certs.length > 1 ? 'شهادات ' : 'شهادة ') + join(d.certs.slice(0, 3).map(c => c.replace(/\s*\(.*\)$/, '')));
      if (a) s.push(a + '.');
      const sk = (d.skills.length ? d.skills : d.courses).slice(0, 5); if (sk.length) s.push('لدي معرفة بـ' + join(sk) + '.');
      if (d.hobbies.length) s.push((female ? 'شغوفة ' : 'شغوف ') + join(d.hobbies.slice(0, 2).map(h => (isAr(h[0]) ? 'ب' : 'بـ') + h)) + '.');
    } else {
      let a = d.p.title || '';
      if (a && /student/i.test(a) && e?.org) a += ' at ' + e.org;
      else if (a && x?.org) a += ' at ' + x.org;
      if (d.certs.length) a += (a ? ', ' : '') + 'certified in ' + join(d.certs.slice(0, 3).map(c => c.replace(/\s*\(.*\)$/, '')));
      if (a) s.push(cap(a) + '.');
      const sk = (d.skills.length ? d.skills : d.courses).slice(0, 5); if (sk.length) s.push('Skilled in ' + join(sk) + '.');
      if (d.hobbies.length) s.push('Passionate about ' + join(d.hobbies.slice(0, 2).map(h => h.toLowerCase())) + '.');
    }
    return s.join(' ');
  }
  function parse(raw, base) {
    let text = String(raw || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
      .replace(/[\u064B-\u0652\u0640]/g, '').replace(/\r/g, '').replace(/^[ \t]*[\uE000-\uF8FF]/gm, '• ').replace(/\s*[\uE000-\uF8FF]\s*/g, ' • ').replace(/[ \t]+/g, ' ');
    // Text copied from an RTL screen can arrive with the sentence-end "." and a trailing Latin code moved to the line start.
    text = text.split('\n').map(l => {
      const m = /^\s*([.،!؟])\s*(?:([A-Za-z0-9][\w-]*)\s+)?(?=.*\p{Script=Arabic})(.*)$/u.exec(l);
      return m ? `${m[3]}${m[2] ? ' ' + m[2].replace(/^(\d+)-([A-Za-z]+)$/, '$2-$1') : ''}${m[1]}` : l;
    }).join('\n').replace(/^\s*(?:مثال|مثلا|مثلاً|example|e\.g\.)\s*:\s*/gimu, '').replace(/\bAl-?(\d{3})\b/g, 'AI-$1');
    const arN = (text.match(/\p{Script=Arabic}/gu) || []).length, enN = (text.match(/[A-Za-z]/g) || []).length;
    const d = base; d.lang = arN > enN * 0.5 ? 'ar' : 'en';
    const present = d.lang === 'ar' ? 'حتى الآن' : 'Present';
    text = contacts(text, d);
    const lines = text.split('\n').map(clean).filter(Boolean);
    const headOf = l => { if (l.split(/\s+/).length > 5 && !/:/.test(l)) return null; for (const [k, re] of HEADS) { const m = re.exec(clean(l)); if (m) return { k, rest: m[1] }; } return null; };
    const structured = lines.filter(headOf).length >= 2;
    const ctx = { mode: null, unused: [], first: true, loc: false };
    let head = null, top = 0;
    for (const [li, line] of lines.entries()) {
      const h = headOf(line);
      if (h && (structured || h.rest)) { head = h.k; if (h.rest) (structured ? headed(h.rest, head, d, present, ctx, lines[li + 1]) : handle(line, d, present, ctx)); if (!structured) head = null; ctx.first = false; continue; }
      if (structured && head) { headed(line, head, d, present, ctx, lines[li + 1], lines[li + 2]); continue; }
      if (structured && !head && top >= 2 && !d.p.location && line.split(/\s+/).length <= 5 && !/\d/.test(line)) { d.p.location = line; continue; }
      if (structured && !head && top < 2 && line.split(/\s+/).length <= 7 && !/\d/.test(line) && !INTRO.test(line)) { if (!d.p.name) d.p.name = line; else if (!d.p.title) d.p.title = line; top++; ctx.first = false; continue; }
      for (const sentence of line.split(/(?<=[.!?؟])\s+/)) {
        ctx.mode = null;
        for (const piece of sentence.replace(/[.!?؟]+$/, '').split(/\s*[،,;؛]\s*/)) {
          for (const c of piece.replace(SPLIT_BEFORE, '\u0001').split('\u0001')) { handle(c, d, present, ctx); ctx.first = false; ctx.lastExp = ctx.mode === 'exp'; }
        }
      }
    }
    const uniq = a => [...new Map(a.map(x => [norm(typeof x === 'string' ? x : JSON.stringify(x)), x])).values()];
    for (const k of ['skills', 'certs', 'courses', 'hobbies']) d[k] = uniq(d[k]);
    if (d.lang === 'ar' && d.langs.length && d.langs[0].name === 'العربية' && !d.langs[0].level) d.langs[0].level = 'اللغة الأم';
    if (d.lang === 'en' && d.langs.length && d.langs[0].name === 'Arabic' && !d.langs[0].level) d.langs[0].level = 'Native';
    const female = FEMALE.test(norm(text).replace(/ة/g, 'ه'));
    if (!d.summary) d.summary = summaryFor(d, female);
    d.name = d.p.name || '';
    return { doc: d, unused: ctx.unused };
  }
  return { parse, norm };
})();
if (typeof module !== 'undefined') module.exports = Parse;
