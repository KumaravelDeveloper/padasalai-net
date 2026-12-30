/* Padasalai.Net: every class, subject and link on the site.
   To add or fix a link, edit this file only. Text pairs are [English, Tamil]. */
(function () {
  const P = 'https://www.padasalai.net/';
  const U = {
    lesson: P + '2019/10/lesson-plan-notes-of-lesson-download-for-1st-2nd-3rd-4th-5th-6th-7th-8th-Standards.html',
    allMat: P + '2020/07/12th-11th-10th-9th-1st-standard-all-standards-latest-study-materials-english-medium-tamil-medium-download.html',
    guides: P + '2026/05/Tamilnadu-Schools-Notes-Guides-All-Subjects-PDF-Download..html',
    syl: P + '2026/07/Tamilnadu-Quarterly-Term-1-Exams-Syllabus-2026-Download.html',
    syl11: P + '2024/05/11th-Standard-Syllabus-2024-2025-All-Subjects-PDF-Download.html',
    prac11: P + '2019/01/11th-practical-books-study-materials-question-paper-answer-keys-download.html',
    books11: P + '2026/05/Tamilnadu-Class-11-Text-Books-PDF-Download-2026-2027.html',
    mat11: P + '2025/05/plus-one-Class-11th-standard-study-materials-english-medium-tamil-medium-pdf-download.html',
    mat12: P + 'p/12th-standard-important-collection.html',
    mat10: P + 'p/10th-standard-important-collection.html',
    tt: P + '2026/06/Quarterly-Term-1-Exam-2026-Time-Table-PDF-Download.html',
    qp: P + '2026/05/quarterly-exam-term-1-exam-time-table-syllabus-2026-2027-question-papers-with-answer-keys-download.html',
    mid: P + '2026/05/1st-mid-term-exam-time-table-syllabus-2026-2027-question-papers-with-answer-keys-download.html',
    monthly: P + 'search/label/Monthly%20Test%20Question%20Papers%20and%20Answer%20Keys'
  };

  const CLASSES = [
    { id: '12', num: '12', name: ['12th Standard', '12ஆம் வகுப்பு'], short: ['12th', '12ஆம்'], level: ['Plus Two', 'பிளஸ் டூ'], mat: U.mat12 },
    { id: '11', num: '11', name: ['11th Standard', '11ஆம் வகுப்பு'], short: ['11th', '11ஆம்'], level: ['Plus One', 'பிளஸ் ஒன்'], mat: U.mat11 },
    { id: '10', num: '10', name: ['10th Standard', '10ஆம் வகுப்பு'], short: ['10th', '10ஆம்'], level: ['SSLC', 'எஸ்.எஸ்.எல்.சி'], mat: U.mat10 },
    { id: '9', num: '9', name: ['9th Standard', '9ஆம் வகுப்பு'], short: ['9th', '9ஆம்'], level: ['High school', 'உயர்நிலை'], mat: U.allMat },
    { id: '8', num: '8', name: ['8th Standard', '8ஆம் வகுப்பு'], short: ['8th', '8ஆம்'], level: ['Middle school', 'நடுநிலை'], mat: U.allMat },
    { id: '7', num: '7', name: ['7th Standard', '7ஆம் வகுப்பு'], short: ['7th', '7ஆம்'], level: ['Middle school', 'நடுநிலை'], mat: U.allMat },
    { id: '6', num: '6', name: ['6th Standard', '6ஆம் வகுப்பு'], short: ['6th', '6ஆம்'], level: ['Middle school', 'நடுநிலை'], mat: U.allMat },
    { id: 'primary', num: '1–5', name: ['1st–5th Standard', '1–5 வகுப்புகள்'], short: ['1st–5th', '1–5'], level: ['Primary', 'தொடக்கநிலை'], mat: U.allMat }
  ];

  // [id, English, Tamil, stream, English note, Tamil note]
  const HS = [
    ['tamil', 'Tamil', 'தமிழ்', 'lang', 'Iyal-wise notes, grammar, guide and model Q&A'],
    ['english', 'English', 'ஆங்கிலம்', 'lang', 'Prose, poem, supplementary, grammar and vocabulary'],
    ['maths', 'Mathematics', 'கணிதம்', 'sci', 'Volume 1 and 2 worked solutions and formulae'],
    ['physics', 'Physics', 'இயற்பியல்', 'sci', 'Derivations, numerical problems and practical guides'],
    ['chemistry', 'Chemistry', 'வேதியியல்', 'sci', 'Organic, inorganic and physical chemistry notes'],
    ['biology', 'Biology', 'உயிரியல்', 'sci', 'Botany and zoology question bank and diagrams'],
    ['botany', 'Botany', 'தாவரவியல்', 'sci', 'Plant anatomy, physiology and bio-botany notes'],
    ['zoology', 'Zoology', 'விலங்கியல்', 'sci', 'Human physiology, animal kingdom and bio-zoology'],
    ['cs', 'Computer Science', 'கணினி அறிவியல்', 'sci', 'C++, Python, data structures and practical programs'],
    ['ca', 'Computer Applications', 'கணினி பயன்பாடுகள்', 'com', 'HTML, CSS, PageMaker, PHP and MySQL notes'],
    ['bmaths', 'Business Maths', 'வணிகக் கணிதம்', 'com', 'Statistics, matrices, financial maths and calculus'],
    ['commerce', 'Commerce', 'வணிகவியல்', 'com', 'Business organisation, banking and trade notes'],
    ['accountancy', 'Accountancy', 'கணக்குப்பதிவியல்', 'com', 'Ledgers, journal entries and final accounts'],
    ['economics', 'Economics', 'பொருளியல்', 'com', 'Micro and macro economics, Indian economy'],
    ['history', 'History', 'வரலாறு', 'arts', 'Ancient, medieval and modern Indian history'],
    ['ct', 'Computer Technology', 'கணினி தொழில்நுட்பம்', 'arts', 'Vocational hardware and tech study material']
  ];
  const MID = [
    ['tamil', 'Tamil', 'தமிழ்', 'lang', 'Lesson-wise notes, grammar and book-back answers'],
    ['english', 'English', 'ஆங்கிலம்', 'lang', 'Prose, poem, supplementary and grammar worksheets'],
    ['maths', 'Mathematics', 'கணிதம்', 'sci', 'Chapter-wise solutions, formulae and one-mark banks'],
    ['science', 'Science', 'அறிவியல்', 'sci', 'Physics, chemistry and biology units with diagrams'],
    ['social', 'Social Science', 'சமூக அறிவியல்', 'arts', 'History, geography, civics and economics notes']
  ];
  const PRI = [
    ['tamil', 'Tamil', 'தமிழ்', 'lang', 'Reading, writing and lesson worksheets'],
    ['english', 'English', 'ஆங்கிலம்', 'lang', 'Phonics, reading and term worksheets'],
    ['maths', 'Mathematics', 'கணிதம்', 'sci', 'Term-wise practice sheets and answers'],
    ['evs', 'EVS', 'சூழ்நிலையியல்', 'sci', 'Environmental studies notes and activities']
  ];
  const asObj = a => a.map(([id, en, ta, stream, note]) => ({ id, name: [en, ta], stream, note }));
  const SETS = { hs: asObj(HS), mid: asObj(MID), pri: asObj(PRI) };
  const isHS = c => c === '11' || c === '12';
  const subjectsFor = c => (isHS(c) ? SETS.hs : c === 'primary' ? SETS.pri : SETS.mid);

  const STREAMS = { sci: ['Science', 'அறிவியல்'], com: ['Commerce', 'வணிகம்'], arts: ['Arts and vocational', 'கலை & தொழிற்கல்வி'] };

  // Year-by-year archive. Only 11th Standard has one today.
  const EXAMS = { quarterly: ['Quarterly', 'காலாண்டு'], half: ['Half yearly', 'அரையாண்டு'], public: ['Public exam', 'பொதுத் தேர்வு'] };
  const ARCHIVE_11 = {
    quarterly: [
      ['2026', 'All districts', P + '2026/05/11th-quarterly-exam-question-papers-2026-answer-keys-time-table-download-plus-one.html'],
      ['2025', 'Official keys', P + '2025/06/11th-quarterly-exam-question-papers-2025-answer-keys-time-table-download-plus-one.html'],
      ['2024', 'All districts', P + '2024/07/11th-quarterly-exam-question-papers-2024-answer-keys-time-table-download-plus-one.html'],
      ['2023', 'Papers and keys', P + '2023/07/11th-quarterly-exam-2023-question-papers-answer-keys-time-table-download-plus-one.html'],
      ['2022', 'Papers and keys', P + '2022/08/plus-one-11th-quarterly-exam-question-paper-answer-keys-pdf-download-2022-2023.html'],
      ['2021', 'Papers and keys', P + '2019/08/Plus-One-11th-quarterly-exam-key-question-papers-answer-keys-download-2019-2020.html'],
      ['2020', 'Model papers', 'https://www.trbtnpsc.com/2018/11/plus-one-11th-exam-quarterly-exam-model-question-paper-2018.html'],
      ['2019', 'Papers and keys', P + '2019/09/11th-quarterly-exam-question-papers-and.html']
    ],
    half: [
      ['2026', 'Papers and keys', P + '2026/05/11th-standrd-Half-Yearly-Question-Papers-2026-2027-Answer-Keys-Download-plus-one-class-Time-Table.html'],
      ['2025', 'Answer keys', P + '2025/07/11th-Half-Yearly-Question-Papers-2025-Answer-Keys-Download-plus-one-class-Time-Table-2026.html'],
      ['2024', 'Papers and keys', P + '2024/08/Plus-One-11th-Half-Yearly-Exam-Question-Papers-2024-2025-Answer-Keys-Time-Table-PDF-Download.html'],
      ['2023', 'Papers and keys', P + '2023/10/Plus-One-11th-Half-Yearly-Exam-2023-2024-Question-Papers-Answer-Keys-Time-Table-PDF-Download.html'],
      ['2022', 'Original papers', P + '2022/11/Plus-One-11th-Half-Yearly-Exam-2022-2023-Original-Question-Papers-Answer-Keys-PDF-Download.html'],
      ['2021', 'Papers and keys', P + '2019/10/Plus-One-11th-Half-Yearly-Exam-Question-Papers-and-Answer-Keys-Download.html']
    ],
    public: [
      ['2026 Jul', 'July', P + '2026/05/11th-public-exam-question-papers-answer-keys-time-table-pdf-download-july-2026..html'],
      ['2026 Mar', 'March', P + '2025/07/Plus-One-11th-Public-Exam-Question-Papers-2026-March-Answer-Keys-Time-Table-Results-Download.html'],
      ['2025 Jun', 'June', P + '2025/04/11th-Public-Exam-Question-Papers-2025-June-Answer-Keys-Time-Table-Download.html'],
      ['2025 Mar', 'March', P + '2024/10/Plus-One-11th-Public-Exam-Question-Papers-2025-March-Answer-Keys-Time-Table-Results-Download.html'],
      ['2024 Mar', 'March', P + '2024/02/11th-Public-Exam-Question-Papers-2024-March-Answer-Keys-Time-Table-Download.html'],
      ['2023 Mar', 'March', P + '2023/01/11th-public-exam-march-2023-question-papers-answer-keys-time-table-download.html'],
      ['2022 May', 'May', P + '2022/04/Plus-One-11th-Public-Exam-2022-Question-Papers-Answer-Keys-Time-Table-Results-Downloads.html']
    ]
  };
  const NOTE_TA = { 'All districts': 'அனைத்து மாவட்டங்கள்', 'Official keys': 'அதிகாரப்பூர்வ விடைகள்', 'Papers and keys': 'வினா & விடை', 'Answer keys': 'விடைக்குறிப்புகள்', 'Original papers': 'அசல் வினாத்தாள்கள்', 'Model papers': 'மாதிரி வினாத்தாள்கள்', March: 'மார்ச்', June: 'ஜூன்', July: 'ஜூலை', May: 'மே' };

  // Every link as one record: { id, kind, cls, title, note, url }
  const all = [];
  const add = r => (all.push(r), r);
  const KINDS = {
    book: ['Textbook', 'பாடநூல்'], syllabus: ['Syllabus', 'பாடத்திட்டம்'], material: ['Study material', 'கற்றல் வளம்'],
    paper: ['Question paper', 'வினாத்தாள்'], teach: ['For teachers', 'ஆசிரியர்களுக்கு'], comp: ['Competitive exam', 'போட்டித் தேர்வு'], term: ['Time table', 'கால அட்டவணை']
  };

  for (const c of CLASSES) {
    const [en, ta] = c.short, k = c.id;
    const every = ['Opens the all-classes page', 'அனைத்து வகுப்புகள் பக்கம் திறக்கும்'];
    add({ id: `book-${k}`, kind: 'book', cls: k, title: [`${en} textbooks, all subjects`, `${ta} பாடநூல்கள், அனைத்துப் பாடங்கள்`], note: k === '11' ? ['Tamil and English medium, 2026–27', 'தமிழ் & ஆங்கில வழி, 2026–27'] : every, url: k === '11' ? U.books11 : U.allMat });
    if (k === '11') {
      add({ id: 'syllabus-11', kind: 'syllabus', cls: k, title: ['11th syllabus, all subjects', '11ஆம் பாடத்திட்டம், அனைத்துப் பாடங்கள்'], note: ['Full-year syllabus', 'முழு ஆண்டுப் பாடத்திட்டம்'], url: U.syl11 });
      add({ id: 'practical-11', kind: 'material', cls: k, title: ['11th practical materials', '11ஆம் செய்முறைப் பயிற்சி'], note: ['Practical and internal marks', 'செய்முறை & அகமதிப்பீடு'], url: U.prac11 });
    }
    add({ id: `term-syllabus-${k}`, kind: 'syllabus', cls: k, title: [`${en} quarterly syllabus 2026`, `${ta} காலாண்டுப் பாடத்திட்டம் 2026`], note: every, url: U.syl });
    for (const s of subjectsFor(k)) {
      add({ id: `mat-${k}-${s.id}`, kind: 'material', cls: k, subject: s.id, title: [`${en} ${s.name[0]} study materials`, `${ta} ${s.name[1]} கற்றல் வளங்கள்`], note: [s.note, 'குறிப்புகள், கையேடுகள், வினா வங்கி'], url: c.mat });
    }
    if (k === '11') {
      for (const e of Object.keys(EXAMS)) for (const [year, note, url] of ARCHIVE_11[e]) {
        add({ id: `paper-11-${e}-${year.replace(' ', '-').toLowerCase()}`, kind: 'paper', cls: k, exam: e, year, title: [`11th ${EXAMS[e][0]} papers and keys ${year}`, `11ஆம் ${EXAMS[e][1]} வினாத்தாள்கள் & விடைகள் ${year}`], note: e === 'public' ? ['Papers and keys', NOTE_TA['Papers and keys']] : [note, NOTE_TA[note]], month: e === 'public' ? [note, NOTE_TA[note]] : null, url });
      }
    } else {
      add({ id: `paper-${k}-quarterly-2026`, kind: 'paper', cls: k, exam: 'quarterly', year: '2026', title: [`${en} Quarterly papers and keys 2026`, `${ta} காலாண்டு வினாத்தாள்கள் & விடைகள் 2026`], note: every, url: U.qp });
    }
    add({ id: `paper-${k}-midterm-2026`, kind: 'paper', cls: k, exam: 'midterm', year: '2026', title: [`${en} First mid-term papers 2026`, `${ta} முதல் இடைப்பருவ வினாத்தாள்கள் 2026`], note: every, url: U.mid });
    add({ id: `paper-${k}-monthly`, kind: 'paper', cls: k, exam: 'monthly', year: '', title: [`${en} Monthly test papers and keys`, `${ta} மாதாந்திரத் தேர்வு வினாத்தாள்கள் & விடைகள்`], note: every, url: U.monthly });
  }

  const TEACH = [
    ['lesson-plans', 'Lesson plans', 'பாடத்திட்ட வரைவுகள்', U.lesson, '1st to 8th', '1 முதல் 8 வரை'],
    ['notes-of-lesson', 'Notes of lesson', 'பாடக்குறிப்புகள்', U.lesson, '1st to 8th', '1 முதல் 8 வரை'],
    ['term-syllabus', 'Term 1 syllabus 2026–27', 'முதல் பருவப் பாடத்திட்டம் 2026–27', U.syl, 'All classes', 'அனைத்து வகுப்புகள்'],
    ['time-table', 'Quarterly exam time table', 'காலாண்டு கால அட்டவணை', U.tt, '6th to 12th', '6 முதல் 12 வரை'],
    ['monthly-tests', 'Monthly test papers and keys', 'மாதாந்திரத் தேர்வு வினாக்கள் & விடைகள்', U.monthly, 'All classes', 'அனைத்து வகுப்புகள்'],
    ['guides', 'All class guides and notes', 'அனைத்து வகுப்புக் கையேடுகள்', U.guides, 'All subjects', 'அனைத்துப் பாடங்கள்']
  ].map(([id, en, ta, url, nEn, nTa]) => add({ id: 'teach-' + id, kind: 'teach', title: [en, ta], note: [nEn, nTa], url }));

  /* Competitive exams. Every official address below is the government site itself.
     audience: who sees it after login. classes: which students it is for.
     url: Padasalai study materials. site: official website. apply: [address, English, Tamil] or null.
     how: how to apply. news: [English, Tamil, last day to show it], so old news removes itself. */
  const TRB = { site: 'https://trb.tn.gov.in/', apply: ['https://www.trb.tn.gov.in/notification.php', 'Notifications', 'அறிவிப்புகள்'],
    how: ['Apply on the TRB website: open Online Application Registration Portal on its home page.', 'TRB இணையதளத்தின் முகப்பில் உள்ள Online Application Registration Portal மூலம் விண்ணப்பிக்கவும்.'] };
  const DGE_HOW = ['Students apply through their school. Ask the headmaster for the form.', 'மாணவர்கள் பள்ளி மூலம் விண்ணப்பிக்க வேண்டும். படிவத்திற்குத் தலைமை ஆசிரியரை அணுகவும்.'];
  const COMP = [
    { id: 'neet', name: 'NEET', note: ['Medical entrance materials, model tests and keys', 'மருத்துவ நுழைவுத் தேர்வு வளங்கள், மாதிரித் தேர்வுகள்'], audience: 'student', classes: ['11', '12'], url: P + '2018/05/neet-exam-study-materials-download.html',
      site: 'https://neet.nta.nic.in/', apply: ['https://exams.nta.gov.in/sign-up', 'Create NTA profile', 'NTA சுயவிவரம் உருவாக்கு'],
      how: ['You apply online yourself. Create your NTA profile first, then fill the NEET form when it opens.', 'நீங்களே இணையத்தில் விண்ணப்பிக்கலாம். முதலில் NTA சுயவிவரத்தை உருவாக்கி, படிவம் திறந்ததும் நிரப்பவும்.'],
      news: ['NEET 2027 applications had not opened on 30 December 2026.', 'NEET 2027 விண்ணப்பம் 30 டிசம்பர் 2026 வரை திறக்கப்படவில்லை.', '2027-01-31'] },
    { id: 'nmms', name: 'NMMS', note: ['National Means-cum-Merit Scholarship materials', 'தேசிய வருவாய்வழி திறன் உதவித்தொகைத் தேர்வு'], audience: 'student', classes: ['8'], url: P + '2017/01/nmms-exam-syllabus-study-materials.html',
      site: 'https://dge.tn.gov.in/', apply: ['https://apply1.tndge.org/dge-notification/NMMS', 'Application', 'விண்ணப்பம்'], how: DGE_HOW },
    { id: 'trust', name: 'TRUST', note: ['Rural students talent search, model question papers', 'ஊரகத் திறனாய்வுத் தேர்வு, மாதிரி வினாத்தாள்கள்'], audience: 'student', classes: ['9'], url: P + '2017/08/ntse-exam-study-materials.html',
      site: 'https://www.dge.tn.gov.in/trust.html', apply: ['https://apply1.tndge.org/dge-notification/TRUST', 'Application', 'விண்ணப்பம்'], how: DGE_HOW },
    { id: 'ntse', name: 'NTSE', note: ['National talent search, model question papers', 'தேசியத் திறனாய்வுத் தேர்வு, மாதிரி வினாத்தாள்கள்'], audience: 'student', classes: ['10'], url: P + '2017/08/ntse-exam-study-materials.html',
      site: 'https://ncert.nic.in/national-talent-examination.php', apply: null, how: ['No applications now. NCERT postponed this exam and has not given a new date.', 'தற்போது விண்ணப்பம் இல்லை. NCERT இத்தேர்வை ஒத்திவைத்துள்ளது; புதிய தேதி அறிவிக்கப்படவில்லை.'] },
    { id: 'tntet', name: 'TNTET', note: ['Teacher Eligibility Test syllabus and papers', 'ஆசிரியர் தகுதித் தேர்வு பாடத்திட்டம், வினாத்தாள்கள்'], audience: 'teacher', classes: [], url: 'https://www.trbtnpsc.com/2013/08/tet-study-materials-latest-schedules.html', ...TRB,
      news: ['Test for working teachers: Paper I on 2 January 2027, Paper II on 3 January. Applications closed on 19 November.', 'பணியிலுள்ள ஆசிரியர்களுக்கான தேர்வு: தாள் I 2 ஜனவரி 2027, தாள் II 3 ஜனவரி. விண்ணப்பம் 19 நவம்பரில் முடிந்தது.', '2027-01-03'] },
    { id: 'pgtrb', name: 'PG TRB', note: ['Postgraduate teacher question banks and syllabus', 'முதுகலை ஆசிரியர் தேர்வு வினா வங்கி'], audience: 'teacher', classes: [], url: 'https://www.trbtnpsc.com/2013/07/trb-questions-and-study-materials.html', ...TRB },
    { id: 'polytrb', name: 'Polytechnic TRB', note: ['Lecturer recruitment exam study notes', 'பாலிடெக்னிக் விரிவுரையாளர் தேர்வுக் குறிப்புகள்'], audience: 'teacher', classes: [], url: 'https://www.trbtnpsc.com/2017/05/polytechnic-study-materials-latest.html', ...TRB }
  ].map(({ id, name, ...x }) => add({ id: 'comp-' + id, kind: 'comp', title: [name, name], ...x }));

  const LATEST = [
    add({ id: 'latest-qp', kind: 'paper', title: ['Quarterly exam question papers 2026', 'காலாண்டுத் தேர்வு வினாத்தாள்கள் 2026'], note: ['Papers and answer keys, all classes', 'வினாத்தாள் & விடைகள், அனைத்து வகுப்புகள்'], url: U.qp }),
    add({ id: 'latest-syl', kind: 'syllabus', title: ['Quarterly exam syllabus 2026', 'காலாண்டுத் தேர்வு பாடத்திட்டம் 2026'], note: ['Syllabus, PDF', 'பாடத்திட்டம், PDF'], url: U.syl }),
    add({ id: 'latest-tt', kind: 'term', title: ['Quarterly exam time table', 'காலாண்டுத் தேர்வு கால அட்டவணை'], note: ['6th to 12th', '6 முதல் 12 வரை'], url: U.tt }),
    add({ id: 'latest-mid', kind: 'paper', title: ['First mid-term papers 2026', 'முதல் இடைப்பருவத் தேர்வு வினாத்தாள்கள் 2026'], note: ['Papers and answer keys', 'வினாத்தாள் & விடைகள்'], url: U.mid })
  ];

  const byId = Object.fromEntries(all.map(r => [r.id, r]));

  // Every word must match, so "10th quarterly paper" finds 10th quarterly papers.
  const hay = new Map(all.map(r => [r, (r.title.join(' ') + ' ' + r.note.join(' ') + ' ' + KINDS[r.kind].join(' ')).toLowerCase()]));
  // Someone logged in as a student does not see things meant for teachers.
  const isFor = (u, r) => !(u && u.role === 'student' && (r.audience === 'teacher' || r.kind === 'teach'));
  function search(q, limit, user) {
    const words = q.toLowerCase().split(/[\s,.–-]+/).filter(Boolean)
      .map(w => (w === 'maths' ? 'math' : /^(papers|keys|materials|notes|books|textbooks|tests|exams|plans)$/.test(w) ? w.slice(0, -1) : w));
    if (!words.length || q.trim().length < 2) return [];
    const hits = all.filter(r => isFor(user, r) && words.every(w => {
      const h = hay.get(r);
      return /^\d/.test(w) ? new RegExp('(^|[^0-9])' + w.replace(/\W/g, '')).test(h) : h.includes(w);
    }));
    return hits.slice(0, limit || 12);
  }

  window.PD = { CLASSES, STREAMS, EXAMS, KINDS, ARCHIVE_11, TEACH, COMP, LATEST, all, byId, search, isFor, subjectsFor, isHS, cls: id => CLASSES.find(c => c.id === id) };
})();
