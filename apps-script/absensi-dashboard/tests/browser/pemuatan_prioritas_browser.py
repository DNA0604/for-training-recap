"""Loading order and tab reuse on injected pages with controlled responses."""
import json,subprocess
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2];REPO=ROOT.parents[1]
script=r"""import {loadingHarness} from './apps-script/absensi-dashboard/tests/support/pemuatan-audit-harness.mjs';
console.log=()=>{};
const size=62,h=loadingHarness(size),t=h.t,responses={};
for(const [name,args] of [['muatAwalIndex',[]],['muatKelolaProgramIndex',['PRG001']],['muatRingkasanPesertaIndex',['PRG001']],['muatKelolaPengajar',[]],['muatPenghapusanTertundaIndex',[]],['muatDaftarVerifikasiSesiPanitia',[]],['muatPengajuanKoreksiPanitia',[]],['muatRekapJPProgramIndex',['PRG001','ringkas']],['muatNilaiPerilakuProgramIndex',['PRG001']]])responses[name]=h.call(h.admin,name,...args);
const sessions=Object.fromEntries(['SES001','SES004'].map(id=>[id,Object.fromEntries([['muatKehadiranIndex',[id,'monitoring']],['muatCatatanPerilakuIndex',[id]],['muatDaftarIzinIndex',[id]]].map(([name,args])=>[name,h.call(h.admin,name,...args)]))]));
const filters=[['',0,''],['',0,'JEN001'],['',1,'JEN001'],['',0,'JEN003'],['load-0013',0,'JEN001']];
const participants=Object.fromEntries(filters.map(args=>[JSON.stringify(args),h.call(h.admin,'muatPesertaProgramIndex','PRG001',...args)]));
process.stdout.write(JSON.stringify({html:Object.fromEntries(['Index','Peserta','Pengelolaan'].map(n=>[n,t.c.keluaranAplikasiPanitia_(n,n).content])),login:h.admin,identity:t.c.muatSesiAplikasiPanitia(h.admin.token),responses,participants,sessions,size}));"""
f=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=REPO,text=True))
MOCK=r'''
window.calls=[];window.locations=[];window.primary=[];window.attendance=[];
window.behavior=[];window.holdBehaviorFor='';
window.participant=[];window.holdParticipantQuery=null;
window.holdLocation=true;window.holdPrimary=true;window.holdAttendance=true;window.attendanceFailure=false;
sessionStorage.setItem(F.login.storage_key,F.login.token);
function value(name,arg){
 if(name==='muatSesiAplikasiPanitia')return F.identity;
 if(name==='panggilBacaanDashboardPanitia')return {sukses:true,hasil:arg.permintaan.map(p=>({sukses:true,data:value('panggilAplikasiPanitia',p)}))};
 if(name!=='panggilAplikasiPanitia')throw Error('Unexpected native request '+name);
 const rpc=arg.nama;if(rpc==='muatKehadiranIndex'&&attendanceFailure)throw Error('Kehadiran belum dapat dimuat');
 if(rpc==='muatKelolaProgramIndex'&&!arg.args[0])return {...F.responses[rpc],sesi:[],jenjang:[]};
 if(['muatKehadiranIndex','muatCatatanPerilakuIndex','muatDaftarIzinIndex'].includes(rpc))return F.sessions[arg.args[0]][rpc];
 if(rpc==='muatPesertaProgramIndex')return F.participants[JSON.stringify([arg.args[1].toLowerCase(),arg.args[2],arg.args[3]])];
 if(!(rpc in F.responses))throw Error('Unexpected application request '+rpc);
 return F.responses[rpc];
}
function bridge(ok,bad){return new Proxy({},{get(t,name){if(name==='withSuccessHandler')return fn=>bridge(fn,bad);if(name==='withFailureHandler')return fn=>bridge(ok,fn);return arg=>{
 calls.push({name,arg,at:performance.now()});const work=()=>{try{ok?.(value(name,arg));}catch(e){bad?.(e);}};
 if(name==='panggilAplikasiPanitia'&&['muatAwalIndex','muatKelolaProgramIndex'].includes(arg.nama)&&holdPrimary)primary.push(work);
 else if(name==='panggilAplikasiPanitia'&&arg.nama==='muatKehadiranIndex'&&holdAttendance)attendance.push(work);
 else if(name==='panggilAplikasiPanitia'&&arg.nama==='muatPesertaProgramIndex'&&arg.args[1]===holdParticipantQuery)participant.push(work);
 else if(name==='panggilAplikasiPanitia'&&arg.nama==='muatCatatanPerilakuIndex'&&arg.args[0]===holdBehaviorFor)behavior.push(work);
 else setTimeout(work,0);
};}});}
window.google={script:{run:bridge(),history:{replace(){}},host:{close(){}},url:{getLocation(fn){const work=()=>fn({parameter:window.params});if(holdLocation)locations.push(work);else setTimeout(work,0);}}}};
window.releaseLocation=()=>{holdLocation=false;locations.splice(0).forEach(fn=>fn());};
window.releasePrimary=()=>{holdPrimary=false;primary.splice(0).forEach(fn=>fn());};
window.releaseAttendance=()=>{holdAttendance=false;attendance.splice(0).forEach(fn=>fn());};
window.countRequests=rpc=>calls.flatMap(c=>c.arg?.permintaan||[c.arg]).filter(arg=>arg?.nama===rpc).length;
'''
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 def page_for(host,width=1440,query='program=PRG001&jenjang=JEN001&sesi=SES001'):
  page=browser.new_page(viewport={'width':width,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  params={k:v[0] for k,v in parse_qs(query).items()}
  page.clock.install()
  page.add_init_script('window.F='+json.dumps(f)+';window.params='+json.dumps(params)+';'+MOCK+('window.holdLocation=false;' if host=='Pengelolaan' else ''))
  page.route('**/*',lambda route:route.fulfill(status=200,content_type='text/html',body=f['html'][host]) if route.request.resource_type=='document' else route.abort())
  page.goto('https://script.google.com/macros/s/COPY/exec?'+query,wait_until='domcontentloaded');return page,errors
 for host in ['Peserta','Pengelolaan','Index']:
  for width in [1440,390]:
   page,errors=page_for(host,width)
   if host=='Pengelolaan':
    page.wait_for_function('primary.length===1')
    assert page.evaluate("calls.find(c=>c.arg?.nama==='muatKelolaProgramIndex').arg.args[0]")=='PRG001'
    assert page.evaluate("['muatAwalIndex','muatRingkasanPesertaIndex','muatPenghapusanTertundaIndex','muatKelolaPengajar'].every(n=>countRequests(n)===0)")
   else:
    page.wait_for_function('primary.length===1');assert page.evaluate('locations.length>0')
    page.evaluate('releaseLocation()');assert page.evaluate('primary.length===1')
   if host=='Peserta':page.evaluate("holdParticipantQuery=''")
   page.evaluate('releasePrimary()')
   if host=='Peserta':
    page.wait_for_function('participant.length===1')
    assert page.evaluate("calls.find(c=>c.arg?.nama==='muatAwalIndex').arg.args")==['peserta']
    assert page.evaluate("countRequests('muatPenghapusanTertundaIndex')")==0
    page.evaluate('holdParticipantQuery=null;participant.splice(0).forEach(fn=>fn())')
    expect(page.locator('#participantsBody tr')).to_have_count(50)
    page.wait_for_function("countRequests('muatPenghapusanTertundaIndex')===1")
    expect(page.locator('#participantJenjang')).to_have_value('JEN001')
    requests=page.evaluate("calls.filter(c=>c.arg?.nama==='muatPesertaProgramIndex')")
    assert len(requests)==1 and requests[0]['arg']['args'][3]=='JEN001',requests
    page.locator('#nextParticipants').click();expect(page.locator('#participantCount')).to_contain_text('halaman 2')
    page.locator('#previousParticipants').click();expect(page.locator('#participantCount')).to_contain_text('halaman 1')
    assert page.evaluate("countRequests('muatPesertaProgramIndex')")==2
    search=page.locator('#participantSearch')
    search.fill('load-0013');expect(page.locator('#participantsBody tr')).to_have_count(1)
    search.fill('');expect(page.locator('#participantsBody tr')).to_have_count(50)
    search.fill('LOAD-0013');expect(page.locator('#participantsBody tr')).to_have_count(1)
    assert page.evaluate("countRequests('muatPesertaProgramIndex')")==3
    search.fill('');expect(page.locator('#participantsBody tr')).to_have_count(50)
    page.locator('#participantJenjang').select_option('JEN003');expect(page.locator('#participantsBody tr')).to_have_count(1)
    page.locator('#participantJenjang').select_option('JEN001');expect(page.locator('#participantsBody tr')).to_have_count(50)
    assert page.evaluate("countRequests('muatPesertaProgramIndex')")==4
    page.evaluate("F.participants[JSON.stringify(['',0,'JEN001'])].peserta[0].nama='Nama terbaru setelah Muat Ulang'")
    page.locator('#refreshParticipants').click();expect(page.locator('#participantsBody')).to_contain_text('Nama terbaru setelah Muat Ulang')
    page.locator('#nextParticipants').click();expect(page.locator('#participantCount')).to_contain_text('halaman 2')
    page.locator('#previousParticipants').click();expect(page.locator('#participantsBody')).to_contain_text('Nama terbaru setelah Muat Ulang')
    assert page.evaluate("countRequests('muatPesertaProgramIndex')")==6
    page.evaluate("holdParticipantQuery='load-0013'");search.fill('load-0013');page.wait_for_function('participant.length===1')
    search.fill('');expect(page.locator('#refreshParticipants')).to_be_enabled()
    page.evaluate('holdParticipantQuery=null;participant.splice(0).forEach(fn=>fn())')
    expect(page.locator('#participantsBody tr')).to_have_count(50)
    assert page.evaluate("countRequests('muatPesertaProgramIndex')")==7
   elif host=='Pengelolaan':
    expect(page.locator('#sessionJenjang')).to_have_value('JEN001');expect(page.locator('#summaryParticipantBody tr')).to_have_count(10)
    assert page.evaluate("countRequests('muatKelolaProgramIndex')")==1
    assert page.evaluate("countRequests('muatKelolaPengajar')")==0
    assert page.evaluate('Number.isFinite(pelatihanPemuatan.baca().data_awal_ms)')
    page.locator('#openPengajarSesi').click();expect(page.locator('#pengajarSesiTarget')).to_be_enabled()
    assert page.evaluate("countRequests('muatKelolaPengajar')")==1
    page.locator('#closePengajarSesi').click()
    page.locator('#managePrograms tr').filter(has_text='PRG001').get_by_role('button',name='Pilih program').click()
    expect(page.locator('#newSessionDetails')).to_be_visible()
    assert page.evaluate("countRequests('muatKelolaProgramIndex')")==1
    page.get_by_role('button',name='Tutup tambah sesi dan jeda').click()
    page.locator('#refreshManage').click();page.wait_for_function("countRequests('muatKelolaProgramIndex')===2")
   else:
    page.wait_for_function('attendance.length===1')
    assert not page.evaluate("calls.some(c=>c.name==='panggilBacaanDashboardPanitia'||c.arg?.nama==='muatPengajuanKoreksiPanitia')")
    page.evaluate('releaseAttendance()');expect(page.locator('#total')).to_have_text(str(f['size']))
    page.wait_for_function("calls.some(c=>c.name==='panggilBacaanDashboardPanitia')")
    expect(page.locator('#message')).to_contain_text('Data dimuat pukul')
   assert not errors,errors;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');page.close()
 page,errors=page_for('Pengelolaan',query='');page.wait_for_function('primary.length===1');page.evaluate('releasePrimary()')
 expect(page.locator('#managePrograms tr').first).to_be_visible()
 expect(page.locator('#program')).to_have_value('');expect(page.locator('#openNewSession')).to_be_disabled()
 assert page.evaluate("countRequests('muatRingkasanPesertaIndex')===0")
 assert not errors,errors;page.close()
 # Supplementary history remains available even with no session or a failed attendance request.
 for query,failed in [('',False),('program=PRG001&jenjang=JEN001&sesi=SES001',True)]:
  page,errors=page_for('Index',query=query);page.wait_for_function('primary.length===1');page.evaluate('releaseLocation();releasePrimary()')
  if failed:
   page.wait_for_function('attendance.length===1');page.evaluate('attendanceFailure=true;releaseAttendance()');expect(page.locator('#message')).to_contain_text('Kehadiran belum dapat dimuat')
  page.wait_for_function("calls.some(c=>c.name==='panggilBacaanDashboardPanitia')")
  if not failed:assert not page.evaluate("calls.some(c=>c.arg?.nama==='muatKehadiranIndex')")
  assert not errors,errors;page.close()
 # Slow location replies still retain direct session context; unavailable location does not hide history.
 page,errors=page_for('Index');page.wait_for_function('primary.length===1');page.evaluate('releasePrimary()');page.clock.fast_forward(800)
 page.wait_for_function("calls.some(c=>c.name==='panggilBacaanDashboardPanitia')")
 page.evaluate('releaseLocation()');page.wait_for_function('attendance.length===1');page.evaluate('releaseAttendance()');expect(page.locator('#total')).to_have_text(str(f['size']));expect(page.locator('#sesi')).to_have_value('SES001');assert not errors,errors;page.close()
 # Unknown level falls back to the same program-wide list; a direct program change resets the old filter.
 page,errors=page_for('Peserta',query='program=PRG001&jenjang=UNKNOWN');page.wait_for_function('primary.length===1');page.evaluate('releaseLocation();releasePrimary()');expect(page.locator('#participantJenjang')).to_have_value('')
 assert page.evaluate("calls.filter(c=>c.arg?.nama==='muatPesertaProgramIndex').length")==1
 assert not errors,errors;page.close()
 for width in [1440,390]:
  page,errors=page_for('Index',width);page.wait_for_function('primary.length===1');page.evaluate('releaseLocation();releasePrimary()')
  page.wait_for_function('attendance.length===1');page.evaluate('releaseAttendance()');expect(page.locator('#total')).to_have_text(str(f['size']))
  page.evaluate("holdBehaviorFor='SES001'")
  page.locator('#tabPerilaku').click();page.wait_for_function('behavior.length===1')
  page.locator('#tabSesi').click();expect(page.locator('#total')).to_have_text(str(f['size']))
  page.locator('#tabPerilaku').click();assert page.evaluate('behavior.length')==1
  page.evaluate("holdBehaviorFor='';behavior.splice(0).forEach(fn=>fn())")
  expect(page.locator('#behaviorInfo')).to_contain_text('Sesi SES001')
  page.locator('#tabIzin').click();expect(page.locator('#izinInfo')).to_contain_text('Sesi SES001')
  page.locator('#tabRekap').click();expect(page.locator('#recapTotal')).to_have_text(str(len(f['responses']['muatRekapJPProgramIndex']['peserta'])))
  page.locator('#tabNilai').click();expect(page.locator('#refreshScore')).to_be_enabled()
  names=['muatKehadiranIndex','muatCatatanPerilakuIndex','muatDaftarIzinIndex','muatRekapJPProgramIndex','muatNilaiPerilakuProgramIndex']
  for tab in ['tabSesi','tabRekap','tabIzin','tabNilai','tabPerilaku','tabSesi']:
   page.locator('#'+tab).click()
  assert page.evaluate('names=>names.map(countRequests)',names)==[1,1,1,1,2]
  page.evaluate("F.sessions.SES001.muatDaftarIzinIndex.zona_waktu='Asia/Makassar'")
  page.locator('#tabIzin').click();expect(page.locator('#izinInfo')).to_have_text('Sesi SES001 · Asia/Jakarta')
  page.locator('#refresh').click()
  page.wait_for_function("countRequests('muatDaftarIzinIndex')===2")
  expect(page.locator('#izinInfo')).to_have_text('Sesi SES001 · Asia/Makassar')
  assert page.evaluate('names=>names.map(countRequests)',names)==[1,1,2,1,2]
  page.locator('#tabPerilaku').click();page.evaluate("holdBehaviorFor='SES001'")
  page.locator('#refreshBehavior').click();page.wait_for_function('behavior.length===1')
  page.locator('#sesi').select_option('SES004');expect(page.locator('#behaviorInfo')).to_contain_text('Sesi SES004')
  page.evaluate("holdBehaviorFor='';behavior.splice(0).forEach(fn=>fn())")
  page.locator('#tabIzin').click();expect(page.locator('#izinInfo')).to_contain_text('Sesi SES004')
  page.locator('#tabPerilaku').click();expect(page.locator('#behaviorInfo')).to_contain_text('Sesi SES004')
  page.locator('#tabSesi').click();expect(page.locator('#sessionInfo')).to_contain_text('Praktik lanjutan')
  assert page.evaluate('names=>names.map(countRequests)',names)==[2,3,3,1,2]
  assert not errors,errors;page.close()
 browser.close()
print('PASS: startup priorities, participant page/search reuse and fresh reload, retained Monitoring tabs, and isolation of late responses on desktop and mobile.')
