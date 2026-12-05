/* =========================================================
   script.js  |  الجافاسكريبت المشترك بين كل الصفحات
   ========================================================= */

/* 1) تبديل اللغة (عربي / English) مع حفظ الاختيار */
const html = document.documentElement;
function setLang(lang) {
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  try { localStorage.setItem('lang', lang); } catch (e) {}
  const btn = document.getElementById('langBtn');
  if (btn) btn.textContent = lang === 'ar' ? 'English' : 'العربية';
  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}
let saved = 'ar';
try { saved = localStorage.getItem('lang') || 'ar'; } catch (e) {}
setLang(saved);
document.getElementById('langBtn')?.addEventListener('click', () => {
  setLang(html.lang === 'ar' ? 'en' : 'ar');
});

/* 2) قائمة الموبايل */
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('mainNav');
menuBtn?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});

/* 3) تمييز الصفحة الحالية في القائمة */
const here = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('nav a').forEach(a => {
  if (a.getAttribute('href') === here) a.classList.add('active');
});

/* 4) عدّاد الأرقام (يشتغل لما الرقم يظهر على الشاشة) */
const counters = document.querySelectorAll('[data-count]');
if (counters.length) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const decimals = (el.dataset.count.split('.')[1] || '').length;
      const start = performance.now();
      const dur = 1400;
      (function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(c => io.observe(c));
}

/* 5) التبويبات (صفحة الصناعة والمال) */
document.querySelectorAll('[data-tabs]').forEach(group => {
  const tabs = group.querySelectorAll('.tab');
  const panels = group.querySelectorAll('.panel');
  tabs.forEach(tab => tab.addEventListener('click', () => {
    tabs.forEach(t => t.setAttribute('aria-selected', t === tab));
    panels.forEach(p => p.hidden = p.id !== tab.dataset.target);
  }));
});

/* 6) حاسبة توفير التكلفة (صفحة المال) */
const calc = document.getElementById('saveCalc');
if (calc) {
  const out = document.getElementById('saveOut');
  const update = () => {
    const cost = +document.getElementById('cost').value || 0;
    const pct = +document.getElementById('pct').value || 0;
    document.getElementById('pctVal').textContent = pct + '%';
    const yearly = cost * 12 * pct / 100;
    const n = Math.round(yearly).toLocaleString(html.lang === 'ar' ? 'ar-EG' : 'en-US');
    out.textContent = n;
  };
  calc.addEventListener('input', update);
  document.addEventListener('langchange', update);
  update();
}

/* 7) أداة تعرّض الوظائف للذكاء الاصطناعي (صفحة الوظائف) */
const jobSel = document.getElementById('jobSel');
if (jobSel) {
  // exposure = نسبة المهام القابلة للأتمتة (تقدير تعليمي، عدّله براحتك)
  const jobs = {
    data:   { ar: 'مدخل بيانات',        en: 'Data entry clerk',     v: 85, noteAr: 'مهام متكررة ومنظمة، وهي أسهل ما تقدر الأنظمة على تنفيذه.', noteEn: 'Repetitive, structured tasks are the easiest for AI to take over.' },
    acct:   { ar: 'محاسب',              en: 'Accountant',           v: 60, noteAr: 'الأنظمة تتولى المطابقة والتقارير، والإنسان يبقى للتحليل والقرار.', noteEn: 'AI handles reconciliation and reports; people keep analysis and judgment.' },
    dev:    { ar: 'مبرمج',              en: 'Software developer',   v: 45, noteAr: 'الذكاء الاصطناعي يسرّع كتابة الكود، لكن فهم المشكلة والتصميم ما زال بشريًا.', noteEn: 'AI speeds up coding, but understanding problems and design stay human.' },
    eng:    { ar: 'مهندس صناعي',        en: 'Industrial engineer',  v: 35, noteAr: 'الأدوات تحسّن التصميم والصيانة، والمهندس يتخذ القرار على أرض المصنع.', noteEn: 'Tools improve design and maintenance; the engineer decides on the factory floor.' },
    teach:  { ar: 'معلم',               en: 'Teacher',              v: 25, noteAr: 'التحضير والتصحيح يتأتمتان، أما العلاقة مع الطالب فلا.', noteEn: 'Prep and grading can be automated; the relationship with students cannot.' },
    nurse:  { ar: 'ممرض / ممرضة',       en: 'Nurse',                v: 15, noteAr: 'عمل جسدي وإنساني في بيئة غير متوقعة، فالأتمتة فيه محدودة.', noteEn: 'Physical, human work in unpredictable settings limits automation.' },
    tech:   { ar: 'فني صيانة',          en: 'Maintenance technician', v: 20, noteAr: 'الذكاء الاصطناعي يتنبأ بالعطل، لكن الإصلاح يحتاج يدًا بشرية.', noteEn: 'AI predicts failures, but the repair still needs human hands.' }
  };
  Object.entries(jobs).forEach(([k, j]) => {
    const o = document.createElement('option');
    o.value = k; o.dataset.ar = j.ar; o.dataset.en = j.en;
    jobSel.appendChild(o);
  });
  const bar = document.getElementById('jobBar');
  const pct = document.getElementById('jobPct');
  const note = document.getElementById('jobNote');
  const render = () => {
    const ar = html.lang === 'ar';
    [...jobSel.options].forEach(o => o.textContent = ar ? o.dataset.ar : o.dataset.en);
    const j = jobs[jobSel.value];
    bar.style.width = j.v + '%';
    pct.textContent = j.v + '%';
    note.textContent = ar ? j.noteAr : j.noteEn;
  };
  jobSel.addEventListener('change', render);
  document.addEventListener('langchange', render);
  render();
}

/* 8) أداة كتابة المراجع (صفحة المراجع) - تحفظ في المتصفح */
const refForm = document.getElementById('refForm');
if (refForm) {
  const list = document.getElementById('myRefs');
  let refs = [];
  try { refs = JSON.parse(localStorage.getItem('myRefs') || '[]'); } catch (e) {}
  const save = () => { try { localStorage.setItem('myRefs', JSON.stringify(refs)); } catch (e) {} };
  const render = () => {
    list.innerHTML = '';
    const ar = html.lang === 'ar';
    refs.forEach((r, i) => {
      const li = document.createElement('li');
      // الصيغة: المؤلف/الجهة (السنة). العنوان. الموقع. الرابط. تاريخ الاطلاع
      const parts = [r.author + ' (' + r.year + ').', r.title + '.'];
      if (r.link) parts.push(r.link);
      if (r.date) parts.push((ar ? 'تاريخ الاطلاع: ' : 'Accessed: ') + r.date);
      li.textContent = parts.join(' ');
      const del = document.createElement('button');
      del.className = 'del'; del.type = 'button';
      del.textContent = ar ? 'حذف' : 'Delete';
      del.addEventListener('click', () => { refs.splice(i, 1); save(); render(); });
      li.appendChild(del);
      list.appendChild(li);
    });
    document.getElementById('refEmpty').hidden = refs.length > 0;
  };
  refForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => document.getElementById(id).value.trim();
    if (!v('rAuthor') || !v('rTitle')) {
      document.getElementById('refErr').textContent = html.lang === 'ar'
        ? 'اكتب اسم الكاتب أو الجهة وعنوان المصدر.' : 'Enter the author/organisation and the title.';
      return;
    }
    document.getElementById('refErr').textContent = '';
    refs.push({ author: v('rAuthor'), year: v('rYear') || 'n.d.', title: v('rTitle'), link: v('rLink'), date: v('rDate') });
    save(); render(); refForm.reset();
  });
  document.addEventListener('langchange', render);
  document.getElementById('printRefs')?.addEventListener('click', () => window.print());
  render();
}
