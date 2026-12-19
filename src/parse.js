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

  const OCC = '(?:طالبه|طالب|مهندس|مهندسه|مطور|مطوره|محاسب|محاسبه|مصمم|مصممه|مدير|مديره|معلم|معلمه|مدرس|مدرسه|طبيب|طبيبه|ممرض|ممرضه|صيدلاني|صيدلانيه|محامي|محاميه|مبرمج|مبرمجه|محلل|محلله|باحث|باحثه|فني|فنيه|مسوق|مسوقه|موظف|موظفه|اخصائي|اخصائيه|استشاري|مستشار|مستشاره|كاتب|كاتبه|مترجم|مترجمه|مساعد|مساعده|منسق|منسقه|مشرف|مشرفه|خريج|خريجه|خبير|خبيره|متدرب|متدربه|رئيس|قائد|مدقق|مدققه|سائق|سائقه|كهربائي|كهربائيه|ميكانيكي|شيف|طباخ|بائع|بائعه|مندوب|مندوبه|سكرتير|سكرتيره|كاشير|student|engineer|developer|designer|manager|teacher|accountant|analyst|doctor|nurse|consultant|specialist|intern|graduate|programmer|researcher|senior|junior|lead|recruiter|driver|electrician|architect|pharmacist|officer|representative|executive|technician|administrator|supervisor|coordinator|director|writer|translator|cashier|chef|internship|data|software|web|marketing|sales|product|project)';
  const TRIG = {
    summary: '(?:نبذه(?: عني)?|ملخص|عن نفسي|الهدف الوظيفي|summary|about me|profile|objective)\\s*:',
    hobbies: '(?:من )?(?:هواياتي|هوايتي|اهتماماتي|هواياتي هي|بحب|احب|my hobbies|my interests|hobbies|hobby|interests|i enjoy|i like|i love)',
    langs: '(?:اللغات|لغاتي|لغات|اتحدث|اتكلم|بحكي|بتكلم|languages?|i speak|fluent in)',
    courses: '(?:(?:حاصل|حاصله|حصلت|اخذت|عندي|لدي)\\s+(?:على\\s+)?(?:دورات|دوره|كورسات|كورس)|دورات|الدورات|دوره|كورسات|الكورسات|كورس|اخذت دورات|اخذت دوره|اخذت كورسات|اخذت كورس|courses?|trainings?|i took courses? (?:in|on))',
    certs: '(?:(?:انا )?(?:حاصل|حاصله|حصلت|حصل|عندي|لدي|معي|ماخذ)\\s+(?:على\\s+)?(?:شهادات|شهاده)(?:\\s+في)?|الشهادات|شهادات|شهاده|certifications?|certificates?|certified in|i (?:hold|have|earned|got) (?:an? |the )?(?:certifications?|certificates?)(?: in)?)',
    skills: '(?:مهاراتي|المهارات|مهارات|البرامج|برامج|الادوات|ادوات|بستخدم|استخدم|tools|software|i use|بعرف|اعرف|اتقن|بتقن|اجيد|بجيد|skills?|i know|proficient (?:in|with)|experienced (?:in|with))',
    projects: '(?:مشاريعي|المشاريع|مشاريع|مشروعي|مشروع|projects?)',
  };
  const TAIL = '\\s*(?:(?:هي|هم|اللي (?:انا )?(?:بعرفها|بحكيها|بتقنها|بعرفهم|اخذتها|عندي)|التي (?:اعرفها|اتقنها|اتحدثها|حصلت عليها)|في|in|are|is|include|including)' + E + ')?\\s*[:\\-]?\\s*';
  const trig = {}; for (const k in TRIG) trig[k] = R('^' + TRIG[k] + E + TAIL);
  const FILLER = R(`${B}(?:والله|قبل الزواج|بعد الزواج|مثلا|مثلًا|يعني|شو اسمه|شو اسمها|اشي هيك|شي هيك|وهيك|هيك اشي|زي هيك|تقريبا|بصراحه|طبعا|كمان|برضو|ايضا|بعدين|ثم|احكي|اللي هي|قبلها|بعدها|قبل هيك|بعد هيك|قبل ذلك|بعد ذلك|before that|after that|then|previously|and then)${E}`, 'giu');
  const SPLIT_BEFORE = R(`(?<!(?:على|في|on|in|where|that|which|and|took|my))\\s+(?=(?:و)?(?:and (?:i )?live in|and (?:later )?at|هواياتي|اهتماماتي|اللغات|لغاتي|دورات|الدورات|كورسات|حاصل على|حاصله على|حصلت على|حصل على|مهاراتي|اشتغلت|عملت|بشتغل|كنت|درست|تخرجت|خلصت|ساكن|ساكنه|سكان|مقيم|مقيمه|عمري|اسمي|رقمي|بعرف|بحكي|بحب|اخذت|معي شهاده|my hobbies|languages|courses|i worked|i studied|i graduated|i know|i am|i live|i speak|skills)${E})`, 'giu');
  const EXP = R(`(?:^|\\s)(?:اشتغلت|اشتغل|بشتغل|اداوم|بداوم|داومت|عملت|اعمل|بعمل|موظف|موظفه|i (?:have )?worked|i work|i was|i am working|i'm working|worked|i have been|i've been|currently)${E}`);
  const EDU = R(`${B}(?:طالبه|طالب|ادرس|بدرس|درست|تخرجت|خلصت|انهيت|خريج|خريجه|بكالوريوس|ماجستير|دكتوراه|دبلوم|جامعه|الجامعه|كليه|معهد|توجيهي|ثانويه|university|college|bachelor|master|phd|diploma|student|studied|studying|graduated|b\\.?sc|m\\.?sc|bsn|b\\.?a|m\\.?a|mba|degree)${E}`);
  const ACH = R(`^(?:حيث |where |and )?(?:i )?(?:طورت|قللت|زدت|بنيت|اسست|قدت|اقود|بقود|اشرفت|اشرف|حققت|صممت|نفذت|ادرت|بدير|ادير|ساهمت|رفعت|خفضت|حسنت|انشات|اطلقت|دربت|اطور|بطور|مسؤول|مسؤوله|led|lead|built|build|developed|develop|reduced|increased|designed|managed|manage|created|improved|implemented|launched|delivered|maintained|trained|achieved|responsible|worked on|collaborated|won|فزت|ربحت|حصلت على المركز)${E}`);
  const INST = '(?:ال)?(?:وكاله|استوديو|دار|جريده|صحيفه|قناه|اذاعه|متجر|مخبز|صالون|شركه|مصنع|بنك|مستشفى|مدرسه|صيدليه|مركز|مؤسسه|وزاره|جامعه|كليه|معهد|مكتب|محل|مطعم|فندق|منظمه|جمعيه|ورشه|عياده|مختبر)';
  const INTRO = R(`^(?:انا اسمي|انا|اسمي|i am|i'm|im|my name is|this is)${E}\\s*`);
  const AGE = R(`(?:عمري|العمر|age|aged)\\s*:?\\s*(\\d{2})(?:\\s*(?:سنه|عام|عاما|years?(?: old)?))?|(\\d{2})\\s*(?:years old|سنه من العمر)`);
  const LOC = R(`(?:سكان\\s+|(?:ساكن|ساكنه|اسكن|بسكن|مقيم|مقيمه|اعيش|عايش|عايشه)\\s*(?:في\\s+|ب(?=\\S))|based in\\s+|living in\\s+|located in\\s+|i live in\\s+|lives in\\s+|live in\\s+)([^،,.\\d]+)`);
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

  const TECH = {'جافا':'Java','بايثون':'Python','بايثن':'Python','جافاسكربت':'JavaScript','جافا سكربت':'JavaScript','كمبيوتر فيجن':'Computer Vision','الرؤيه الحاسوبيه':'Computer Vision','مشين ليرنينج':'Machine Learning','ماشين ليرنينج':'Machine Learning','ماشين ليرننج':'Machine Learning','ديب ليرنينج':'Deep Learning','داتا ساينس':'Data Science','داتا اناليسز':'Data Analysis','رياكت':'React','رياكت جي اس':'React','نود جي اس':'Node.js','فلاتر':'Flutter','اندرويد':'Android','اكسل':'Excel','اكسيل':'Excel','وورد':'Word','ورد':'Word','باور بوينت':'PowerPoint','باوربوينت':'PowerPoint','كانفا':'Canva','بريمير':'Premiere','اوتوكاد':'AutoCAD','ريفيت':'Revit','بوربوينت':'PowerPoint','فوتوشوب':'Photoshop','اليستريتور':'Illustrator','فيجما':'Figma','سي شارب':'C#','سي بلس بلس':'C++','اس كيو ال':'SQL','لينكس':'Linux','دوكر':'Docker','جيت':'Git','جيت هب':'GitHub','بي اتش بي':'PHP','لارافيل':'Laravel','ازور':'Azure','اوفيس':'Microsoft Office','فايب كود':'Vibe Coding','فايب كودنج':'Vibe Coding','فايب كودينج':'Vibe Coding','برومبت انجنيرنج':'Prompt Engineering','ان ال بي':'NLP','باور بي اي':'Power BI','تابلو':'Tableau','كوتلن':'Kotlin','سويفت':'Swift','دارت':'Dart','انجولر':'Angular','فيو':'Vue','ام اس اوفيس':'Microsoft Office','سايبر سيكيورتي':'Cyber Security','امن سيبراني':'الأمن السيبراني'};
  const TECHN = Object.fromEntries(Object.entries(TECH).map(([k, v]) => [norm(k), v]));
  const CERTS = {'AI-900':'Microsoft Azure AI Fundamentals','AZ-900':'Microsoft Azure Fundamentals','DP-900':'Microsoft Azure Data Fundamentals','PL-900':'Microsoft Power Platform Fundamentals','SC-900':'Microsoft Security, Compliance, and Identity Fundamentals','AI-102':'Microsoft Azure AI Engineer Associate','DP-100':'Microsoft Azure Data Scientist Associate','AZ-104':'Microsoft Azure Administrator','PL-300':'Microsoft Power BI Data Analyst'};
  const LANGS = [['عربي|عربيه|العربيه|العربي|arabic','العربية','Arabic'],['انجليزي|انجليزيه|الانجليزيه|الانجليزي|انكليزي|الانكليزيه|english','الإنجليزية','English'],['فرنسي|فرنسيه|الفرنسيه|french','الفرنسية','French'],['الماني|المانيه|الالمانيه|german','الألمانية','German'],['تركي|تركيه|التركيه|turkish','التركية','Turkish'],['اسباني|اسبانيه|الاسبانيه|spanish','الإسبانية','Spanish'],['ايطالي|الايطاليه|italian','الإيطالية','Italian'],['صيني|الصينيه|chinese','الصينية','Chinese'],['كوري|الكوريه|korean','الكورية','Korean'],['ياباني|اليابانيه|japanese','اليابانية','Japanese'],['روسي|الروسيه|russian','الروسية','Russian'],['هندي|الهنديه|hindi','الهندية','Hindi'],['اوردو|الاورديه|urdu','الأردية','Urdu']];
  const LANG_RE = R(`${B}و?(${LANGS.map(l => l[0]).join('|')})${E}`, 'giu');
  const LEVELS = [['لغه ام|اللغه الام|لغتي الام|اللغه الاصليه|الام|ام|native|mother tongue','اللغة الأم','Native'],['جيد جدا|جيد جدًا|جيده جدا|very good','جيد جدًا','Very good'],['بطلاقه|طلاقه|ممتاز|ممتازه|متقدم|متقدمه|fluently|fluent|excellent|advanced|proficient','ممتاز','Fluent'],['جيد|جيده|good','جيد','Good'],['متوسط|متوسطه|intermediate','متوسط','Intermediate'],['مبتدئ|مبتدئه|ضعيف|اساسي|شوي|شويه|basic|beginner|a little','مبتدئ','Basic']];
  const LEVEL_RE = LEVELS.map(([p, a, e]) => [R(`${B}(?:${p})${E}`), a, e]);
  const HOB = {'ابرمج':'البرمجة','برمج':'البرمجة','اقرا':'القراءة','بقرا':'القراءة','اكتب':'الكتابة','ارسم':'الرسم','اسافر':'السفر','اطبخ':'الطبخ','اصور':'التصوير','اسبح':'السباحة','اركض':'الجري','العب':'لعب','بلعب':'لعب','اطور':'تطوير','بطور':'تطوير','اصمم':'التصميم','بصمم':'التصميم','اتعلم':'تعلّم','بتعلم':'تعلّم','اشاهد':'مشاهدة','اتابع':'متابعة','اتطوع':'التطوع'};
  const WAW_KEEP = R('^(?:يب|ورد|ووردبريس|يندوز|اجهات|سائل|اتساب|ظائف|ثائق|رش|رشه|حدات|صف|ساطه|اقع|زاره|كاله)');
  const DUR = '(?:لمده\\s+)?(?:سنتين|سنه|شهرين|\\d+\\s*(?:سنين|سنوات|سنه|اشهر|شهور|شهر)|(?:for\\s+)?\\d+\\s+(?:years?|months?))';
  const DUR_END = R(`(?:^|\\s+)${DUR}$`);
  const CERTW = R(`^(?:رخص[هة](?:\\s+\\S+){1,4}|(?:TOEFL|IELTS|PMP|CPA|CMA|CFA|ACCA|ICDL|CCNA|CCNP|CISSP|CEH|BLS|ACLS|PALS|AWS|SHRM|PHR|ITIL|PRINCE2|CAPM)(?:\\s+[\\w.-]+)?)$`);
  const TOOLS = R(`^(?:Revit|Lumion|SketchUp|AutoCAD|SolidWorks|3ds ?Max|Rhino|V-?Ray|ArcGIS|MATLAB|Photoshop|Illustrator|InDesign|Premiere(?: Pro)?|After Effects|Canva|Figma|Adobe XD|Excel|Word|PowerPoint|Outlook|QuickBooks|SAP|Oracle|Power BI|Tableau|Python|Java|JavaScript|SQL|Git|Jira|Trello|Notion)$`);
  const UNI = '(?:اليرموك|الهاشميه|الاردنيه|البلقاء التطبيقيه|البلقاء|مؤته|ال البيت|الطفيله التقنيه|الحسين بن طلال|العلوم والتكنولوجيا|الزيتونه|البتراء|فيلادلفيا|الاسراء|عمان العربيه|عمان الاهليه|اربد الاهليه|الشرق الاوسط|العلوم التطبيقيه|الاميره سميه|JUST|PSUT|Yarmouk|Hashemite|AAU|ASU|MEU)';
  const PERSONAL = R(`^(?:انا\\s+)?(?:متزوج|متزوجه|اعزب|عزباء|مطلق|مطلقه|ارمل|ارمله|عندي\\s+(?:ولد|ولدين|بنت|بنتين|اولاد|ولاد|\\d+\\s*(?:اولاد|ولاد))|ام\\s+ل|ابو\\s+|married|single|divorced|i have \\S+ (?:kids|children))${E}`);
  const OBJ = R(`^(?:انا\\s+)?(?:بدي|ابحث عن|بدور على|بدوّر|i want|i'?m looking|looking for|seeking)${E}`);
  const LVLW = LEVELS.map(l => l[0]).join('|');
  const onlyLangs = s => R(`${B}\\d+\\s*(?:لغات|languages)${E}`).test(s) || (LANG_RE.lastIndex = 0, LANG_RE.test(s)) && !clean(s.replace(LANG_RE, ' ').replace(R(`${B}(?:${LVLW}|منيح|كويس|و|and|بطلاقه|\\d+\\s*(?:لغات|languages))${E}`, 'giu'), ' ').replace(/[\s،,]+/g, ' '));
  const CITY = '(?:عمان|اربد|الزرقاء|السلط|العقبه|مادبا|جرش|عجلون|الكرك|معان|الطفيله|المفرق|الرصيفه|الرمثا|دبي|الرياض|جده|الدوحه|الكويت|ابوظبي)';
  const ROLE_FROM_SKILL = [['سوشال ميديا|سوشيال ميديا|social media|تسويق رقمي|digital marketing', 'إدارة سوشال ميديا', 'Social Media'], ['تصوير|photography', 'تصوير', 'Photography'], ['تصميم|photoshop|illustrator|figma|canva', 'تصميم جرافيك', 'Graphic Design'], ['محاسبه|quickbooks|بيسان', 'محاسبة', 'Accounting']];
  const DEGFIX = { 'اعلام': 'إعلام', 'الاعلام': 'الإعلام', 'اداره اعمال': 'إدارة أعمال', 'اداره': 'إدارة', 'انجليزي': 'لغة إنجليزية', 'احصاء': 'إحصاء', 'اقتصاد': 'اقتصاد' };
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
    take(/[\p{L}\p{N}._+-]+@[\w-]+(?:\.[\w-]+)+/gu, m => d.p.email ||= m);
    take(/(?:https?:\/\/|www\.)[^\s،]+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|me|dev|co|app|page)\/[^\s،]*/gi, m => { m = m.replace(/[),.;]+$/, ''); if (!d.p.link) d.p.link = m; else d.projects.push({ name: /behance|dribbble|portfolio/i.test(m) ? 'Portfolio' : 'Link', desc: m }); });
    take(/(?:\+|00)?\d[\d\s()-]{7,16}\d/g, m => { if (m.replace(/\D/g, '').length < 9 || /(?:^|\D)(?:19|20)\d{2}(?:\D|$)[\s\S]*(?:19|20)\d{2}/.test(m) && /[-–/]/.test(m)) return false; d.p.phone ||= m.trim(); });
    return text.replace(R(`${B}(?:my\\s+)?و?(?:ايميلي|بريدي|البريد الالكتروني|الايميل|رقمي|رقم هاتفي|هاتفي|الهاتف|جوالي|موبايلي|email|e-mail|phone|mobile|tel|linkedin|github|(?:portfolio|behance|website|موقعي|بورتفوليو)(?=\\s*:))\\s*(?:هو|is)?\\s*:?(?=\\s|$)`, 'giu'), ' ');
  }
  // Phones that look like year ranges must survive: redo phone capture conservatively.
  function splitItems(s, waw) {
    let parts = s.replace(/\bUI\s*\/\s*UX\b/gi, 'UI\u2044UX').split(/\s*[،,;؛|•·\/]\s*|\s+(?:and|&)\s+/i).map(x => x.replace('\u2044', '/'));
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
    for (let x of splitItems(s, type !== 'certs').flatMap(x => type === 'certs' ? x.split(/\s+و\s*(?=[A-Za-z])/) : [x])) {
      if (type === 'certs') { x = clean(x.replace(R(`^(?:شهاده|شهادات|certificate|certification)\\s+(?:في\\s+|in\\s+)?`), '')); if (x) d.certs.push(certName(x)); }
      else if (type === 'skills' && onlyLangs(x)) addLangs(d, x);
      else if (type === 'skills' && x.includes(' ') && x.split(/\s+/).every(w => TECHN[norm(w)] || TOOLS.test(w))) x.split(/\s+/).forEach(w => d.skills.push(techName(w)));
      else if (type === 'skills') { x = clean(x.replace(R(`^(?:اشتغل|بشتغل)(?:\\s+على)?\\s+|^(?:على\\s+)?(?:برنامج|برامج)\\s+|^(?:شوي|شويه)\\s+|\\s+(?:شوي|شويه|منيح|كويس)$`, 'giu'), ' ').replace(R(`^(?:برنامج|برامج)\\s+`), '')); if (x) d.skills.push(techName(x)); }
      else if (type === 'courses') d.courses.push(clean(x.replace(R(`^(?:دوره|كورس)\\s+(?:في\\s+)?`), '')));
      else if (type === 'hobbies') d.hobbies.push(hobby(x, d.lang));
      else { const t = techName(x); d[type].push(t); }
    }
  }
  function parseExp(c, d, present) {
    let { rest, start, end } = range(c, present);
    let role = '', org = '', m;
    rest = rest.replace(R(`^(?:انا\\s+)?(?:كنت|كانت)\\s+(?=(?:اشتغل|بشتغل|اداوم|بداوم|اعمل|بعمل))`), '');
    if (isAr(rest)) {
      m = R(`(?:اشتغلت|اشتغل|بشتغل|اداوم|بداوم|داومت|شغال|شغاله|عملت|اعمل|بعمل|موظف|موظفه|كنت|كانت)\\s+(?:حاليا\\s+)?(?:(.+?)\\s+)?(?:(?:في|لدى|عند|مع|لصالح|ب)\\s+|ب(?=${INST}))(.+)$`).exec(rest);
    } else {
      m = /(?:have\s+been\s+working|have\s+been|'ve\s+been|am\s+working|'m\s+working|worked|work|working|am|was|served)\s+(?:currently\s+)?(?:as\s+)?(?:(.+?)\s+)?(?:at|for|with)\s+(.+)$/i.exec(rest);
    }
    if (m) {
      role = clean(clean(m[1] || '').replace(DUR_END, '')); org = clean(m[2] || '');
      if (R(`^(?:هلا|هلق|حاليا|الان)\\s+`).test(role)) { role = clean(role.replace(/^\S+\s+/, '')); end ||= present; }
      if (DUR_END.test(' ' + role)) role = '';
      if (R('^(?:في|at|for|لدى)\\s').test(role)) { org = role.replace(/^\S+\s+/, '') + ' ' + org; role = ''; }
      const sp = R(`\\s+(?:(?:كـ?|بوظيفه\\s+|بمنصب\\s+|بصفه\\s+)(?=${OCC})|as\\s+(?:an?\\s+)?)`).exec(org);
      if (sp) { role ||= clean(org.slice(sp.index + sp[0].length)); org = clean(org.slice(0, sp.index)); }
      org = clean(org.replace(R(`\\s+(?:حاليا|currently|now|where.*|حيث.*)$`), '').replace(DUR_END, '').replace(/^(?:an?|the)\s+/i, '').replace(R(`\\s+(?:صيف|summer)$`), ''));
      const dept = R(`\\s+ب?(قسم\\s+.+)$`).exec(org); if (dept) { role ||= clean(dept[1]); org = clean(org.slice(0, dept.index)); }
      role = clean(role.replace(/^كـ?\s*(?=\S)/, s => R(`^كـ?\\s*${OCC}`).test(role) ? '' : s).replace(/^(?:an?|the)\s+/i, ''));
    } else return false;
    if (!end && R(`(?:حاليا|currently|have been|'ve been|بشتغل|اعمل|بعمل|${NOW})`).test(c)) end = present;
    const orgs = /^[A-Za-z][\w&.' -]*$/.test(org.replace(/\s+(?:و|and)\s*(?=[A-Za-z])/g, ' ')) ? org.split(/\s+(?:و|and)\s*(?=[A-Za-z])/) : [org];
    let loc = ''; const cm = R(`\\s+(?:ب|في\\s+)(${CITY})$`).exec(org); if (cm && orgs.length === 1) { loc = cm[1]; orgs[0] = clean(org.slice(0, cm.index)); }
    orgs.forEach(o => d.exp.push({ role: cap(role), org: clean(o), start, end, loc, bullets: [] }));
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
    rest = rest.replace(R(`(?:بمعدل|معدلي|معدل|بتقدير|تقدير|gpa|with (?:a )?gpa of|grade)\\s*:?\\s*((?:\\d+(?:\\.\\d+)?(?:\\s*/\\s*\\d+(?:\\.\\d+)?)?%?)|جيد جدا|جيد جدًا|ممتاز|امتياز|جيد|مقبول|excellent|very good|good)`), (x, g) => { grade = g.replace(R('^جيد جدا$'), 'جيد جدًا'); return ' '; });
    if ((m = ORG_AR.exec(rest) || ORG_EN.exec(rest) || R(`(?:^|\\s)(?:ب|من\\s+|في\\s+|at\\s+|from\\s+)?(${UNI})${E}`).exec(rest) || /\s(?:at|from)\s+([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*){0,4})/.exec(rest))) { org = clean(m[1]).replace(/^the\s+/i, ''); rest = rest.replace(m[0], ' '); }
    const student = R(`${B}(?:طالبه|طالب|ادرس|بدرس|student|studying)${E}`).test(rest);
    if ((m = R(`${B}(بكالوريوس|بكالوريس|ماجستير|دكتوراه|دبلوم|توجيهي|ثانويه عامه|bachelor(?:'s)?(?: degree)?|master(?:'s)?(?: degree)?|ph\\.?d|diploma|b\\.?sc\\.?|m\\.?sc\\.?|mba|b\\.?a\\.?|m\\.?a\\.?)(?!\\p{L})(?:\\s+(?:في|of|in))?\\s*([^،,]*)`).exec(rest))) degree = clean(m[1] + ' ' + clean(m[2]));
    else degree = clean(rest.replace(R(`${B}(?:انا|طالبه|طالب|ادرس|بدرس|درست|تخرجت|خلصت|انهيت|خريج|خريجه|تخصص|تخصصي|student|studying|studied|graduated|i|am|an?|of|in|at|from|من|في|ب)${E}`, 'giu'), ' '));
    degree = clean(degree.replace(R(`\\s+(?:في|من|at|from|in)$`), ''));
    if (student && !end) end = present;
    const cur = d.edu[d.edu.length - 1];
    if (merge && cur && (!cur.org || !org) && (!cur.degree || !degree)) Object.assign(cur, Object.fromEntries(Object.entries({ degree, org, start, end, grade }).filter(([k, v]) => v && !cur[k])));
    else if (degree || org || end || grade) d.edu.push({ degree: cap(degree), org, start, end, grade });
    return student;
  }
  function parseTitle(c, d, present, ctx) {
    c = c.replace(/^(?:an?|the)\s+/i, '');
    const m = R(`\\s+(?:(?:في|لدى|عند|مع|من|at|in|from|based in|with|living in)\\s+|ب(?=${INST}))`).exec(c);
    let title = clean(m ? c.slice(0, m.index) : c), rest = m ? c.slice(m.index) : '';
    d.p.title = isAr(title) ? title : title.replace(/(^|\s)\w/g, x => x.toUpperCase());
    if (!rest) { if (R('^(?:طالبه|طالب|student)$').test(title)) ctx.edu = true; return; }
    if (EDU.test(rest) || EDU.test(title) && R('^(?:طالبه|طالب|student)|\\sstudent$').test(title)) {
      if (R('^(?:طالبه|طالب|student)|\\sstudent$').test(title)) {
        const org = (ORG_AR.exec(rest) || ORG_EN.exec(rest) || [])[1];
        d.edu.push({ degree: cap(clean(title.replace(R(`^(?:طالبه|طالب|student)(?:\\s+(?:of|in))?|\\s+student$`), ''))), org: clean(org || ''), start: '', end: present, grade: '' });
        return;
      }
      parseEdu(rest, d, present); return;
    }
    const loc = R(`^\\s*(?:من|from|based in|living in|in)\\s+([^\\d]+)$`).exec(rest);
    if (loc && !R(`(?:شركه|company|${DATE})`).test(rest)) { d.p.location = clean(loc[1]); ctx.loc = true; return; }
    const org = R(`^\\s*(?:(?:في|لدى|عند|مع|at|with)\\s+|ب(?=${INST}))(.+)$`).exec(rest);
    if (org) { const r = range(org[1], present); d.exp.push({ role: d.p.title, org: clean(r.rest.replace(R(`\\s+(?:و)?(?:قبلها|قبل هيك|before that).*$`), '')), start: r.start, end: r.end || present, loc: '', bullets: [] }); }
  }
  function intro(c, d, present, ctx) {
    let rest = c.replace(INTRO, '');
    const words = rest.split(/\s+/), name = [];
    if (isAr(rest)) {
      for (const w of words) { if (name.length >= 4 || /\d/.test(w) || R(`^(?:${OCC}|عمري|من|سكان|ساكن|ساكنه|مقيم|مقيمه|بشتغل|اشتغل|اعمل|حاصل|حاصله|خريج|خريجه|و.*|كـ?${OCC})$`).test(w)) break; name.push(w); }
    } else {
      for (const w of words) { if (name.length >= 4 || w === 'I' || !/^[A-Z][\w'-]*$/.test(w)) break; name.push(w); }
    }
    if (name.length) d.p.name ||= name.join(' ');
    rest = clean(words.slice(name.length).join(' ').replace(/^(?:and|a|an|و)\s+/i, ''));
    if (rest) handle(rest, d, present, ctx);
  }
  function handle(c, d, present, ctx) {
    c = clean(c.replace(FILLER, ' '));
    if (!c || /^(?:and|و|then|also)$/i.test(c)) return;
    let m;
    let c2 = c.replace(/^و\s*/, '').replace(/^(?:and|also)\s+/i, '');
    for (const k of ['summary', 'hobbies', 'langs', 'courses', 'certs', 'skills', 'projects']) {
      if ((m = trig[k].exec(c2))) {
        const rest = c2.slice(m[0].length);
        if (k === 'summary') { d.summary = clean(d.summary + ' ' + rest); ctx.mode = 'summary'; return; }
        if (k === 'projects' && EXP.test(c2) && !/^مشروع|^project/i.test(norm(c2))) break;
        ctx.mode = k; addItems(d, k, rest); return;
      }
    }
    if ((m = R(`^(?:with\\s+|i have\\s+|عندي\\s+|لدي\\s+)?(\\d+\\+?)\\s*(?:years?|yrs|سنوات|سنين|سنه)\\s+(?:of\\s+)?(?:experience|خبره)(?:\\s+(?:in|في|ب)\\s+(.+))?$`).exec(c2))) { ctx.years = { n: m[1], where: clean(m[2] || '') }; return; }
    if ((m = R(`^(?:i am\\s+|i'm\\s+|انا\\s+)?(?:specialized|specializing|specialised|specialising|متخصص|متخصصه|مختص|مختصه)\\s+(?:in|at|في|ب)\\s*(.+)$`).exec(c2))) { (ctx.spec ||= []).push(clean(m[1])); return; }
    if (PERSONAL.test(c2) || OBJ.test(c2) || R(`^(?:عندي|لدي|i have|my)\\s+(?:an?\\s+)?(?:portfolio|بورتفوليو|معرض اعمال)${E}`).test(c2) && !/\//.test(c2)) return ctx.unused.push(c2);
    if ((m = R(`^(?:experience|work experience|الخبره|الخبرات|خبرتي)\\s*:\\s*(.+)$`).exec(c2))) {
      ctx.mode = 'exp'; if (EXP.test(m[1]) && parseExp(m[1], d, present)) return;
      const r = range(m[1], present); d.exp.push({ role: cap(clean(r.rest.replace(DUR_END, ''))), org: '', start: r.start, end: r.end, loc: '', bullets: [] }); return;
    }
    if ((m = R(`^(?:education|التعليم|الدراسه)\\s*:\\s*(.+)$`).exec(c2))) { parseEdu(m[1], d, present); ctx.mode = 'edu'; return; }
    if ((m = R(`^(?:معدلي|المعدل|معدل|my gpa|gpa)\\s*(?:is|هو|كان)?\\s*:?\\s*(\\d(?:\\.\\d+)?)(?:\\s*(?:من|/|out of)\\s*(\\d+))?`).exec(c2))) {
      const g = m[1] + (m[2] ? '/' + m[2] : ''), e = d.edu[d.edu.length - 1]; e && !e.grade ? e.grade = g : d.edu.push({ degree: '', org: '', start: '', end: '', grade: g }); return;
    }
    if ((m = R(`^(?:تخصص|تخصصي|major(?:ed)?(?: in)?|majoring in)\\s*:?\\s*(.+)$`).exec(c2))) { const e = d.edu[d.edu.length - 1]; e && !e.degree ? e.degree = cap(clean(m[1])) : d.edu.push({ degree: cap(clean(m[1])), org: '', start: '', end: '', grade: '' }); ctx.mode = 'edu'; return; }
    if ((m = /^(?:i\s+)?(?:have|hold|earned|got)\s+(?:an?\s+|the\s+)?(.+?)\s+(?:certificate|certification)s?$/i.exec(c2))) { d.certs.push(certName(m[1])); ctx.mode = 'certs'; return; }
    { const cc = c2.replace(R(`^(?:انا\\s+)?(?:عندي|معي|لدي|حاصل على|حاصله على|i have|i hold)\\s+`), '');
      if ((m = /^(.+?)\s+certified$/i.exec(cc))) { d.certs.push(certName(m[1])); ctx.mode = 'certs'; return; }
      if (cc.split(/\s+و\s*(?=[A-Za-z])/).every(x => CERTW.test(clean(x)))) { addItems(d, 'certs', cc); ctx.mode = 'certs'; return; } }
    if ((m = R(`^(?:i\\s+)?(?:did|took|attended|completed|finished|joined)\\s+(?:an?\\s+)?(.*(?:bootcamp|course|training|workshop).*)$`).exec(c2))) { d.courses.push(cap(clean(m[1]))); ctx.mode = 'courses'; return; }
    if ((m = R(`^(?:عملت|سويت|بنيت|طورت|built|made|developed)\\s+(.+?)\\s+(?:كمشروع|مشروع)(?:\\s+تخرج)?$|^(.+?)\\s*\\(?(?:graduation project|مشروع تخرج)\\)?$`).exec(c2))) { d.projects.push({ name: cap(clean(m[1] || m[2])), desc: '' }); return; }
    if ((m = R(`^(?:internship|intern|training|تدريب|تدريب عملي)\\s+(?:at|in|with|في|لدى|عند|مع|ب)\\s*(.+)$`).exec(c2))) { const r = range(m[1], present); d.exp.push({ role: d.lang === 'ar' ? 'متدرب' : 'Intern', org: clean(r.rest.replace(R(`\\s*(?:summer|صيف)$`), '')), start: r.start, end: r.end, loc: '', bullets: [] }); ctx.mode = 'exp'; return; }
    if (TOOLS.test(c2)) { d.skills.push(techName(c2)); ctx.mode = 'skills'; return; }
    if (onlyLangs(c2) && !trig.skills.test(c2) && !trig.langs.test(c2)) { addLangs(d, c2); ctx.mode = 'langs'; return; }
    if ((m = AGE.exec(c))) { d.p.age = m[1] || m[2]; c = clean(c.replace(m[0], ' ')); if (!c) return; c2 = c.replace(/^و\s*/, '').replace(/^(?:and|also)\s+/i, ''); }
    if (!d.p.age && (m = R(`^(?:i am |i'm |im |انا )?(\\d{2})(?:\\s*(?:سنه|عام|years? old|yo|y/o))?$`).exec(c2)) && +m[1] >= 15 && +m[1] <= 70) { d.p.age = m[1]; return; }
    if ((m = R(`^(?:انا\\s+|i'?m\\s+|i am\\s+)?(?:من|from)\\s+([^\\d،,]+)$`).exec(c2)) && m[1].split(/\s+/).length <= 3 && !EDU.test(m[1]) && !R(INST).test(m[1])) { d.p.location ||= clean(m[1]); ctx.loc = true; return; }
    if ((m = R(`^(?:انا\\s+)?(?:خريج|خريجه|graduated|graduate)${E}\\s*(?:من|from|of|in|سنه|عام)?\\s*(.*)$`).exec(c2))) { parseEdu(c2, d, present, false); ctx.mode = 'edu'; return; }
    if ((m = LOC.exec(c))) { d.p.location = clean(m[1]); ctx.loc = true; c = clean(c.replace(m[0], ' ')); if (!c || /^(?:and|و|then|also)$/i.test(c)) return; }
    if (INTRO.test(c) && !EXP.test(c.split(/\s+/).slice(0, 3).join(' '))) { ctx.mode = null; return intro(c, d, present, ctx); }
    const c3 = c.replace(/^و\s*/, '');
    if (EXP.test(c3) && parseExp(c3, d, present)) { ctx.mode = 'exp'; return; }
    if (R(`^(?:كنت|كانت)\\s+(?:[A-Za-z]|${OCC}${E})`).test(c3) && parseExp(c3, d, present)) { ctx.mode = 'exp'; return; }
    if (ctx.mode === 'exp' && /^(?:and\s+)?at\s+[A-Z]/.test(c2) && parseExp('worked ' + c2.replace(/^and\s+/, ''), d, present)) return;
    if (d.p.title && (m = R(`^(?:(هلا|هلق|حاليا|الان|currently|now)\\s+)?((?:${OCC})(?:\\s+\\S+){0,3}?)\\s+(?:(?:في|لدى|عند|مع|at|with)\\s+|ب(?=${INST}))(.+)$`).exec(c3))) { const r = range(m[3], present); d.exp.push({ role: cap(clean(m[2])), org: clean(r.rest.replace(DUR_END, '')), start: r.start, end: r.end || (m[1] ? present : ''), loc: '', bullets: [] }); ctx.mode = 'exp'; return; }
    if (ctx.mode === 'exp' && d.exp.length && (m = range(c2, present)) && !m.rest && m.start) { const e = d.exp[d.exp.length - 1]; if (!e.start) { e.start = m.start; e.end = m.end; } return; }
    if (ctx.mode === 'exp' && d.exp.length && (m = /^(?:and|و)\s+(.+)$/i.exec(c)) && m[1].split(/\s+/).length <= 5 && !ACH.test(m[1])) { const r = range(m[1], present); d.exp.push({ role: '', org: r.rest, start: r.start, end: r.end, loc: '', bullets: [] }); return; }
    if (['hobbies', 'langs', 'courses', 'certs', 'skills'].includes(ctx.mode) && !EDU.test(c3)) return addItems(d, ctx.mode, c);
    if (ACH.test(c2)) {
      if (d.exp.length && (ctx.mode === 'exp' || ctx.lastExp)) d.exp[d.exp.length - 1].bullets.push(bullet(c2));
      else d.projects.push({ name: bullet(c2), desc: '' });
      return;
    }
    const firstWords = c2.replace(/^(?:an?|the|ك)\s+/i, '').split(/\s+/).slice(0, 4).join(' ');
    if (!d.p.title && R(`(?:^|\\s)${OCC}${E}`).test(firstWords) && c2.split(/\s+/).length <= 12 && !R(`^(?:درست|تخرجت|خلصت|انهيت|studied|graduated)`).test(c2)) { parseTitle(c2, d, present, ctx); ctx.mode = ctx.edu ? 'edu' : null; ctx.edu = false; return; }
    if (EDU.test(c3)) { parseEdu(c3, d, present, ctx.mode === 'edu'); ctx.mode = 'edu'; return; }
    if (ctx.loc && COUNTRY.test(norm(c))) { d.p.location = clean(d.p.location + '، ' + c); return; }
    if (ctx.mode === 'edu' && c2.split(/\s+/).length <= 4 && !/\d/.test(c2)) { const e = d.edu[d.edu.length - 1]; if (e && !e.degree) e.degree = cap(c2); else if (e && !e.org) e.org = c2; else d.edu.push({ degree: cap(c2), org: '', start: '', end: d.p.title && R('^(?:طالبه|طالب|student)$').test(d.p.title) ? present : '', grade: '' }); return; }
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
      if (a && d._yrs) a += ` بخبرة ${d._yrs.n} سنوات${d._yrs.where ? ' في ' + d._yrs.where : ''}`;
      else if (a && R('^(?:طالبه|طالب)').test(a) && e?.org) a += ' في ' + e.org;
      else if (a && x?.org) a += ' لدى ' + x.org;
      if (d.certs.length) a += (a ? '، ' : '') + (female ? 'حاصلة' : 'حاصل') + ' على ' + (d.certs.length > 1 ? 'شهادات ' : 'شهادة ') + join(d.certs.slice(0, 3).map(c => c.replace(/\s*\(.*\)$/, '')));
      if (a) s.push(a + '.');
      if (!a && e && (e.degree || e.org)) s.push(R('^(?:توجيهي|ثانويه)').test(e.degree) ? `أنهيت ${e.degree}${e.end && e.end !== 'حتى الآن' ? ' عام ' + e.end : ''}.` : e.end === 'حتى الآن' ? `أدرس ${e.degree}${e.org ? ' في ' + e.org : ''}.` : `درست ${(e.degree || '').replace(R('^(?:بكالوريوس|بكالوريس)\\s+'), '')}${e.org ? (e.degree ? ' في ' : '') + e.org : ''}${e.end ? ' وتخرجت عام ' + e.end : ''}.`.replace(/\s+/g, ' '));
      if (x && x.org && !(a && a.includes(x.org))) s.push(`لدي خبرة عملية${x.role ? (R('^قسم').test(x.role) ? ' في ' : ' بوظيفة ') + x.role : ''} لدى ${join(d.exp.slice(0, 2).map(y => y.org).filter(Boolean))}.`);
      const sk = (d.skills.length ? d.skills : d.courses).slice(0, 5); if (sk.length) s.push('من مهاراتي: ' + join(sk) + '.');
      if (d.hobbies.length) s.push((female ? 'شغوفة ' : 'شغوف ') + join(d.hobbies.slice(0, 2).map(h => (isAr(h[0]) ? 'ب' : 'بـ') + h)) + '.');
    } else {
      let a = d.p.title || '';
      if (a && d._yrs) a += ` with ${d._yrs.n} years of experience${d._yrs.where ? ' in ' + d._yrs.where : ''}`;
      else if (a && /student/i.test(a) && e?.org) a += ' at ' + e.org;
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
    text = text.replace(R(`^\\s*(?:مرحبا|هاي|هلا|اهلين|اهلا|السلام عليكم|hello|hi|hey)${E}[\\s،,!.]*`, 'iu'), '')
      .replace(R(`(^|[\\n،,]\\s*)(?:الاسم|الاسم الكامل)\\s*:\\s*`, 'giu'), '$1اسمي ').replace(/(^|[\n,،]\s*)(?:full name|name)\s*:\s*/gi, '$1My name is ');
    text = contacts(text, d);
    const lines = text.split('\n').map(l => BUL.test(l.trim()) ? '• ' + clean(l.trim().replace(BUL, '')) : clean(l)).filter(l => clean(l.replace(/^•/, '')));
    const headOf = l => { if (l.split(/\s+/).length > 5 && !/:/.test(l)) return null; for (const [k, re] of HEADS) { const m = re.exec(clean(l)); if (m && !(m[1] && !/:/.test(l))) return { k, rest: m[1] }; } return null; };
    const structured = lines.filter(headOf).length >= 2;
    const ctx = { mode: null, unused: [], first: true, loc: false };
    let head = null, top = 0;
    for (const [li, line] of lines.entries()) {
      const h = headOf(line);
      if (h && (structured || h.rest)) { head = h.k; if (h.rest) (structured ? headed(h.rest, head, d, present, ctx, lines[li + 1]) : handle(line, d, present, ctx)); if (!structured) head = null; ctx.first = false; continue; }
      if (structured && head) { headed(line, head, d, present, ctx, lines[li + 1], lines[li + 2]); continue; }
      if (structured && !head && top >= 2 && !d.p.location && line.split(/\s+/).length <= 5 && !/\d/.test(line)) { d.p.location = line; continue; }
      if (structured && !head && top < 2 && line.split(/\s+/).length <= 7 && !/\d/.test(line) && !INTRO.test(line)) { if (!d.p.name) d.p.name = line; else if (!d.p.title) d.p.title = line; top++; ctx.first = false; continue; }
      for (const sentence of line.split(/(?<!\b(?:[BM]\.?Sc|[BM]\.A|Ph\.D|Dr|Eng|Mr|Mrs|Ms|St|e\.g|i\.e|etc)\.)(?<=[.!?؟])\s+/)) {
        ctx.mode = null;
        for (const piece of sentence.replace(/[.!?؟]+$/, '').split(/\s*[،,;؛|]\s*/)) {
          for (const c of piece.replace(SPLIT_BEFORE, '\u0001').split('\u0001')) { handle(c, d, present, ctx); ctx.first = false; ctx.lastExp = ctx.mode === 'exp'; }
        }
      }
    }
    const uniq = a => [...new Map(a.map(x => [norm(typeof x === 'string' ? x : JSON.stringify(x)), x])).values()];
    for (const k of ['skills', 'certs', 'courses', 'hobbies']) d[k] = uniq(d[k]);
    // Every language gets a level: Arabic is the mother tongue, others default to intermediate.
    d.langs.forEach(l => { if (!l.level && /^(?:العربية|Arabic)$/.test(l.name)) l.level = d.lang === 'ar' ? 'اللغة الأم' : 'Native'; else if (!l.level && LANGS.some(x => x[1] === l.name || x[2] === l.name)) l.level = d.lang === 'ar' ? 'متوسط' : 'Intermediate'; });
    for (const e of d.edu) {
      const n = norm(e.degree); if (DEGFIX[n]) e.degree = DEGFIX[n];
      if (d.lang === 'ar' && e.org && R(`^${UNI}$`).test(e.org) && isAr(e.org)) e.org = 'جامعة ' + e.org;
      const uni = R('(?:جامعه|university|جامع)').test(e.org) || R(`^${UNI}$`).test(e.org);
      if (uni && e.degree && e.end !== present && !R(`${B}(?:بكالوريوس|بكالوريس|ماجستير|دكتوراه|دبلوم|توجيهي|bachelor|master|ph\\.?d|diploma|b\\.?sc|m\\.?sc|b\\.?a|m\\.?a|mba|bsn|ba|ma)(?!\\p{L})`).test(e.degree)) e.degree = d.lang === 'ar' ? 'بكالوريوس ' + e.degree : "Bachelor's in " + e.degree;
    }
    if (d.exp.length && !d.exp[0].role && !d.p.title) { const sk = norm(d.skills.join(' | ')), g = ROLE_FROM_SKILL.find(([re]) => R(`${B}(?:${re})${E}`).test(sk)); if (g) d.exp.filter(e => !e.role).forEach(e => e.role = d.lang === 'ar' ? g[1] : g[2]); }
    d._yrs = ctx.years;
    const female = FEMALE.test(norm(text).replace(/ة/g, 'ه'));
    if (!d.summary) d.summary = summaryFor(d, female);
    delete d._yrs;
    if (d.p.title && !R('^(?:طالبه|طالب|student|خريج|خريجه|graduate|recent graduate)').test(d.p.title)) d.exp.filter(e => !e.role).forEach(e => e.role = d.p.title);
    if (ctx.spec && d.exp.length) d.exp[0].bullets.unshift(...ctx.spec.map(x => d.lang === 'ar' ? 'متخصص في ' + x : 'Specialized in ' + x));
    if (!d.p.title && d.exp[0]?.role && !structured && !R('^قسم').test(d.exp[0].role)) d.p.title = d.exp[0].role;
    d.name = d.p.name || '';
    return { doc: d, unused: ctx.unused };
  }
  return { parse, norm };
})();
if (typeof module !== 'undefined') module.exports = Parse;
