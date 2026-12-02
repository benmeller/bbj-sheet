const STORAGE_KEY = 'bbj-jam-board-v1';
const INSTRUMENT_ORDER = ['Guitar', 'Drums', 'Bass', 'Keys'];
const state = loadState();
if(!state.nextByInstrument){const previous=state.attendees.find(a=>a.id===state.nextId);state.nextByInstrument=previous?{[previous.instrument]:previous.id}:{};delete state.nextId}
state.attendees=state.attendees.filter(a=>INSTRUMENT_ORDER.includes(a.instrument));
for(const attendee of state.attendees){attendee.secondary=(attendee.secondary||[]).filter(s=>INSTRUMENT_ORDER.includes(s))}
state.nextByInstrument=Object.fromEntries(Object.entries(state.nextByInstrument).filter(([instrument,playerId])=>INSTRUMENT_ORDER.includes(instrument)&&state.attendees.some(a=>a.id===playerId)));
const board = document.querySelector('#board');
const secondaryBoard = document.querySelector('#secondary-board');
const dialog = document.querySelector('#attendee-dialog');
let toastTimer;

function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||{attendees:[],title:'The Burnt Butter Jam',event:'YOUR EVENT',showSecondary:false,nextId:null}}catch{return{attendees:[],title:'The Burnt Butter Jam',event:'YOUR EVENT',showSecondary:false,nextId:null}}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));document.querySelector('#save-state').innerHTML='<i></i> Saved on this device';}
function id(){return crypto.randomUUID?crypto.randomUUID():`${Date.now()}-${Math.random()}`}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function instrumentName(value,other){const v=(value||'').trim();return v.toLowerCase()==='other'?(other||'Other').trim():v||'Unspecified'}
function rank(name){const i=INSTRUMENT_ORDER.indexOf(name);return i<0?INSTRUMENT_ORDER.length-1:i}
function normalizeSecondary(value,other){let parts=(value||'').split(/[,;|]/).map(s=>s.trim()).filter(Boolean);if(other&&value.toLowerCase().includes('other'))parts=parts.map(s=>s.toLowerCase()==='other'?other.trim():s);return [...new Set(parts.filter(s=>INSTRUMENT_ORDER.includes(s)))]}
function render(){
  document.querySelector('#event-title').textContent=state.title||'The room is yours.';
  document.querySelector('#event-date').textContent=state.event||'YOUR EVENT';
  const active=state.attendees.filter(a=>a.status!=='done');
  document.querySelector('#stat-here').textContent=active.length;
  for(const [instrument,nextId] of Object.entries(state.nextByInstrument))if(!state.attendees.some(a=>a.id===nextId&&a.instrument===instrument&&a.status!=='done'))delete state.nextByInstrument[instrument];
  document.querySelector('#stat-next').textContent=Object.keys(state.nextByInstrument).length;
  document.querySelector('#stat-done').textContent=state.attendees.filter(a=>a.status==='done').length;
  document.querySelector('#stat-late').textContent=state.attendees.filter(a=>a.late).length;
  document.querySelector('#show-secondary').checked=!!state.showSecondary;
  document.querySelector('#secondary-wrap').hidden=!state.showSecondary;
  board.innerHTML=renderColumns(state.attendees.filter(a=>!a.secondaryView),'primary');
  secondaryBoard.innerHTML=renderColumns(state.attendees.flatMap(a=>a.secondary.map(instrument=>({...a,instrument,secondaryView:true}))),'secondary');
  document.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>act(button.dataset.action,button.dataset.id)));
  document.querySelectorAll('[data-secondary-action]').forEach(button=>button.addEventListener('click',()=>act(button.dataset.secondaryAction,button.dataset.id)));
  if(!state.attendees.length)board.innerHTML='<div class="empty-state"><div>♫</div><h3>Start with your attendee list</h3><p>Import the Humanitix CSV, or add the first player when they arrive.</p><button class="button button-dark" onclick="document.querySelector(\'#csv-file\').click()">Import attendee CSV</button></div>';
}
function renderColumns(attendees,view){
  const names=INSTRUMENT_ORDER;
  return names.map(name=>{const players=attendees.filter(a=>a.instrument===name);return `<section class="instrument-column"><div class="column-head"><span class="column-title">${esc(name)}</span><span class="column-count">${players.length}</span></div><div class="player-list">${players.length?players.map(a=>playerCard(a,view)).join(''):'<div class="empty-hint">Waiting for players</div>'}</div></section>`}).join('');
}
function playerCard(a,view){const isNext=state.nextByInstrument[a.instrument]===a.id&&a.status!=='done';return `<article class="player-card ${isNext?'is-next':''} ${a.status==='done'?'is-done':''}"><div class="player-info"><span class="player-name" title="${esc(a.name)}">${esc(a.name)}</span>${a.late?'<span class="late-tag">LATE</span>':''}</div><div class="player-actions">${a.status==='done'?`<button class="mini-button undo-button" title="Unmark as done" aria-label="Unmark ${esc(a.name)} as done" data-${view==='primary'?'action':'secondary-action'}="undo" data-id="${esc(a.id)}">Undo</button>`:`<button class="mini-button next-button ${isNext?'selected':''}" title="${isNext?'Remove from up next':'Mark as up next'}" aria-label="${isNext?'Remove':'Mark'} ${esc(a.name)} ${isNext?'from':'as'} up next" data-${view==='primary'?'action':'secondary-action'}="next" data-id="${esc(a.id)}">${isNext?'Next ✓':'Next'}</button><button class="mini-button done-button" title="Mark as done" aria-label="Mark ${esc(a.name)} as done" data-${view==='primary'?'action':'secondary-action'}="done" data-id="${esc(a.id)}">Done</button>`}</div></article>`}
function act(action,id){const attendee=state.attendees.find(a=>a.id===id);if(!attendee)return;if(action==='next'){if(state.nextByInstrument[attendee.instrument]===id)delete state.nextByInstrument[attendee.instrument];else state.nextByInstrument[attendee.instrument]=id;attendee.status='waiting'}else if(action==='done'){attendee.status='done';if(state.nextByInstrument[attendee.instrument]===id)delete state.nextByInstrument[attendee.instrument]}else if(action==='undo'){attendee.status='waiting'}save();render()}
function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function parseCSV(text){const rows=[];let row=[],field='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}else if(c==='"')quoted=true;else if(c===','){row.push(field);field=''}else if(c==='\n'){row.push(field);rows.push(row);row=[];field=''}else if(c!=='\r')field+=c}if(field.length||row.length){row.push(field);rows.push(row)}const headers=(rows.shift()||[]).map(h=>h.trim());return rows.filter(r=>r.some(Boolean)).map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]||''])))}
function importCSV(file){const reader=new FileReader();reader.onload=()=>{try{const records=parseCSV(String(reader.result).replace(/^\uFEFF/,''));if(!records.length)throw new Error('No rows found');const header=Object.keys(records[0]);const find=(...names)=>header.find(h=>names.some(n=>h.toLowerCase()===n.toLowerCase()));const col={name:find('First name','First Name','Name'),primary:find('Primary Instrument'),primaryOther:find("(Primary) If 'Other', please specify"),secondary:find('Secondary Instrument(s)','Secondary Instrument'),secondaryOther:find("(Secondary) If 'Other', please specify"),checked:find('Checked in','Checked In'),ticket:find('Ticket type','Ticket Type'),channel:find('Sales Channel'),event:find('Event')};if(!col.name||!col.primary)throw new Error('Could not find First name and Primary Instrument columns. Use the Humanitix attendee CSV.');const imported=records.filter(r=>!col.checked||String(r[col.checked]).trim().toLowerCase()==='checked in').map(r=>({id:id(),name:r[col.name].trim(),primaryInstrument:instrumentName(r[col.primary],r[col.primaryOther]),instrument:instrumentName(r[col.primary],r[col.primaryOther]),secondary:normalizeSecondary(r[col.secondary]||'',r[col.secondaryOther]),source:(`${r[col.ticket]||''} ${r[col.channel]||''}`).toLowerCase().includes('door')||(`${r[col.ticket]||''} ${r[col.channel]||''}`).toLowerCase().includes('box office')?'Door':'Pre-purchased',status:'waiting',late:false})).filter(a=>a.name&&INSTRUMENT_ORDER.includes(a.instrument));if(!imported.length)throw new Error('No checked-in Guitar, Drums, Bass, or Keys players were found.');state.attendees=imported;state.nextByInstrument={};const eventName=(records.find(r=>r[col.event])||{})[col.event]||'YOUR EVENT';const eventParts=eventName.split(/\s[-–—]\s/);state.title=eventParts[0]||'The room is yours.';state.event=eventParts.slice(1).join(' ')||'YOUR EVENT';save();render();toast(`Imported ${imported.length} checked-in players`)}catch(e){toast(e.message)}document.querySelector('#csv-file').value=''};reader.readAsText(file,'UTF-8')}
document.querySelector('#csv-import-button').addEventListener('click',()=>document.querySelector('#csv-file').click());
document.querySelector('#csv-file').addEventListener('change',e=>{if(e.target.files[0])importCSV(e.target.files[0])});
document.querySelector('#add-button').addEventListener('click',()=>dialog.showModal());
document.querySelector('#close-dialog').addEventListener('click',()=>dialog.close());
document.querySelector('#cancel-dialog').addEventListener('click',()=>dialog.close());
document.querySelector('#attendee-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget),primary=f.get('instrument');const secondary=normalizeSecondary(f.get('secondary')||'','');state.attendees.push({id:id(),name:String(f.get('name')).trim(),primaryInstrument:primary,instrument:primary,secondary,source:f.get('source'),status:'waiting',late:true});save();render();e.currentTarget.reset();dialog.close();toast('Player added to the lineup')});
document.querySelector('#show-secondary').addEventListener('change',e=>{state.showSecondary=e.target.checked;save();render()});
document.querySelector('#backup-button').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='jam-board-backup.json';link.click();URL.revokeObjectURL(link.href);toast('Backup downloaded')});
document.querySelector('#import-button').addEventListener('click',()=>document.querySelector('#backup-file').click());
document.querySelector('#backup-file').addEventListener('change',e=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const parsed=JSON.parse(reader.result);if(!Array.isArray(parsed.attendees))throw new Error();Object.assign(state,parsed);save();render();toast('Backup restored')}catch{toast('That backup file could not be read')}e.target.value=''};reader.readAsText(file)});
document.querySelector('#reset-button').addEventListener('click',()=>{if(!confirm('Clear all players and event progress from this browser? Download a backup first if you want to keep it.'))return;state.attendees=[];state.nextByInstrument={};state.title='The Burnt Butter Jam';state.event='YOUR EVENT';save();render();toast('Session cleared')});
render();
