/* Komponen LKPD ACADEMIA. Tidak menyimpan token atau nama di catatan refleksi. */
window.Lab = (() => {
  const $ = id => document.getElementById(id);
  const esc = x => String(x ?? '—').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
  const schema = {
    buffer: {formula:'Sistem',typeLabel:'Jenis',initialPh:'pH awal',acidPh:'pH + HCl',basePh:'pH + NaOH',waterPh:'pH + air',delta:'|ΔpH| HCl / NaOH'},
    hydrolysis: {formula:'Garam',commonName:'Nama',hydrolyzedIons:'Ion terhidrolisis',hydrolysisType:'Hidrolisis',litmusResult:'Lakmus merah / biru',measuredPh:'pH',nature:'Sifat'},
    titration: {modeTitle:'Sistem',indicator:'Indikator',vAnalyte:'Analit',vTitrant:'Titran',finalPh:'pH akhir',colorLabel:'Warna'},
    asam_basa: {nama_sampel:'Sampel',red:'Lakmus merah',blue:'Lakmus biru',universal:'Universal',ph:'pH',sifat:'Sifat'}
  };
  const prompts = {
    asam_basa:['Bagaimana mengenali sifat air yang tampak serupa?', 'Uji 9 sampel dengan lakmus merah, lakmus biru, indikator universal dan pH meter. Bandingkan hasilnya. pH saja tidak menentukan keamanan air minum.',9],
    hydrolysis:['Mengapa larutan garam bisa bersifat asam atau basa?', 'Uji 8 garam dengan kedua lakmus dan pH meter. Kaitkan sifat larutan dengan ion yang terhidrolisis.',8],
    buffer:['Sistem mana yang paling tahan terhadap perubahan pH?', 'Uji 6 sistem. Tambahkan masing-masing satu kali HCl, NaOH dan air, lalu catat. Setiap perlakuan memakai sampel awal terpisah. Bandingkan |ΔpH| untuk volume yang sama.',6],
    titration:['Bagaimana menentukan konsentrasi larutan X?', 'Pilih 6 alat, jawab prates, lalu titrasi larutan X dua kali dari awal. Catat volume dan warna pada titik akhir. Jelaskan selisih kedua hasil dan bedakan titik akhir dari titik ekuivalen.',2]
  };
  const fields = {hypothesis:'Hipotesis', conclusion:'Kesimpulan berdasarkan data',reflection:'Refleksi dan sumber kesalahan'};
  function table(key,rows) {
    const cols=schema[key] || schema.titration;
    return '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th>No.</th>'+Object.values(cols).map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>{
      if(Array.isArray(r)) r=Object.fromEntries(Object.keys(cols).map((k,j)=>[k,r[j+1]]));
      const delta = x => x != null && r.initialPh != null && Number.isFinite(+x) ? Math.abs(+x - r.initialPh).toFixed(2) : '—';
      return '<tr><td>'+(i+1)+'</td>'+Object.keys(cols).map(k=>'<td>'+esc(k==='delta'?delta(r.acidPh)+' / '+delta(r.basePh):r[k])+'</td>').join('')+'</tr>';
    }).join('')+'</tbody></table></div>';
  }
  function notes(data) {
    return Object.entries(fields).map(([k,l])=>data?.inquiry?.[k]?'<p style="white-space:pre-wrap;overflow-wrap:anywhere"><b>'+l+'</b><br>'+esc(data.inquiry[k])+'</p>':'').join('');
  }
  function quiz(data) {
    const entries=Object.entries(data.quiz_answers||{});
    return entries.map(([name,v],i)=>'<p>'+esc(data.quiz_labels?.[name] || 'Soal '+(i+1))+' · '+esc(data.quiz_choices?.[name] ?? (/^[0-9]$/.test(v)?String.fromCharCode(65+Number(v)):v))+'</p>').join('') || 'Belum dikerjakan';
  }
  let current, done=false, draftKey, getState, saveExtra, firstError='';
  const values = () => Object.fromEntries(Object.keys(fields).map(k=>[k,$('lab-'+k)?.value.trim()||'']));
  function update(write=true){
    if(!current||done)return;
    const d=getState(), total=prompts[current][2];
    const n=Object.values(d.answers).filter(v=>String(v).trim()).length;
    const q=Object.keys(d.quiz_answers).length;
    const nr=d.lab_records.length;
    const summary=nr+'/'+total+' percobaan · '+n+'/'+Object.keys(d.answers).length+' jawaban · '+q+'/'+d.quizTotal+' kuis';
    $('lab-count').textContent=summary;
    const missing=Object.keys(fields).find(k=>!values()[k]);
    firstError=d.issue || (nr<total?'Lengkapi percobaan. '+prompts[current][1]:n<Object.keys(d.answers).length?'Lengkapi jawaban diskusi.':q<d.quizTotal?'Jawab semua soal kuis atau prates.':missing?'Isi '+fields[missing].toLowerCase()+' di Catatan kelompok.':'');
    $('lab-next').textContent=firstError||'Semua bagian lengkap. Periksa data sebelum mengirim.';
    if(current==='buffer'){
      const chart=$('lab-chart');
      const rows=d.lab_records;
      const diffs=rows.map(r=>['acidPh','basePh','waterPh'].map(k=>Math.abs(Number(r[k])-Number(r.initialPh))));
      const max=Math.max(.1,...diffs.flat());
      chart.hidden=!rows.length;
      const key=JSON.stringify(rows);
      if(chart.dataset.snapshot!==key){
        chart.dataset.snapshot=key;
        chart.innerHTML='<strong>Perubahan pH absolut · |ΔpH|</strong><p>Batang yang lebih pendek menunjukkan perubahan yang lebih kecil. Skala hingga '+max.toFixed(2)+'.</p>'+rows.map((r,i)=>'<b>'+esc(r.formula)+'</b>'+diffs[i].map((v,j)=>'<div class="lab-bar"><span>'+['HCl','NaOH','Air'][j]+'</span><i style="width:'+(100*v/max)+'%;background:'+['#c04474','#514bba','#187570'][j]+'"></i><span>'+v.toFixed(2)+'</span></div>').join('')).join('');
      }
    }
    if(write)try{
      saveExtra();
      localStorage.setItem(draftKey, JSON.stringify({inquiry:values(),quiz:d.quiz_answers,date:d.practice_date,sample:d.sample,tools:d.tools,records:d.lab_records,answers:d.answers}));
      $('lab-save').textContent='Draf di perangkat · '+new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
    }catch{ $('lab-save').textContent='Draf gagal disimpan. Jangan tutup halaman.'; }
  }
  function start(key,id,host,reader,restore,save){
    current=key;getState=reader;saveExtra=save;
    draftKey='academia-lab-v2:'+key+':'+id;
    const panel=document.createElement('details');
    panel.id='lab-guide'; panel.open=true;
    panel.innerHTML='<summary>Catatan kelompok <span id="lab-count"></span></summary><div><h2>'+prompts[key][0]+'</h2><p>'+prompts[key][1]+'</p><div class="lab-fields">'+Object.entries(fields).map(([k,l])=>'<label>'+l+'<textarea id="lab-'+k+'" rows="2" maxlength="4000" placeholder="'+({hypothesis:'Kami memperkirakan …',conclusion:'Data menunjukkan …',reflection:'Jika diulang, kami akan …'})[k]+'"></textarea></label>').join('')+'</div><div hidden id="lab-chart"></div><p id="lab-next"></p><small id="lab-save" role="status"></small> <button type="button">Lanjut ke simulasi ↓</button></div>';
    host.prepend(panel);
    panel.querySelector('button').onclick=()=>{panel.open=false;panel.scrollIntoView({block:'start'})};
    let d={};
    try{d=JSON.parse(localStorage.getItem(draftKey)||'{}')||{}}catch{}
    for(const k in fields)$('lab-'+k).value=d.inquiry?.[k]||'';
    restore(d);
    for(const el of document.querySelectorAll('input[type=radio]'))if(d.quiz?.[el.name]===el.value)el.checked=true;
    if(d.date && $('practiceDate'))$('practiceDate').value=d.date;
    if(d.date && $('lkpdTanggal'))$('lkpdTanggal').value=d.date;
    document.addEventListener('input',()=>update());
    document.addEventListener('change',()=>update());
    update();
  }
  function ready(){
    if(done)return false;
    update();
    if(!firstError)return true;
    $('lab-guide').open=true;
    $('lab-guide').scrollIntoView({block:'start'});
    alert(firstError);return false;
  }
  function finish(){
    done=true;
    try{localStorage.removeItem(draftKey)}catch{}
    $('lab-save').textContent='Terkirim ke guru';
    $('lab-next').textContent='Perubahan setelah pengiriman tidak mengubah laporan yang diterima guru.';
  }
  function print(title,group,kelas){
    const d=getState();
    let report=$('lab-paper');
    if(!report){report=document.createElement('article');report.id='lab-paper';document.body.append(report)}
    report.innerHTML='<b>ACADEMIA · Laporan praktikum virtual</b><h1>'+esc(title)+'</h1><p>'+esc(kelas)+' · '+esc(d.practice_date)+' · '+(done?'Terkirim':'Draf')+'</p><ol>'+group.map(m=>'<li>'+esc(m.full_name)+' · '+esc(m.nis)+'</li>').join('')+'</ol>'+notes({inquiry:values()})+'<h2>Data pengamatan</h2>'+table(current,d.lab_records)+'<h2>Analisis</h2>'+Object.entries(d.answers).map(([k,v],i)=>'<section><strong>'+(i+1)+'. '+esc(d.answer_labels?.[k]||'Diskusi')+'</strong><p>'+esc(v||'—')+'</p></section>').join('')+'<h2>Kuis · '+esc(d.quiz_score_display??'Belum selesai')+'</h2>'+quiz(d);
    window.print();
  }
  function rubric(score){
    let box=$('lab-rubric');if(box)box.remove();
    box=document.createElement('details');box.id='lab-rubric';
    box.innerHTML='<summary>Hitung dengan rubrik kelompok</summary><p>Isi 0–100 per aspek. Hasil mengikuti nilai maksimal komponen.</p>'+['Hipotesis','Prosedur','Pengamatan','Analisis','Kesimpulan','Kuis'].map((l,i)=>'<label>'+l+' ('+[10,15,20,25,15,15][i]+'%) <input type="number" min="0" max="100" step="any" disabled></label>').join('')+'<button type="button" class="btn soft">Gunakan hasil</button><output></output>';
    score.parentElement.after(box);
    const inputs=[...box.querySelectorAll('input')];score.step='any';
    box.ontoggle=()=>inputs.forEach(el=>el.disabled=!box.open);
    box.querySelector('button').onclick=()=>{
      if(inputs.some(x=>!x.value||!x.checkValidity())){box.querySelector('output').textContent=' Lengkapi enam skor 0–100.';return}
      const result=inputs.reduce((a,b,i)=>a+Number(b.value)*[10,15,20,25,15,15][i],0)*Number(score.max)/10000;
      score.value=String(Math.round(result*100)/100);box.querySelector('output').textContent=' Nilai kelompok '+score.value;
    };
  }
  return {complete:()=>done,table,notes,quiz,start,update,values,ready,finish,print,rubric};
})();
