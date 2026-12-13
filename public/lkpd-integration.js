(() => {
  'use strict';

  const currentScript = document.currentScript;
  const config = {
    key: currentScript?.dataset.materialKey || '',
    title: currentScript?.dataset.materialTitle || 'LKPD',
    storageKey: currentScript?.dataset.storageKey || '',
    answerPrefix: currentScript?.dataset.answerPrefix || 'ans',
    isTitration: currentScript?.dataset.materialKey === 'titration'
  };
  const SUPABASE_URL = 'https://fdxzsszqwoturvkxmxas.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_nmHZzscFNlAIpf7PDgLWGg_AWBK9cco';
  const SESSION_KEY = `academia-lkpd-session-v1:${config.key}`;
  let client = null;
  let access = null;
  let session = null;
  let materialTitle = config.title;
  let lastAttemptedSubmissionId = null;

  if (!config.key) return;

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function addBaseUi() {
    const style = document.createElement('style');
    style.textContent = `
      .academia-lkpd-topbar{position:sticky;top:0;z-index:900;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.7rem clamp(1rem,4vw,2.5rem);background:linear-gradient(110deg,#211735,#332050 58%,#4a3274);color:#fff;box-shadow:0 8px 24px #20163028}
      .academia-lkpd-brand{display:flex;align-items:center;gap:.72rem;font:800 .95rem/1.15 Inter,system-ui,sans-serif;letter-spacing:.06em}.academia-lkpd-mark{display:grid;place-items:center;width:2.45rem;height:2.45rem;border:1px solid #ffffff40;border-radius:.8rem;background:#ffffff15;font-size:1.1rem}.academia-lkpd-brand small{display:block;margin-top:.2rem;color:#d6cbed;font-size:.72rem;font-weight:500;letter-spacing:0}
      .academia-lkpd-nav{display:flex;align-items:center;gap:.55rem}.academia-lkpd-nav a,.academia-lkpd-nav button{border:1px solid #ffffff42;border-radius:.7rem;background:#ffffff12;color:#fff;padding:.58rem .85rem;font:700 .78rem Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer}.academia-lkpd-nav a:hover,.academia-lkpd-nav button:hover{background:#ffffff25}
      .academia-lkpd-gate{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;overflow:auto;padding:1rem;background:#14101dd9;backdrop-filter:blur(8px);font-family:Inter,system-ui,sans-serif;color:#19162a}.academia-lkpd-gate[hidden]{display:none}.academia-lkpd-gate-card{width:min(100%,48rem);max-height:calc(100vh - 2rem);overflow:auto;border:1px solid #e4def2;border-radius:1.2rem;background:#fff;padding:clamp(1.1rem,3vw,2rem);box-shadow:0 28px 85px #09061166}.academia-lkpd-gate-kicker{display:inline-flex;border-radius:99px;background:#f1ebff;color:#603ab7;padding:.38rem .72rem;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.academia-lkpd-gate-card h1{margin:.85rem 0 .3rem;font-size:clamp(1.4rem,4vw,1.9rem);line-height:1.2;color:#17152a}.academia-lkpd-gate-card p{margin:.3rem 0;color:#68748a;font-size:.9rem;line-height:1.5}.academia-lkpd-gate-form{margin-top:1.2rem}.academia-lkpd-gate-form label{display:block;margin:.45rem 0 .32rem;color:#343148;font-size:.78rem;font-weight:750}.academia-lkpd-gate-form input{width:100%;min-width:0;border:1px solid #d9dbea;border-radius:.65rem;padding:.68rem .75rem;background:#fff;color:#1d1b2c;font:500 .86rem Inter,system-ui,sans-serif;outline:none}.academia-lkpd-gate-form input:focus{border-color:#7c57d1;box-shadow:0 0 0 3px #8b66df2b}.academia-lkpd-code-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.55rem}.academia-lkpd-gate button[type=submit],.academia-lkpd-primary{border:0;border-radius:.65rem;background:linear-gradient(110deg,#7047d1,#5733b2);color:#fff;padding:.72rem 1rem;font:750 .83rem Inter,system-ui,sans-serif;cursor:pointer}.academia-lkpd-gate button:disabled,.academia-lkpd-primary:disabled{opacity:.58;cursor:wait}.academia-lkpd-roster{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem;margin-top:.7rem}.academia-lkpd-member{display:grid;grid-template-columns:1.65rem minmax(0,.8fr) minmax(0,1.4fr);align-items:center;gap:.38rem}.academia-lkpd-number{display:grid;place-items:center;width:1.55rem;height:1.55rem;border-radius:50%;background:#f1ebff;color:#623bb9;font-size:.72rem;font-weight:800}.academia-lkpd-member input{padding:.6rem .62rem;font-size:.78rem}.academia-lkpd-summary{margin-top:.8rem!important;border:1px solid #e7ddff;border-radius:.7rem;background:#faf8ff;padding:.72rem .8rem;color:#46336e!important}.academia-lkpd-message{min-height:1.2rem;margin:.55rem 0!important;font-size:.78rem!important}.academia-lkpd-message.error{color:#bf2547!important}.academia-lkpd-message.success{color:#087d5c!important}.academia-lkpd-roster-wrap{margin-top:1rem;border-top:1px solid #ececf2;padding-top:.9rem}.academia-lkpd-submit{width:100%;margin-top:.6rem}.academia-lkpd-footnote{font-size:.72rem!important;margin-top:.75rem!important}
      .academia-lkpd-actionbar{position:fixed;z-index:700;right:1rem;bottom:1rem;display:flex;align-items:center;gap:.55rem;padding:.55rem;border:1px solid #e0d8f0;border-radius:1rem;background:#fffF;box-shadow:0 12px 35px #21173522;backdrop-filter:blur(8px);font-family:Inter,system-ui,sans-serif}.academia-lkpd-actionbar button{border:1px solid #ded8eb;border-radius:.7rem;background:#fff;color:#382c59;padding:.65rem .9rem;font:750 .78rem Inter,system-ui,sans-serif;cursor:pointer}.academia-lkpd-actionbar .academia-lkpd-primary{border:0;background:linear-gradient(110deg,#7047d1,#5733b2);color:white}.academia-lkpd-actionbar button:disabled{opacity:.58;cursor:wait}.academia-lkpd-state{max-width:15rem;color:#647087;font-size:.72rem;line-height:1.3}
      .academia-lkpd-print{display:none}
      @media(max-width:640px){.academia-lkpd-nav a{display:none}.academia-lkpd-roster{grid-template-columns:1fr}.academia-lkpd-code-row{grid-template-columns:1fr}.academia-lkpd-code-row button{width:100%}.academia-lkpd-actionbar{right:.55rem;bottom:.55rem;left:.55rem;justify-content:space-between}.academia-lkpd-state{max-width:8rem}.academia-lkpd-actionbar button{padding:.62rem .7rem;font-size:.72rem}}
      @media print{body>*{visibility:hidden!important}#academiaLkpdPrintReport,#academiaLkpdPrintReport *{visibility:visible!important}#academiaLkpdPrintReport{display:block!important;position:absolute;inset:0 auto auto 0;width:100%;padding:12mm;background:#fff!important;color:#172033!important;font:10pt/1.45 Arial,sans-serif}#academiaLkpdPrintReport h1{font-size:20pt;margin:0 0 4mm}#academiaLkpdPrintReport h2{font-size:13pt;margin:6mm 0 2mm}#academiaLkpdPrintReport .report-meta{display:grid;grid-template-columns:1fr 1fr;gap:2mm 8mm;border:1px solid #d8deea;border-radius:3mm;padding:4mm}#academiaLkpdPrintReport table{width:100%;border-collapse:collapse;font-size:8.5pt}#academiaLkpdPrintReport th,#academiaLkpdPrintReport td{border:1px solid #cdd4e1;padding:2mm;vertical-align:top;text-align:left}#academiaLkpdPrintReport th{background:#f0ecf8!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}#academiaLkpdPrintReport .answer{white-space:pre-wrap;border:1px solid #d8deea;border-radius:2mm;padding:3mm;margin:2mm 0;break-inside:avoid}#academiaLkpdPrintReport .members{columns:2}#academiaLkpdPrintReport .report-foot{margin-top:7mm;border-top:1px solid #cdd4e1;padding-top:3mm;color:#647087;font-size:8pt}}
      @media(prefers-reduced-motion:reduce){.academia-lkpd-gate *{scroll-behavior:auto!important;transition:none!important}}
    `;
    document.head.append(style);

    const topbar = document.createElement('header');
    topbar.className = 'academia-lkpd-topbar';
    topbar.innerHTML = `<a class="academia-lkpd-brand" href="./lkpd.html"><span class="academia-lkpd-mark" aria-hidden="true">A</span><span>ACADEMIA<small>Ruang akademik · LKPD Online</small></span></a><nav class="academia-lkpd-nav"><a href="./lkpd.html">Semua LKPD</a><a href="./index.html">Kembali ke ACADEMIA</a><button type="button" id="academiaLkpdChangeGroup">Ganti kelompok</button></nav>`;
    document.body.insertBefore(topbar, document.body.firstChild);

    const gate = document.createElement('section');
    gate.id = 'academiaLkpdGate';
    gate.className = 'academia-lkpd-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'academiaLkpdGateTitle');
    gate.innerHTML = `<div class="academia-lkpd-gate-card"><span class="academia-lkpd-gate-kicker">ACADEMIA · LKPD Online</span><h1 id="academiaLkpdGateTitle">Mulai ${escapeHtml(config.title)}</h1><p>Masukkan token dari guru dan data tepat enam anggota kelompok. NIS serta nama akan dicocokkan dengan daftar siswa pada kelas tugas.</p><form id="academiaLkpdTokenForm" class="academia-lkpd-gate-form"><label for="academiaLkpdToken">Token akses</label><div class="academia-lkpd-code-row"><input id="academiaLkpdToken" autocomplete="one-time-code" maxlength="24" required placeholder="Masukkan token dari guru"><button id="academiaLkpdCheck" type="submit">Periksa token</button></div><p id="academiaLkpdTokenMessage" class="academia-lkpd-message" aria-live="polite"></p></form><p id="academiaLkpdAccessSummary" class="academia-lkpd-summary" hidden></p><form id="academiaLkpdGroupForm" class="academia-lkpd-roster-wrap" hidden><strong>Anggota kelompok (wajib 6 siswa)</strong><p>Isi NIS dan nama lengkap sesuai Data Siswa ACADEMIA.</p><div id="academiaLkpdMembers" class="academia-lkpd-roster"></div><p id="academiaLkpdGroupMessage" class="academia-lkpd-message" aria-live="polite"></p><button id="academiaLkpdStart" class="academia-lkpd-primary academia-lkpd-submit" type="submit">Validasi enam siswa & buka LKPD</button></form><p class="academia-lkpd-footnote">Jika nama atau NIS tidak cocok, minta guru memeriksa Data Siswa dan kelas pada token.</p></div>`;
    document.body.append(gate);
    document.documentElement.classList.remove('academia-lkpd-booting');

    const actionbar = document.createElement('div');
    actionbar.className = 'academia-lkpd-actionbar';
    actionbar.innerHTML = `<span id="academiaLkpdActionState" class="academia-lkpd-state">Validasi token dan kelompok untuk mulai.</span><button type="button" id="academiaLkpdExport">Ekspor PDF</button><button type="button" id="academiaLkpdSubmit" class="academia-lkpd-primary" disabled>Kirim LKPD</button>`;
    document.body.append(actionbar);

    const printHost = document.createElement('article');
    printHost.id = 'academiaLkpdPrintReport';
    printHost.className = 'academia-lkpd-print';
    document.body.append(printHost);

    document.getElementById('academiaLkpdMembers').innerHTML = Array.from({length:6}, (_, index) => `<div class="academia-lkpd-member"><span class="academia-lkpd-number">${index + 1}</span><input type="text" data-member-nis="${index}" required autocomplete="off" inputmode="numeric" aria-label="NIS siswa ${index + 1}" placeholder="NIS ${index + 1}"><input type="text" data-member-name="${index}" required autocomplete="name" aria-label="Nama lengkap siswa ${index + 1}" placeholder="Nama lengkap"></div>`).join('');
    lockWorkspace(true);

    document.getElementById('academiaLkpdChangeGroup').addEventListener('click', () => {
      if (!confirm('Ganti token atau kelompok? Draf kelompok tersimpan terpisah dan dapat dilanjutkan kembali.')) return;
      sessionStorage.removeItem(SESSION_KEY);
      location.reload();
    });
    document.getElementById('academiaLkpdToken').addEventListener('input', event => {
      event.target.value = event.target.value.toUpperCase().replace(/[^A-F0-9]/g, '').slice(0, 24);
    });
    document.getElementById('academiaLkpdTokenForm').addEventListener('submit', checkToken);
    document.getElementById('academiaLkpdGroupForm').addEventListener('submit', startGroup);
    document.getElementById('academiaLkpdExport').addEventListener('click', exportPdf);
    document.getElementById('academiaLkpdSubmit').addEventListener('click', submitMaterial);
    if (config.isTitration) {
      document.addEventListener('click', event => {
        if (event.target.closest('#btnFinishAndSubmitGroup')) {
          event.preventDefault();
          event.stopImmediatePropagation();
          document.getElementById('academiaLkpdSubmit').click();
        }
      }, true);
      document.addEventListener('input', saveTitrationDraft);
      document.addEventListener('change', saveTitrationDraft);
    }
  }

  function loadSupabase() {
    if (window.supabase?.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      script.onload = resolve;
      script.onerror = () => reject(new Error('Pustaka Supabase tidak dapat dimuat. Periksa koneksi internet.'));
      document.head.append(script);
    });
  }

  function gateMessage(id, message, kind = '') {
    const element = document.getElementById(id);
    if (!element) return;
    element.textContent = message;
    element.className = `academia-lkpd-message ${kind}`.trim();
  }

  function lockWorkspace(locked) {
    for (const element of Array.from(document.body.children)) {
      if (element.id === 'academiaLkpdGate') continue;
      if ('inert' in element) element.inert = locked;
    }
    document.getElementById('academiaLkpdGate').hidden = !locked;
    if (!locked) document.documentElement.classList.remove('academia-lkpd-pending');
  }

  async function ensureClient() {
    if (client) return client;
    await loadSupabase();
    client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
  }

  async function checkToken(event) {
    event.preventDefault();
    const button = document.getElementById('academiaLkpdCheck');
    const code = document.getElementById('academiaLkpdToken').value.trim().toUpperCase();
    button.disabled = true;
    button.textContent = 'Memeriksa…';
    gateMessage('academiaLkpdTokenMessage', 'Memeriksa token…');
    try {
      const supabase = await ensureClient();
      const {data, error} = await supabase.rpc('get_lkpd_material_access', {p_code: code, p_material_key: config.key});
      if (error) throw error;
      access = data;
      materialTitle = data.title || config.title;
      document.getElementById('academiaLkpdAccessSummary').innerHTML = `<strong>${escapeHtml(materialTitle)}</strong><br>${escapeHtml(data.subject_name || 'Mapel')} · Kelas ${escapeHtml(data.class_name || '—')}${data.due_at ? ` · Batas ${escapeHtml(new Date(data.due_at).toLocaleString('id-ID'))}` : ''}`;
      document.getElementById('academiaLkpdAccessSummary').hidden = false;
      document.getElementById('academiaLkpdGroupForm').hidden = false;
      document.querySelector('[data-member-nis="0"]')?.focus();
      gateMessage('academiaLkpdTokenMessage', 'Token aktif untuk materi ini. Lengkapi enam anggota kelompok.', 'success');
    } catch (error) {
      access = null;
      document.getElementById('academiaLkpdGroupForm').hidden = true;
      document.getElementById('academiaLkpdAccessSummary').hidden = true;
      gateMessage('academiaLkpdTokenMessage', `Token belum dapat digunakan. ${error?.message || error}`, 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Periksa token';
    }
  }

  async function startGroup(event) {
    event.preventDefault();
    if (!access) return gateMessage('academiaLkpdGroupMessage', 'Periksa token terlebih dahulu.', 'error');
    const button = document.getElementById('academiaLkpdStart');
    const members = Array.from({length:6}, (_, index) => ({
      nis: document.querySelector(`[data-member-nis="${index}"]`).value.trim(),
      full_name: document.querySelector(`[data-member-name="${index}"]`).value.trim()
    }));
    if (members.some(member => !member.nis || !member.full_name)) return gateMessage('academiaLkpdGroupMessage', 'Isi NIS dan nama lengkap untuk keenam siswa.', 'error');
    if (new Set(members.map(member => member.nis)).size !== 6) return gateMessage('academiaLkpdGroupMessage', 'NIS setiap anggota harus berbeda.', 'error');
    button.disabled = true;
    button.textContent = 'Memvalidasi…';
    gateMessage('academiaLkpdGroupMessage', 'Memeriksa roster siswa di ACADEMIA…');
    try {
      const supabase = await ensureClient();
      const code = document.getElementById('academiaLkpdToken').value.trim().toUpperCase();
      const {data, error} = await supabase.rpc('start_lkpd_material_group', {p_code: code, p_material_key: config.key, p_members: members});
      if (error) throw error;
      const mustReloadForGroupIsolation = Boolean(lastAttemptedSubmissionId && lastAttemptedSubmissionId !== data.submission_id);
      session = {code, submissionId:data.submission_id, members:data.members || members, access, materialKey:config.key};
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      if (mustReloadForGroupIsolation) { location.reload(); return; }
      openWorkspace();
      gateMessage('academiaLkpdGroupMessage', 'Kelompok tervalidasi.', 'success');
    } catch (error) {
      gateMessage('academiaLkpdGroupMessage', `Kelompok belum dapat dibuka. Pastikan keenam NIS dan nama terdaftar pada kelas token. ${error?.message || error}`, 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Validasi enam siswa & buka LKPD';
    }
  }

  function getSavedSession() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      if (saved?.materialKey === config.key && saved?.code && saved?.submissionId && saved?.members?.length === 6) { lastAttemptedSubmissionId = saved.submissionId; return saved; }
    } catch {}
    return null;
  }

  async function restoreSession() {
    const saved = getSavedSession();
    if (!saved) return;
    try {
      const supabase = await ensureClient();
      const {data:accessData, error:accessError} = await supabase.rpc('get_lkpd_material_access', {p_code:saved.code, p_material_key:config.key});
      if (accessError) throw accessError;
      const {data:startData, error:startError} = await supabase.rpc('start_lkpd_material_group', {p_code:saved.code, p_material_key:config.key, p_members:saved.members});
      if (startError) throw startError;
      if (startData.submission_id !== saved.submissionId) saved.submissionId = startData.submission_id;
      session = {...saved, access:accessData, members:startData.members || saved.members};
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      access = accessData;
      materialTitle = accessData.title || config.title;
      openWorkspace();
    } catch (error) {
      sessionStorage.removeItem(SESSION_KEY);
      gateMessage('academiaLkpdTokenMessage', `Sesi sebelumnya tidak aktif. Masukkan kembali token dan enam anggota kelompok. ${error?.message || ''}`.trim(), 'error');
    }
  }

  function openWorkspace() {
    if (!session) return;
    lockWorkspace(false);
    const className = session.access?.class_name || '—';
    const memberNames = session.members.map(member => member.full_name).join(', ');
    const nameField = document.getElementById('studentName');
    const classField = document.getElementById('studentClass');
    if (nameField) { nameField.value = memberNames; nameField.readOnly = true; nameField.setAttribute('aria-label', 'Enam anggota kelompok tervalidasi'); nameField.dispatchEvent(new Event('input', {bubbles:true})); }
    if (classField) { classField.value = className; classField.readOnly = true; classField.setAttribute('aria-label', 'Kelas sesuai token'); classField.dispatchEvent(new Event('input', {bubbles:true})); }
    const groupTitle = document.getElementById('groupTitleInput');
    const groupClass = document.getElementById('groupClassInput');
    if (groupTitle) { groupTitle.value = `Kelompok ${session.members[0]?.full_name || ''}`; groupTitle.readOnly = true; }
    if (groupClass) { groupClass.value = className; groupClass.readOnly = true; }
    const titrationSubmit = document.getElementById('btnFinishAndSubmitGroup');
    if (titrationSubmit) titrationSubmit.innerHTML = '<span>☁</span> Kirim LKPD ke Guru';
    for (let index=0; index<6; index++) {
      const memberField = document.getElementById(`member${index+1}`);
      if (memberField) { memberField.value = session.members[index]?.full_name || ''; memberField.readOnly = true; }
    }
    document.getElementById('academiaLkpdActionState').textContent = `${memberNames} · ${className}`;
    document.getElementById('academiaLkpdSubmit').disabled = false;
    document.title = `${materialTitle} | LKPD ACADEMIA`;
    restoreTitrationDraft();
  }

  function answerFields() {
    const prefix = config.answerPrefix;
    return Array.from({length:10}, (_, index) => {
      const id = `${prefix}${index+1}`;
      const field = document.getElementById(id);
      const label = field?.closest('div')?.querySelector('label')?.innerText?.trim() || `Pertanyaan ${index+1}`;
      return {id, label:label.replace(/^\s*\d+[.)]?\s*/, ''), value:field?.value?.trim() || ''};
    });
  }

  function tableRows(tableId) {
    const body = document.getElementById(tableId);
    if (!body) return [];
    return Array.from(body.querySelectorAll('tr')).map(row => Array.from(row.querySelectorAll('th,td')).map(cell => cell.innerText.trim())).filter(cells => cells.length && cells.some(Boolean) && !/\bbelum\b/i.test(cells.join(' ')));
  }

  function savedState() {
    if (!config.storageKey) return {};
    try { return JSON.parse(localStorage.getItem(config.storageKey) || '{}') || {}; } catch { return {}; }
  }

  function selectedQuiz() {
    return Object.fromEntries(Array.from(document.querySelectorAll('input[type="radio"]:checked')).map(input => [input.name || input.id, input.value]));
  }

  function collectData() {
    const state = savedState();
    const records = config.isTitration ? tableRows('titrationLkpdTableBody') : Object.entries(state.records || {}).map(([id, record]) => ({id, ...record}));
    return {
      schema_version:1,
      material_key:config.key,
      answers:Object.fromEntries(answerFields().map(answer => [answer.id, answer.value])),
      answer_labels:Object.fromEntries(answerFields().map(answer => [answer.id, answer.label])),
      lab_records:records,
      quiz_answers:selectedQuiz(),
      quiz_score_display:document.getElementById('quizScoreNumber')?.innerText?.trim() || document.getElementById('summaryPreLabScore')?.innerText?.trim() || '',
      practice_date:document.getElementById('practiceDate')?.value || new Date().toISOString().slice(0,10),
      saved_state:config.isTitration ? {} : state,
      submitted_from:location.pathname
    };
  }

  function validateCompletion(data) {
    const unanswered = answerFields().filter(answer => !answer.value);
    if (unanswered.length) return `Lengkapi semua 10 jawaban. Jawaban yang belum diisi: ${unanswered.map(item => item.id.replace(config.answerPrefix, '')).join(', ')}.`;
    if (!Array.isArray(data.lab_records) || data.lab_records.length < 1) return 'Catat sekurang-kurangnya satu percobaan pada simulasi sebelum mengirim LKPD.';
    return '';
  }

  async function submitMaterial() {
    if (!session) return alert('Token dan kelompok enam siswa harus divalidasi sebelum mengirim.');
    const data = collectData();
    const validation = validateCompletion(data);
    if (validation) return alert(validation);
    if (!confirm(`Kirim ${materialTitle} untuk enam anggota kelompok ke guru? Setelah dikirim, guru akan memeriksa dan memasukkan nilai ke Manajemen Nilai.`)) return;
    const button = document.getElementById('academiaLkpdSubmit');
    button.disabled = true;
    button.textContent = 'Mengirim…';
    document.getElementById('academiaLkpdActionState').textContent = 'Mengirim hasil ke ACADEMIA…';
    try {
      const supabase = await ensureClient();
      const {error} = await supabase.rpc('submit_lkpd_material', {
        p_code:session.code,
        p_submission_id:session.submissionId,
        p_material_key:config.key,
        p_material_data:data
      });
      if (error) throw error;
      button.textContent = 'LKPD Terkirim';
      document.getElementById('academiaLkpdActionState').textContent = 'Terkirim ke guru. Nilai akan muncul setelah diperiksa.';
      alert('LKPD berhasil dikirim. Guru dapat membukanya di menu LKPD dan memasukkan nilai ke komponen Tugas untuk keenam siswa.');
    } catch (error) {
      button.disabled = false;
      button.textContent = 'Kirim LKPD';
      document.getElementById('academiaLkpdActionState').textContent = `Belum terkirim: ${error?.message || error}`;
    }
  }

  function reportTable(headers, rows) {
    const head = headers?.length ? `<thead><tr>${headers.map(value => `<th>${escapeHtml(value)}</th>`).join('')}</tr></thead>` : '';
    const body = rows?.length ? rows.map(row => `<tr>${row.map(value => `<td>${escapeHtml(typeof value === 'object' ? JSON.stringify(value) : value)}</td>`).join('')}</tr>`).join('') : `<tr><td>Belum ada percobaan tercatat.</td></tr>`;
    return `<table>${head}<tbody>${body}</tbody></table>`;
  }

  function exportPdf() {
    if (!session) return alert('Masukkan token dan validasi enam siswa terlebih dahulu untuk membuat laporan kelompok.');
    if (config.isTitration) {
      const openButton = document.getElementById('btnOpenExitModal');
      const pdfButton = document.getElementById('btnExportFinalGroupPdf');
      if (!openButton || !pdfButton) return alert('Tombol laporan Titrasi tidak ditemukan.');
      openButton.click();
      window.setTimeout(() => pdfButton.click(), 80);
      return;
    }
    const data = collectData();
    const group = session.members.map((member,index) => `<li>${index+1}. ${escapeHtml(member.full_name)} <span>(${escapeHtml(member.nis)})</span></li>`).join('');
    const answers = answerFields().map((answer,index) => `<div class="answer"><strong>${index+1}. ${escapeHtml(answer.label)}</strong><br>${answer.value ? escapeHtml(answer.value).replace(/\n/g,'<br>') : '<em>Belum diisi</em>'}</div>`).join('');
    const records = Array.isArray(data.lab_records) ? data.lab_records : [];
    const headers = config.key === 'buffer'
      ? ['ID','Sistem','Jenis','pH awal','pH + asam','pH + basa','pH pengenceran']
      : ['ID','Sampel garam','Pengamatan','pH','Sifat larutan'];
    const recordRows = records.map(record => {
      if (Array.isArray(record)) return record;
      return Object.values(record).map(value => typeof value === 'object' ? JSON.stringify(value) : value);
    });
    const rosterRows = session.members.map((member,index) => `<li>${index+1}. ${escapeHtml(member.full_name)} (${escapeHtml(member.nis)})</li>`).join('');
    const quizRows = Object.entries(data.quiz_answers).map(([question,answer]) => [question,answer]);
    const host = document.getElementById('academiaLkpdPrintReport');
    host.innerHTML = `<h1>ACADEMIA · ${escapeHtml(materialTitle)}</h1><p>Laporan kelompok LKPD Online</p><div class="report-meta"><div><strong>Kelas:</strong> ${escapeHtml(session.access?.class_name || '—')}</div><div><strong>Mata pelajaran:</strong> ${escapeHtml(session.access?.subject_name || '—')}</div><div><strong>Tanggal:</strong> ${escapeHtml(data.practice_date)}</div><div><strong>Status:</strong> Pratinjau / arsip kelompok</div><div><strong>Waktu ekspor:</strong> ${escapeHtml(new Date().toLocaleString('id-ID'))}</div></div><h2>Anggota kelompok</h2><ol class="members">${rosterRows}</ol><h2>Data praktikum</h2>${reportTable(headers,recordRows)}<h2>Jawaban LKPD</h2>${answers}<h2>Jawaban kuis</h2>${reportTable(['Butir','Jawaban'],quizRows)}<div class="report-foot">ACADEMIA · Simpan sebagai PDF melalui dialog cetak browser. Token akses tidak dicantumkan pada laporan.</div>`;
    window.print();
  }

  function saveTitrationDraft() {
    if (!session || !config.isTitration) return;
    const answers = Object.fromEntries(Array.from({length:10}, (_, index) => [`t_ans${index+1}`, document.getElementById(`t_ans${index+1}`)?.value || '']));
    try { localStorage.setItem(`academia-lkpd-form-draft-${session.submissionId}`, JSON.stringify(answers)); } catch {}
  }

  function restoreTitrationDraft() {
    if (!session || !config.isTitration) return;
    try {
      const answers = JSON.parse(localStorage.getItem(`academia-lkpd-form-draft-${session.submissionId}`) || '{}');
      Object.entries(answers).forEach(([id,value]) => { const field = document.getElementById(id); if (field) field.value = value; });
    } catch {}
  }

  async function boot() {
    addBaseUi();
    document.getElementById('academiaLkpdToken').focus({preventScroll:true});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
