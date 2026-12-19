'use strict';
/* Basma — private CV builder. Everything runs and stays in this browser. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const AR_RE = /\p{Script=Arabic}/u;

const ICONS = {
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14', x: 'M18 6 6 18M6 6l12 12',
  folder: 'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.6 3.9A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  fit: 'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  eyeoff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  up: 'm18 15-6-6-6 6', down: 'm6 9 6 6 6-6',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  spark: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9ZM19 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z',
  palette: 'M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2a2 2 0 0 0-1 3.7A1.6 1.6 0 0 1 12 22ZM7.5 10.5h.01M10.5 7h.01M15 7.5h.01',
  translate: 'm5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6',
  check: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3',
  scan: 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10',
};
$('#sprite').innerHTML = Object.entries(ICONS).map(([k, d]) => `<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('');
const ic = (n, tip) => `<svg class="i"><use href="#i-${n}"/></svg>`;

/* ---------- strings ---------- */
const T = {
  ar: { app: 'بصمة', untitled: 'سيرة بدون اسم', saved: 'محفوظ على جهازك', newCv: 'سيرة جديدة', library: 'سيري الذاتية', upload: 'رفع سيرة (PDF / Word / نص)', uiLang: 'English', theme: 'الوضع الليلي / النهاري',
    content: 'المحتوى', preview: 'المعاينة', design: 'التصميم', download: 'تحميل PDF', zoomIn: 'تكبير', zoomOut: 'تصغير', fit: 'ملاءمة الشاشة', translate: 'ترجمة السيرة لنسخة باللغة الثانية', cvLang: 'لغة السيرة',
    writeTitle: 'اكتب عن نفسك وبصمة بترتبها لك', writeHint: 'اكتب بكلامك العادي: اسمك وعمرك، دراستك، خبراتك، شهاداتك، دوراتك، لغاتك وهواياتك. بصمة بتفهم الكلام وبتقسمه على أقسام السيرة.',
    writePh: 'اسمك، عمرك، جامعتك (سنة الالتحاق / التخرج)، شهاداتك، خبراتك، مهاراتك، لغاتك (ومستواها)، إلخ',
    build: 'ابنِ السيرة', addSec: 'إضافة قسم', secReady: 'أقسام السيرة', secNew: 'أقسام إضافية', hiddenNow: 'مخفي — اضغط لإظهاره', hasItems: 'فيه محتوى', emptyNow: 'فاضي', scan: 'افحص السيرة', scanning: 'جاري فحص الصفحة…', delSec: 'حذف هذا القسم', custHint: 'المحتوى (سطر لكل نقطة)', dlT: 'تحميل السيرة', dlPdf: 'للتقديم على الوظائف. اختر «حفظ كـ PDF» من النافذة اللي بتطلع.', dlWord: 'ملف .docx بتقدر تعدّله بـ Microsoft Word. الأفضل للتقديم عبر أنظمة الـATS إذا سيرتك عربي.', scoreGood: 'سيرتك قوية', scoreMid: 'في شغلات بسيطة لازم تنضبط', scoreLow: 'السيرة بدها شغل', checkHint: 'اضغط على أي ملاحظة عشان تروح لمكانها وتصلحها.', rewrite: 'اكتب عن نفسك من جديد', startT: 'ابدأ سيرتك', writeBtn: 'اكتب عن نفسك', privacy: 'كل شي بضل على جهازك، ما في شي بنبعث لأي مكان.', contentT: 'المحتوى',  uploadCv: 'ارفع سيرة', unusedT: 'جمل ما قدرت أحدد مكانها:', toSummary: 'أضفها للنبذة', dismiss: 'تجاهل',
    personal: 'المعلومات الشخصية', secTitle: 'عنوان القسم', name: 'الاسم الكامل', title: 'المسمى الوظيفي', email: 'البريد الإلكتروني', phone: 'الهاتف', location: 'المدينة / الدولة', link: 'رابط (LinkedIn / GitHub)', age: 'العمر',
    role: 'المسمى الوظيفي', org: 'الشركة / الجهة', start: 'من', end: 'إلى', loc: 'المكان', bullets: 'الإنجازات والمهام (سطر لكل نقطة)', degree: 'التخصص / الدرجة', school: 'الجامعة / المعهد', grade: 'المعدل / التقدير',
    pname: 'اسم المشروع', pdesc: 'وصف مختصر', lname: 'اللغة', level: 'المستوى', add: 'إضافة', addTag: 'اكتب واضغط Enter', hide: 'إخفاء / إظهار', moveUp: 'لفوق', moveDown: 'لتحت', del: 'حذف', newItem: 'عنصر جديد',
    template: 'القالب', classic: 'كلاسيكي', modern: 'عصري', elegant: 'أنيق', color: 'اللون', font: 'الخط', fAuto: 'تلقائي', size: 'حجم الخط', lh: 'تباعد الأسطر', margins: 'الهوامش',
    check: 'فحص السيرة', allGood: 'السيرة جاهزة، ما في ملاحظات.', job: 'مطابقة مع إعلان وظيفة', jobPh: 'الصق نص إعلان الوظيفة هنا', found: 'موجودة في سيرتك', missing: 'ناقصة', jobScore: 'تطابق',
    page1: 'صفحة واحدة', pagesN: n => `${n} صفحات`, page2: 'صفحتان',
    replaceT: 'عندك محتوى بالسيرة الحالية', replaceQ: 'بدك أستبدله بالسيرة الجديدة، ولا أفتح سيرة جديدة منفصلة؟', replace: 'استبدال', separate: 'سيرة جديدة منفصلة', cancel: 'إلغاء', close: 'إغلاق',
    emptyWrite: 'اكتب شوية معلومات عن حالك أول.', built: 'تم بناء السيرة. راجعها وعدّل أي شي مباشرة على الصفحة.', reading: 'جاري قراءة الملف…', fileFail: 'ما قدرت أقرأ الملف. جرّب PDF أو Word (docx) أو نص.', pdfNet: 'قراءة ملفات PDF بتحتاج إنترنت أول مرة. جرّب ملف Word أو انسخ النص والصقه.', noText: 'الملف ما فيه نص يمكن قراءته (ممكن يكون صورة ممسوحة).',
    emailGuess: (a, b) => `تم بناء السيرة. الإيميل «${a}» صار ${b}، تأكد إنه صح.`, sampleBtn: 'شوف مثال', samples: ["أنا لين خالد، عمري 24 سنة، ساكنة في إربد. درست هندسة حاسوب في جامعة اليرموك من 2018 لـ 2022. بشتغل مطورة ويب في شركة نجمة للبرمجيات من 2022 لهلأ. معي شهادة AWS Cloud Practitioner. بعرف JavaScript و React و SQL. بحكي عربي لغة أم وإنجليزي ممتاز. هواياتي القراءة والتصوير.", "اسمي سامر يوسف، عمري 29، ساكن في عمّان. درست محاسبة في الجامعة الأردنية من 2013 لـ 2017. اشتغلت محاسب في شركة الأفق للتجارة من 2018 لـ 2021، وبشتغل هلأ محاسب أول في بنك الريادة من 2021. معي شهادة CMA. بعرف Excel و QuickBooks. بحكي عربي وإنجليزي جيد جدا.", "أنا رنا عادل، عمري 21، ساكنة بالزرقاء. طالبة تمريض بجامعة الزرقاء من 2022. اخذت دورة إسعافات أولية ودورة BLS. بعرف Word و Excel. بحكي عربي وإنجليزي جيد. هواياتي الرسم والتطوع.", "اسمي كريم حداد، عمري 33، ساكن في السلط. خلصت هندسة مدنية من جامعة البلقاء سنة 2015. بشتغل مهندس موقع بشركة البناء الحديث من 2016 لهلأ. معي شهادة PMP. بعرف AutoCAD و Revit. بحكي عربي وإنجليزي ممتاز.", "أنا هبة ناصر، عمري 26، ساكنة في مادبا. درست تصميم جرافيك في جامعة البترا من 2016 لـ 2020. بشتغل مصممة جرافيك بوكالة لمسة للإعلان من 2021 لهلأ. بعرف Photoshop و Illustrator و Figma. بحكي عربي وإنجليزي جيد جدا. هواياتي الخط العربي والسفر."], open: 'فتح', imported: 'مستوردة', sure: 'متأكد؟', wipe: 'امسح كل بياناتي', wipeT: 'مسح كل البيانات', wipeQ: 'رح تنمسح كل السير الذاتية والإعدادات من هذا الجهاز، وما في طريقة ترجعها. متأكد؟', wipeYes: 'امسح كل شي', libPriv: 'سيرك محفوظة على هذا الجهاز بس. ما بتنبعث لأي مكان.',
    trTitle: 'ترجمة السيرة', onT: 'ترجمة أونلاين', onQ: 'في إنترنت، فبنقدر نترجم عن طريق خدمة ترجمة Google أونلاين (أدق)، بس نص السيرة رح ينبعت إلهم. بتوافق؟', onYes: 'ترجم أونلاين', onLocal: 'ترجم محليًا', onWork: 'جاري الترجمة أونلاين…', onFail: 'ما قدرنا نوصل لخدمة الترجمة (تأكد من الإنترنت وجرب كمان شوي).', trWork: 'جاري الترجمة داخل متصفحك…', trDl: 'المتصفح بنزّل ملف الترجمة (مرة وحدة)…', trNo: 'ما في إنترنت، وهالمتصفح ما فيه ترجمة محلية (موجودة بـ Google Chrome). اتصل بالنت وجرّب مرة تانية. هلأ عملتلك نسخة جديدة عناوينها مترجمة، بس الكلام نفسه لازم تترجمه بإيدك.', trTimeout: 'الترجمة طوّلت كثير فوقفتها. عملتلك نسخة عناوينها مترجمة، والكلام الباقي ترجمه بإيدك.', trDone: 'تمت الترجمة بنسخة جديدة. راجع الأسماء والمصطلحات.', trLeft: n => `${n} نص لسا بالعربي، شوف فحص السيرة.`,
    langSwitchT: 'تغيير لغة السيرة', langSwitchQ: 'محتوى السيرة مكتوب بلغة ثانية. شو بتحب؟', trCopy: 'ترجمة لنسخة جديدة', onlyLabels: 'غيّر العناوين بس',
    ck: { emailGuess: (a, b) => `حوّلت الإيميل «${a}» لحروف إنجليزية: ${b}. تأكد إنه إيميلك الصح، أو عدّله.`, emailEn: 'الإيميل لازم يكون بحروف إنجليزية وأرقام بس، زي name@gmail.com', name: 'أضف اسمك الكامل', title: 'أضف المسمى الوظيفي', contact: 'أضف إيميل أو رقم هاتف', summary: 'أضف نبذة قصيرة عنك', summaryLong: 'النبذة طويلة، خليها 2-4 جمل', expEdu: 'أضف خبرة أو تعليم', dates: 'تواريخ ناقصة', org: 'اسم الجهة ناقص', longB: 'نقطة طويلة، اختصرها', skills: 'أضف 3 مهارات على الأقل', foreign: 'نص بلغة ثانية', pages: 'السيرة أطول من صفحتين', and: ' و', junk: 'أسطر مقطوعة دخلت كوظائف', junkFix: 'احذفها' , role: 'المسمى الوظيفي ناقص', atsStray: 'حرف أو رمز زايد ممكن يلخبط الـATS', atsLong: 'نص طويل بخانة قصيرة (غالبًا مكانه النبذة أو الإنجازات)', atsOk: 'سيرتك مقروءة صح لأنظمة الـATS', atsBad: n => `في ${n} أشياء ممكن تلخبط أنظمة الـATS، اضغط على أي وحدة عشان تصلحها:`, dragHint: 'اسحب عشان تغيّر الترتيب', atsCols: 'القالب بعمودين، وبعض أنظمة الـATS بتقرأه بترتيب غلط', atsColsFix: 'حوّل للكلاسيكي', atsTitle: 'عنوان قسم غير معروف، أنظمة الـATS ممكن ما تتعرف عليه', atsSym: 'رموز أو إيموجي بعض أنظمة الـATS ما بتقرأها', atsLang: 'الإعلان بالإنجليزي وسيرتك عربي. قدّم بنسخة إنجليزية عشان أنظمة الـATS تطابقها.', atsLangAr: 'الإعلان بالعربي وسيرتك إنجليزي. قدّم بنسخة عربية.', atsView: 'شوف سيرتك بعيون الـATS', atsViewT: 'هيك بيقرأ نظام الـATS سيرتك', atsViewHint: 'أنظمة التوظيف بتقرأ السيرة كنص عادي من فوق لتحت. إذا الكلام هون مرتب، بتنقرأ صح عندهم.' } },
  en: { app: 'Basma', untitled: 'Untitled resume', saved: 'Saved on this device', newCv: 'New resume', library: 'My resumes', upload: 'Upload a CV (PDF / Word / text)', uiLang: 'العربية', theme: 'Dark / light',
    content: 'Content', preview: 'Preview', design: 'Design', download: 'Download PDF', zoomIn: 'Zoom in', zoomOut: 'Zoom out', fit: 'Fit to screen', translate: 'Translate into a copy in the other language', cvLang: 'CV language',
    writeTitle: 'Describe yourself, Basma organises it', writeHint: 'Write freely: name, age, studies, jobs, certificates, courses, languages and hobbies. Basma understands it and splits it into CV sections.',
    writePh: "Your name, age, university (start / graduation year), certificates, experience, skills, languages (and level), etc.",
    build: 'Build my CV', addSec: 'Add section', secReady: 'CV sections', secNew: 'More sections', hiddenNow: 'Hidden — click to show', hasItems: 'Has content', emptyNow: 'Empty', scan: 'Scan CV', scanning: 'Scanning the page…', delSec: 'Delete this section', custHint: 'Content (one point per line)', dlT: 'Download CV', dlPdf: 'Best for job applications. Choose “Save as PDF” in the dialog.', dlWord: 'A .docx file you can edit in Microsoft Word.', scoreGood: 'Your CV is strong', scoreMid: 'A few things need fixing', scoreLow: 'Your CV needs work', checkHint: 'Click any note to jump to it and fix it.', rewrite: 'Describe yourself again', startT: 'Start your CV', writeBtn: 'Describe yourself', privacy: 'Everything stays on your device; nothing is sent anywhere.', contentT: 'Content',  uploadCv: 'Upload CV', unusedT: "Sentences I couldn't place:", toSummary: 'Add to summary', dismiss: 'Dismiss',
    personal: 'Personal info', secTitle: 'Section title', name: 'Full name', title: 'Job title', email: 'Email', phone: 'Phone', location: 'City / country', link: 'Link (LinkedIn / GitHub)', age: 'Age',
    role: 'Job title', org: 'Company', start: 'From', end: 'To', loc: 'Location', bullets: 'Achievements (one per line)', degree: 'Degree / major', school: 'University / school', grade: 'GPA / grade',
    pname: 'Project name', pdesc: 'Short description', lname: 'Language', level: 'Level', add: 'Add', addTag: 'Type and press Enter', hide: 'Show / hide', moveUp: 'Move up', moveDown: 'Move down', del: 'Delete', newItem: 'New item',
    template: 'Template', classic: 'Classic', modern: 'Modern', elegant: 'Elegant', color: 'Color', font: 'Font', fAuto: 'Automatic', size: 'Font size', lh: 'Line spacing', margins: 'Margins',
    check: 'CV check', allGood: 'Your CV looks ready.', job: 'Match a job ad', jobPh: 'Paste the job ad here', found: 'In your CV', missing: 'Missing', jobScore: 'match',
    page1: '1 page', pagesN: n => `${n} pages`, page2: '2 pages',
    replaceT: 'This resume already has content', replaceQ: 'Replace it with the new one, or open a separate new resume?', replace: 'Replace', separate: 'Separate resume', cancel: 'Cancel', close: 'Close',
    emptyWrite: 'Write a few lines about yourself first.', built: 'Your CV is ready. Review it and edit anything right on the page.', reading: 'Reading the file…', fileFail: "Couldn't read that file. Try PDF, Word (docx) or text.", pdfNet: 'Reading PDFs needs internet the first time. Try a Word file or paste the text.', noText: 'No readable text in this file (it may be a scanned image).',
    emailGuess: (a, b) => `CV built. The email «${a}» became ${b}; please check it.`, sampleBtn: 'See an example', samples: ["My name is Leen Khaled, I am 24 and live in Irbid. I studied Computer Engineering at Yarmouk University (2018-2022). Since 2022 I have been a Web Developer at Najmeh Software. I have the AWS Cloud Practitioner certificate. Skills: JavaScript, React, SQL. I speak Arabic (native) and English (fluent). My hobbies are reading and photography.", "My name is Samer Yousef, I am 29 and live in Amman. I studied Accounting at the University of Jordan (2013-2017). From 2018 to 2021 I was an Accountant at Horizon Trading. Since 2021 I have been a Senior Accountant at Riyada Bank. CMA certified. Skills: Excel, QuickBooks. I speak Arabic and English.", "My name is Rana Adel, I am 21 and live in Zarqa. I am a nursing student at Zarqa University. I took courses in First Aid and BLS. Skills: Word, Excel. I speak Arabic and English. My hobbies are drawing and volunteering.", "My name is Kareem Haddad, I am 33 and live in Salt. I studied Civil Engineering at Al-Balqa Applied University (2011-2015). Since 2016 I have been a Site Engineer at Modern Build. PMP certified. Skills: AutoCAD, Revit. I speak Arabic and English (fluent).", "My name is Hiba Nasser, I am 26 and live in Madaba. I studied Graphic Design at University of Petra (2016-2020). Since 2021 I have been a Graphic Designer at Lamsa Agency. Skills: Photoshop, Illustrator, Figma. I speak Arabic and English. My hobbies are calligraphy and travel."], open: 'Open', imported: 'imported', sure: 'Sure?', wipe: 'Delete all my data', wipeT: 'Delete all data', wipeQ: 'All resumes and settings will be deleted from this device. This cannot be undone. Are you sure?', wipeYes: 'Delete everything', libPriv: 'Your resumes are saved on this device only. Nothing is sent anywhere.',
    trTitle: 'Translate CV', onT: 'Online translation', onQ: 'You are online, so we can translate with Google’s online service (more accurate), but your CV text will be sent to it. OK?', onYes: 'Translate online', onLocal: 'Translate locally', onWork: 'Translating online…', onFail: 'Couldn’t reach the translation service (check your connection and try again).', trWork: 'Translating inside your browser…', trDl: 'Your browser is downloading the language pack (once)…', trNo: 'You\'re offline and this browser has no local translator (Google Chrome has one). Connect and try again. For now I made a new copy with translated headings; translate the text yourself.', trTimeout: 'Translation took too long, so I stopped it. The copy has translated headings and the CV check flags the rest.', trDone: 'Translated into a new copy. Review names and terms.', trLeft: n => `${n} text(s) still in Arabic — see CV check.`,
    langSwitchT: 'Change CV language', langSwitchQ: 'The content is written in the other language. What would you like?', trCopy: 'Translate to a new copy', onlyLabels: 'Only switch headings',
    ck: { emailGuess: (a, b) => `I changed the email «${a}» to English letters: ${b}. Check it is your real email, or edit it.`, emailEn: 'Email must use English letters and numbers only, like name@gmail.com', name: 'Add your full name', title: 'Add a job title', contact: 'Add an email or phone', summary: 'Add a short summary', summaryLong: 'Summary is long; keep it to 2–4 sentences', expEdu: 'Add experience or education', dates: 'Missing dates', org: 'Missing company', longB: 'Long bullet; shorten it', skills: 'Add at least 3 skills', foreign: 'Text in another language', pages: 'CV is longer than 2 pages', and: ' & ', junk: 'broken lines saved as jobs', junkFix: 'Delete them', role: 'Missing job title', atsStray: 'ATS: stray letter or symbol', atsLong: 'ATS: long text in a short field (it likely belongs in the summary or bullets)', atsOk: 'Your CV reads correctly for ATS', atsBad: n => `${n} thing(s) may confuse an ATS. Click one to fix it:`, dragHint: 'Drag to reorder', atsCols: 'ATS: two-column layout; some hiring systems read it out of order', atsColsFix: 'Use Classic', atsTitle: 'ATS: unusual heading, systems may not recognise it', atsSym: 'ATS: symbols or emoji some systems can’t read', atsLang: 'ATS: the ad is in English but your CV is Arabic. Apply with an English copy.', atsLangAr: 'ATS: the ad is in Arabic but your CV is English. Apply with an Arabic copy.', atsView: 'See what an ATS reads', atsViewT: 'What an ATS reads', atsViewHint: 'Hiring systems read your CV as plain text, top to bottom. If it reads in order here, it will read well there.' } },
};
const LBL = {
  ar: { summary: 'نبذة مهنية', exp: 'الخبرات العملية', edu: 'التعليم', projects: 'المشاريع', skills: 'المهارات', certs: 'الشهادات', courses: 'الدورات التدريبية', langs: 'اللغات', hobbies: 'الهوايات والاهتمامات', name: 'الاسم الكامل', title: 'المسمى الوظيفي', present: 'حتى الآن', age: n => `العمر ${n}` },
  en: { summary: 'Summary', exp: 'Experience', edu: 'Education', projects: 'Projects', skills: 'Skills', certs: 'Certifications', courses: 'Courses', langs: 'Languages', hobbies: 'Interests', name: 'Full Name', title: 'Job Title', present: 'Present', age: n => `Age ${n}` },
};
const SECS = ['summary', 'exp', 'edu', 'projects', 'skills', 'certs', 'courses', 'langs', 'hobbies'];
const LISTS = ['skills', 'certs', 'courses', 'hobbies'];
const SIDE = ['skills', 'langs', 'certs', 'courses', 'hobbies'];
const COLORS = ['#0f766e', '#1d4ed8', '#7c3aed', '#be123c', '#b45309', '#334155'];
const FONTS = { auto: '', Inter: 'Inter', 'Noto Sans Arabic': '"Noto Sans Arabic"', Tahoma: 'Tahoma', Georgia: 'Georgia' };

/* ---------- state & storage ---------- */
const KEY = 'basma.v2', UIKEY = 'basma.ui';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ui = Object.assign({ lang: 'ar', theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', zoom: 1, open: 'p', view: 'content', job: '' }, load(UIKEY, {}));
const store = Object.assign({ docs: {}, cur: null }, load(KEY, {}));
const blank = lang => ({ id: uid(), name: '', lang, template: 'classic', accent: COLORS[0], font: 'auto', fs: 10.5, lh: 1.45, m: 16, updated: Date.now(),
  p: { name: '', title: '', email: '', phone: '', location: '', link: '', age: '' }, summary: '', exp: [], edu: [], projects: [], skills: [], certs: [], courses: [], langs: [], hobbies: [], order: [...SECS], hidden: [], titles: {}, cust: {} });
let doc = store.docs[store.cur];
if (!doc) { doc = blank(ui.lang); store.docs[doc.id] = doc; store.cur = doc.id; }
Object.values(store.docs).forEach(d => d.cust ||= {});
let unused = [], saveT, checkT;
const t = k => T[ui.lang][k] ?? k;
function persist() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    doc.updated = Date.now(); renderCheck();
    try { localStorage.setItem(KEY, JSON.stringify(store)); $('#saved').style.opacity = 1; } catch { toast('⚠ Storage full'); }
  }, 300);
}
const saveUI = () => localStorage.setItem(UIKEY, JSON.stringify(ui));
const getP = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setP = (o, p, v) => { const ks = p.split('.'), l = ks.pop(); ks.reduce((a, k) => a[k], o)[l] = v; };
const isEmpty = d => !d.p.name && !d.p.title && !d.summary && SECS.slice(1).every(k => !d[k].length);

/* ---------- toast & modal ---------- */
function toast(msg, ms = 3200) {
  $('.toast')?.remove();
  const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: msg });
  el.setAttribute('role', 'status'); document.body.append(el); setTimeout(() => el.remove(), ms);
}
function modal(title, body, foot = '') {
  closeModal();
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><div class="dh"><b>${esc(title)}</b><button class="ib sm" data-act="mclose" aria-label="${t('close')}">${ic('x')}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}</div>`;
  m.addEventListener('click', e => { if (e.target === m) closeModal(); });
  document.body.append(m); return m;
}
const closeModal = () => $('.modal')?.remove();
const ask = (title, q, opts) => new Promise(res => {
  const m = modal(title, `<p style="margin:0">${esc(q)}</p>`, opts.map((o, i) => `<button class="btn ${i === opts.length - 1 ? 'pri' : ''}" data-ans="${o[0]}">${esc(o[1])}</button>`).join(''));
  m.addEventListener('click', e => { const a = e.target.closest('[data-ans]'); if (a) { closeModal(); res(a.dataset.ans); } });
  new MutationObserver((_, o) => { if (!m.isConnected) { o.disconnect(); res(null); } }).observe(document.body, { childList: true });
});

/* ---------- CV page ---------- */
const L = () => LBL[doc.lang];
const isC = s => s.startsWith('c_');
const arr = s => isC(s) ? doc.cust[s].items : doc[s];
const secTitle = s => doc.titles[s] || L()[s] || (doc.lang === 'ar' ? 'قسم جديد' : 'New section');
function ed(path, ph = '', tag = 'span', cls = '') {
  const v = getP(doc, path) ?? '';
  return `<${tag}${cls ? ` class="${cls}"` : ''} data-f="${path}" contenteditable="plaintext-only" spellcheck="false"${ph ? ` data-ph="${esc(ph)}"` : ''}>${esc(v)}</${tag}>`;
}
const has = v => String(v ?? '').trim() !== '';
function dates(path, x) {
  if (!has(x.start) && !has(x.end)) return '';
  return `<span class="dt">${has(x.start) ? ed(path + '.start') : ''}${has(x.start) && has(x.end) ? ' – ' : ''}${has(x.end) ? ed(path + '.end') : ''}</span>`;
}
const BLOCK = {
  summary: () => has(doc.summary) ? `<p>${ed('summary')}</p>` : '',
  exp: (P = 'exp', A = doc.exp) => A.map((x, i) => `<div class="it"><div class="ir"><b>${ed(`${P}.${i}.role`, T[doc.lang]['role'])}</b>${dates(`${P}.${i}`, x)}</div>${has(x.org) || has(x.loc) ? `<div class="sub">${ed(`${P}.${i}.org`)}${has(x.loc) ? ' · ' + ed(`${P}.${i}.loc`) : ''}</div>` : ''}${x.bullets.some(has) ? `<ul>${x.bullets.map((b, j) => has(b) ? ed(`${P}.${i}.bullets.${j}`, '', 'li') : '').join('')}</ul>` : ''}</div>`).join(''),
  edu: () => doc.edu.map((x, i) => `<div class="it"><div class="ir"><b>${ed(`edu.${i}.degree`, T[doc.lang]['degree'])}</b>${dates(`edu.${i}`, x)}</div>${has(x.org) || has(x.grade) ? `<div class="sub">${ed(`edu.${i}.org`)}${has(x.grade) ? ' · ' + ed(`edu.${i}.grade`) : ''}</div>` : ''}</div>`).join(''),
  projects: () => doc.projects.map((x, i) => `<div class="it"><b>${ed(`projects.${i}.name`, T[doc.lang]['pname'])}</b>${has(x.desc) ? `<div class="sub">${ed(`projects.${i}.desc`)}</div>` : ''}</div>`).join(''),
  langs: () => doc.langs.length ? `<div class="ln">${doc.langs.map((x, i) => `<span><b>${ed(`langs.${i}.name`)}</b>${has(x.level) ? ': ' + ed(`langs.${i}.level`) : ''}</span>`).join('')}</div>` : '',
};
LISTS.forEach(k => BLOCK[k] = () => doc[k].length ? `<div class="tags">${doc[k].map((_, i) => ed(`${k}.${i}`)).join('')}</div>` : '');
const custBlock = s => { if (doc.cust[s]?.kind === 'exp') return BLOCK.exp(`cust.${s}.items`, doc.cust[s].items || []); const l = (doc.cust[s]?.lines || []).map((x, j) => [x, j]).filter(([x]) => has(x)); return !l.length ? '' : l.length === 1 ? `<p>${ed(`cust.${s}.lines.${l[0][1]}`)}</p>` : `<ul>${l.map(([, j]) => ed(`cust.${s}.lines.${j}`, '', 'li')).join('')}</ul>`; };
const sec = s => { if (doc.hidden.includes(s)) return ''; const b = isC(s) ? custBlock(s) : BLOCK[s](); return b ? `<section data-s="${s}"><h2 data-f="titles.${s}" contenteditable="plaintext-only" spellcheck="false">${esc(secTitle(s))}</h2>${b}</section>` : ''; };
const href = (k, v) => { v = String(v || '').trim(); if (!v) return ''; if (k === 'email') return 'mailto:' + v; if (k === 'phone') return 'tel:' + v.replace(/[^\d+]/g, ''); if (k === 'link') return /^https?:/i.test(v) ? v : 'https://' + v.replace(/^\/+/, ''); return ''; };
function contactHTML() {
  const p = doc.p, items = ['email', 'phone', 'location', 'link'].filter(k => has(p[k])).map(k => { const u = href(k, p[k]); return u ? ed('p.' + k).replace(/^<span/, `<a href="${esc(u)}" target="_blank" rel="noopener"`).replace(/<\/span>$/, '</a>') : ed('p.' + k); });
  if (has(p.age)) items.push(`<span>${esc(L().age('')).trim()} ${ed('p.age')}</span>`);
  return items.length ? `<div class="ct">${items.join('')}</div>` : '';
}
function renderPage() {
  $('#sheets').innerHTML = '<article class="page"></article>';
  const pg = $('#sheets .page');
  pg.dir = doc.lang === 'ar' ? 'rtl' : 'ltr'; pg.lang = doc.lang;
  pg.className = 'page t-' + doc.template;
  pg.style.cssText = `--acc:${doc.accent};--fs:${doc.fs}pt;--lh:${doc.lh};--m:${doc.m}mm;${FONTS[doc.font] ? `--cvf:${FONTS[doc.font]}` : ''}`;
  const head = `<header data-s="p">${ed('p.name', L().name, 'h1')}${has(doc.p.title) || !has(doc.p.name) ? ed('p.title', L().title, 'div', 'ttl') : ''}${doc.template !== 'modern' ? contactHTML() : ''}</header>`;
  const order = doc.order.filter(s => !doc.hidden.includes(s));
  if (doc.template === 'modern') {
    const side = order.filter(s => SIDE.includes(s)), main = order.filter(s => !SIDE.includes(s));
    const ct = contactHTML();
    pg.innerHTML = head + `<div class="cols"><aside>${ct ? `<section data-s="p">${ct}</section>` : ''}${side.map(sec).join('')}</aside><div class="mainc">${main.map(sec).join('')}</div></div>`;
  } else pg.innerHTML = head + order.map(sec).join('');
  $('#pageRule').textContent = `@media print{@page{size:A4;margin:0}.page{padding:${doc.m}mm!important;box-decoration-break:clone;-webkit-box-decoration-break:clone}}`;
  paginate(pg);
  layout();
}
// Split the flow into real A4 sheets so the preview matches the printed pages.
function paginate(pg) {
  if (doc.template === 'modern') return;
  const H = pg.offsetWidth * 297 / 210, m = doc.m * 96 / 25.4, room = H - 2 * m;
  if (pg.scrollHeight <= H + 1) return;
  const atoms = [];
  const list = (el, sec, it) => { if (el.children.length > 1) [...el.children].forEach(li => atoms.push({ el: li, sec, it, ul: el })); else atoms.push({ el, sec, it }); };
  for (const ch of [...pg.children]) {
    if (ch.tagName !== 'SECTION') { atoms.push({ el: ch }); continue; }
    for (const k of [...ch.children]) {
      if (k.tagName === 'UL') list(k, ch);
      else if (k.classList.contains('it') && k.querySelector(':scope>ul') && k.offsetHeight > room / 3) [...k.children].forEach(c => c.tagName === 'UL' ? list(c, ch, k) : atoms.push({ el: c, sec: ch, it: k }));
      else atoms.push({ el: k, sec: ch, h2: k.tagName === 'H2' });
    }
  }
  const pos = atoms.map(a => { const r = a.el.getBoundingClientRect(), p = pg.getBoundingClientRect(); return { t: (r.top - p.top) / scaleNow, b: (r.bottom - p.top) / scaleNow }; });
  const pagesA = [[]]; let start = m;
  atoms.forEach((a, i) => {
    const cur = pagesA[pagesA.length - 1];
    if (pos[i].b - start > room && cur.length) {
      const carry = [];
      while (cur.length > 1 && (cur[cur.length - 1].h2 || (cur[cur.length - 1].it && !cur[cur.length - 1].ul && a.it === cur[cur.length - 1].it))) carry.unshift(cur.pop());
      pagesA.push(carry); start = carry.length ? pos[atoms.indexOf(carry[0])].t : pos[i].t;
    }
    pagesA[pagesA.length - 1].push(a);
  });
  const sheets = pagesA.filter(l => l.length).map(list => {
    const p = pg.cloneNode(false); let sec = null, secEl = null, it = null, itEl = null, ul = null, ulEl = null;
    for (const a of list) {
      if (!a.sec) { sec = null; p.append(a.el); continue; }
      if (sec !== a.sec) { sec = a.sec; secEl = a.sec.cloneNode(false); p.append(secEl); it = ul = null; }
      let host = secEl;
      if (a.it) { if (it !== a.it) { it = a.it; itEl = a.it.cloneNode(false); secEl.append(itEl); ul = null; } host = itEl; } else it = null;
      if (a.ul) { if (ul !== a.ul) { ul = a.ul; ulEl = a.ul.cloneNode(false); host.append(ulEl); } ulEl.append(a.el); }
      else { ul = null; host.append(a.el); }
    }
    return p;
  });
  pg.replaceWith(...sheets);
}
let scaleNow = 1;
// Page guides, page count and scale-to-fit.
function layout() {
  const sh = $('#sheets'), all = $$('#sheets .page'), pg = all[0], cv = $('#canvas'), pw = $('#pw');
  if (!pg) return;
  const h1 = pg.offsetWidth * 297 / 210;
  let n = all.length;
  if (n === 1) { // modern template (single flow): mark page breaks
    pg.querySelectorAll('.guide').forEach(g => g.remove()); pg.style.minHeight = '';
    n = Math.max(1, Math.ceil((pg.scrollHeight - 2) / h1)); pg.style.minHeight = n * h1 + 'px';
    for (let i = 1; i < n; i++) pg.insertAdjacentHTML('beforeend', `<div class="guide" style="top:${i * h1}px"><span>${i + 1}</span></div>`);
  }
  $('#pages').textContent = n === 1 ? t('page1') : n === 2 ? t('page2') : t('pagesN')(n);
  const mobile = innerWidth <= 760, W = cv.clientWidth - (mobile ? 20 : 40), H = cv.clientHeight - (mobile ? 84 : 104);
  if (W <= 0) return;
  const base = Math.min(W / pg.offsetWidth, H / h1);
  const s = base * ui.zoom; scaleNow = s;
  pw.style.width = sh.offsetWidth * s + 'px'; pw.style.height = sh.offsetHeight * s + 'px';
  sh.style.transform = `scale(${s})`;
  $('#zl').textContent = Math.round(s * 100) + '%';
  pages = n;
}
let pages = 1;

/* ---------- content panel ---------- */
const fld = (path, label, type = 'text', cls = '') => `<label class="fld ${cls}"><span>${esc(label)}</span><input type="${type}" dir="auto" data-f="${path}" value="${esc(getP(doc, path))}"></label>`;
const area = (path, label, rows = 3, kind = '') => `<label class="fld"><span>${esc(label)}</span><textarea rows="${rows}" dir="auto" data-f="${path}"${kind ? ` data-kind="${kind}"` : ''}>${esc(kind === 'lines' ? getP(doc, path).join('\n') : getP(doc, path))}</textarea></label>`;
const itemHead = (s, i, label) => `<div class="ih"><span>${esc(label || t('newItem'))}</span><button class="ib" data-act="iup" data-s="${s}" data-i="${i}" title="${t('moveUp')}">${ic('up')}</button><button class="ib" data-act="idown" data-s="${s}" data-i="${i}" title="${t('moveDown')}">${ic('down')}</button><button class="ib" data-act="idel" data-s="${s}" data-i="${i}" title="${t('del')}">${ic('trash')}</button></div>`;
const FORM = {
  p: () => `<div class="g2">${fld('p.name', t('name'))}${fld('p.title', t('title'))}${fld('p.email', t('email'), 'email')}${fld('p.phone', t('phone'), 'tel')}${fld('p.location', t('location'))}${fld('p.age', t('age'))}</div>${fld('p.link', t('link'), 'url')}`,
  summary: () => area('summary', '', 5),
  exp: (S = 'exp', P = 'exp', A = doc.exp) => A.map((x, i) => `<div class="item">${itemHead(S, i, x.role || x.org)}<div class="g2">${fld(`${P}.${i}.role`, t('role'))}${fld(`${P}.${i}.org`, t('org'))}${fld(`${P}.${i}.start`, t('start'))}${fld(`${P}.${i}.end`, t('end'))}</div>${area(`${P}.${i}.bullets`, t('bullets'), 3, 'lines')}</div>`).join(''),
  edu: () => doc.edu.map((x, i) => `<div class="item">${itemHead('edu', i, x.degree || x.org)}${fld(`edu.${i}.degree`, t('degree'))}${fld(`edu.${i}.org`, t('school'))}<div class="g2">${fld(`edu.${i}.start`, t('start'))}${fld(`edu.${i}.end`, t('end'))}</div>${fld(`edu.${i}.grade`, t('grade'))}</div>`).join(''),
  projects: () => doc.projects.map((x, i) => `<div class="item">${itemHead('projects', i, x.name)}${fld(`projects.${i}.name`, t('pname'))}${area(`projects.${i}.desc`, t('pdesc'), 2)}</div>`).join(''),
  langs: () => doc.langs.map((x, i) => `<div class="item">${itemHead('langs', i, x.name)}<div class="g2">${fld(`langs.${i}.name`, t('lname'))}${fld(`langs.${i}.level`, t('level'))}</div></div>`).join(''),
};
LISTS.forEach(k => FORM[k] = () => `<div class="chips" data-list="${k}">${doc[k].map((v, i) => `<span class="chip">${esc(v)}<button data-act="tagdel" data-s="${k}" data-i="${i}" aria-label="${t('del')}">${ic('x')}</button></span>`).join('')}<input data-tagin="${k}" placeholder="${esc(t('addTag'))}"></div>`);
const EXTRA = {
  ar: { vol: ['العمل التطوعي', 'جهة، دور، تاريخ ومهام', 'exp'], awards: ['الجوائز والإنجازات', 'سطر لكل جائزة'], refs: ['المراجع', 'اسم ورقم أو إيميل'], pubs: ['المنشورات والأبحاث', 'سطر لكل منشور'], acts: ['الأنشطة والعضويات', 'نوادي، جمعيات، فعاليات'], custom: ['أخرى', 'ما لقيت اللي بدك؟ سمّي القسم بنفسك'] },
  en: { vol: ['Volunteering', 'Organisation, role, dates, tasks', 'exp'], awards: ['Awards', 'One per line'], refs: ['References', 'Name and contact'], pubs: ['Publications', 'One per line'], acts: ['Activities', 'Clubs, societies, events'], custom: ['Other', "Can't find it? Name your own section"] },
};
const NEW = { exp: () => ({ role: '', org: '', start: '', end: '', loc: '', bullets: [] }), edu: () => ({ degree: '', org: '', start: '', end: '', grade: '' }), projects: () => ({ name: '', desc: '' }), langs: () => ({ name: '', level: '' }) };
function accHTML(s) {
  const open = ui.open === s, off = doc.hidden.includes(s), isP = s === 'p';
  const n = isP || s === 'summary' || (isC(s) && doc.cust[s].kind !== 'exp') ? '' : arr(s).length;
  const title = isP ? t('personal') : secTitle(s);
  const tools = isP ? '' : `<button class="ib" data-act="hide" data-s="${s}" title="${t('hide')}">${ic(off ? 'eyeoff' : 'eye')}</button><button class="ib" data-act="sup" data-s="${s}" title="${t('moveUp')}">${ic('up')}</button><button class="ib" data-act="sdown" data-s="${s}" title="${t('moveDown')}">${ic('down')}</button>`;
  const body = open ? `${isP ? '' : `<label class="fld"><span>${t('secTitle')}</span><input data-f="titles.${s}" value="${esc(secTitle(s))}"></label>`}${isC(s) ? (doc.cust[s].kind === 'exp' ? FORM.exp(s, `cust.${s}.items`, doc.cust[s].items) : area(`cust.${s}.lines`, t('custHint'), 4, 'lines')) : FORM[s]()}${NEW[s] || doc.cust[s]?.kind === 'exp' ? `<button class="btn ghost" data-act="iadd" data-s="${s}">${ic('plus')}${t('add')}</button>` : ''}${isC(s) ? `<button class="btn ghost danger" data-act="sdel" data-s="${s}">${ic('trash')}${t('delSec')}</button>` : ''}` : '';
  return `<div class="acc${open ? ' open' : ''}${off ? ' off' : ''}" data-acc="${s}"><div class="ah" data-act="acc" data-s="${s}"><b>${esc(title)}</b>${n !== '' ? `<span class="cnt">${n}</span>` : ''}${tools}${ic('down').replace('class="i"', 'class="i chev"')}</div><div class="ab">${body}</div></div>`;
}
function renderLeft() {
  const intake = isEmpty(doc) ? `<div class="card intake start"><h3>${ic('spark')}${t('startT')}</h3><p>${t('writeHint')}</p><div class="row"><button class="btn pri full" data-act="intake">${ic('edit')}${t('writeBtn')}</button><button class="btn" data-act="upload">${ic('upload')}${t('uploadCv')}</button></div><p class="priv">${ic('check')} ${t('privacy')}</p></div>` : '';
  $('#left').innerHTML = `<div class="ph">${ic('edit')}<span>${t('content')}</span><button class="ib sm x" data-act="pleft" aria-label="${t('close')}">${ic('x')}</button></div><div class="pb">${intake}
      ${unused.length ? `<div class="note warn">${t('unusedT')}<ul>${unused.map(u => `<li>${esc(u)}</li>`).join('')}</ul><div class="row"><button class="btn" data-act="unused-add">${t('toSummary')}</button><button class="btn" data-act="unused-x">${t('dismiss')}</button></div></div>` : ''}
    ${['p', ...doc.order].map(accHTML).join('')}<button class="btn ghost" data-act="sadd">${ic('plus')}${t('addSec')}</button></div>`;
}
// Keep form inputs in step with inline page edits without re-rendering them.
function syncForm(path) {
  $$('#left [data-f]').forEach(el => {
    if (el === document.activeElement) return;
    const p = el.dataset.f;
    if (p === path || path.startsWith(p + '.')) { const v = getP(doc, p); el.value = Array.isArray(v) ? v.join('\n') : v ?? ''; }
  });
}

/* ---------- design panel ---------- */
const THUMB = {
  classic: '<rect x="20" y="8" width="40" height="5" rx="1" fill="#334"/><rect x="28" y="15" width="24" height="3" fill="var(--a)"/><rect x="8" y="22" width="64" height="1" fill="var(--a)"/>' + [30, 52, 74].map(y => `<rect x="8" y="${y}" width="18" height="3" fill="var(--a)"/><rect x="8" y="${y + 6}" width="64" height="2" fill="#ccd"/><rect x="8" y="${y + 10}" width="52" height="2" fill="#ccd"/><rect x="8" y="${y + 14}" width="58" height="2" fill="#ccd"/>`).join(''),
  modern: '<rect x="8" y="8" width="2" height="12" fill="var(--a)"/><rect x="13" y="8" width="34" height="5" rx="1" fill="#334"/><rect x="13" y="15" width="20" height="3" fill="var(--a)"/><rect x="8" y="26" width="22" height="70" rx="2" fill="var(--a)" opacity=".12"/>' + [30, 50, 70].map(y => `<rect x="11" y="${y}" width="12" height="2.5" fill="var(--a)"/><rect x="11" y="${y + 5}" width="15" height="2" fill="#ccd"/><rect x="11" y="${y + 9}" width="12" height="2" fill="#ccd"/>`).join('') + [28, 54, 78].map(y => `<rect x="34" y="${y}" width="16" height="3" fill="var(--a)"/><rect x="34" y="${y + 6}" width="38" height="2" fill="#ccd"/><rect x="34" y="${y + 10}" width="32" height="2" fill="#ccd"/><rect x="34" y="${y + 14}" width="35" height="2" fill="#ccd"/>`).join(''),
  elegant: '<rect x="6" y="6" width="68" height="18" rx="3" fill="var(--a)"/><rect x="11" y="10" width="34" height="5" rx="1" fill="#fff"/><rect x="11" y="17" width="20" height="2.5" fill="#fff" opacity=".8"/>' + [30, 52, 74].map(y => `<rect x="8" y="${y}" width="1.5" height="4" fill="var(--a)"/><rect x="11" y="${y}" width="18" height="3.5" fill="#334"/><rect x="8" y="${y + 7}" width="64" height="2" fill="#ccd"/><rect x="8" y="${y + 11}" width="52" height="2" fill="#ccd"/><rect x="8" y="${y + 15}" width="58" height="2" fill="#ccd"/>`).join(''),
};
function renderRight() {
  const rng = (k, label, min, max, step, fmt) => `<label class="rng">${esc(label)}<output>${fmt(doc[k])}</output><input type="range" data-d="${k}" min="${min}" max="${max}" step="${step}" value="${doc[k]}"></label>`;
  $('#right').innerHTML = `<div class="ph">${ic('palette')}<span>${t('design')}</span><button class="ib sm x" data-act="design" aria-label="${t('close')}">${ic('x')}</button></div><div class="pb">
    <div class="sh">${t('template')}</div>
    <div class="tpls">${Object.keys(THUMB).map(k => `<button class="tpl${doc.template === k ? ' on' : ''}" data-act="tpl" data-v="${k}"><svg viewBox="0 0 80 100" style="--a:${doc.accent}">${THUMB[k]}</svg>${t(k)}</button>`).join('')}</div>
    <div class="sh">${t('color')}</div>
    <div class="sw">${COLORS.map(c => `<button style="--c:${c}" class="${doc.accent === c ? 'on' : ''}" data-act="color" data-v="${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-d="accent" value="${doc.accent}" aria-label="${t('color')}"></div>
    <label class="fld"><span>${t('font')}</span><select data-d="font">${Object.keys(FONTS).map(f => `<option value="${f}"${doc.font === f ? ' selected' : ''}>${f === 'auto' ? t('fAuto') : f}</option>`).join('')}</select></label>
    ${rng('fs', t('size'), 9, 12.5, .5, v => v + 'pt')}${rng('lh', t('lh'), 1.2, 1.8, .05, v => (+v).toFixed(2))}${rng('m', t('margins'), 10, 25, 1, v => v + 'mm')}
  </div>`;
  renderCheck();
}

/* ---------- checks & job match ---------- */
function strings(d) {
  const out = [], push = (v, s) => { if (has(v)) out.push([String(v), s]); };
  Object.entries(d.p).forEach(([k, v]) => k !== 'email' && k !== 'link' && k !== 'phone' && push(v, 'p'));
  d.order.filter(s => !d.hidden.includes(s)).forEach(s => {
    const v = isC(s) ? (d.cust?.[s]?.kind === 'exp' ? d.cust[s].items : d.cust?.[s]?.lines) || [] : d[s];
    if (typeof v === 'string') push(v, s); else v.forEach(x => typeof x === 'string' ? push(x, s) : Object.values(x).flat().forEach(y => push(y, s)));
  });
  return out;
}
const isJunk = x => !has(x.start) && !has(x.end) && !has(x.org) && !x.bullets.some(has);
function checks() {
  const c = T[ui.lang].ck, out = [], add = (lvl, msg, s, q) => out.push({ lvl, msg, s, q });
  const vis = s => !doc.hidden.includes(s);
  if (!has(doc.p.name)) add('bad', c.name, 'p');
  if (!has(doc.p.title)) add('warn', c.title, 'p');
  if (!has(doc.p.email) && !has(doc.p.phone)) add('bad', c.contact, 'p');
  if (doc._emailGuess && doc.p.email === doc._emailGuess) add('warn', c.emailGuess(doc._emailFrom, doc._emailGuess), 'p', doc.p.email);
  if (has(doc.p.email) && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(doc.p.email.trim())) add('bad', c.emailEn, 'p', doc.p.email.trim());
  if (vis('summary')) { const w = doc.summary.split(/\s+/).filter(Boolean).length; if (!w) add('warn', c.summary, 'summary'); else if (w > 90) add('warn', c.summaryLong, 'summary'); }
  if (!doc.exp.length && !doc.edu.length) add('bad', c.expEdu, 'exp');
  const junk = doc.exp.filter(isJunk);
  if (vis('exp') && junk.length) out.push({ lvl: 'bad', msg: `${junk.length} ${c.junk}: ${junk.slice(0, 3).map(x => x.role || x.org).join('، ')}…`, s: 'exp', q: junk.map(x => x.role || x.org).filter(has).join('\n'), fix: 'dropjunk', fixT: c.junkFix });
  if (vis('exp')) doc.exp.filter(x => !isJunk(x)).forEach(x => { const n = x.role || x.org || '…', miss = []; if (!has(x.role)) miss.push(c.role); if (!has(x.start) && !has(x.end)) miss.push(c.dates); if (!has(x.org)) miss.push(c.org); if (miss.length) add('warn', `${miss.join(c.and)}: ${n}`, 'exp', x.role || x.org); const lb = x.bullets.filter(b => b.split(/\s+/).length > 32).length; if (lb) add('warn', `${c.longB} (${lb}): ${n}`, 'exp', x.bullets.find(b => b.split(/\s+/).length > 32)); });
  if (vis('skills') && doc.skills.length < 3) add('warn', c.skills, 'skills');
  const foreign = doc.lang === 'en' ? AR_RE : null;
  const fs = foreign ? strings(doc).filter(([v]) => foreign.test(v)) : [];
  if (fs.length) add('bad', `${c.foreign} (${fs.length}): ${fs.slice(0, 3).map(([v]) => `«${v.slice(0, 30)}»`).join('، ')}`, fs[0][1], fs.map(([v]) => v).join('\n'));
  if (pages > 2) add('warn', c.pages, 'exp');
  // ATS: layouts and text that hiring systems misread.
  if (doc.template === 'modern') out.push({ lvl: 'warn', msg: c.atsCols, s: 'p', fix: 'atsclassic', fixT: c.atsColsFix });
  doc.order.filter(s => vis(s) && !isC(s) && has(doc.titles[s]) && Parse.norm(doc.titles[s].trim()) !== Parse.norm(L()[s] || '')).forEach(s => add('warn', `${c.atsTitle}: «${doc.titles[s]}»`, s, doc.titles[s]));
  const sym = strings(doc).find(([v]) => /[\p{Extended_Pictographic}\u2600-\u27BF\uE000-\uF8FF]/u.test(v));
  if (sym) add('warn', `${c.atsSym}: «${sym[0].slice(0, 30)}»`, sym[1], sym[0]);
  const stray = Object.entries(doc.p).find(([, v]) => /^[I|l¦]\s|\s[I|l¦]$|^[I|l¦]$/.test(String(v).trim()));
  if (stray) add('warn', `${c.atsStray}: «${stray[1]}»`, 'p', stray[1]);
  const long = [...doc.exp.flatMap(x => [x.role, x.org, x.loc, x.start, x.end].map(v => [v, 'exp'])), ...doc.edu.flatMap(x => [x.degree, x.org, x.grade, x.start, x.end].map(v => [v, 'edu']))].find(([v]) => has(v) && v.split(/\s+/).length > 12);
  if (long) add('warn', `${c.atsLong}: «${long[0].slice(0, 40)}…»`, long[1], long[0]);
  const score = Math.max(0, 100 - out.filter(x => x.lvl === 'bad').length * 15 - out.filter(x => x.lvl === 'warn').length * 5);
  return { out, score };
}
// The issues that change how a hiring system reads the CV (style tips left out).
function atsIssues() { const c = T[ui.lang].ck, skip = [c.summary, c.summaryLong, c.skills, c.pages, c.title]; return checks().out.filter(x => !skip.includes(x.msg) && !x.msg.startsWith(c.longB)); }
const issuesHTML = out => `<ul class="issues">${out.map(x => `<li class="${x.lvl}" data-act="goto" data-s="${x.s}" data-q="${esc(x.q || '')}"><small>${esc(SECNAME(x.s))}</small><span>${esc(x.msg)}</span>${x.fix ? `<button class="btn sm" data-act="${x.fix}">${esc(x.fixT)}</button>` : ''}</li>`).join('')}</ul>`;
// Finds what an issue is about on the page (by its text, else its section), scrolls to it and makes it glow.
function glow(s, q) {
  const pg = $('#sheets'), leaf = t => [...pg.querySelectorAll('*')].filter(e => e.textContent.includes(t) && ![...e.children].some(k => k.textContent.includes(t)));
  let els = (q || '').split('\n').filter(Boolean).flatMap(t => leaf(t.trim()).slice(0, 1)).map(e => e.closest('.it, li, p, h1') || e);
  if (!els.length) els = [pg.querySelector(`section[data-s="${s}"]`) || pg.querySelector('.page')].filter(Boolean);
  if (!els.length) return;
  els[0].scrollIntoView({ block: 'center', behavior: 'smooth' });
  const keys = els.map(e => [e.querySelector('[data-f]')?.dataset.f || e.dataset.f, e.dataset.s]);
  setTimeout(() => keys.forEach(([f, sec]) => { const e = f ? $(`#sheets [data-f="${f}"]`)?.closest('.it, li, p, h1') || $(`#sheets [data-f="${f}"]`) : $(`#sheets section[data-s="${sec}"]`) || $('#sheets .page'); if (!e) return; e.classList.remove('glow'); void e.offsetWidth; e.classList.add('glow'); setTimeout(() => e.classList.remove('glow'), 3200); }), 450);
}
function scanCV() {
  const cv = $('#canvas'); if (innerWidth <= 760 && ui.view !== 'preview') { ui.view = 'preview'; applyUI(); layout(); }
  // One sweep from the top of the first page to the bottom of the last, with the view following the line.
  const all = $$('#sheets .page'), a = all[0].getBoundingClientRect(), b = all[all.length - 1].getBoundingClientRect(), c = cv.getBoundingClientRect();
  const top = a.top - c.top + cv.scrollTop, H = b.bottom - a.top, D = Math.min(6000, Math.max(2800, H / a.height * 2000)), line = $('.scanline'), t0 = performance.now();
  Object.entries({ sl: a.left - c.left + cv.scrollLeft, sw: a.width, st: top }).forEach(([k, v]) => cv.style.setProperty('--' + k, v + 'px'));
  cv.classList.add('scanning'); $('#scanFab').disabled = true;
  const step = now => {
    const p = Math.min(1, (now - t0) / D), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2, y = e * H;
    line.style.transform = `translateY(${y}px)`; cv.scrollTop = top + y - cv.clientHeight / 2;
    if (p < 1) return requestAnimationFrame(step);
    cv.classList.remove('scanning'); line.style.transform = ''; $('#scanFab').disabled = false; cv.scrollTop = 0; showCheck();
  };
  requestAnimationFrame(step);
}
function showCheck() {
  modal(t('check'), `<div id="checkBox"></div><div class="sh">${t('job')}</div><textarea id="jobText" dir="auto" rows="4" placeholder="${esc(t('jobPh'))}">${esc(ui.job)}</textarea><div id="jobBox"></div><button class="btn ghost" data-act="atsview">${ic('file')}${T[ui.lang].ck.atsView}</button>`).querySelector('.dlg').classList.add('chk');
  renderCheck();
}
const SECNAME = s => s === 'p' ? t('personal') : secTitle(s);
function renderCheck() {
  const empty = !strings(doc).length && !has(doc.p.email) && !has(doc.p.phone);
  $$('[data-act=check]').forEach(b => b.hidden = empty); if (empty) { if ($('#checkBox')) closeModal(); return; }
  const { out, score } = checks();
  const badge = $('#scoreBadge'); if (badge) { badge.textContent = score; badge.className = 'badge ' + (score >= 85 ? 'good' : score >= 60 ? 'mid' : 'low'); }
  const box = $('#checkBox'); if (!box) return;
  box.innerHTML = `<div class="score big"><div class="ring" style="--p:${score}"><b>${score}</b></div><b>${score >= 85 ? t('scoreGood') : score >= 60 ? t('scoreMid') : t('scoreLow')}</b><p>${t('checkHint')}</p></div>${out.length ? issuesHTML(out) : `<ul class="issues"><li class="ok"><span>${t('allGood')}</span></li></ul>`}`;
  const ab = $('.dlg [data-act=atsview]'); if (ab) { const n = atsIssues().length; ab.innerHTML = `${ic('file')}${T[ui.lang].ck.atsView}<span class="atsv ${n ? 'warn' : 'ok'}">${n ? '⚠ ' + n : '✓'}</span>`; }
  '';
  renderJob();
}
const STOP = new Set(('need needed seeking front end the and for with you your our are will have has this that from into able ability work working team teams strong good great excellent knowledge experience years year plus nice must should required requirements preferred candidate candidates role position job hiring looking join company apply including skills skill responsibilities qualifications degree using use etc about who what such other least well more new based field related relevant understanding opportunity minimum bachelor description full time part remote salary benefits environment ideal also can all any per within across help build develop developer engineer support provide ensure manage we us is in on of to a an or as at by be it its they their them who if not but than then there these those will would' +
  ' amman jordan irbid zarqa aqaba dubai riyadh communication ضمن خلال حول جميع لديه لديها في من على الى إلى عن مع او أو هذا هذه التي الذي الذين ان أن كان يكون لدى لدي خبرة سنوات سنة عمل فريق مهارات القدرة قدرة ممتاز ممتازة جيد جيدة متطلبات مطلوب نبحث انضمام شركة وظيفة المرشح مرشح يفضل يجب معرفة إجادة اجادة يتقن إتقان اتقان عمان الأردن الاردن العمل الفريق المهارات الشركة الوظيفة المعرفة الخبرة').split(' ').map(Parse.norm));
const SYN = Object.fromEntries('js javascript|ts typescript|reactjs react|react.js react|nodejs node|node.js node|vuejs vue|vue.js vue|py python|ml machine|ai ذكاء|k8s kubernetes|postgres postgresql|mssql sql|ms excel|جافاسكربت javascript|بايثون python|اكسل excel|رياكت react|جافا java'.split('|').map(x => x.split(' ')));
function renderJob() {
  const box = $('#jobBox'); if (!box) return;
  const job = ui.job.trim(); if (!job) { box.innerHTML = ''; return; }
  const key = w => { let k = Parse.norm(w.replace(/\p{M}/gu, '')).replace(/[.]+$/, ''); k = SYN[k] || k; if (/^و\S{3,}/.test(k) && STOP.has(k.slice(1))) k = k.slice(1); return k; };
  const stem = k => /^[a-z0-9+#.]+$/.test(k) ? k : k.replace(/^(?:وال|بال|لل|فال|ال|و)(?=\S{3})/, '').replace(/(?:ات|ين|ون|يه|ه)$/, '').replace(/(?<=\S{3})ي$/, '');
  const cvW = new Set(strings(doc).flatMap(([v]) => v.match(/[\p{L}\p{M}\p{N}+#.]+/gu) || []).map(w => stem(key(w))));
  const seen = new Map();
  for (const w of job.match(/[\p{L}\p{M}\p{N}+#.]+/gu) || []) {
    const k = key(w); if (STOP.has(k) || STOP.has(k.replace(/^ال/, '')) || /^\d/.test(k) || (k.length < 3 && !/[+#]/.test(k) && !/^[A-Z]{2}$/.test(w))) continue;
    const e = seen.get(k) || { w: w.replace(/\.+$/, ''), n: 0 }; e.n++; seen.set(k, e);
  }
  const top = [...seen.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 24);
  const hit = top.filter(([k]) => cvW.has(stem(k)));
  const pct = top.length ? Math.round(hit.length / top.length * 100) : 0;
  const jobAr = (job.match(/\p{Script=Arabic}/gu) || []).length > (job.match(/[A-Za-z]/g) || []).length;
  const ck = T[ui.lang].ck, lang = jobAr === (doc.lang === 'ar') ? '' : `<p class="note warn" style="margin:8px 0">${esc(jobAr ? ck.atsLangAr : ck.atsLang)} <button class="btn sm" data-act="translate">${t('translate')}</button></p>`;
  box.innerHTML = `${lang}<p style="margin:8px 0 2px;font-weight:600">${pct}% ${t('jobScore')}</p><div class="kw">${top.map(([k, e]) => `<span class="${hit.some(h => h[0] === k) ? 'hit' : ''}">${esc(e.w)}</span>`).join('')}</div>`;
}

/* ---------- shell ---------- */
function applyUI() {
  const L2 = ui.lang;
  document.documentElement.lang = L2; document.documentElement.dir = L2 === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = ui.theme;
  $('#themeIcon').setAttribute('href', ui.theme === 'dark' ? '#i-sun' : '#i-moon');
  $('#uiLangBtn').textContent = L2 === 'ar' ? 'EN' : 'ع';
  $$('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  $$('[data-tip-t]').forEach(el => { el.dataset.tip = t(el.dataset.tipT); el.setAttribute('aria-label', t(el.dataset.tipT)); });
  $('#docName').placeholder = t('untitled');
  document.title = (L2 === 'ar' ? 'بصمة' : 'Basma') + (doc.name ? ' — ' + doc.name : '');
  document.body.dataset.view = ui.view;
  document.body.classList.toggle('design-open', !!ui.design); document.body.classList.toggle('left-closed', ui.left === false);
  $$('[data-act=pleft]').forEach(b => b.classList.toggle('on', ui.left !== false)); $$('.top [data-act=design]').forEach(b => b.classList.toggle('on', !!ui.design));
  $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === ui.view));
}
function renderAll() {
  $('#docName').value = doc.name;
  $$('#cvLang button').forEach(b => b.classList.toggle('on', b.dataset.l === doc.lang));
  applyUI(); renderLeft(); renderRight(); renderPage();
}
let pageT;
const schedulePage = () => { cancelAnimationFrame(pageT); pageT = requestAnimationFrame(() => { renderPage(); refreshCheck(); }); };
const refreshCheck = () => { clearTimeout(checkT); checkT = setTimeout(renderCheck, 250); };
function openDoc(id) { store.cur = id; doc = store.docs[id]; doc.cust ||= {}; unused = []; ui.open = 'p'; persist(); renderAll(); }
function showIntake() {
  const m = modal(t('writeTitle'), `<p style="margin:0;color:var(--mut)">${t('writeHint')}</p><textarea id="intakeText" dir="auto" rows="11" placeholder="${esc(t('writePh'))}">${esc(ui.draft || '')}</textarea><p style="margin:0;font-size:12px;color:var(--mut)">${ic('check')} ${t('privacy')}</p>`,
    `<button class="btn ghost" data-act="sample">${ic('file')}${t('sampleBtn')}</button><button class="btn" data-act="upload">${ic('upload')}${t('uploadCv')}</button><button class="btn pri" data-act="build">${ic('spark')}${t('build')}</button>`);
  m.querySelector('.dlg').classList.add('wide', 'intk'); setTimeout(() => $('#intakeText')?.focus(), 30);
}
function newDoc(lang = ui.lang) { const d = blank(lang); store.docs[d.id] = d; openDoc(d.id); return d; }
function openSec(s, scroll = true) {
  ui.open = s; saveUI(); renderLeft();
  if (scroll) $(`[data-acc="${s}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ---------- building from text / files ---------- */
async function buildFrom(text, forceNew) {
  if (!text.trim()) return toast(t('emptyWrite'));
  let target = doc;
  if (forceNew) target = null;
  else if (!isEmpty(doc)) {
    const a = await ask(t('replaceT'), t('replaceQ'), [['cancel', t('cancel')], ['new', t('separate')], ['replace', t('replace')]]);
    if (!a || a === 'cancel') return;
    if (a === 'new') target = null;
  }
  const keep = target ? { id: target.id, template: target.template, accent: target.accent, font: target.font, fs: target.fs, lh: target.lh, m: target.m } : {};
  const r = Parse.parse(text, Object.assign(blank(ui.lang), keep));
  const em = /^([^@\s]+)@(.+)$/.exec(r.doc.p.email || ''); if (em && AR_RE.test(em[1])) { const l = em[1].split(/([._-])/).map(w => /[._-]/.test(w) ? w : mailWord(w)).join('').toLowerCase().replace(/[^a-z0-9._-]/g, ''); if (l) { r.doc.p.email = l + '@' + em[2]; r.doc._emailGuess = r.doc.p.email; r.doc._emailFrom = em[0]; } }
  r.doc._autoName = r.doc.name; store.docs[r.doc.id] = r.doc; store.cur = r.doc.id; doc = r.doc; unused = r.unused;
  ui.open = 'p'; ui.draft = ''; saveUI(); persist(); renderAll(); toast(r.doc._emailGuess ? t('emailGuess')(r.doc._emailFrom, r.doc._emailGuess) : t('built'), r.doc._emailGuess ? 8000 : undefined);
  if (innerWidth <= 760) { ui.view = 'preview'; applyUI(); layout(); }
}
async function docxText(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw 0;
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (name !== 'word/document.xml') continue;
    const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
    let data = u8.subarray(start, start + size);
    if (method === 8) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    const xml = new TextDecoder().decode(data);
    return xml.replace(/<w:tab\/>/g, '\t').replace(/<w:br[^>]*\/>|<\/w:p>/g, '\n').replace(/<[^>]+>/g, '')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  }
  throw 0;
}
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/';
async function pdfText(buf) {
  let lib;
  try { lib = await import(PDFJS + 'pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; } catch { throw 'net'; }
  const pdf = await lib.getDocument({ data: buf, isEvalSupported: false }).promise;
  let out = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const items = (await (await pdf.getPage(i)).getTextContent()).items;
    let y = null;
    for (const it of items) {
      const iy = Math.round(it.transform[5]);
      if (y !== null && Math.abs(iy - y) > 2 && !out.endsWith('\n')) out += '\n';
      out += it.str + (it.hasEOL ? '\n' : ''); y = iy;
    }
    out += '\n';
  }
  return out;
}
async function handleFile(f) {
  const n = f.name.toLowerCase();
  toast(t('reading'), 6000);
  let text;
  try {
    if (n.endsWith('.docx')) text = await docxText(await f.arrayBuffer());
    else if (n.endsWith('.pdf')) text = await pdfText(await f.arrayBuffer());
    else if (n.endsWith('.txt') || n.endsWith('.md') || f.type.startsWith('text/')) text = await f.text();
    else throw 0;
  } catch (e) { return toast(e === 'net' ? t('pdfNet') : t('fileFail'), 6000); }
  if (!text.replace(/\s/g, '')) return toast(t('noText'), 6000);
  closeModal();
  await buildFrom(text, !isEmpty(doc));
}

/* ---------- library & backup ---------- */
function libHTML() {
  const docs = Object.values(store.docs).sort((a, b) => b.updated - a.updated);
  const fmt = new Intl.DateTimeFormat(ui.lang === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  return `<div class="lib">${docs.map(d => `<div class="lr${d.id === doc.id ? ' cur' : ''}"><div><b>${esc(d.name || t('untitled'))}${d.imported ? `<span class="tag">${t('imported')}</span>` : ''}</b><small>${d.lang === 'ar' ? 'العربية' : 'English'} · <bdi>${fmt.format(d.updated)}</bdi></small></div>
    <button class="btn sm" data-act="lopen" data-id="${d.id}">${t('open')}</button><button class="ib sm" data-act="ldel" data-id="${d.id}" title="${t('del')}">${ic('trash')}</button></div>`).join('')}</div><p class="libp">${ic('check')} ${t('libPriv')}</p>`;
}
function showLib() {
  modal(t('library'), libHTML(), `<button class="btn danger" data-act="wipe">${ic('trash')}${t('wipe')}</button><button class="btn pri" data-act="new">${ic('plus')}${t('newCv')}</button>`).classList.add('libm');
}
function download(name, blob) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------- translation (browser-local only) ---------- */
const TERMS = [['عمان', "Amman"], ['عمّان', "Amman"], ['الزرقاء', "Zarqa"], ['اربد', "Irbid"], ['إربد', "Irbid"], ['السلط', "Salt"], ['العقبة', "Aqaba"], ['مادبا', "Madaba"], ['جرش', "Jerash"], ['عجلون', "Ajloun"], ['الكرك', "Karak"], ['معان', "Ma'an"], ['الطفيلة', "Tafilah"], ['المفرق', "Mafraq"], ['الرصيفة', "Russeifa"], ['الرمثا', "Ramtha"], ['الزرقاء الجديدة', "New Zarqa"], ['الأردن', "Jordan"], ['الاردن', "Jordan"], ['إدارة سوشال ميديا', "Social Media Specialist"], ['سوشال ميديا', "Social Media"], ['سوشيال ميديا', "Social Media"], ['تصوير', "Photography"], ['تصميم جرافيك', "Graphic Design"], ['محاسبة', "Accounting"], ['حتى الآن', 'Present'], ['اللغة الأم', 'Native'], ['ممتاز', 'Fluent'], ['جيد جدًا', 'Very good'], ['جيد', 'Good'], ['متوسط', 'Intermediate'], ['مبتدئ', 'Basic'], ['العربية', 'Arabic'], ['الإنجليزية', 'English'], ['الفرنسية', 'French'], ['الألمانية', 'German'], ['التركية', 'Turkish'], ['الإسبانية', 'Spanish'],
  ['يناير', 'January'], ['فبراير', 'February'], ['مارس', 'March'], ['أبريل', 'April'], ['مايو', 'May'], ['يونيو', 'June'], ['يوليو', 'July'], ['أغسطس', 'August'], ['سبتمبر', 'September'], ['أكتوبر', 'October'], ['نوفمبر', 'November'], ['ديسمبر', 'December']];
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r('timeout'), ms))]);
// Fallback for browsers without the built-in Translator: Google, then MyMemory (asked first).
async function onlineTr(q, sl, tl) {
  try {
    const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${sl}&tl=${tl}&q=${encodeURIComponent(q)}`);
    if (r.ok) { const j = await r.json(); const out = j[0].map(x => x[0]).join(''); if (out) return out; }
  } catch {}
  const r = await fetch(`https://api.mymemory.translated.net/get?langpair=${sl}|${tl}&q=${encodeURIComponent(q)}`);
  const j = await r.json(); if (j.responseStatus != 200) throw 'fail';
  return j.responseData.translatedText;
}
// Arabic names are spelled out in Latin letters, never translated by meaning.
const NAMES = Object.fromEntries(('دعنا Daana|باسمه Basma|بسمه Basma|تامر Tamer|جود Jood|سلمى Salma|سلمي Salma|خليل Khalil|ربى Ruba|لينا Lina|رنا Rana|هبه Hiba|اسيل Aseel|محمد Mohammad|احمد Ahmad|محمود Mahmoud|علي Ali|عمر Omar|خالد Khaled|يوسف Yousef|ابراهيم Ibrahim|عبدالله Abdullah|عبدالرحمن Abdulrahman|حسن Hasan|حسين Hussein|مصطفى Mustafa|سعيد Saeed|سامي Sami|ساره Sarah|فاطمه Fatima|مريم Mariam|نور Noor|رنا Rana|روان Rawan|ليلى Layla|هند Hind|زيد Zaid|ياسر Yaser|طارق Tareq|فادي Fadi|رامي Rami|هاني Hani|وليد Waleed|ماهر Maher|انس Anas|معاذ Moath|بلال Bilal|حمزه Hamzeh|عمار Ammar|سلمى Salma|دانا Dana|لينا Lina|ايه Aya|هبه Heba|رهف Rahaf|شهد Shahad|جود Joud|تالا Tala|ريم Reem|منى Mona|سلطان Sultan|فيصل Faisal|ناصر Nasser|صالح Saleh|جمال Jamal|كريم Kareem|عادل Adel|مالك Malek|دعنا Daana|ابو Abu|بن Bin|بنت Bint|عيسى Issa|موسى Mousa|سليمان Suleiman|راشد Rashed|سالم Salem|عثمان Othman|زياد Ziad|نادر Nader|بشار Bashar|غيث Ghaith|ليث Laith|قيس Qais|اسامه Osama|حمد Hamad|سيف Saif|يزن Yazan|يزيد Yazeed|محمد Mohammad|امل Amal|اسراء Israa|الاء Alaa|دعاء Duaa|رغد Raghad|ديما Dima|لما Lama|جنى Jana|هيا Haya|بيان Bayan|سجى Saja|عبير Abeer|نسرين Nisreen|خديجه Khadija|عائشه Aisha|زينب Zainab').split('|').map(x => x.split(' ')));
const LAT = { ا: 'a', أ: 'a', إ: 'i', آ: 'aa', ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'th', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', ة: 'a', و: 'o', ي: 'i', ى: 'a', ء: '', ئ: 'e', ؤ: 'o' };
const VOW = new Set(['ا', 'أ', 'إ', 'آ', 'ع', 'و', 'ي', 'ى', 'ة', 'ء']);
// Arabic email names: known names first (also when glued, e.g. «احمدعلي» -> ahmadali), then letter by letter.
function mailWord(w) {
  const k = x => x.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
  if (NAMES[k(w)]) return NAMES[k(w)];
  for (let i = w.length - 2; i >= 2; i--) if (NAMES[k(w.slice(0, i))]) return NAMES[k(w.slice(0, i))] + mailWord(w.slice(i));
  return translit(w);
}
function translit(name) {
  const key = w => w.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى$/, 'ى');
  const word = w => {
    if (NAMES[key(w)]) return NAMES[key(w)];
    if (/^عبد(?=\S)/.test(w)) return 'Abdul' + word(w.slice(3).replace(/^ال/, '')).toLowerCase();
    let pre = ''; if (/^ال\S{2,}/.test(w)) { pre = 'Al-'; w = w.slice(2); if (NAMES[key(w)]) return pre + NAMES[key(w)]; }
    const ch = [...w]; let out = '';
    ch.forEach((c, i) => {
      const n = ch[i + 1];
      if (c === 'و') out += i === 0 ? 'w' : VOW.has(ch[i - 1]) ? 'w' : 'ou';
      else if (c === 'ي') out += i === 0 ? 'y' : n && VOW.has(n) ? 'y' : 'i';
      else out += LAT[c] ?? c;
      if (!VOW.has(c) && n && (!VOW.has(n) || n === 'ع') && n !== 'ة' && i < ch.length - 1) out += 'a';
    });
    out = out.replace(/aaa+/g, 'aa').replace(/^a(?=a)/, '');
    return pre + out.charAt(0).toUpperCase() + out.slice(1);
  };
  return name.trim().split(/\s+/).map(w => AR_RE.test(w) ? word(w) : w).join(' ');
}
// «عمان» (Amman) is often translated as Oman; keep Oman only when the source says «سلطنة عمان».
const fixPlaces = (src, out) => /عم[اّ]?ان/.test(src) && !/سلطن[ةه]\s+عمان/.test(src) ? out.replace(/\bOman\b/g, 'Amman').replace(/عُمان/g, 'عمّان') : out;
async function translateDoc() {
  const from = doc.lang, to = from === 'ar' ? 'en' : 'ar';
  const copy = JSON.parse(JSON.stringify(doc)); Object.assign(copy, { id: uid(), lang: to, titles: {}, imported: false, name: (doc.name || doc.p.name || t('untitled')).replace(/\s*\((?:English|عربي)\)/g, '').trim() + (to === 'en' ? ' (English)' : ' (عربي)') });
  const term = v => { const m = TERMS.find(p => p[from === 'ar' ? 0 : 1] === v.trim()); return m ? m[from === 'ar' ? 1 : 0] : null; };
  const paths = [];
  const KEEP = /^(?:p\.(?:email|phone|link|age)|(?:exp|edu)\.\d+\.(?:start|end))$/; // names, places and Arabic skills get translated; Latin proper nouns stay
  const ROLE = /\b(?:developer|engineer|designer|manager|architect|analyst|intern|accountant|specialist|consultant|assistant|teacher|officer|coordinator|director|lead|senior|junior|student|executive|representative|technician|administrator|supervisor)\b/i;
  const proper = v => /^(?:[A-Z0-9][\w&.'’()+#-]*\s*){1,4}$/.test(v.trim()) && !ROLE.test(v);
  const walk = (o, base) => Object.entries(o).forEach(([k, v]) => { const p = base ? base + '.' + k : k; if (typeof v === 'string') { if (has(v)) paths.push(p); } else if (v && typeof v === 'object') walk(v, p); });
  walk({ p: copy.p, summary: copy.summary, exp: copy.exp, edu: copy.edu, projects: copy.projects, skills: copy.skills, certs: copy.certs, courses: copy.courses, langs: copy.langs, hobbies: copy.hobbies }, '');
  paths.forEach(p => { const v = getP(copy, p), m = term(v); if (m) setP(copy, p, m); });
  if (from === 'ar' && has(copy.p.name)) copy.p.name = translit(copy.p.name);
  paths.splice(0, paths.length, ...paths.filter(p => p === 'p.name' || (!KEEP.test(p) && !proper(getP(copy, p)))));
  const srcRe = from === 'ar' ? AR_RE : /[A-Za-z]{3}/;
  const todo = paths.filter(p => srcRe.test(getP(copy, p)) && !/^(?:p\.(?:email|phone|link))$/.test(p));
  let msg = t('trDone'), cancelled = false;
  const m = modal(t('trTitle'), `<p id="trMsg" style="margin:0">${t('trWork')}</p><div class="prog"><i></i></div>`, `<button class="btn" data-act="mclose">${t('cancel')}</button>`);
  m.querySelector('[data-act=mclose]').addEventListener('click', () => cancelled = true);
  try {
    const st = 'Translator' in self ? await withTimeout(Translator.availability({ sourceLanguage: from, targetLanguage: to }), 5000).catch(() => 'unavailable') : 'unavailable';
    // Online first (better quality, asked each time); built-in local translator when offline or declined.
    if (navigator.onLine) {
      closeModal();
      if (await ask(t('onT'), t('onQ'), [['cancel', t(st === 'unavailable' ? 'cancel' : 'onLocal')], ['ok', t('onYes')]]) === 'ok') {
        modal(t('trTitle'), `<p id="trMsg" style="margin:0">${t('onWork')}</p><div class="prog"><i></i></div>`, `<button class="btn" data-act="mclose">${t('cancel')}</button>`).querySelector('[data-act=mclose]').addEventListener('click', () => cancelled = true);
        let i = 0, ok = true; const run = async () => { while (ok && i < todo.length) { if (cancelled) return; const p = todo[i++]; try { { const src = getP(copy, p); setP(copy, p, fixPlaces(src, await withTimeout(onlineTr(src, from, to), 15000))); } } catch { ok = false; } } };
        await Promise.all([run(), run(), run(), run()]);
        if (cancelled) throw 'cancel';
        if (ok) throw 'done';
        if (st === 'unavailable') throw 'online';
        $('#trMsg').textContent = t('trWork');
      } else if (st === 'unavailable') return;
      else modal(t('trTitle'), `<p id="trMsg" style="margin:0">${t('trWork')}</p><div class="prog"><i></i></div>`, `<button class="btn" data-act="mclose">${t('cancel')}</button>`).querySelector('[data-act=mclose]').addEventListener('click', () => cancelled = true);
    }
    if (st === 'unavailable') throw 'noapi';
    if (st !== 'available') $('#trMsg').textContent = t('trDl');
    const tr = await withTimeout(Translator.create({ sourceLanguage: from, targetLanguage: to }), 45000);
    $('#trMsg').textContent = t('trWork');
    for (const p of todo) { if (cancelled) throw 'cancel'; { const src = getP(copy, p); setP(copy, p, fixPlaces(src, await withTimeout(tr.translate(src), 15000))); } }
  } catch (e) {
    if (e === 'cancel') return;
    if (e === 'online') { closeModal(); toast(t('onFail'), 7000); return; }
    if (e !== 'done') msg = e === 'noapi' ? t('trNo') : t('trTimeout');
  }
  if (cancelled) return;
  closeModal();
  store.docs[copy.id] = copy; openDoc(copy.id);
  const left = to === 'en' ? strings(copy).filter(([v]) => AR_RE.test(v)).length : 0;
  toast(msg + (left && msg === t('trDone') ? ' ' + t('trLeft')(left) : ''), 7000);
}
async function switchCvLang(l) {
  if (l === doc.lang) return;
  const txt = strings(doc).map(x => x[0]).join(' ');
  const foreign = l === 'en' ? AR_RE.test(txt) : /[A-Za-z]{4}/.test(txt.replace(/[A-Za-z0-9.+#-]*(?:[A-Z]|\d)[A-Za-z0-9.+#-]*/g, ''));
  if (foreign && !isEmpty(doc)) {
    const a = await ask(t('langSwitchT'), t('langSwitchQ'), [['cancel', t('cancel')], ['labels', t('onlyLabels')], ['tr', t('trCopy')]]);
    if (a === 'tr') return translateDoc();
    if (a !== 'labels') return;
  }
  doc.lang = l; doc.titles = {}; persist(); renderAll();
}

/* ---------- events ---------- */
const ACT = {
  new: () => { closeModal(); newDoc(); ui.view = 'content'; applyUI(); showIntake(); },
  lib: showLib,
  design: () => { ui.design = !ui.design; saveUI(); applyUI(); layout(); },
  upload: () => $('#fileIn').click(),
  theme: () => { ui.theme = ui.theme === 'dark' ? 'light' : 'dark'; saveUI(); applyUI(); },
  uilang: () => { ui.lang = ui.lang === 'ar' ? 'en' : 'ar'; saveUI(); renderAll(); },
  build: () => { const v = $('#intakeText').value; closeModal(); buildFrom(v); },
  intake: showIntake,
  pleft: () => { ui.left = ui.left === false; saveUI(); applyUI(); layout(); },
  'unused-add': () => { doc.summary = [doc.summary, ...unused].filter(Boolean).join(' '); unused = []; persist(); renderLeft(); schedulePage(); },
  'unused-x': () => { unused = []; renderLeft(); },
  acc: (el, e) => { if (e.target.closest('.ib')) return; openSec(ui.open === el.dataset.s ? '' : el.dataset.s, false); },
  hide: el => { const s = el.dataset.s, h = doc.hidden; h.includes(s) ? h.splice(h.indexOf(s), 1) : h.push(s); persist(); renderLeft(); schedulePage(); },
  sadd: () => {
    const built = SECS.map(k => `<button class="dlo sm" data-act="spick" data-v="${k}"><b>${esc(secTitle(k))}</b><small>${doc.hidden.includes(k) ? t('hiddenNow') : arr(k)?.length || has(doc[k]) ? t('hasItems') : t('emptyNow')}</small></button>`).join('');
    const extra = Object.entries(EXTRA[doc.lang]).map(([k, v]) => `<button class="dlo sm" data-act="spick" data-v="${k}"><b>${esc(v[0])}</b><small>${esc(v[1])}</small></button>`).join('');
    modal(t('addSec'), `<div class="sh">${t('secReady')}</div><div class="dlopts three">${built}</div><div class="sh">${t('secNew')}</div><div class="dlopts three">${extra}</div>`).querySelector('.dlg').classList.add('wide');
  },
  spick: el => {
    closeModal(); const k = el.dataset.v;
    if (SECS.includes(k)) { doc.hidden = doc.hidden.filter(x => x !== k); if (NEW[k] && !doc[k].length) doc[k].push(NEW[k]()); persist(); openSec(k); schedulePage(); return; }
    const id = 'c_' + uid(), [title, , kind] = EXTRA[doc.lang][k];
    doc.cust[id] = kind === 'exp' ? { kind, items: [NEW.exp()] } : { kind: 'lines', lines: [] };
    if (k !== 'custom') doc.titles[id] = title;
    doc.order.push(id); persist(); openSec(id); schedulePage(); if (k === 'custom') $(`[data-acc="${id}"] input`)?.select();
  },
  sdel: el => { const s = el.dataset.s; doc.order = doc.order.filter(x => x !== s); delete doc.cust[s]; delete doc.titles[s]; persist(); renderLeft(); schedulePage(); },
  check: scanCV,
  atsclassic: (el, e) => { e && e.stopPropagation(); doc.template = 'classic'; persist(); renderRight(); renderPage(); setTimeout(renderCheck, 50); },
  atsview: () => { const txt = [...$$('#sheets .page')].map(p => p.innerText.replace(/\n{3,}/g, '\n\n').trim()).join('\n\n'); const ck = T[ui.lang].ck;
    const iss = atsIssues();
    modal(ck.atsViewT, `<p class="note ${iss.length ? 'warn' : 'ok'}" style="margin:0;font-weight:600">${iss.length ? '⚠ ' + esc(ck.atsBad(iss.length)) : '✓ ' + esc(ck.atsOk)}</p>${iss.length ? issuesHTML(iss) : ''}<p style="margin:0;color:var(--mut)">${esc(ck.atsViewHint)}</p><div style="max-height:55vh;overflow:auto;padding:12px;border:1px solid var(--line);border-radius:8px;background:var(--field);font-size:12.5px;line-height:1.6;text-align:${doc.lang === 'ar' ? 'right' : 'left'}">${txt.split('\n').map(l => `<div dir="auto">${esc(l) || '&nbsp;'}</div>`).join('')}</div>`).querySelector('.dlg').classList.add('wide'); },
  dropjunk: (el, e) => { e && e.stopPropagation(); doc.exp = doc.exp.filter(x => !isJunk(x)); persist(); renderLeft(); schedulePage(); renderCheck(); },
  docx: () => { closeModal(); exportDocx(); },
  print: () => { closeModal(); printPdf(); },
  sup: el => moveSec(el.dataset.s, -1), sdown: el => moveSec(el.dataset.s, 1),
  iadd: el => { const s = el.dataset.s; arr(s).push((NEW[s] || NEW.exp)()); persist(); renderLeft(); schedulePage(); const items = $$(`[data-acc="${s}"] .item`); items[items.length - 1]?.querySelector('input')?.focus(); },
  idel: el => { arr(el.dataset.s).splice(+el.dataset.i, 1); persist(); renderLeft(); schedulePage(); },
  iup: el => moveItem(el.dataset.s, +el.dataset.i, -1), idown: el => moveItem(el.dataset.s, +el.dataset.i, 1),
  tagdel: el => { doc[el.dataset.s].splice(+el.dataset.i, 1); persist(); renderLeft(); schedulePage(); },
  tpl: el => { doc.template = el.dataset.v; persist(); renderRight(); renderPage(); },
  color: el => { doc.accent = el.dataset.v; persist(); renderRight(); renderPage(); },
  zin: () => { ui.zoom = Math.min(3, ui.zoom + .1); saveUI(); layout(); },
  zout: () => { ui.zoom = Math.max(.4, ui.zoom - .1); saveUI(); layout(); },
  fit: () => { ui.zoom = 1; saveUI(); layout(); },
  cvlang: el => switchCvLang(el.dataset.l),
  translate: () => translateDoc(),
  pdf: () => modal(t('dlT'), `<div class="dlopts"><button class="dlo" data-act="print">${ic('file')}<b>PDF</b><small>${t('dlPdf')}</small></button><button class="dlo" data-act="docx">${ic('edit')}<b>Word</b><small>${t('dlWord')}</small></button></div>`),
  pdfOld: () => { const tt = document.title; document.title = (doc.name || doc.p.name || 'CV').replace(/[\\/:*?"<>|]/g, ''); $$('#sheets [data-f]').forEach(e => e.blur()); window.print(); document.title = tt; },
  goto: el => { closeModal(); if (innerWidth <= 760) ui.view = 'preview'; else { if (ui.left === false) ui.left = true; openSec(el.dataset.s, false); } applyUI(); layout(); setTimeout(() => glow(el.dataset.s, el.dataset.q), 60); },
  sample: () => { const ta = $('#intakeText'), L = t('samples'), i = ((+ta.dataset.ex || 0) % L.length); ta.dataset.ex = i + 1; ta.placeholder = (ui.lang === 'ar' ? 'مثال: ' : 'Example: ') + L[i]; ta.focus(); },
  mclose: closeModal,
  lopen: el => { closeModal(); openDoc(el.dataset.id); },
  ldel: el => {
    if (!el.classList.contains('sure')) { el.classList.add('sure'); el.innerHTML = `<b style="font-size:11px">${t('sure')}</b>`; el.style.width = 'auto'; el.style.padding = '0 8px'; return; }
    const id = el.dataset.id; delete store.docs[id];
    if (id === doc.id) { const rest = Object.values(store.docs).sort((a, b) => b.updated - a.updated)[0]; rest ? openDoc(rest.id) : newDoc(); }
    persist(); showLib();
  },
  wipe: async () => {
    if (await ask(t('wipeT'), t('wipeQ'), [['cancel', t('cancel')], ['ok', t('wipeYes')]]) !== 'ok') return;
    clearTimeout(saveT); localStorage.removeItem(KEY); localStorage.removeItem(UIKEY); location.reload();
  },
};
function printPdf() { const tt = document.title; document.title = fileName(); $$('#sheets [data-f]').forEach(e => e.blur()); window.print(); document.title = tt; }
const fileName = () => (doc.name || doc.p.name || 'CV').replace(/[\\/:*?"<>|]/g, '').trim() || 'CV';
/* Minimal .docx writer (stored zip, no library). */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = ~0; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
function zip(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), crc = CRC(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    parts.push(h, n, d); cd.push(c, n); off += 30 + n.length + d.length;
  }
  const size = cd.reduce((a, x) => a + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, e]);
}
function exportDocx() {
  const rtl = doc.lang === 'ar', acc = doc.accent.replace('#', ''), sz = Math.round(doc.fs * 2), X = v => esc(v);
  const run = (v, o = {}) => `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/>${o.b ? '<w:b/><w:bCs/>' : ''}${o.c ? `<w:color w:val="${o.c}"/>` : ''}<w:sz w:val="${o.sz || sz}"/><w:szCs w:val="${o.sz || sz}"/>${rtl ? '<w:rtl/>' : ''}</w:rPr><w:t xml:space="preserve">${X(v)}</w:t></w:r>`;
  const para = (runs, o = {}) => `<w:p><w:pPr>${rtl ? '<w:bidi/>' : ''}${o.border ? `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="${acc}"/></w:pBdr>` : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after ?? 60}"/>${o.ind ? '<w:ind w:start="360" w:hanging="200"/>' : ''}${o.center ? '<w:jc w:val="center"/>' : ''}</w:pPr>${runs}</w:p>`;
  const out = [], L2 = L(), dt = x => [x.start, x.end].filter(has).join(' – '), rels = [];
  const link = (v, u) => { const id = 'rId' + (rels.length + 10); rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${X(u)}" TargetMode="External"/>`); return `<w:hyperlink r:id="${id}">${run(v, { c: acc, sz: sz - 2 }).replace('<w:rPr>', '<w:rPr><w:u w:val="single"/>')}</w:hyperlink>`; };
  out.push(para(run(doc.p.name, { b: 1, sz: sz * 2 }), { center: 1, after: 20 }));
  if (has(doc.p.title)) out.push(para(run(doc.p.title, { b: 1, c: acc, sz: sz + 4 }), { center: 1, after: 40 }));
  const ct = ['email', 'phone', 'location', 'link'].filter(k => has(doc.p[k])).map(k => href(k, doc.p[k]) ? link('\u2066' + doc.p[k] + '\u2069', href(k, doc.p[k])) : run(doc.p[k], { c: '555555', sz: sz - 2 }));
  if (has(doc.p.age)) ct.push(run(L2.age(doc.p.age), { c: '555555', sz: sz - 2 }));
  if (ct.length) out.push(para(ct.join(run('   |   ', { c: '999999', sz: sz - 2 })), { center: 1, after: 120, border: 1 }));
  const head = s => out.push(para(run(secTitle(s), { b: 1, c: acc, sz: sz + 3 }), { before: 200, after: 80 }));
  const item = (title, date, sub, bullets = []) => { out.push(para(run(title, { b: 1 }) + (date ? run('   ' + date, { c: '666666', sz: sz - 2 }) : ''), { after: 0, before: 60 })); if (has(sub)) out.push(para(run(sub, { c: '555555' }), { after: 20 })); bullets.filter(has).forEach(b => out.push(para(run('• ' + b), { ind: 1, after: 20 }))); };
  for (const s of doc.order.filter(s => !doc.hidden.includes(s))) {
    if (isC(s) && doc.cust[s].kind === 'exp') { if (doc.cust[s].items.length) { head(s); doc.cust[s].items.forEach(x => item(x.role || x.org, dt(x), [x.role ? x.org : '', x.loc].filter(has).join(' · '), x.bullets)); } continue; }
    if (isC(s)) { const l = (doc.cust[s]?.lines || []).filter(has); if (l.length) { head(s); l.forEach(x => out.push(para(run((l.length > 1 ? '• ' : '') + x), { ind: l.length > 1 }))); } continue; }
    const v = doc[s]; if (!v || !v.length) continue;
    head(s);
    if (s === 'summary') out.push(para(run(v)));
    else if (s === 'exp') v.forEach(x => item(x.role || x.org, dt(x), [x.role ? x.org : '', x.loc].filter(has).join(' · '), x.bullets));
    else if (s === 'edu') v.forEach(x => item(x.degree || x.org, dt(x), [x.degree ? x.org : '', x.grade].filter(has).join(' · ')));
    else if (s === 'projects') v.forEach(x => item(x.name, '', x.desc));
    else if (s === 'langs') v.forEach(x => out.push(para(run(x.name, { b: 1 }) + (has(x.level) ? run(': ' + x.level) : ''))));
    else out.push(para(run(v.join('  ·  '))));
  }
  const m = Math.round(doc.m * 56.7);
  const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${out.join('')}<w:sectPr>${rtl ? '<w:bidi/>' : ''}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  download(fileName() + '.docx', zip([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`],
    ['word/document.xml', docXml]]));
}
function moveSec(s, dir) { const o = doc.order, i = o.indexOf(s), j = i + dir; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; persist(); renderLeft(); schedulePage(); }
function moveItem(s, i, dir) { const a = arr(s), j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; persist(); renderLeft(); schedulePage(); }

document.addEventListener('click', e => {
  const tab = e.target.closest('#tabs button');
  if (tab) { ui.view = tab.dataset.view; saveUI(); applyUI(); if (ui.view === 'preview') layout(); return; }
  const el = e.target.closest('[data-act]');
  if (ui.design && innerWidth <= 1100 && innerWidth > 760 && !e.target.closest('#right') && el?.dataset.act !== 'design' && !e.target.closest('.modal')) { ui.design = false; applyUI(); }
  if (el && ACT[el.dataset.act]) { ACT[el.dataset.act](el, e); return; }
  const s = e.target.closest('#sheets [data-s]');
  if (s && innerWidth > 760 && ui.open !== s.dataset.s) openSec(s.dataset.s);
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'docName') { doc.name = el.value; persist(); return; }
  if (el.id === 'intakeText') { ui.draft = el.value; saveUI(); return; }
  if (el.id === 'jobText') { ui.job = el.value; saveUI(); renderJob(); return; }
  if (el.dataset.d) { doc[el.dataset.d] = el.type === 'range' ? +el.value : el.value; if (el.type === 'range') el.previousElementSibling.textContent = el.dataset.d === 'fs' ? el.value + 'pt' : el.dataset.d === 'm' ? el.value + 'mm' : (+el.value).toFixed(2); persist(); renderPage(); if (el.type === 'color') $$('.sw button').forEach(b => b.classList.remove('on')); return; }
  const path = el.dataset.f; if (!path) return;
  const inPage = !!el.closest('#sheets');
  let v = inPage ? el.innerText.replace(/\n+/g, ' ') : el.value;
  if (el.dataset.kind === 'lines') v = v.split('\n');
  setP(doc, path, v);
  if (path === 'p.name' && (!doc.name || doc.name === doc._autoName)) { doc.name = doc._autoName = v; $('#docName').value = v; }
  persist();
  if (inPage) { syncForm(path); layout(); refreshCheck(); }
  else {
    schedulePage();
    if (/^titles\./.test(path)) { const b = el.closest('.acc')?.querySelector('.ah b'); if (b) b.textContent = v || secTitle(path.split('.')[1]); }
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.kind === 'lines') { setP(doc, el.dataset.f, el.value.split('\n').map(s => s.trim()).filter(Boolean)); persist(); schedulePage(); }
  if (el.dataset.d === 'font' || el.type === 'color') renderRight();
});
document.addEventListener('keydown', e => {
  const el = e.target;
  if (e.key === 'Escape' && $('.modal')) return closeModal();
  if (el.dataset?.tagin && (e.key === 'Enter' || e.key === ',' || e.key === '،')) {
    e.preventDefault(); const v = el.value.trim(); if (!v) return;
    const k = el.dataset.tagin; doc[k].push(...v.split(/\s*[,،]\s*/).filter(Boolean)); persist(); renderLeft(); schedulePage();
    $(`[data-tagin="${k}"]`)?.focus(); return;
  }
  if (!el.closest?.('#sheets') || !el.dataset.f) return;
  const m = el.dataset.f.match(/^((?:exp|cust\.c_\w+\.items)\.\d+\.bullets|cust\.c_\w+\.lines)\.(\d+)$/);
  if (e.key === 'Enter') {
    e.preventDefault();
    if (m) { const b = getP(doc, m[1]); b.splice(+m[2] + 1, 0, ' '); persist(); renderPage(); renderLeft(); focusField(`${m[1]}.${+m[2] + 1}`); }
    else el.blur();
  } else if (e.key === 'Backspace' && m && !el.textContent.trim()) {
    e.preventDefault(); getP(doc, m[1]).splice(+m[2], 1); persist(); renderPage(); renderLeft();
    if (+m[2] > 0) focusField(`${m[1]}.${+m[2] - 1}`, true);
  }
});
document.addEventListener('focusout', e => { if (e.target.closest?.('#sheets') && e.target.dataset.f) { setTimeout(() => { if (!document.activeElement?.closest?.('#sheets')) renderPage(); }, 0); const p = e.target.dataset.f; if (/(?:bullets|lines)\.\d+$/.test(p) && getP(doc, p) === ' ') setP(doc, p, ''); } });
function focusField(path, end) {
  const el = $(`#sheets [data-f="${path}"]`); if (!el) return; el.focus();
  if (end) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
}
$('#fileIn').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) handleFile(f); });
// Drag & drop a CV file anywhere.
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); });
/* ---------- drag to reorder, right on the page ---------- */
// A grip shows beside the section or entry under the pointer (or the one tapped on a phone); drag it up or down to move it.
const grip = Object.assign(document.createElement('button'), { className: 'grip', innerHTML: '⋮⋮' }), dropLine = Object.assign(document.createElement('div'), { className: 'dropline' });
$('#canvas').append(grip, dropLine);
// A page block is a whole section (by its key) or one entry of a list (by the list path and its index).
const blockOf = el => {
  const it = el.closest?.('#sheets .it'); if (it) { const m = it.querySelector('[data-f]')?.dataset.f.match(/^(.+)\.(\d+)\.[^.]+$/); if (m) return { el: it, list: m[1], i: +m[2] }; }
  const sc = el.closest?.('#sheets section[data-s]'); if (sc && doc.order.includes(sc.dataset.s)) return { el: sc, s: sc.dataset.s };
  return null;
};
const same = (a, b) => !!(a && b && (a.s ? a.s === b.s : a.list === b.list && a.i === b.i));
const blocksLike = b => b.s
  ? $$('#sheets section[data-s]').filter(e => doc.order.includes(e.dataset.s)).map(e => ({ el: e, s: e.dataset.s }))
  : $$('#sheets .it').map(blockOf).filter(x => x && x.list === b.list);
const inCanvas = r => { const cv = $('#canvas'), c = cv.getBoundingClientRect(); return { x: r.left - c.left + cv.scrollLeft, y: r.top - c.top + cv.scrollTop, w: r.width, h: r.height }; };
let hoverB = null, drag = null;
function showGrip(b) {
  if (drag) return;
  hoverB = b; if (!b) { grip.style.display = 'none'; return; }
  const r = inCanvas(b.el.getBoundingClientRect()), rtl = doc.lang === 'ar';
  grip.title = t('dragHint'); grip.style.cssText = `display:flex;top:${r.y}px;left:${rtl ? r.x + r.w + 2 : r.x - 30}px`;
}
let gripT = 0;
$('#canvas').addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || e.target === grip || drag) return;
  const b = blockOf(e.target); clearTimeout(gripT);
  if (b) showGrip(b); else if (!e.target.closest('#sheets')) gripT = setTimeout(() => showGrip(null), 900);
});
$('#canvas').addEventListener('pointerleave', () => { clearTimeout(gripT); gripT = setTimeout(() => showGrip(null), 900); });
grip.addEventListener('pointerenter', () => clearTimeout(gripT));
$('#canvas').addEventListener('pointerdown', e => { if (e.target !== grip && e.pointerType !== 'mouse') showGrip(blockOf(e.target)); });
grip.addEventListener('pointerdown', e => {
  if (!hoverB) return; e.preventDefault(); grip.setPointerCapture(e.pointerId);
  drag = { b: hoverB, all: blocksLike(hoverB), to: null };
  drag.all.filter(x => same(x, hoverB)).forEach(x => x.el.classList.add('dragging'));
});
grip.addEventListener('pointermove', e => {
  if (!drag) return;
  const cv = $('#canvas'), c = cv.getBoundingClientRect();
  if (e.clientY < c.top + 40) cv.scrollTop -= 12; else if (e.clientY > c.bottom - 90) cv.scrollTop += 12;
  let best = null;
  drag.all.forEach(x => { const r = x.el.getBoundingClientRect(); if (!r.height) return; const mid = r.top + r.height / 2, d = Math.abs(e.clientY - mid); if (!best || d < best.d) best = { d, x, r, after: e.clientY > mid }; });
  if (!best) return;
  const r = inCanvas(best.r); drag.to = { x: best.x, after: best.after };
  grip.style.top = (e.clientY - c.top + cv.scrollTop - 11) + 'px';
  dropLine.style.cssText = `display:block;left:${r.x}px;width:${r.w}px;top:${(best.after ? r.y + r.h : r.y) - 2}px`;
});
const endDrag = () => {
  if (!drag) return;
  const { b, to } = drag; drag = null; dropLine.style.display = 'none'; grip.style.display = 'none';
  $$('#sheets .dragging').forEach(el => el.classList.remove('dragging'));
  if (!to || same(to.x, b)) return;
  if (b.s) { const o = doc.order.filter(x => x !== b.s); o.splice(o.indexOf(to.x.s) + (to.after ? 1 : 0), 0, b.s); doc.order = o; }
  else { const a = getP(doc, b.list), [v] = a.splice(b.i, 1), j = to.x.i - (to.x.i > b.i ? 1 : 0) + (to.after ? 1 : 0); a.splice(j, 0, v); }
  persist(); renderLeft(); renderPage(); refreshCheck();
};
grip.addEventListener('pointerup', endDrag);
grip.addEventListener('pointercancel', endDrag);
new ResizeObserver(() => layout()).observe($('#canvas'));
document.fonts?.ready.then(layout);
renderAll();
