const $=id=>document.getElementById(id);const labels={};const yes=[['no','否，已確認'],['yes','是'],['unknown','尚未確認']];
function field(group,id,label,opts,help='',wide=false){labels[id]=label;const div=document.createElement('div');div.className='field'+(wide?' wide':'');let c;if(Array.isArray(opts)){c=document.createElement('select');c.innerHTML='<option value="">請選擇</option>'+opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');}else{c=document.createElement('input');c.type='number';c.step=id.toLowerCase().includes('ph')?'0.01':'any';c.placeholder='未提供';let k=id.startsWith('f_')?id.slice(2):id;if(Resp.ranges[k]){c.min=Resp.ranges[k][0];c.max=Resp.ranges[k][1];}}c.id=id;const l=document.createElement('label');l.htmlFor=id;l.textContent=label;div.append(l,c);if(help){const s=document.createElement('small');s.textContent=help;div.append(s);}$(group).append(div);}
field('clinical','age','年齡（歲）*');field('clinical','cause','主要臨床情境 *',[['copd','COPD 急性惡化'],['pneumonia','肺炎／新發低氧性呼吸衰竭'],['edema','心因性肺水腫'],['simple','其他已明確的單純低血氧'],['other','特殊或尚未明確病因']]);
field('clinical','danger','是否有立即急救／氣道警訊？*',yes,'呼吸停止／瀕停、無法保護氣道、嚴重意識惡化、呼吸疲乏、難以矯正低氧或循環不穩。任一項即選「是」。',true);
field('clinical','work','呼吸作功 *',[['mild','平穩／無明顯增加'],['moderate','增加：輔助肌、說話中斷'],['severe','明顯增加：持續用力呼吸']],'若出現疲乏、呼吸漸弱或瀕停，將上方急救警訊選「是」。');
field('clinical','risk','高碳酸血症風險 *',yes,'COPD、既往 CO₂ 滯留、肥胖低通氣或神經肌肉疾病等。');
field('clinical','contra','面罩 NIV 有禁忌／限制？*',yes,'活動性嘔吐、無法清痰、高吸入風險、面部損傷、未處理氣胸、無法耐受等。');field('clinical','monitor','有密切監測及迅速升級能力？*',[['yes','有'],['no','無'],['unknown','尚未確認']]);field('clinical','goal','治療上限 *',[['full','可插管／完整治療'],['dni','已確認不插管（DNI）'],['unknown','尚待確認']],'DNR 不等於 DNI；需另確認是否接受呼吸支持。',true);
field('params','device','目前呼吸支持 *',[['air','室內空氣'],['nc','一般鼻導管'],['mask','一般／Venturi 面罩'],['reservoir','儲氣袋面罩'],['hfnc','HFNC'],['niv','CPAP／雙水平 NIV']]);field('params','precise','FiO₂ 是否已知且可用？',[['yes','是：室內空氣／設定值可靠'],['no','否：估計值或不確定']]);
for(const [id,name]of [['spo2','SpO₂（%）*'],['rr','呼吸頻率（次／分）*'],['sbp','收縮壓（mmHg）*'],['fio2','FiO₂（%）'],['ph','動脈血 pH'],['co2','PaCO₂（mmHg）'],['o2','PaO₂（mmHg）'],['hco3','HCO₃⁻（mmol/L）']])field('params',id,name);
field('params','abgMatch','PaO₂ 與抽血當時的供氧條件是否相符？',[['yes','已核對：同次抽血的設備與 FiO₂'],['no','不符／不確定，不計算 P/F']],'切換設備、修改 FiO₂ 或 PaO₂ 後需重新確認；原血氣保留，不自動視為新設備下的檢體。',true);
field('follow','f_mode','複評時支持方式',[['hfnc','HFNC'],['niv','雙水平 NIV'],['cpap','CPAP'],['oxygen','一般氧療']]);field('follow','f_time','開始治療後時間',[['0.5','30 分鐘'],['1','1 小時'],['2','2 小時'],['6','6 小時'],['12','12 小時']]);field('follow','f_status','目前臨床變化',[['better','改善'],['same','無明顯改善'],['worse','惡化／新急救警訊']]);field('follow','f_precise','目前 FiO₂ 是否可靠？',[['yes','是'],['no','否']]);for(const [id,n]of [['f_spo2','目前 SpO₂（%）'],['f_rr','目前呼吸頻率（次／分）'],['f_fio2','目前 FiO₂（%）'],['f_ph','目前動脈血 pH'],['f_co2','目前 PaCO₂（mmHg）']])field('follow',id,n);
$('danger').parentElement.hidden=true;
const dangerItems=['呼吸停止、瀕停或喘息樣呼吸','無法保護氣道／嚴重誤吸風險','嚴重或持續惡化的意識障礙','呼吸肌疲乏、呼吸漸弱或無法維持通氣','適當氧療後仍嚴重低氧／快速惡化','休克、嚴重循環不穩或危險心律不整'];
dangerItems.forEach((x,i)=>field('triageFields','triage'+i,x,[['no','已評估：無'],['yes','有 → 立即氣道／急救評估']]));
function updateGate(){const vals=dangerItems.map((_,i)=>$('triage'+i).value),positive=vals.includes('yes'),clear=vals.every(v=>v==='no');$('danger').value=positive?'yes':clear?'no':'';$('decisionFields').disabled=!clear;$('triageStatus').textContent=positive?'發現危急徵象：停止常規推薦，立即啟動急重症／氣道評估。':clear?'已完成六項排除，可進入非侵襲性支持評估。病況變化時必須重新檢查。':'尚未完成排除：請逐項評估，後續模式選擇暫時鎖定。';$('triageStatus').className='hint '+(positive?'urgent':'');document.querySelectorAll('[data-tab]').forEach(b=>b.disabled=!clear);render();}
$('triageFields').addEventListener('change',updateGate);
const base={age:70,danger:'no',risk:'no',contra:'no',monitor:'yes',goal:'full',work:'moderate',device:'mask',precise:'no',spo2:90,rr:30,sbp:130};
const cases={
copd:{...base,cause:'copd',risk:'yes',age:72,ph:7.28,co2:68,hco3:31,o2:58,spo2:89,rr:30,sbp:138,f_mode:'niv',f_time:'1',f_status:'better',f_spo2:91,f_rr:23,f_ph:7.33,f_co2:58,story:'72 歲男性，COPD 急性惡化，標準藥物及控制氧療後仍喘，意識清楚，可清痰。pH 7.28、PaCO₂ 68。',teach:'學習重點：辨認呼吸性酸中毒，優先評估雙水平 NIV；1 小時後 pH 上升、RR 下降是改善訊號。不要因 SpO₂ 89% 就盲目追到 100%。'},
pneumonia:{...base,cause:'pneumonia',age:58,ph:7.46,co2:32,hco3:22,o2:55,spo2:88,rr:32,f_mode:'hfnc',f_time:'2',f_status:'same',f_precise:'yes',f_fio2:60,f_spo2:93,f_rr:32,story:'58 歲女性，肺炎，一般面罩給氧後 SpO₂ 88%、RR 32，無休克或氣道保護問題。',teach:'學習重點：一般氧療不足，評估 HFNC。2 小時後 ROX = (93/0.60)/32 = 4.84，屬不確定區間；不能以血氧上升就判定成功。'},
edema:{...base,cause:'edema',age:76,sbp:182,spo2:88,rr:34,ph:7.43,co2:36,hco3:23,o2:54,f_mode:'cpap',f_time:'0.5',f_status:'better',f_spo2:95,f_rr:24,story:'76 歲女性，急性心因性肺水腫，端坐呼吸、血壓 182 mmHg，無休克，未見高碳酸性酸中毒。',teach:'學習重點：CPAP 或雙水平 NIV 都可考慮；同步處理肺水腫病因。若有 CO₂ 滯留及呼吸性酸中毒則偏向雙水平 NIV。'},
urgent:{...base,cause:'pneumonia',danger:'yes',sbp:78,spo2:82,rr:38,ph:7.20,co2:48,story:'65 歲肺炎病人，低血壓、意識惡化、SpO₂ 82%，呼吸逐漸疲乏。',teach:'學習重點：立即氣道／急救評估。不可依序嘗試鼻導管、HFNC、NIV 而延誤。ROX 不凌駕危急徵象。'},
metabolic:{...base,cause:'other',ph:7.22,co2:25,hco3:10,spo2:97,rr:30,device:'air',fio2:21,precise:'yes',story:'60 歲病人，代謝性酸中毒伴代償性呼吸加速，pH 7.22、PaCO₂ 25、HCO₃⁻ 10，SpO₂ 97%。',teach:'學習重點：低 pH 不代表高碳酸性呼吸衰竭，不能僅據此推薦 BiPAP。需診斷並治療代謝性酸中毒病因。'}
};
function data(){const d={};for(const e of $('form').querySelectorAll('input,select'))d[e.id]=e.type==='number'?(e.value===''?null:Number(e.value)):e.value;return d;}
function tab(i){document.querySelectorAll('.step').forEach(x=>x.hidden=x.dataset.step!==String(i));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===String(i)));}
function follow(d){if(d.f_status==='worse')return '立即重評並啟動急重症／氣道評估；不要等待 ROX 或固定複評時間。依 DNI 治療上限處理。';if(!d.f_mode||!d.f_time||!d.f_status)return '請選複評方式、時間與臨床變化。';let errors=[];for(const k of ['spo2','rr','fio2','ph','co2']){const v=d['f_'+k],[a,b]=Resp.ranges[k];if(v!=null&&(!Number.isFinite(v)||v<a||v>b))errors.push(labels['f_'+k]);}if(errors.length)return '請修正複評數值：'+errors.join('、');const n=[];if(d.f_spo2==null||d.f_rr==null)n.push('缺少目前血氧／呼吸頻率，不能判定療效。');if(d.f_status==='same')n.push('尚未改善：檢查介面、漏氣、同步性、設定與病因，及早評估升級。');if(d.f_spo2!=null&&d.f_spo2<Resp.evaluate(d).target[0])n.push('目前血氧低於目標，立即評估氧合及支持需求。');if(d.f_rr!=null&&d.rr!=null&&d.f_rr>d.rr)n.push('呼吸頻率較初始升高，留意治療失敗。');if(d.f_ph!=null&&d.ph!=null&&d.f_ph<d.ph)n.push('pH 較初始下降，須評估持續通氣不足或其他酸中毒。');if(d.f_mode==='niv'&&(d.f_ph==null||d.f_co2==null))n.push('NIV 複評尚缺 pH／PaCO₂，請依病況取得血氣。');if(d.f_mode==='hfnc'){if(d.f_precise==='yes'&&d.f_spo2&&d.f_rr&&d.f_fio2){const v=d.f_spo2/(d.f_fio2/100)/d.f_rr;n.push('目前 ROX = '+v.toFixed(2));if(d.cause==='pneumonia')n.push(Resp.roxRisk(v,Number(d.f_time))+'（肺炎 HFNC 原始研究門檻）。');else n.push('此病因不套用肺炎 ROX 門檻。');}else n.push('ROX 需要可靠 FiO₂、SpO₂ 與 RR。');}if(d.f_status==='better')n.push('主觀改善需與作功、血氣、氧氣需求及循環共同確認；單一數據改善不代表可降階。');return n.join('\n');}
function paperRenderLines(node,text,kind){
  const lines=text.split(/\r?\n/);
  const fragment=document.createDocumentFragment();
  const headings={
    pd:/^(?:處方|治療目標|評估與追蹤|追蹤|安全核對|處方摘要|產品盤點)[：:]$/,
    nirs:/^治療後複評[：:]$/,
    incremental:/^(?:輸入資料|判斷依據|下一步)[：:]$/,
    tpn:/^[一二三四五六七八九十]+、/
  };
  const isKey={
    pd:/^(?:優先模式|平均腎臟清除率|實測總 weekly Kt\/V|初始處方)[：:]|^實測總 weekly Kt\/V[：:]/,
    nirs:/^(?:參考目標 SpO₂|P\/F)[：:]/,
    incremental:/^$/,
    tpn:/^(?:合計約|總熱量約)/
  };
  const isDecision=/^(?:優先模式|結論|評估)[：:]/;
  const isWarning=/^(?:【示範個案|警示|待補|未經|本工具未經|本試算供|門檻屬|尚無 PET|尚無腹膜)/;
  const plain=[];
  function line(text, cls){
    const span=document.createElement('span');
    span.className=cls||'paper-line';
    span.textContent=text;
    fragment.append(span);
  }
  const keys=[];
  lines.forEach((content,i)=>{
    if((kind==='pd'&&/^優先模式[：:]|^理由[：:]/.test(content))||
       (kind==='nirs'&&/^(?:評估|參考目標 SpO₂|P\/F|待補)[：:]/.test(content))){
      keys.push(content);
    } else plain.push([content,i]);
  });
  const keyClass=x=>isDecision.test(x)?'paper-decision':isWarning.test(x)?'paper-warning':isKey[kind].test(x)?'paper-key':'paper-line';
  for(const [content,i] of plain){
    if(i===0&&content.trim())line(content+(lines.some(x=>/虛構教學病例|【示範個案，非真實病人】/.test(x))?'｜示範資料':''),'paper-title');
    else if(content==='')fragment.append(document.createTextNode('\n'));
    else if(headings[kind].test(content.trim()))line(content,'paper-section-title');
    else if(i<=2&&(/^(?:日期[：:]|\d{4})/.test(content)||/台北時間/.test(content)))line(content,'paper-meta');
    else line(content,keyClass(content));
    if(i===0)for(const k of keys)line(k,keyClass(k));
  }
  if(!plain.some(([,i])=>i===0))for(const k of keys)line(k,keyClass(k));
  node.replaceChildren(fragment);
}
let summary='';function render(){const d=data(),r=Resp.evaluate(d.f_status==='worse'?{...d,danger:'yes'}:d);$('result').className='result '+r.tone;const status=r.code==='pending'?'等待完整評估':'依目前輸入產生';$('result').innerHTML='<div class="kicker">DECISION SUPPORT · '+status+'</div><h2>'+r.title+'</h2><div class="metrics"><div class="metric">參考目標 SpO₂<b>'+r.target.join('–')+'%</b></div><div class="metric">P/F 比值<b>'+(r.pf==null?'—':r.pf.toFixed(0))+'</b>'+(d.fio2==null&&r.fio2===21&&r.pf!=null?'<small>室內空氣 FiO₂ 21%</small>':'')+'</div></div>'+(r.rox==null?'':'<p>目前 ROX：<b>'+r.rox.toFixed(2)+'</b>（門檻請於複評頁依時間判讀）</p>')+'<ul>'+[...r.errors,...r.notes].map(n=>'<li>'+n+'</li>').join('')+'</ul>'+(r.missing.length?'<p class="small">待補：'+r.missing.map(k=>labels[k]).join('、')+'</p>':'')+'<p class="small">目標採 BTS；應依血氣與個別醫囑調整。尚未完成風險評估時僅供參考。</p>';const f=follow(d);$('followResult').textContent=f;$('followResult').style.whiteSpace='pre-line';let lines=['非侵襲性呼吸支持評估摘要',new Date().toLocaleString('zh-TW'),$('case').value?'虛構教學病例':'臨床輸入（未含個資）'];for(const e of $('form').querySelectorAll('input,select'))if(e.value!==''&&e.id!=='danger')lines.push(labels[e.id]+': '+(e.tagName==='SELECT'?e.selectedOptions[0].textContent:e.value));dangerItems.forEach((x,i)=>lines.push('急救篩檢 '+x+'：'+($('triage'+i).value==='yes'?'有':$('triage'+i).value==='no'?'已評估無':'未確認')));lines.push('\n評估：'+r.title,'參考目標 SpO₂：'+r.target.join('–')+'%',...r.errors,...r.notes,r.missing.length?'待補：'+r.missing.map(k=>labels[k]).join('、'):'',r.pf==null?(d.o2!=null&&r.code!=='urgent'?'P/F：未計算；請核對抽血時的供氧條件與 FiO₂。':''):'P/F：'+r.pf.toFixed(0)+(d.fio2==null&&r.fio2===21?'（室內空氣 FiO₂ 21%）':''),'\n治療後複評：\n'+f,'\n本工具未經前瞻性臨床驗證；請結合床邊判斷。');summary=lines.filter(x=>x!=='').join('\n');paperRenderLines($('printSummary'),summary,'nirs');}
// Invalidate the previous oxygen setting before recalculating or generating a report.
function onAssessmentEdit(event){
 const id=event.target.id;
 if(id==='device'){ $('fio2').value=''; $('precise').value=''; }
 if(['device','fio2','o2','precise'].includes(id))$('abgMatch').value='';
 if(id==='f_mode'){ $('f_fio2').value=''; $('f_precise').value=''; }
 render();
}
$('form').addEventListener('input',onAssessmentEdit);$('form').addEventListener('change',onAssessmentEdit);document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>tab(b.dataset.next));$('case').onchange=()=>{const c=cases[$('case').value];if(!c)return;$('form').reset();for(const [k,v]of Object.entries(c))if($(k))$(k).value=v;dangerItems.forEach((_,i)=>$('triage'+i).value=(c.danger==='yes'&&i===5)?'yes':'no');updateGate();$('demo').hidden=false;$('demo').textContent='虛構教學病例｜'+c.story+' '+c.teach;tab(0);render();};$('reset').onclick=()=>{$('form').reset();$('case').value='';dangerItems.forEach((_,i)=>$('triage'+i).value='');updateGate();$('demo').hidden=true;$('copyStatus').textContent='';tab(0);render();};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(summary);$('copyStatus').textContent='摘要已複製';}catch{$('copyStatus').textContent='無法存取剪貼簿，請使用列印／儲存 PDF。'}};$('print').onclick=()=>{render();window.print();};updateGate();
