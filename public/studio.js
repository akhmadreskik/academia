// ACADEMIA • shared web and Android workspace
window.AcademiaStudio=(()=>{
  'use strict'
  const table='academia_teacher_items', pages=['learning-docs','soal-uh','soal-osn','interactive']
  const dialog=document.createElement('dialog')
  dialog.className='studio'
  document.body.append(dialog)
  const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const days=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']
  const topics=['Kimia Dasar','Termodinamika','Kesetimbangan Kimia','Kinetika Kimia','Elektrokimia','Kimia Organik','Kimia Anorganik','Kimia Analitik','Praktikum Olimpiade']
  const levels=['Mudah','Sedang','Sulit','Sangat sulit'], stages=['OSN-K','OSN-P','Nasional','IChO','Latihan Mandiri'], exams=['UH','PTS / STS','PAS / SAS','TKA','HOTS','Remedial']
  const units=['Jurnal Mengajar','Jadwal Mengajar','Kalender Pendidikan','Program Tahunan','Program Semester','Tracker TP']
  const types=['journal','schedule','calendar','year','term','tp']
  const names=Object.fromEntries(types.map((k,i)=>[k,units[i]]))
  Object.assign(names,{doc:'Arsip dokumen',bank:'Bank Soal',osn:'Soal Olimpiade Kimia',road:'Rencana pembinaan',score:'Hasil latihan',package:'Paket soal',activity:'Aktivitas kelas'})
  const titles=['Perangkat Pembelajaran','Bank Soal','Olimpiade Kimia','Ruang Interaktif']
  const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  const date=x=>new Date(x+'T12:00:00'), full=x=>date(x).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
  let root, page, user, req=0, items=[], error='', current='', filter={},period,selected='',today,ready=false,busy=false,drive='',course=''
  const rows=k=>items.filter(x=>x.kind===k), find=id=>items.find(x=>x.id===id)
  const dates=()=>{const y=Number(period.period.slice(0,4));return period.semester==='Genap'?[(y+1)+'-01-01',(y+1)+'-06-30']:[y+'-07-01',y+'-12-31']}
  function dateMatches(x){
    const [a,b]=dates()
    return (x.until||x.date)>=a && x.date<=b
  }
  const label=(arr,id)=>arr.find(x=>x.id===id)?.name||''
  const student=id=>students.find(x=>x.id===id)?.full_name||'Siswa tidak aktif'
  const group=x=>[label(subjects,x.subject),label(classes,x.cls)].filter(Boolean).join(' · ')
  const options=(arr,val)=>arr.map(z=>{let [v,t]=Array.isArray(z)?z:[z,z];return '<option value="'+e(v)+'" '+(v===val?'selected':'')+'>'+e(t)+'</option>'}).join('')
  const btn=(a,t,v='',s='')=>'<button type="button" data-do="'+a+'" data-id="'+e(v)+'" class="'+s+'">'+t+'</button>'
  const link=(url,t)=>/^https:\/\//i.test(url)?'<a href="'+e(url)+'" target="_blank" rel="noopener noreferrer">'+t+' ↗</a>':''
  const bar=(s,more='')=>'<div class="bar '+more+'">'+s+'</div>'
  const box=s=>'<div class="box">'+s+'</div>'
  const section=s=>'<div class="over">✦ &nbsp; '+s+'</div>'
  const glyph=k=>'<span class="glyph">'+(navIconMarkup[k]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+navIconMarkup[k]+'</svg>':e(k))+'</span>'
  const tile=(k,t,sub,a,v)=>btn(a,glyph(k)+e(t)+'<small>'+e(sub)+'</small>',v,'tile')
  const tiles=s=>'<div class="tiles">'+s+'</div>'
  const meter=(t,n,total)=>'<div><b>'+e(t)+'</b><p>'+n+' / '+total+'</p><progress aria-label="'+e(t)+'" max="'+Math.max(1,total)+'" value="'+n+'"></progress></div>'
  const badge=(t,v)=>'<div><small>'+e(t)+'</small><h3>'+e(v)+'</h3></div>'
  const choose=(key,arr,title,val=filter[key])=>'<select aria-label="'+e(title)+'" data-filter="'+key+'">'+options([['',title],...arr],val)+'</select>'
  const active=arr=>arr.filter(x=>x.is_active!==false).map(x=>[x.id,x.name])
  function art(i){
    const id='paint'+i,ink=['#7951cb','#6944cc','#b07319','#047f97'][i]
    return `<svg viewBox="0 0 320 190" aria-hidden="true" style="color:${ink}">
    <defs><linearGradient id="${id}" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="${i===2?'#ffc653':'#b5a0fc'}"/></linearGradient></defs>
    <ellipse cx="165" cy="161" rx="119" ry="13" fill="#523385" opacity=".09"/>
    <g fill="none" stroke="currentColor" opacity=".2" transform="rotate(-12 150 95)"><ellipse cx="150" cy="95" rx="150" ry="75"/><ellipse cx="150" cy="95" rx="137" ry="65"/></g>
    <g fill="currentColor"><path d="M56 42l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/><circle cx="277" cy="39" r="4"/><circle cx="38" cy="130" r="3"/></g>
    <g transform="translate(51 64) rotate(-8 90 60)" stroke-linejoin="round">
    <path fill="currentColor" d="M0 19Q46 5 89 29Q131 5 178 19L194 101Q147 94 92 111Q45 90 -11 100Z"/>
    <path fill="url(#${id})" stroke="#fff" stroke-width="6" d="M5 8Q46 -4 88 24Q128 -5 171 8L185 89Q137 81 91 103Q44 78 -4 90Z"/>
    <path stroke="#9673d6" fill="none" d="M88 24L91 103M19 28Q42 22 70 38M18 42Q43 36 71 52M17 56Q41 50 70 66M107 38Q134 22 156 28M107 52Q134 36 157 42"/>
    <path fill="currentColor" d="M37 57l17 2-7 54-8-9-10 7Z"/></g>
    ${i===2?`<path fill="#7755b9" d="M186 26h29l21 46 21-46h29l-39 72h-25Z"/><circle cx="236" cy="110" r="47" fill="url(#${id})" stroke="#cc8e26" stroke-width="4"/><path fill="#fff5c9" d="M236 78l10 20 24 4-17 17 4 23-21-11-21 11 4-23-17-17 24-4z"/>`:i===1?'<path stroke="#4f318b" stroke-width="5" fill="#ad8af6" d="M260 16l22 15-77 108-30 18 7-34z"/><path fill="#443273" d="M182 123l23 16-30 18z"/>':`<path fill="#fff" fill-opacity=".75" stroke="currentColor" stroke-width="4" d="M208 36h47m-39 0v45l-39 67q-7 16 10 16h89q17 0 9-16l-39-67V36"/><path fill="currentColor" d="M205 111q23 9 52 0l23 40q3 7-7 7h-84q-9 0-6-7Z"/><g fill="#fff"><circle cx="209" cy="136" r="7"/><circle cx="240" cy="145" r="4"/></g>`}
    </svg>`
  }
  function cover(i,t,sub,actions,top){
    return '<div class="cover"><div><b style="color:#68449f">'+e(top)+'</b><h2>'+e(t)+'</h2><p>'+e(sub)+'</p>'+bar(actions)+'</div>'+art(i)+'</div>'
  }
  function fields(k){
    const cls=['cls','Kelas',active(classes)],subject=['subject','Mata pelajaran',active(subjects)],title=['title','Materi'],day=['date','Tanggal','date'],jp=['jp','Jumlah JP','jp'],notes=['notes','Catatan','area',true],url=['url','Tautan HTTPS','url',true],p=['period','Tahun ajaran','year'],s=['semester','Semester',['Ganjil','Genap']],topic=['topic','Bidang kimia',topics],status=['status','Status',['Direncanakan','Berlangsung','Selesai']],goal=['goal','Tujuan pembelajaran'],start=['start','Mulai','time'],end=['end','Selesai','time']
    const question=[['title','Pertanyaan','area'],['level','Kesulitan',levels],['cog','Kognitif',['C1','C2','C3','C4','C5','C6']],['answer','Kunci jawaban dan pembahasan','area'],url]
    return {
      journal:[day,cls,subject,jp,title,['meet','Pertemuan ke','jp'],['session','Sesi absensi terkait','session',true],['goal','Tujuan pembelajaran','text',true],['notes','Kegiatan dan refleksi','area'],['follow','Tindak lanjut','area',true],url],
      schedule:[p,s,cls,subject,['weekday','Hari',days],jp,start,end,title],
      calendar:[['date','Mulai','date'],['until','Sampai','date'],['title','Kegiatan'],['status','Jenis',['Libur','Kegiatan tanpa KBM','Agenda']]],
      year:[p,cls,subject,title,jp,notes],term:[p,s,cls,subject,day,jp,title,goal,notes],
      tp:[p,s,cls,subject,['title','Tujuan pembelajaran','area'],status,['mastery','Siswa tuntas','count',true],['evaluated','Siswa dinilai','jp',true],['notes','Bukti asesmen / tindak lanjut','area',true],url],
      doc:[['title','Nama dokumen'],['category','Jenis',['CP','TP','ATP','Program Tahunan','Program Semester','Kalender','Modul Ajar','KKTP','Rubrik','Supervisi','Lainnya']],p,s,['url','Tautan HTTPS','url'],notes],
      bank:[subject,cls,['category','Kategori',exams],['topic','Materi'],...question],
      osn:[topic,['category','Seleksi',stages],['year','Tahun soal','number'],...question],
      road:[topic,day,['until','Target selesai','date'],['title','Fokus pembinaan'],status,notes,url],
      score:[['student','Siswa',students.filter(a=>a.status!=='inactive').map(a=>[a.id,a.full_name+' · '+(a.nis||'')])],topic,day,['title','Latihan'],['score','Nilai (0–100)','score'],notes],
      activity:[['title','Nama aktivitas'],['category','Jenis',['Kuis','Game edukasi','Coding Lab','Polling','Video','Simulasi']],['url','Tautan HTTPS','url'],notes],
      package:[['title','Nama paket'],subject,cls,['category','Kategori',exams],['topic','Materi (kosong untuk semua)','text',true],['cog','Kognitif',['C1','C2','C3','C4','C5','C6'],true],...levels.map((l,i)=>['n'+i,'Jumlah · '+l,'count'])]
    }[k]
  }
  function defaults(){
    const y=$('gradeYear').value||'2026/2027'
    return {period:y,semester:$('gradeSemester').value==='2'?'Genap':'Ganjil'}
  }
  async function edit(k,x={},preset={}){
    const f=fields(k), d={date:today,until:today,...period,n0:0,n1:0,n2:0,n3:0,year:new Date().getFullYear(),...preset,...x}
    dialog.innerHTML='<form>'+bar('<h2>'+(x.id?'Edit ':'Tambah ')+names[k]+'</h2>'+btn('close','Tutup'),'spread')+'<div class="fields">'+f.map(([key,t,type,opt])=>{
      const a=' name="'+key+'" '+(opt?'':'required'),v=e(d[key]),numeric=['number','score','jp','count'].includes(type)
      return '<label>'+e(t)+(opt?' (opsional)':'')+(Array.isArray(type)||type==='session'?'<select'+a+'><option value="">Pilih…</option>'+options(type==='session'?[]:type,d[key])+'</select>':type==='area'?'<textarea maxlength="5000" rows="3"'+a+'>'+v+'</textarea>':'<input maxlength="400" '+a+' type="'+(numeric?'number':type==='year'?'text':type||'text')+'" '+(numeric?'min="'+(type==='jp'?1:type==='number'?1900:0)+'" max="'+(type==='score'?100:type==='number'?2100:999)+'" step="'+(type==='score'?0.01:1)+'"':'')+' value="'+v+'">')+'</label>'
    }).join('')+'</div><p role="alert"></p><button class="solid" type="submit">'+(k==='package'?'Susun dan simpan':'Simpan')+'</button></form>'
    const form=dialog.querySelector('form'), warn=form.querySelector('p')
    if(!dialog.open)dialog.showModal()
    if(k==='journal'){
      const a=form.elements
      let seq=0
      async function sessions(){
        const n=++seq
        a.session.innerHTML='<option value="">Tanpa tautan absensi</option>'
        if(!a.cls.value||!a.subject.value||!a.date.value)return
        const r=await db.from('attendance_sessions').select('id,meeting_number').eq('class_id',a.cls.value).eq('subject_id',a.subject.value).eq('meeting_date',a.date.value)
        if(n!==seq)return
        if(r.error){warn.textContent='Sesi absensi belum dapat dimuat.';return}
        a.session.innerHTML+=options(r.data.map(z=>[z.id,'Pertemuan '+z.meeting_number]),d.session)
        if(r.data.length===1&&!x.id){a.session.value=r.data[0].id;a.meet.value=r.data[0].meeting_number}
        a.session.onchange=()=>{const m=r.data.find(z=>z.id===a.session.value);if(m)a.meet.value=m.meeting_number}
      }
      for(const key of ['date','cls','subject'])a[key].onchange=sessions
      sessions()
    }
    form.onsubmit=async event=>{
      event.preventDefault()
      if(busy)return
      const data=Object.fromEntries([...new FormData(form)].map(([a,b])=>[a,b.trim()]))
      try{
        if(f.some(([a,,,opt])=>!opt&&!data[a]))throw Error('Lengkapi kolom wajib terlebih dahulu.')
        if(data.period&&(!/^\d{4}\/\d{4}$/.test(data.period)||+data.period.slice(5)!==+data.period.slice(0,4)+1))throw Error('Contoh tahun ajaran 2026/2027.')
        if(data.url&&!/^https:\/\//i.test(data.url))throw Error('Gunakan tautan HTTPS.')
        if(data.until<data.date||data.end<=data.start&&data.end)throw Error('Periksa urutan waktu.')
        if(k==='tp'&&((!!data.mastery)!==(!!data.evaluated)||+data.mastery>+data.evaluated||data.evaluated&&!data.notes))throw Error('Isi jumlah tuntas, jumlah dinilai, dan bukti asesmen secara konsisten.')
        if(k==='schedule'&&rows(k).some(r=>r.id!==x.id&&r.period===data.period&&r.semester===data.semester&&r.weekday===data.weekday&&r.start<data.end&&r.end>data.start))throw Error('Jadwal bertabrakan dengan jam mengajar lain.')
        if(k==='package'){
          data.questions=[]
          levels.forEach((lv,i)=>{
            const pool=rows('bank').filter(r=>r.subject===data.subject&&r.cls===data.cls&&r.category===data.category&&(!data.topic||r.topic.toLowerCase()===data.topic.toLowerCase())&&(!data.cog||data.cog===r.cog)&&r.level===lv)
            if(pool.length<+data['n'+i])throw Error('Soal '+lv+' tersedia '+pool.length+'. Kurangi jumlah atau perluas filter.')
            for(let j=0;j<+data['n'+i];j++){const q=pool.splice(Math.floor(Math.random()*pool.length),1)[0];data.questions.push([q.title,q.answer])}
          })
          if(!data.questions.length)throw Error('Tentukan jumlah soal.')
        }
        await save(k,x.id,data)
      }catch(err){warn.textContent=err.message}
    }
  }
  function unpack({kind,id,payload,revision}){
    return {...payload,kind,id,revision}
  }
  async function save(kind,id,payload){
    if(!ready||busy||currentUser?.id!==user)throw Error('Muat ulang data terlebih dahulu.')
    busy=true
    const uid=user
    try{
      let query=db.from(table)
      if(id){
        const old=find(id)
        query=(payload?query.update({payload,revision:crypto.randomUUID()}):query.delete()).eq('id',id).eq('revision',old.revision)
      }else query=query.insert({kind,payload})
      const {data,error}=await query.select().single()
      if(error)throw Error(error.code==='PGRST116'?'Data sudah berubah. Muat ulang sebelum mengedit.':'Gagal menyimpan. Periksa koneksi, izin dan ukuran data. '+error.message)
      if(user!==uid)return
      items=items.filter(r=>r.id!==id)
      if(payload){
        items.unshift(unpack(data))
        if(payload.period)period={period:payload.period,semester:payload.semester||period.semester}
        if(['journal','calendar'].includes(kind)&&!dateMatches(payload)){
          const d=date(payload.date),y=d.getFullYear()-(d.getMonth()<6?1:0)
          period={period:y+'/'+(y+1),semester:d.getMonth()<6?'Genap':'Ganjil'}
        }
      }
      dialog.close()
      current=kind;filter={};render()
      if(payload&&kind==='package')preview(find(data.id))
      else root.querySelector('[data-list]')?.scrollIntoView({block:'nearest'})
    }finally{busy=false}
  }
  function inPeriod(x){return x.period===period.period&&(!x.semester||x.semester===period.semester)}
  function effective(){
    const y=+period.period.slice(0,4),second=period.semester==='Genap'
    const start=new Date(y+(second?1:0),second?0:6,1,12),end=new Date(y+(second?1:0),second?6:12,1,12)
    const slots=rows('schedule').filter(inPeriod),alloc=new Map(),off=rows('calendar').filter(x=>x.status!=='Agenda')
    let count=0
    for(let d=new Date(start);d<end;d.setDate(d.getDate()+1)){
      const day=iso(d),list=slots.filter(x=>x.weekday===days[d.getDay()])
      if(!list.length||off.some(x=>day>=x.date&&day<=x.until))continue
      count++
      list.forEach(x=>{const key=group(x);alloc.set(key,(alloc.get(key)||0)+Number(x.jp))})
    }
    return box('<h3>'+count+' hari mengajar efektif</h3><p>Estimasi '+(second?'Januari–Juni':'Juli–Desember')+' dari jadwal mingguan, dikurangi libur dan kegiatan tanpa KBM.</p>'+[...alloc].map(([key,n])=>'<p>'+e(key)+' · '+n+' JP tersedia · '+rows('term').filter(x=>inPeriod(x)&&group(x)===key).reduce((s,x)=>s+Number(x.jp),0)+' JP rencana · '+rows('journal').filter(x=>group(x)===key&&date(x.date)>=start&&date(x.date)<end).reduce((s,x)=>s+Number(x.jp),0)+' JP jurnal</p>').join(''))
  }
  function teaching(){
    const clock=new Date().toTimeString().slice(0,5)
    const slots=rows('schedule').filter(x=>inPeriod(x)&&x.weekday===days[date(today).getDay()]).sort((a,b)=>a.start.localeCompare(b.start))
    if(!dateMatches({date:today}))slots.length=0
    const lesson=slots.find(x=>x.end>clock)||slots.at(-1),off=rows('calendar').find(x=>x.date<=today&&x.until>=today&&x.status!=='Agenda')
    selected=off?'':lesson?.id
    const tp=rows('tp').filter(x=>inPeriod(x)&&(!course||x.cls===course))
    const years=items.filter(x=>x.date).map(x=>{const d=date(x.date),y=d.getFullYear()-(d.getMonth()<6?1:0);return y+'/'+(y+1)})
    return bar(section('01  Agenda hari ini')+bar('<select data-filter="period" aria-label="Tahun ajaran">'+options([...new Set([defaults().period,...years,...items.map(x=>x.period).filter(Boolean)])].sort(),period.period)+'</select><select data-filter="semester" aria-label="Semester">'+options(['Ganjil','Genap'],period.semester)+'</select>','period'),'spread')+
    cover(0,off?.title||(lesson?group(lesson):'Agenda mengajar'),off?'Tidak ada KBM hari ini.':lesson?lesson.start+' – '+lesson.end+'  ·  '+lesson.title:'Belum ada jadwal hari ini. Siapkan jadwal atau catat pertemuan.',btn('journal','Isi Jurnal',selected||'','solid')+(selected?btn('attendance','Absensi',selected):btn('new','Tambah jadwal','schedule')),full(today))+
    (slots.length>1&&!off?box(slots.map(x=>bar('<b>'+e(x.start+' · '+group(x))+'</b>'+btn('journal','Isi Jurnal',x.id),'spread')).join('')):'')+
    section('02  Perangkat guru')+tiles(types.map((k,i)=>tile(['assignments','history','attendance','classes','book','grades'][i],units[i],['Catatan pertemuan','Jadwal per kelas','Hari efektif dan libur','Alokasi waktu setahun','Rencana per semester','Tujuan pembelajaran'][i],'open',k)).join(''))+
    box(bar('<b>Pelaksanaan TP</b>'+choose('course',active(classes),'Semua kelas',course)+btn('open','Lihat capaian','tp'),'spread')+meter('TP selesai',tp.filter(x=>x.status==='Selesai').length,tp.length))+
    bar(btn('open','Arsip dokumen','doc')+link(drive,'Folder Drive')+btn('refresh','Muat ulang'))
  }
  function stats(k){
    let list=rows(k)
    return box(bar(badge('Koleksi soal',list.length)+badge('Materi',new Set(list.map(x=>x.topic)).size)+(k==='bank'?badge('Paket asesmen',rows('package').length):badge('Siswa berlatih',new Set(rows('score').map(x=>x.student)).size)+badge('Catatan latihan',rows('score').length)),'spread'))
  }
  function library(osn){
    const k=osn?'osn':'bank',a=osn?topics:exams
    return section(osn?'01  Pembinaan prestasi':'01  Koleksi asesmen')+
    cover(osn?2:1,titles[page],osn?'Kelola soal, susun rencana pembinaan, dan pantau latihan siswa.':'Pilih soal sesuai tujuan pembelajaran dan susun paket siap cetak.',btn('new','＋ Tambah soal',k,'solid')+(osn?btn('quiz','Simulasi','osn'):btn('new','Susun paket','package'))+link(drive,'Google Drive'),osn?'OSN  /  Kimia':'Asesmen sekolah')+stats(k)+section(osn?'02  Materi Olimpiade':'02  Kategori soal')+
    tiles(a.map((t,i)=>tile(osn?['Na','ΔH','⇌','k','E°','C₆','Fe','pH','lab'][i]:['questions','classes','assignments','medal','grades','history'][i],t,rows(k).filter(x=>x[osn?'topic':'category']===t).length+' soal','filter',t)).join(''))+
    section(osn?'03  Pembinaan dan arsip':'03  Perpustakaan')+bar(btn('open','Semua soal',k)+(osn?btn('open','Rencana pembinaan','road')+btn('open','Analisis siswa','score')+btn('tools','Referensi kimia'):btn('open','Paket tersimpan','package')+btn('quiz','Latihan','bank'))+btn('refresh','Muat ulang'))
  }
  function interactive(){
    return section('01  Aktivitas kelas')+cover(3,'Ruang Interaktif','Bagikan kegiatan kelas dan pantau hasil praktikum kelompok.',btn('go','Kelola token & hasil','lkpd','solid')+btn('go','Pengumpulan tugas','assignments')+btn('new','＋ Aktivitas','activity'),'Laboratorium virtual')+
    section('02  Pilih praktikum')+tiles(['Asam-Basa','Hidrolisis','Buffer','Titrasi'].map((t,i)=>tile(['pH','Kₕ','ΔpH','mL'][i],['Asam-Basa','Hidrolisis','Larutan Penyangga','Titrasi Asam-Basa'][i],'Siapkan token kelas','lab',t)).join(''))+
    box(bar(linkLocal('lkpd.html','Katalog siswa')+btn('open','Tautan kegiatan','activity')+btn('refresh','Muat ulang')))
  }
  function linkLocal(path,t){return '<a href="'+path+'">'+t+' ↗</a>'}
  function radar(){
    const list=rows('score').filter(x=>x.student===filter.student)
    if(!filter.student||!list.length)return '<p>Pilih siswa untuk menampilkan analisis per materi.</p>'
    const groups=topics.map(t=>list.filter(x=>x.topic===t)),v=groups.map(g=>g.length?Math.round(g.reduce((s,r)=>s+Number(r.score),0)/g.length):null)
    const point=(i,r)=>[170+Math.sin(i*2*Math.PI/9)*r,170-Math.cos(i*2*Math.PI/9)*r].join(',')
    const poly=r=>topics.map((_,i)=>point(i,r)).join(' ')
    return '<svg class="chart" viewBox="0 0 340 340" aria-label="Rata-rata nilai per bidang">'+[30,60,90,120].map(r=>'<polygon points="'+poly(r)+'" stroke="#ddd6ef" fill="none"/>').join('')+
    (v.every(n=>n!==null)?'<polygon points="'+v.map((n,i)=>point(i,n*1.2)).join(' ')+'" fill="#7753cc44" stroke="#7454c6"/>':'')+
    v.map((n,i)=>'<g transform="translate('+point(i,144)+')"><text text-anchor="middle" fill="#553895">'+(i+1)+'</text></g>'+(n===null?'':'<circle transform="translate('+point(i,n*1.2)+')" r="5" fill="#6542cb"/>')).join('')+'</svg>'+v.map((n,i)=>'<p>'+(i+1)+'. '+topics[i]+' · '+(n===null?'Belum ada data':n+'/100 • '+groups[i].length+' latihan')+'</p>').join('')
  }
  function listUI(){
    const k=current,bank=['bank','osn'].includes(k),osn=k==='osn'
    if(!k)return ''
    const keys=fields(k)
    const opts=keys.filter(([a,,t])=>Array.isArray(t)&&!a.startsWith('status')&&['cls','subject','student','category','cog','level','topic'].includes(a))
    const list=rows(k).filter(x=>page!==0||inPeriod(x)||!x.period)
    const years=[...new Set(list.map(x=>x.year).filter(Boolean))]
    return '<div class="box" data-list>'+bar('<h3>'+names[k]+'</h3>'+btn('new','＋ Tambah',k,'solid')+btn('csv','Ekspor CSV')+btn('collapse','Tutup'))+
    '<div class="bar line"><input type="search" data-filter="q" placeholder="Cari di sini…" aria-label="Cari" value="'+e(filter.q)+'">'+opts.map(([a,t,o])=>choose(a,o,t)).join('')+(osn?choose('year',years,'Tahun'):'')+btn('clear','Reset')+'</div>'+
    (bank?'<div class="meters">'+levels.map(t=>meter(t,list.filter(x=>x.level===t).length,list.length)).join('')+'</div><p>'+['C1','C2','C3','C4','C5','C6'].map(t=>t+' · '+list.filter(x=>x.cog===t).length).join('　')+'</p>'+btn('quiz','Latihan sesuai filter',k):'')+
    (k==='score'?radar():'')+(k==='calendar'||k==='term'?effective():'')+
    '<div data-results></div></div>'
  }
  function matching(){
    return rows(current).filter(x=>(page!==0||(x.period?inPeriod(x):dateMatches(x)))&&Object.entries(filter).every(([k,v])=>!v||(k==='q'?[...Object.values(x),group(x),x.student&&student(x.student)].join(' ').toLowerCase().includes(v.toLowerCase()):x[k]===v)))
  }
  function results(){
    const node=root.querySelector('[data-results]')
    if(!node)return
    const list=matching()
    const docs=['CP','TP','ATP','Program Tahunan','Program Semester','Kalender','Modul Ajar','KKTP']
    const missing=docs.filter(key=>!list.some(x=>x.category===key))
    const summary=current==='doc'?meter('Jenis dokumen terarsip',docs.length-missing.length,docs.length)+'<p>Belum diarsipkan · '+(missing.join(', ')||'—')+'</p>':current==='road'?meter('Tahapan selesai',list.filter(x=>x.status==='Selesai').length,list.length):''
    node.innerHTML=summary+'<p>'+list.length+' hasil</p>'+list.map(x=>{
      const meta=[x.date,x.weekday,x.start,group(x),x.student&&student(x.student),x.score&&x.score+'/100',x.category,x.topic,x.level,x.cog,x.status,x.evaluated&&x.mastery+'/'+x.evaluated+' tuntas',x.jp&&x.jp+' JP'].filter(Boolean)
      return bar('<div><b>'+e(x.title)+'</b><p>'+e(meta.join(' · '))+'</p></div>'+bar(btn('view','Lihat',x.id)+link(x.url,'Buka')+(x.kind==='schedule'?btn('journal','Jurnal',x.id):'')+(x.kind==='package'?'':btn('edit','Edit',x.id))+btn('delete','Hapus',x.id,'danger')),'line spread')
    }).join('')||'<p>Belum ada data.</p>'
  }
  function render(){
    root.innerHTML=(page===0?teaching():page===3?interactive():library(page===2))+(error?'<div class="notice" role="alert">'+e(error)+'</div>':ready?'':'<p>Memuat data…</p>')+listUI()+(page===3?section('03  Topik pembelajaran'):'')
    results()
  }
  function modal(t,content){
    dialog.innerHTML='<div>'+bar('<h2>'+e(t)+'</h2>'+btn('close','Tutup'),'spread')+content+'</div>'
    if(!dialog.open)dialog.showModal()
  }
  function preview(x,answers=false){
    if(x.kind==='package'){
      modal(x.title,bar(btn(answers?'view':'answers',answers?'Lembar soal':'Kunci jawaban',x.id)+btn('print','Cetak / PDF'))+'<h3>'+(answers?'Kunci jawaban':'Lembar soal')+'</h3>'+x.questions.map((q,i)=>'<p class="line">'+(i+1)+'. '+e(q[answers?1:0])+'</p>').join(''));return
    }
    modal(names[x.kind],fields(x.kind).map(([key,t,type])=>x[key]?'<p class="line"><b>'+e(t)+'</b><br>'+e(Array.isArray(type)?type.find(a=>Array.isArray(a)&&a[0]===x[key])?.[1]||x[key]:x[key])+'</p>':'').join('')+link(x.url,'Buka')+btn('print','Cetak / PDF')+(x.kind==='journal'?btn('attendance','Absensi',x.id)+btn('grades','Nilai',x.id)+btn('go','LKPD','lkpd'):''))
    if(x.kind==='journal'&&x.session){
      const recap=document.createElement('p')
      dialog.firstElementChild.append(recap)
      recap.textContent='Memuat rekap absensi…'
      db.from('attendance_records').select('status').eq('session_id',x.session).then(({data,error})=>{
        recap.textContent=error||!data?.length?'Rekap absensi tidak tersedia.':Object.entries({present:'Hadir',sick:'Sakit',permission:'Izin',absent:'Alpa'}).map(([key,t])=>t+' '+data.filter(x=>x.status===key).length).join(' · ')
      })
    }
  }
  function quiz(k){
    const q=current===k?matching():rows(k)
    if(!q.length){modal('Latihan','<p>Tambahkan soal atau ubah filter terlebih dahulu.</p>');return}
    let index=0,correct=0,begin=Date.now()
    function step(){
      const x=q[index]
      if(!x){modal('Hasil latihan mandiri','<p>'+correct+' dari '+q.length+' benar · '+Math.round((Date.now()-begin)/1000)+' detik</p><p>Penilaian mandiri ini tidak mengubah nilai siswa.</p>');return}
      modal('Latihan '+(index+1)+' / '+q.length,'<p class="line">'+e(x.title)+'</p><textarea style="width:100%" placeholder="Jawaban latihan"></textarea><div data-check>'+btn('reveal','Periksa jawaban')+'</div>')
      dialog.querySelector('[data-check]').onclick=ev=>{
        const a=ev.target.dataset.do
        if(a==='reveal')ev.currentTarget.innerHTML='<p>'+e(x.answer)+'</p>'+btn('wrong','Belum tepat')+btn('right','Benar')
        if(a==='wrong'||a==='right'){correct+=Number(a==='right');index++;step()}
      }
    }
    step()
    const timer=setInterval(()=>{
      const heading=dialog.querySelector('h2')
      if(!dialog.open||!heading?.textContent.startsWith('Latihan ')){clearInterval(timer);return}
      heading.textContent='Latihan '+(index+1)+' / '+q.length+' · '+Math.floor((Date.now()-begin)/1000)+' dtk'
    },1000)
    dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
  }
  function tools(){
    modal('Referensi kimia','<h3 class="line">Konsentrasi molar</h3><p>c = n / V · masukkan volume dalam liter.</p><div class="fields"><label>Jumlah zat (mol)<input type="number" min="0" step="any"></label><label>Volume (L)<input type="number" min="0" step="any"></label></div><output></output><h3 class="line">Rumus dasar</h3><p>Gas ideal · PV = nRT\nEnergi bebas · ΔG = ΔH − TΔS\nElektrokimia · ΔG° = −nFE°\nKinetika · k = A exp(−Eₐ/RT)</p>'+bar(link('https://iupac.org/what-we-do/periodic-table-of-elements/','Tabel periodik IUPAC')+link('https://physics.nist.gov/cuu/Constants/','Konstanta NIST')))
    const [n,v]=dialog.querySelectorAll('input')
    n.oninput=v.oninput=()=>dialog.querySelector('output').textContent=n.value&&+v.value>0&&+n.value>=0?'c = '+Number((n.value/v.value).toPrecision(7))+' mol/L':'Masukkan jumlah mol nonnegatif dan volume positif.'
  }
  function csv(){
    const fs=fields(current)
    const safe=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
    const data=[fs.map(a=>a[1]),...matching().map(x=>fs.map(([key,,type])=>Array.isArray(type)?type.find(a=>Array.isArray(a)&&a[0]===x[key])?.[1]||x[key]:x[key]))]
    const a=document.createElement('a')
    const content='\ufeff'+data.map(row=>row.map(safe).join(';')).join('\r\n')
    if(window.saveAcademiaCsv)return window.saveAcademiaCsv({content}).catch(()=>modal('Ekspor','<p>File belum disimpan.</p>'))
    a.href=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}))
    a.download=names[current]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  function click(ev){
    const b=ev.target.closest('[data-do]')
    if(!b||busy)return
    const {do:a,id}=b.dataset,x=find(id)
    if(a==='close'){dialog.close();return}
    if(a==='refresh'){mount(pages[page]);return}
    if(a==='go'||a==='lab'||a==='attendance'||a==='grades'){
      dialog.close();showPage(a==='go'?id:a==='lab'?'lkpd':a)
      if(a==='lab')$('lkpdTaskTitle').value=id
      if(x&&['attendance','grades'].includes(a)){
        const key=a==='grades'?'grade':'attendance'
        $(key+'Class').value=x.cls;$(key+'Subject').value=x.subject
        if(a==='attendance'){$('attendanceDate').value=x.date||today;if(x.meet)$('meetingNumber').value=x.meet}
        $(key+'Subject').dispatchEvent(new Event('change'))
      }
      return
    }
    if(a==='tools')return tools()
    if(a==='print')return window.print()
    if(a==='quiz')return quiz(id)
    if(a==='csv')return csv()
    if(a==='view'||a==='answers')return preview(x,a==='answers')
    if(['new','edit','delete','journal'].includes(a)&&!ready){modal('Penyimpanan belum siap','<p>'+e(error||'Tunggu data selesai dimuat.')+'</p>');return}
    if(a==='new'||a==='edit')return edit(x?.kind||id,x)
    if(a==='journal'){
      const target=x&&rows('term').find(t=>t.cls===x.cls&&t.subject===x.subject&&t.date===today)
      return edit('journal',{},x?{subject:x.subject,cls:x.cls,title:target?.title||x.title,jp:x.jp,goal:target?.goal||''}:{})
    }
    if(a==='delete'){
      if(confirm('Hapus “'+x.title+'” dari ruang kerja Anda?'))save(x.kind,id,null).catch(err=>modal('Gagal menghapus','<p>'+e(err.message)+'</p>'))
      return
    }
    if(a==='open'||a==='filter'||a==='clear'||a==='collapse'){
      filter={}
      if(a==='open'&&id==='tp'&&course)filter.cls=course
      if(a==='open')current=id
      if(a==='collapse')current=''
      if(a==='filter'){current=page===1?'bank':'osn';filter[page===1?'category':'topic']=id}
      render();root.querySelector('[data-list]')?.scrollIntoView({block:'start'})
    }
  }
  dialog.onclick=click
  function reset(){
    req++;items=[];user=null;ready=false;dialog.close();dialog.replaceChildren()
    document.querySelectorAll('[data-studio]').forEach(x=>x.replaceChildren())
  }
  async function mount(p){
    const idx=pages.indexOf(p)
    if(idx<0||!currentUser?.id)return
    const seq=++req
    user=currentUser.id;page=idx;current=['','bank','osn','activity'][idx];filter={};items=[];period=defaults();course='';error='';ready=false;today=iso(new Date())
    const parent=$('page-'+p)
    root=parent.querySelector('[data-studio]')
    if(!root){
      drive=parent.querySelector('a')?.href||''
      if(page!==3)Array.from(parent.children).forEach(z=>z.hidden=true)
      else parent.firstElementChild.querySelector('div').hidden=true
      root=document.createElement('div');root.className='studio';root.dataset.studio=drive
      parent.prepend(root);root.onclick=click
      root.oninput=ev=>{if(ev.target.dataset.filter==='q'){filter.q=ev.target.value;results()}}
      root.onchange=ev=>{
        const key=ev.target.dataset.filter,v=ev.target.value
        if(!key||key==='q')return
        if(key==='course')course=v
        else if(['period','semester'].includes(key))period[key]=v
        else filter[key]=v
        render()
      }
    }
    drive=root.dataset.studio
    render()
    try{
      const all=[]
      for(;;){
        const {data,error:err}=await db.from(table).select('*').eq('owner_id',user).order('created_at',{ascending:false}).order('id').range(all.length,all.length+249)
        if(seq!==req)return
        if(err)throw err
        if(!data.length)break
        all.push(...data.map(unpack))
        if(data.length<250)break
      }
      items=all;ready=true
    }catch(err){
      if(seq!==req)return
      error=['PGRST205','42P01'].includes(err.code)?'Jalankan academia-r3.sql di Supabase untuk mengaktifkan penyimpanan. Akses lama tetap tersedia.':'Gagal memuat ruang kerja. Periksa koneksi dan akses akun. '+err.message
    }
    render()
  }
  return {mount,reset}
})()

