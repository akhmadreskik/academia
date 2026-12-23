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
