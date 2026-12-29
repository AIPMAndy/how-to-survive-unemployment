(()=>{'use strict';const data=JSON.parse(document.querySelector('#guide-data').textContent);const byId=Object.fromEntries(data.sources.map(s=>[s.id,s]));const storeKey='andy-unemployment-checklist-v1';let done={};let stage='all';let query='';let city='all';try{done=JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch(_){done={}};const $=(s)=>document.querySelector(s);const taskEl=$('#tasks'), btns=$('#stage-list');const text=(tag,value,cls)=>{const e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e};function toast(msg){const e=$('#toast');e.textContent=msg;e.hidden=false;clearTimeout(window.__tip);window.__tip=setTimeout(()=>e.hidden=true,2400)}function filtered(){return data.tasks.filter(t=>(stage==='all'||t.stage===stage)&&(city==='all'||t.city==='all'||t.city===city)&&(!query||[t.title,t.detail,...t.steps,document.documentElement.lang==='en' && window.guideTerm ? window.guideTerm(t.title) : ''].join(' ').toLowerCase().includes(query)))}function refreshCounts(){const count=data.tasks.filter(t=>done[t.id]).length;$('#done-count').textContent=count;$('#total-count').textContent=data.tasks.length;$('#progress-fill').style.width=(count/data.tasks.length*100).toFixed(1)+'%';$('#progress-track').setAttribute('aria-valuenow',Math.round(count/data.tasks.length*100));$('#progress-track').setAttribute('aria-valuemin','0');$('#progress-track').setAttribute('aria-valuemax','100');$('#progress-pct').textContent=Math.round(count/data.tasks.length*100)+'%';$('#shown-count').textContent=filtered().length+'项';}
function saveProgress(){try{localStorage.setItem(storeKey,JSON.stringify(done));return true}catch(_){if(!document.documentElement.hasAttribute('data-progress-unavailable')){document.documentElement.setAttribute('data-progress-unavailable','true');alert(document.documentElement.lang==='en'?'Not saved. Browser storage is unavailable. Keep this tab open and copy or export your progress before leaving.':'未能保存到浏览器。请暂时保留此页，离开前先复制或导出当前进度。');} return false}}function renderButtons(){
 if(btns.childElementCount){
   for(const b of btns.children){
     const active=b.dataset.stageId===stage;
     b.classList.toggle('active',active);
     b.setAttribute('aria-pressed',String(active));
   }
   return;
 }
 const all=[{id:'all',name:'全部',time:data.tasks.length+'项'},...data.stages];all.forEach(s=>{const b=text('button',s.name,'stage-button'+(stage===s.id?' active':''));b.type='button';b.dataset.stageId=s.id;b.setAttribute('aria-pressed',stage===s.id?'true':'false');const small=text('small',s.time);b.appendChild(small);b.addEventListener('click',()=>{stage=s.id;render()});btns.appendChild(b)})}function render(){renderButtons();const current=filtered();taskEl.replaceChildren();const st=data.stages.find(s=>s.id===stage);$('#stage-heading').textContent=st?st.name:'全部行动清单';$('#stage-intro').textContent=st?st.summary:'按阶段查看，再根据自己的城市与情况逐项完成。';if(!current.length){const empty=text('p','没有匹配的任务，试试清空搜索词。','empty');
 const clear=text('button','清空搜索','clear-query');
 clear.type='button';
 clear.onclick=()=>{const field=$('#search');field.value='';field.dispatchEvent(new Event('input'));field.focus()};
 empty.append(clear);taskEl.appendChild(empty)}current.forEach(t=>{const card=document.createElement('article');card.className='task'+(done[t.id]?' checked':'');card.id='task-'+t.id;const top=document.createElement('div');top.className='task-top';top.appendChild(text('h3',t.title));top.appendChild(text('span',t.urgency,'chip'+(t.urgency==='紧急'?' urgent':'')));card.append(top,text('p',t.detail));const foot=document.createElement('div');foot.className='task-foot';const label=document.createElement('label');label.className='tick';const input=document.createElement('input');input.type='checkbox';input.checked=!!done[t.id];input.setAttribute('aria-label','完成：'+t.title);input.addEventListener('change',()=>{done[t.id]=input.checked;card.classList.toggle('checked',input.checked);saveProgress();refreshCounts()});label.append(input,text('span','已完成'));const exp=text('button','查看步骤 ↓','expand');exp.type='button';exp.setAttribute('aria-expanded','false');exp.setAttribute('aria-controls','details-'+t.id);foot.append(label,exp);const detail=document.createElement('div');detail.id='details-'+t.id;detail.className='details';detail.hidden=true;detail.appendChild(text('strong','建议操作'));const ol=document.createElement('ol');t.steps.forEach(step=>ol.appendChild(text('li',step)));detail.appendChild(ol);if(t.proof){detail.appendChild(text('strong','做完后留什么凭证'));detail.appendChild(text('p',t.proof,'detail-note'))}if(t.blocked){detail.appendChild(text('strong','如果办不下来'));detail.appendChild(text('p',t.blocked,'detail-note'))}if(t.sources.length){detail.appendChild(text('strong','官方依据'));const div=document.createElement('div');div.className='source-links';t.sources.forEach(id=>{const s=byId[id];const a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.org+' ↗';a.title=s.title;div.appendChild(a)});detail.appendChild(div)}exp.addEventListener('click',()=>{detail.hidden=!detail.hidden;exp.setAttribute('aria-expanded',(!detail.hidden).toString());exp.textContent=detail.hidden?'查看步骤 ↓':'收起步骤 ↑'});card.append(foot,detail);taskEl.appendChild(card)});refreshCounts()}$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render()});$('#city').addEventListener('change',e=>{city=e.target.value;render()});$('#reset').addEventListener('click',()=>{if(window.confirm((document.documentElement.lang==='en'?"Clear all task checkmarks on this device?":'清空本设备已勾选的全部任务？'))){done={};render();if(saveProgress())toast('已清空本地记录')}});const number=(id)=>{const raw=$('#'+id).value;const n=Number(raw);return raw!==''&&Number.isFinite(n)&&n>=0?n:NaN};function calc(){const cash=number('cash'),due=number('due'),expense=number('expense'),income=number('income');const result=UnemploymentMath.cashflow(cash,due,expense,income);$('#runway').textContent=result.message;$('#calc-detail').textContent=result.status==='invalid'?'请输入完整、非负的金额。':result.status==='runway'?'按每月净流出 '+result.net.toLocaleString('zh-CN')+' 元估算。若未来到期债务已计入每月支出，请不要再次填入额外债务。':'仅是静态模型。未来13周要按实际到期现金流出和确定回款逐周复核。'}['cash','due','expense','income'].forEach(id=>$('#'+id).addEventListener('input',calc));$('#download').addEventListener('click',()=>{const lines=['失业自救任务进度','生成时间：'+new Date().toLocaleString('zh-CN'),''];data.stages.forEach(s=>{lines.push('【'+s.name+'】');data.tasks.filter(t=>t.stage===s.id).forEach(t=>lines.push((done[t.id]?'[x] ':'[ ] ')+t.title));lines.push('')});const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='失业自救行动清单.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)});$('#copy-script').addEventListener('click',async()=>{const content=$('#hr-script').textContent;try{await navigator.clipboard.writeText(content);toast('谈判话术已复制')}catch(_){const ta=document.createElement('textarea');ta.value=content;document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();toast(ok?'谈判话术已复制':'复制失败，可手动选中文字')}});$('#theme').addEventListener('click',()=>{document.body.classList.toggle('dark');$('#theme').textContent=document.body.classList.contains('dark')?'浅色模式':'深色模式'});
function renderRoute(){const status=$('#status-select').value,region=$('#region-select').value,leaving=$('#leaving-select').value,coverage=$('#coverage-select').value;const target=$('#route-result');target.replaceChildren();const list=document.createElement('ol');const add=(message,url,label)=>{const li=text('li',message);if(url){li.append(' ');const a=document.createElement('a');a.href=url;a.textContent=label||'查看对应步骤 →';li.appendChild(a)}list.appendChild(li)};
if(status==='negotiating'){add('先向公司索取解除形式、法律依据和书面补偿方案；不要把与事实不符的辞职申请签掉。','playbooks/01-labor-exit.html','使用当天谈判SOP →');add('把个人依法可持有的工资、社保和合同材料整理好，写一张补偿计算核对表。','#task-b3','查看材料任务 →')}else{add('先查最近失业保险缴费、减员和失业登记状态。是否能领以经办核定为准。','playbooks/02-benefits-insurance.html','按城市申领步骤 →');add('不管失业金是否获批，尽快查当前医保待遇、最后保障日及接续方式。','#task-w5','查看医保任务 →')}
if(leaving==='self'){add('主动辞职通常不满足非本人意愿中断就业条件：先确认真实解除事实，再询问经办。不要修改事实换取待遇。','playbooks/02-benefits-insurance.html','核对资格 →')}else if(leaving==='unsure'){add('离职原因存在争议：先核对单位登记、劳动合同及申领条件，再处理补正。','templates/agency-call.html','经办咨询话术 →')}
if(coverage==='gap'){add('医保显示中断：先确认是职工还是居民医保、何时中断、有无免等待期衔接。','playbooks/02-benefits-insurance.html','医保分支说明 →')}else if(coverage==='unknown'){add('先查医保待遇状态，不要先支付陌生中介的社保挂靠费。','playbooks/02-benefits-insurance.html','查看核验顺序 →')}
if(region==='beijing'){add('北京：请核对是否具有个人灵活就业参保资格，尤其注意非京籍情形。','guides/beijing.html','北京政策 →')}else if(region==='shanghai'){add('上海：注意灵活就业职工医保一般等待期及三个月正常衔接例外。','guides/shanghai.html','上海政策 →')}else if(region==='guangzhou'){add('广州：失业金按最低工资90%计发，先办失业登记再申领，并每月做资格核对；医保断缴尽量不超过3个月。','guides/guangzhou.html','广州政策 →')}else{add('其他地区：不要直接套用北京、上海或广州金额。使用属地政策核对模板向经办确认。','templates/agency-call.html','电话五问 →')}
if(status==='longtime'){add('失业三个月以上：用30个岗位表排查求职漏斗；同时低成本验证一项实际付费服务。','playbooks/04-job-search.html','求职漏斗 →');add('建立13周现金流表，记录确定到账而非未确认订单。','playbooks/03-cashflow-rescue.html','现金流SOP →')}
target.appendChild(list);city=region==='else'?'all':region;$('#city').value=city;render()}
['status-select','region-select','leaving-select','coverage-select'].forEach(id=>$('#'+id).addEventListener('change',renderRoute));
function laborCalc(){const y=$('#work-years').value,m=$('#work-months').value,w=$('#avg-wage').value,last=$('#last-wage').value;const invalid=[y,m,w,last].some(x=>x===''||!Number.isFinite(Number(x))||Number(x)<0)||Number(y)%1!==0||Number(m)%1!==0||Number(m)>11||Number(y)>80;
if(invalid){$('#n-result').textContent='请核对输入';$('#labor-note').textContent='年数/月数需为整数，超出整年的月份应为0—11。';return}const result=UnemploymentMath.compensation(Number(y),Number(m),Number(w));const n=result.n,val=result.nAmount;$('#n-result').textContent='约 '+val.toLocaleString('zh-CN',{maximumFractionDigits:2})+' 元';$('#labor-note').textContent='工龄折算为 '+n+' 个月补偿工资。若符合法定违法解除赔偿，2N的算术结果为约 '+result.doubleAmount.toLocaleString('zh-CN')+' 元；第40条代通知金“1”可能使用上个月工资 '+Number(last).toLocaleString('zh-CN')+' 元作为口径。以上均不构成法定金额判断。'}
['work-years','work-months','avg-wage','last-wage'].forEach(id=>$('#'+id).addEventListener('input',laborCalc));

const weeklyBody=$('#weekly-rows');function rowField(cls,label){const x=document.createElement('input');x.type='number';x.min='0';x.inputMode='decimal';x.value='0';x.className=cls;x.setAttribute('aria-label',label);x.addEventListener('input',weeklyCalc);return x}
for(let w=1;w<=13;w++){const tr=document.createElement('tr');tr.appendChild(text('td','第'+w+'周'));for(const [cls,lbl] of [['w-in','收入'],['w-living','生活和住房'],['w-debt','到期债务'],['w-other','其他必要支出']]){const td=document.createElement('td');td.appendChild(rowField(cls,'第'+w+'周'+lbl));tr.appendChild(td)}const balance=text('td','—','w-balance');tr.appendChild(balance);weeklyBody.appendChild(tr)}
function getWeeklyData(){const parsed=(el)=>{const raw=el.value;const n=Number(raw);return raw!==''&&Number.isFinite(n)&&n>=0?n:NaN};const start=parsed($('#weekly-start'));const rows=[...weeklyBody.querySelectorAll('tr')].map(tr=>{const income=parsed(tr.querySelector('.w-in'));const living=parsed(tr.querySelector('.w-living'));const debt=parsed(tr.querySelector('.w-debt'));const other=parsed(tr.querySelector('.w-other'));return {income,living,debt,other,expense:living+debt+other}});return {start,rows}}
function weeklyCalc(){const {start,rows}=getWeeklyData();const result=UnemploymentMath.weeklyBalance(start,rows);if(result.status==='invalid'){$('#first-negative').textContent='请填写非负金额';$('#weekly-detail').textContent='所有金额必须为非负的数字。';[...weeklyBody.querySelectorAll('.w-balance')].forEach(x=>x.textContent='—');return}const balances=[...weeklyBody.querySelectorAll('.w-balance')];result.end.forEach((v,i)=>{balances[i].textContent=v.toLocaleString('zh-CN',{maximumFractionDigits:2});balances[i].style.fontWeight=v<0?'800':'400';balances[i].style.color=v<0?'#bf3c35':''});const idx=result.firstNegative;$('#first-negative').textContent=idx>=0?'第'+(idx+1)+'周':'13周内未见负余额';$('#weekly-detail').textContent=idx>=0?'第'+(idx+1)+'周的预计余额为负，尽快检查到期款、收入确定性与可降低支出。':'这不代表未来安全；未到期债务和未预见医疗等支出仍需预留。'}
$('#weekly-start').addEventListener('input',weeklyCalc);
$('#weekly-export').addEventListener('click',()=>{const {start,rows}=getWeeklyData();const result=UnemploymentMath.weeklyBalance(start,rows);if(result.status==='invalid'){toast('请先填有效的非负金额');return}const all=[['周次','期初余额','确定收入','生活住房','到期债务','其他必要支出','周末余额']];let begin=start;rows.forEach((r,i)=>{all.push([i+1,begin,r.income,r.living,r.debt,r.other,result.end[i]]);begin=result.end[i]});const bom='\ufeff';const url=URL.createObjectURL(new Blob([bom+all.map(a=>a.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='我的13周现金流.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)});
$('#copy-wechat').addEventListener('click',async()=>{
    const id=$('#wechat-id').textContent;
    try{await navigator.clipboard.writeText(id);toast('微信号 AIPMAndy 已复制')}
    catch(_){
        const ta=document.createElement('textarea');
        ta.value=id;ta.readOnly=true;
        ta.style.cssText='position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,id.length);
        let copied=false;
        try{copied=document.execCommand('copy')}catch(_){}
        ta.remove();$('#copy-wechat').focus({preventScroll:true});
        toast(copied?'微信号 AIPMAndy 已复制':'请手动复制微信号：AIPMAndy');
    }
});
weeklyCalc();
renderRoute();laborCalc();
render();calc()})();


/* Navigation, local language preference and public links. Personal inputs never enter a link. */
(() => {
  const init = () => {
    const by = id => document.getElementById(id);
    const all = sel => Array.from(document.querySelectorAll(sel));
    const root = document.documentElement;
    const prefs = 'freekit.career.language';
    const params = new URLSearchParams(location.search);
    let preferred = params.get('lang');
    if (!['en','zh','zh-CN'].includes(preferred)) {
      try { preferred = localStorage.getItem(prefs); } catch {}
    }
    let english = preferred === 'en' || (!preferred && !/^zh/i.test(navigator.language || 'zh'));
    const t = (zh,en) => english ? en : zh;
    const locale = by('locale');
    const canonical = document.querySelector('link[rel="canonical"]').href;
    const title = document.title;
    const summary = document.querySelector('meta[name=description]');
    const abstract = summary.content;
    const menu = by('quick-menu'), toggle = by('show-menu');
    const close = () => { toggle.setAttribute('aria-expanded','false'); menu.hidden=true; };
    toggle.onclick = () => {
      if (!menu.hidden) return close();
      menu.hidden=false;
      toggle.setAttribute('aria-expanded','true');
    };
    document.addEventListener('click', e => { if (!toggle.contains(e.target)) close(); });
    document.addEventListener('keydown', e => {
      if (e.key==='Escape' && !menu.hidden) { close(); toggle.focus(); }
    });
    by('mast').addEventListener('focusout', e => { if (!by('mast').contains(e.relatedTarget)) close(); });
    const back = by('return-link');
    const setBack = () => { back.hidden = scrollY < window.innerHeight; };
    setBack();
    addEventListener('scroll', setBack, {passive:true});
    const handle=by('copy-handle'), copyLabel=handle.querySelector('[data-en]');
    const notice=by('copied');
    let timer;
    function clearCopyFeedback(){
      clearTimeout(timer);
      if(copyLabel.hasAttribute('data-zh')) copyLabel.textContent=t(copyLabel.dataset.zh,copyLabel.dataset.en);
      notice.textContent='';
    }
    const copy = async (value, message, button) => {
      if(button.hasAttribute('aria-busy')) return;
      clearCopyFeedback();
      button.setAttribute('aria-busy','true');
      const waiting=setTimeout(()=>{ notice.textContent=t('正在复制…','Copying…'); },200);
      try {
        await navigator.clipboard.writeText(value);
        notice.textContent=message();
        if(button===handle) copyLabel.textContent=t('已复制 AIPMAndy','Copied AIPMAndy');
      } catch {
        notice.textContent='';
        if(button===handle) copyLabel.textContent=t('手动复制 AIPMAndy','Select AIPMAndy');
        by('manual-text').value=value;
        by('manual').showModal();
        by('manual-text').focus();
        by('manual-text').select();
      } finally {
        clearTimeout(waiting);
        button.removeAttribute('aria-busy');
        clearTimeout(timer);
        timer=setTimeout(clearCopyFeedback,2600);
      }
    };
    by('manual-close').onclick = () => by('manual').close();
    handle.onclick=()=>copy('AIPMAndy',()=>t('已复制微信号 AIPMAndy','Copied WeChat ID AIPMAndy'),handle);
    const choices = all('#lead [data-choice]');
    const pick = params.get('topic');
    let active = choices.findIndex(b=>b.dataset.choice===pick);
    if (active<0) active=Math.max(0,choices.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
    by('public-link').onclick = () => {
      const url = new URL(canonical);
      if (choices.length) url.searchParams.set('topic',choices[active].dataset.choice);
      url.searchParams.set('lang',t('zh','en'));
      copy(url.href, ()=>t('已复制公开链接，不含个人记录','Public link copied. Your records stay private.'),by('public-link'));
    };
    let refreshPractice;
    // Drafts are never persisted. Only the public exercise and language may enter a link.
    function mountPractice(config) {
      const box=by('practice-note'), fields=[by('note-left'),by('note-right')];
      const labels=fields.map(el=>by(el.id+'-label'));
      const drafts=new Map(), question=by('note-question'), when=by('note-window');
      const money=[];
      const topic=()=>choices.length?choices[active].dataset.choice:Object.keys(config.cases)[0];
      const referred=params.get('from')==='exercise';
      const invalidTopic=pick!==null && !choices.some(item=>item.dataset.choice===pick);
      const eventName='freekit:practice';
      const source=referred&&!invalidTopic?'exercise':document.referrer?'referral':'direct';
      function signal(action) {
        window.dispatchEvent(new CustomEvent(eventName,{detail:{guide:config.site,action,source}}));
      }
      let current='',ready=false,numberError=null;
      const complete=new Set();
      const result=by('note-preview'), feedback=by('practice-feedback'), response=by('note-response');
      const output=(a,b)=>{
        return labels[0].textContent+'\n'+a+'\n\n'+labels[1].textContent+'\n'+b;
      };
      function draw(){
        const values=fields.map((el,j)=>el.value.trim()||'〔'+labels[j].textContent+'〕');
        result.textContent=output(...values);
        result.lang=root.lang;
        ready=!numberError&&fields.every(el=>el.value.trim());
        by('note-state').textContent=ready?t('已填好','Ready'):t('预览','Preview');
        if(ready&&box.open&&!complete.has(current)){
          complete.add(current);signal('draft_ready');
        }
      }
      function sync(){
        const next=topic(), recipe=config.cases[next];
        if(current!==next){
          if(current)drafts.set(current,fields.map(el=>el.value));
          current=next;
          fields.forEach((el,j)=>{el.value=drafts.get(next)?.[j]||'';el.removeAttribute('aria-invalid');});
        }
        by('practice-label').textContent=t(config.mode==='compare'?'整理'+recipe[0][0]:'写一份'+recipe[0][0],recipe[0][1]+' · Draft your own');
        by('practice-hint').textContent=t(...config.purpose);
        by('note-title').textContent=t(...recipe[0]);
        labels.forEach((el,j)=>el.textContent=t(...recipe[j+1]));
        by('note-consult-title').textContent=t('需要反馈？了解','Explore ')+t(...config.service[0]);
        by('note-scope').textContent=t(...config.service[1]);
        feedback.textContent=response.textContent='';
        if(referred){
          const welcome=by('practice-arrival');
          welcome.hidden=false;
          welcome.textContent=invalidTopic?t('原主题已变更，已打开默认练习。可在上方重新选择。','That topic has changed. This is the default exercise. You can choose another one above.'):t('你收到的是空白练习。填入自己的内容，即可复制或下载。','You’ve opened a blank exercise. Add your own details to copy or save a draft.');
        }
        draw();
      }

      const service=by('note-service');
      service.href='https://metaver.vip/services#'+config.target;
      service.addEventListener('click',()=>signal('service_open'));
      box.addEventListener('toggle',()=>{if(box.open)signal('exercise_open');});
      fields.concat(money).forEach(el=>el.addEventListener('input',()=>{
        if(fields.includes(el)&&el.value.trim())el.removeAttribute('aria-invalid');
        feedback.textContent='';
        draw();
      }));
      function validate(){
        draw();
        fields.forEach(el=>el.setAttribute('aria-invalid',String(!el.value.trim())));
        const missing=fields.find(el=>!el.value.trim());
        if(!ready){
          feedback.textContent=numberError?result.textContent:t('请补齐两项内容后再带走成稿。','Fill in both fields before copying or saving.');
          (numberError||missing).focus();
        }
        return ready;
      }
      async function take(id,value,message,action,area=feedback){
        const button=by(id);
        if(button.hasAttribute('aria-busy'))return;
        area.textContent=t('正在复制…','Copying…');
        await copy(value,()=>message,button);
        if(by('manual').open){
          area.textContent=t('自动复制未获允许，请在弹窗中手动复制。','Clipboard unavailable. Select and copy the text manually.');
        }else{
          area.textContent=message;signal(action);
        }
      }
      by('note-copy').onclick=()=>{if(validate())take('note-copy',result.textContent,t('成稿已复制，可粘贴后再编辑。','Draft copied. You can edit it after pasting.'),'draft_copied');};
      by('note-save').onclick=()=>{
        if(!validate())return;
        try{
          const a=document.createElement('a');
          a.href=URL.createObjectURL(new Blob([result.textContent+'\n'],{type:'text/plain;charset=utf-8'}));
          a.download=config.site+'-'+current+'.txt';
          document.body.append(a);a.click();a.remove();
          setTimeout(()=>URL.revokeObjectURL(a.href),30000);
          feedback.textContent=t('已请求下载。若未保存，请复制成稿。','Download requested. You can copy the draft if it doesn’t save.');
          signal('download_requested');
        }catch{feedback.textContent=t('此处无法下载，请复制成稿。','Download unavailable. Copy the draft instead.');}
      };
      by('note-share').onclick=()=>{
        const url=new URL(canonical);
        if(choices.length)url.searchParams.set('topic',current);
        url.searchParams.set('lang',t('zh','en'));
        url.searchParams.set('from','exercise');url.hash='practice-note';
        take('note-share',url.href,t('已复制空白练习链接，不含填写内容。','Blank exercise link copied. Your entries stay private.'),'blank_link_copied');
      };
      by('note-consult').addEventListener('toggle',e=>{if(e.target.open)signal('coaching_details');});
      by('note-id').onclick=()=>take('note-id','AIPMAndy',t('已复制微信号 AIPMAndy。','Copied WeChat ID AIPMAndy.'),'wechat_copied',response);
      [question,when].forEach(el=>el.addEventListener('input',()=>{el.removeAttribute('aria-invalid');response.textContent='';}));
      by('note-pitch').onclick=()=>{
        const empty=[question,when].find(el=>!el.value.trim());
        if(empty){
          response.textContent=empty===question?t('请写下想请教的具体问题。','Please add your question.'):t('请选择期望时间。','Choose a timeframe.');
          empty.setAttribute('aria-invalid','true');empty.focus();return;
        }
        const pitch=t('Andy 你好，我想了解','Hi Andy, I’m interested in ')+t(...config.service[0])+t('。','. ')+
          '\n'+question.value.trim()+'\n'+t('期望时间为','Preferred timing is ')+when.selectedOptions[0].textContent+
          '\n'+t('请介绍服务方式、费用和可约时间。','Could you share the format, fee and availability?');
        take('note-pitch',pitch,t('已复制，尚未发送。可自行粘贴到微信。','Copied, not sent. Paste into WeChat if you wish.'),'inquiry_copied',response);
      };
      if(location.hash==='#practice-note')box.open=true;
      return sync;
    }

    function choose(n) {
      active=(n + choices.length) % choices.length;
      choices.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
      all('#lead [data-panel]').forEach((p,i) => {p.hidden=i!==active;});
      update();
      refreshPractice?.();
    }
    choices.forEach((b,i) => b.addEventListener('click', () => choose(i)));
    const change = node => node.dispatchEvent(new Event('change',{bubbles:true}));
    const resetSearch = node => { node.value=''; node.dispatchEvent(new Event('input',{bubbles:true})); };

    function update(){
      by('theme').textContent=document.body.classList.contains('dark')?t('浅色模式','Light mode'):t('深色模式','Dark mode');
      by('sun').style.transform='translateY('+(1-active)*15+'px)';
    }
    by('theme').addEventListener('click',update);
    by('route-result').addEventListener('click',event=>{
      const link=event.target.closest('a[href^="#task-"]');
      if (!link || by(link.hash.slice(1))) return;
      resetSearch(by('search'));
      by('stage-list').querySelector('button').click();
    });
    by('period').onclick=()=>{
      resetSearch(by('search'));
      by('stage-list').querySelectorAll('button')[active+1].click();
    };


    // Localize the original tools while preserving form values, native listeners and saved data.
    const strings = {
    "没有匹配的任务，试试清空搜索词。": "No matching tasks. Try a different keyword.",
    "清空搜索": "Clear search",
    "作者咨询服务 · 按需了解": "Optional coaching",
    "求职方向、简历与面试、职业转型，或 AI 应用与个人副业，都可以找这份手册的作者 AI酋长Andy 聊聊。": "Ask Andy about choosing roles, writing a résumé, interviewing, changing careers or starting an AI project.",
    "手册持续免费开放。咨询按需选择，服务范围与费用先沟通确认。": "The guide is free. Agree on the scope and fees before booking coaching.",
    "先了解 Andy ↗": "About Andy ↗",
    "添加时备注「求职咨询」或你想聊的问题，简单说说目前的情况。": "Mention your question or goal when you add Andy on WeChat.",
    "静态现金安全期": "Cash runway",
    "建议": "Suggested",
      "紧急": "Urgent",
      "一般": "Routine",
      "重要": "Important",
      "完整法律情形及补偿表 →": "Original compensation guide ↗",
      "填写方法、风险预警、保守/基准情景": "Instructions and scenarios ↗",
      "已清空本地记录": "Local checklist cleared",
      "请先填有效的非负金额": "Enter a valid amount of zero or more.",
      "谈判话术已复制": "Script copied",
      "复制失败，可手动选中文字": "Select the text and copy manually.",
    "全部": "All",
    "全部章节": "All chapters",
    "复制微信号": "Copy WeChat ID",
    "微信": "WeChat",
    "微信 AIPMAndy": "WeChat AIPMAndy",
    "微信 AIPMAndy · 复制": "WeChat AIPMAndy · Copy",
    "个人官网": "Personal site",
    "公司官网": "Company site",
    "星觉科技官网": "Company site",
    "个人网站": "Personal site",
    "作者官网": "About Andy",
    "个人网站 ↗": "Personal site ↗",
    "GitHub 项目 ↗": "GitHub ↗",
    "咨询与陪跑 ↗": "Coaching ↗",
    "AI酋长Andy": "Andy",
    "导出进度": "Export",
    "导入进度": "Import",
    "打印": "Print",
    "完成凭证": "Evidence",
    "完成凭证：": "Evidence",
    "具体怎么做": "Action",
    "卡住怎么办": "If you get stuck",
    "受阻怎么办": "If you get stuck",
    "阅读本章完整攻略 ↗": "Read this chapter in Chinese ↗",
    "搜索任务": "Search tasks",
    "搜索任务、行动或困难": "Search tasks",
    "筛选章节": "Filter by chapter",
    "章节筛选": "Filter by chapter",
    "行动卡": "Task cards",
    "辅助决策工具": "Decision tools",
    "没有符合条件的任务，换个关键词试试。": "No matching tasks. Try another keyword.",
    "重置筛选": "Clear filters",
    "电影": "Films",
    "书籍": "Books",
    "电视剧": "Series",
    "纪录片": "Documentaries",
    "关闭详情": "Close details",
    "♡ 加入收藏": "♡ Save",
    "♥ 已收藏": "♥ Saved",
    "♥ 取消收藏": "♥ Unsave",
    "○ 标记已完成": "○ Mark done",
    "✓ 取消完成": "✓ Undo",
    "✓ 已完成": "✓ Done",
    "全部作品": "All titles",
    "联系 Andy": "Contact Andy",
    "完整攻略": "Full guide",
    "打开模板 ↗": "Open template ↗",
    "入门": "Beginner",
    "进阶": "Intermediate",
    "挑战": "Advanced",
    "管理": "Management",
    "面试": "Interviews",
    "跳槽": "Switch jobs",
    "谈薪": "Negotiation",
    "晋升": "Promotion",
    "保证发薪月数": "Guaranteed pay periods",
    "复制话术": "Copy script",
    "关闭": "Close",
    "深色模式": "Dark mode",
    "浅色模式": "Light mode",
    "最后整理：2026-10-12。薪酬和职位的法律、商业与个案限制须自行核对。": "Updated 12 October 2026. Check the terms and rules for your own situation.",
    "知道自己应该卖什么": "Choose a service",
    "知道第一单怎么成交": "Win a first order",
    "知道什么时候该停下来": "Know when to pause",
    "明确卖什么": "Define your service",
    "准备成交材料": "Prepare your pitch",
    "接触真实客户": "Speak to potential clients",
    "报价、交付或复盘": "Quote, deliver or review",
    "每天具体做什么": "Daily steps",
    "已经有技能，但不知道怎样卖到海外": "Have a skill you want to offer overseas?",
    "个人网站与微信": "Website and WeChat",
    "当前条件下没有任务，可重置筛选查看全部任务。": "No matches. Clear filters to see all tasks.",
    "下载原始异常记录": "Download original records",
    "确认替换旧记录": "Confirm replacement",
    "手动标记岗位当前阶段，系统保存你曾达到的最高阶段，粗略展示各环节推进情况。": "Update each application by hand. The tracker remembers the furthest stage you reached.",
    "以你手动标记的「曾到达最高阶段」统计；它假定流程逐级推进，跳步会高估中间阶段，不能算真实转化率。": "Counts assume you went through each earlier stage. Skipping steps can overstate intermediate totals.",
    "第1周期初可动用现金（元）": "Cash at the start of week 1 (CNY)",
    "导出我填的13周CSV ↓": "Export my 13 weeks (CSV) ↓",
    "📅 13周真实现金流表": "13-week cash flow",
    "成果证据台账": "Evidence log",
    "升职加薪一页纸": "One-page promotion case",
    "面试案例卡": "Interview story cards",
    "Offer 对比决策表": "Offer comparison",
    "轻量开始": "A quick start",
    "长期积累": "Long-term practice",
    "微信 AIPMAndy ↗": "WeChat AIPMAndy ↗",
    "20条岗位定价表": "Compare 20 roles",
    "STAR成果故事": "STAR examples",
    "晋升沟通话术": "Promotion script",
    "谈薪话术": "Salary script",
    "Offer核对清单": "Offer checklist",
    "5行结果周报": "Five-line weekly update",
    "一年至少校准一次市场身价": "Check your market value every year",
    "验证一条不依赖固定工资的收入来源": "Test another income source",
    "合法整理属于自己的劳动材料": "Gather personal employment records",
    "要求公司明确解除原因和书面方案": "Request written exit terms",
    "区分 N、N+1 与 2N": "Compare N, N+1 and 2N",
    "确认奖金、年假、离职证明和社保截止月": "Check benefits and paperwork",
    "先确定休息预算，再选择下一站": "Budget for time off",
    "解除当天拿不到电脑时的应急准备": "Prepare for lost computer access",
    "处理竞业限制、股权期权与奖金协议": "Review noncompete and equity terms",
    "离职当天核对工资与证明": "Check final pay and documents",
    "核对失业金资格，尽早申领": "Verify benefit eligibility",
    "北京：核对2129—2286元/月失业金档位": "Beijing · Check benefit bands",
    "上海：核对失业金2340元/月起的分段标准": "Shanghai · Check payment stages",
    "先确认医保待遇，别盲目付费挂靠": "Check health coverage",
    "上海：医保等待期要看3个月衔接条件": "Shanghai · Check waiting periods",
    "北京：确认是否具备个人灵活就业参保资格": "Beijing · Check insurance options",
    "上海：核实灵活就业参保与个人缴费预算": "Shanghai · Estimate insurance costs",
    "计算家庭还能承受几个月": "Calculate your cash runway",
    "北京：查公积金离职封存提取条件": "Beijing · Check housing fund access",
    "通知5位了解你能力的同行": "Tell five peers",
    "休息或求职都先确定周期": "Set a time limit for rest or search",
    "不符合失业金资格，单独解决医保衔接": "Review health coverage alternatives",
    "检查就业、创业与失业待遇的停发触发条件": "Check when benefits may end",
    "区分紧急债务与普通生活费用": "Separate urgent debts and expenses",
    "离职后不要在公共论坛上传劳动材料": "Keep personal documents private",
    "广州：先办失业登记，再申领最低工资90%的失业金": "Guangzhou · Check registration requirements",
    "广州：医保断缴别超过3个月": "Guangzhou · Check health coverage gaps",
    "广州：非本市户籍离职封存满半年可销户提取公积金": "Guangzhou · Check housing fund access",
    "把求职漏斗拆成投递、面试、offer": "Map your search pipeline",
    "把简历写成有证据的业务结果": "Show outcomes in your résumé",
    "重新启动内推和目标公司直达": "Restart referrals",
    "用一个真实付费客户验证小生意": "Test a service with one paying client",
    "用真实经验试一个自媒体栏目": "Try a content series",
    "建立30个岗位的匹配表，记录回音": "Track 30 jobs",
    "制作面试项目证据卡": "Prepare interview evidence",
    "验证付费需求：10次访谈到首次交付": "Test demand in ten conversations",
    "内容选题验证：低粉高表现不等于成交": "Check which content leads to sales",
    "算清兼职、接单与创业的净回款": "Compare actual project income",
    "选经营主体：个体户还是公司": "Review business structures",
    "自媒体半年没转化就调整定位": "Reassess your audience",
    "短期收入也核算真实时薪和风险": "Calculate effective hourly pay",
    "北京：顺风车不是无限接单的营运副业": "Beijing · Check carpool rules",
    "上海：顺风车需核实车辆和车上人员责任险": "Shanghai · Verify carpool insurance",
    "兼职送外卖、快递先算真实净时薪": "Estimate delivery earnings after costs",
    "顺风车：先核验本地合乘规则和保险": "Check local carpool rules",
    "经营前检查合规、开票与失业待遇关系": "Check business setup and benefits",
    "家庭收支平衡按月复盘": "Review monthly cash flow",
    "重新评估工作、城市与生活成本": "Reconsider location and costs",
    "和家人谈预算及时间分工": "Share household responsibilities",
    "保留就业能力，不把某条路当成唯一答案": "Maintain employable skills",
    "建立每季度的职业风险预案": "Plan for setbacks each quarter",
    "如需迁居/返乡，先做双城现金流与家庭成本对比": "Compare moving costs",
    "长期失业与有孩子的家庭：按周协调预算和劳动分工": "Review household tasks weekly",
    "政策注意：": "Policy note",
    "本项目更新日期 2026-10-30。政策可能变化，且条件因人而异。法律、医保、税务和保险事项，请以当地官方最新答复为准。计算器仅用于预算，不存储或上传你的财务信息。": "Reviewed on 30 October 2026. Rules and eligibility can change. Check details with your local authorities. The calculators are for planning and do not save or send your financial inputs.",
    "个时间阶段": " stages",
    "项行动任务": " tasks",
    "条官方来源": " official sources",
    "账号 / 安装 / 后端": " accounts required",
    "STEP 0 · 3分钟判断": "STEP 0 · QUICK CHECK",
    "别从头看到尾。先确认你现在处于哪一步。": "Where are you in the process?",
    "按真实情况选择，下面只给办理顺序，不会自动判断你具有法定资格。答案不会上传。": "Get a suggested order of steps. Check eligibility with your local office. Your answers stay here.",
    "目前状态": "Current situation",
    "收到离职通知 / 还在协商": "Negotiating an exit",
    "已经离职 / 暂时没工作": "Currently out of work",
    "失业3个月以上": "Out of work for over three months",
    "需要办理的城市": "City",
    "北京": "Beijing",
    "上海": "Shanghai",
    "广州": "Guangzhou",
    "其他地区 / 尚不确定": "Other or unsure",
    "离职事实": "Reason for leaving",
    "原因尚不明确 / 存在争议": "Unclear or disputed",
    "公司提出解除 / 裁员": "Employer decision or layoff",
    "自己提出辞职": "Resignation",
    "医保待遇": "Health coverage",
    "不清楚": "Unsure",
    "查询显示正常": "Active",
    "查询显示中断": "Interrupted",
    "按时间阶段浏览": "Browse by stage",
    "失业前": "Before leaving",
    "提前准备": "Prepare",
    "前7天": "Week 1",
    "保障接续": "Check benefits",
    "3个月": "Month 3",
    "找工作与试单": "Search and test",
    "6个月": "Month 6",
    "稳定现金收入": "Stabilise income",
    "1年": "Year 1",
    "长期重建": "Rebuild",
    "勾选进度只保存在当前浏览器。清除浏览器存储后会重置。": "Progress stays in this browser. Clearing storage removes it.",
    "清空本地进度": "Clear progress",
    "现在先做哪件事？": "Priorities",
    "全国 + 北京 + 上海 + 广州": "National and all cities",
    "全国 + 北京": "National + Beijing",
    "全国 + 上海": "National + Shanghai",
    "全国 + 广州": "National + Guangzhou",
    "已完成": "Completed",
    "项": " tasks",
    "全部行动清单": "All actions",
    "按阶段查看，再根据自己的城市与情况逐项完成。": "Choose your stage and city to narrow the checklist.",
    "查看步骤 ↓": "Steps in Chinese ↓",
    "收起步骤 ↑": "Hide steps ↑",
    "做完后留什么凭证": "What to keep",
    "建议操作": "Suggested actions",
    "如果办不下来": "If you get stuck",
    "长期": "Long term",
    "重要": "Important",
    "紧急": "Urgent",
    "谨慎": "Caution",
    "想找个人一起梳理下一步？": "Need help planning your next step?",
    "💰 家庭现金流计算器": "Household runway",
    "可动用现金": "Available cash",
    "额外近期到期债务（未计入月支出）": "Debts due outside monthly expenses",
    "每月必要支出": "Essential monthly expenses",
    "每月确定收入": "Confirmed monthly income",
    "按最坏情况，手头的钱还够多久？输入金额单位为人民币元。": "How long could your cash last? Enter amounts in CNY.",
    "🗣️ HR 谈判话术": "An HR conversation",
    "下载我的任务清单 ↓": "Download my checklist ↓",
    "周": "Week",
    "确定流入": "Income",
    "生活/住房": "Living costs",
    "到期债务": "Debts due",
    "其他必要": "Other essentials",
    "周末余额": "Balance",
    "🧾 13周现金流自动计算": "13-week cash flow",
    "🧮 N / 2N 补偿金额试算": "N / 2N arithmetic estimate",
    "已工作完整年数": "Full years worked",
    "超出整年的月数": "Additional months",
    "解除前12个月平均工资（元）": "12-month average pay (CNY)",
    "上个月工资（仅提示不同口径）": "Last month’s pay (CNY)",
    "政策原文，不靠传言": "Official sources",
    "打开 24 条官方来源复核工作台 →": "Review 24 official sources →",
    "搜索：N+1、医保、失业金、简历……": "Search the checklist…",
    "搜索行动任务": "Search actions",
    "选择城市": "Choose city",
    "人生不会因为一次失业，": "A lost job",
    "就此定稿。": "is one chapter.",
    "行动清单 ↗": "Checklist ↗",
    "实用计算器 ↗": "Calculators ↗",
    "阅读指南 ↗": "Guide ↗",
    "先向公司索取解除形式、法律依据和书面补偿方案；不要把与事实不符的辞职申请签掉。": "Request written terms and the grounds for termination. Check that the stated reason matches what happened.",
    "把个人依法可持有的工资、社保和合同材料整理好，写一张补偿计算核对表。": "Gather the pay, insurance and contract records you may keep. Make a list of figures to check.",
    "先查最近失业保险缴费、减员和失业登记状态。是否能领以经办核定为准。": "Check contributions, the end of employer coverage and registration. Ask the local agency to confirm eligibility.",
    "不管失业金是否获批，尽快查当前医保待遇、最后保障日及接续方式。": "Confirm the last day of health coverage and how to continue it, regardless of benefit approval.",
    "主动辞职通常不满足非本人意愿中断就业条件：先确认真实解除事实，再询问经办。不要修改事实换取待遇。": "Tell the agency how your employment actually ended. Ask how a voluntary resignation affects eligibility.",
    "离职原因存在争议：先核对单位登记、劳动合同及申领条件，再处理补正。": "If the reason is disputed, compare employer records and your contract. Ask how to correct any errors.",
    "医保显示中断：先确认是职工还是居民医保、何时中断、有无免等待期衔接。": "Check which health plan has lapsed, when it ended and whether a waiting period applies.",
    "先查医保待遇状态，不要先支付陌生中介的社保挂靠费。": "Verify coverage directly with the agency before paying any intermediary.",
    "北京：请核对是否具有个人灵活就业参保资格，尤其注意非京籍情形。": "Beijing — Check whether you can enrol as a flexible worker, especially if registered outside Beijing.",
    "上海：注意灵活就业职工医保一般等待期及三个月正常衔接例外。": "Shanghai — Ask about waiting periods and how the timing of a transfer affects coverage.",
    "广州：失业金按最低工资90%计发，先办失业登记再申领，并每月做资格核对；医保断缴尽量不超过3个月。": "Guangzhou — Confirm registration, monthly checks, current rates and coverage deadlines locally.",
    "其他地区：不要直接套用北京、上海或广州金额。使用属地政策核对模板向经办确认。": "Other cities — Ask your local agency for the current rules and amounts.",
    "失业三个月以上：用30个岗位表排查求职漏斗；同时低成本验证一项实际付费服务。": "Review 30 applications to find where progress stalls. Test demand for one low-cost paid service.",
    "建立13周现金流表，记录确定到账而非未确认订单。": "Track confirmed income in a 13-week cash flow plan.",
    "使用当天谈判SOP →": "Negotiation guide →",
    "查看材料任务 →": "Records checklist →",
    "按城市申领步骤 →": "Application steps →",
    "查看医保任务 →": "Health coverage task →",
    "核对资格 →": "Check eligibility →",
    "经办咨询话术 →": "Call script →",
    "医保分支说明 →": "Health coverage guide →",
    "查看核验顺序 →": "Verification steps →",
    "北京政策 →": "Beijing guide →",
    "上海政策 →": "Shanghai guide →",
    "广州政策 →": "Guangzhou guide →",
    "电话五问 →": "Five questions →",
    "求职漏斗 →": "Application review →",
    "现金流SOP →": "Cash flow guide →",
    "能主动准备就别等到被通知。已经谈离职的，先确认法律依据和补偿。": "Prepare early. If you are already discussing an exit, check the written grounds and compensation terms.",
    "核对离职手续、申领失业金、确认医保、盘点现金流。": "Check exit records, benefits, health coverage and available cash.",
    "按转化率修正求职方法，同时验证一个真正有付费需求的小服务。": "Review your applications by stage and test demand for one small service.",
    "算清就业、接单和经营的净收入，不要用规模掩盖亏损。": "Compare the net income from employment, freelance projects and a business.",
    "复盘家庭账本、城市成本和职业选择，重新建立安全边际。": "Review household costs, location and career options to rebuild a buffer.",
    "在职时定期面试，了解自己的岗位竞争力、薪资区间和能力短板；不一定需要跳槽。": "Interview periodically to assess your skills and the market even if you plan to stay.",
    "先做小规模服务，验证有真实付费需求。兼职或竞业行为需要遵守劳动合同与保密义务。": "Test one small service for genuine paid demand within your contractual obligations.",
    "个人劳动合同、合法持有的工资记录、缴税凭证、社保记录和岗位评价等，应提前分类保存。不得私自拷贝公司商业秘密、客户名单、源代码。": "Organise your own contract, pay, tax, contribution and performance records that you may legally retain.",
    "谈判先明确究竟是协商解除、法定解除，还是存在违法解除争议。不要把违背事实的主动辞职签成定案。": "Ask the employer to specify how the employment is ending. Keep the recorded reason accurate.",
    "N为经济补偿的工龄计算；N+1仅适用于法律规定的特定情形，且代通知金标准与N的工资口径可能不同；2N可能属于违法解除赔偿。并非裁员自动N+1。": "Check which compensation category, if any, applies to your situation. Keep notice pay separate and consult the original rules.",
    "核对未结工资、符合发放条件的奖金提成、依法支付的未休年假工资等。解除原因要与事实一致。": "Check outstanding wages, eligible bonuses, unused leave and the final month of contributions.",
    "可以找工作、休息或做项目，但休息不是无限期。不妨先算家庭必要支出和可用现金。": "Estimate essential family expenses and choose a review date for a break or an independent project.",
    "公司系统可能在通知后关闭；合法留存个人材料、联系人及工作证明，禁止复制公司客户/代码/经营机密。": "Plan for the loss of access to company systems. Keep only personal materials you are authorised to retain.",
    "有高额补偿或核心岗位时，竞业约束、期权行权/退出和奖金规则可能比月工资复杂，不适合用通用N公式。": "Check deadlines and conditions for restrictions, options, equity and bonuses before agreeing to terms.",
    "确认解除证明、工资、补偿款、未休假及奖金的支付安排。": "Verify the exit certificate, last pay, compensation and arrangements for leave and bonuses.",
    "一般需缴费满1年、非本人意愿中断就业、已登记失业且有求职要求。申领并无全国统一的离职后7天死线。具体期限与核定以地方规则为准。": "Ask the agency to check contributions, the reason for leaving, registration and job-search requirements.",
    "北京2025年9月起：累计缴费满1不足5年2129元，满5不足10年2156元，满10不足15年2188元，满15不足20年2215元，20年以上2286元；领取第13个月起统一2129元。核定时长另计。": "Verify Beijing’s current rate and your contribution tier in the official schedule below.",
    "上海2026年7月起：第1—12个月2340元/月，第13—24个月1872元/月；符合延领条件的1690元/月。实际领多久依核定结果。": "Compare the stages and effective dates in Shanghai’s official schedule.",
    "正在领取失业金的符合条件人员，职工医保通常可由失业保险基金承担。医保待遇衔接要按当地现行规则；切勿通过虚假劳动关系挂靠。": "Ask whether your coverage continues during benefit payments. Check eligibility before considering paid intermediaries.",
    "上海灵活就业职工医保通常有6个月等待期，但此前正常享受职工/居民医保待遇、在中断后的3个月内按规定转为灵活就业参保者，不受该等待期限制。不能一概说断保都等6个月。": "Confirm how previous coverage and transfer timing affect any waiting period in Shanghai.",
    "北京2026年9月个人办理指南列出本市户籍等条件。非京籍注册个体户不等于自动具有个人参保资格，需按实际情况问属地经办。": "Check Beijing’s requirements for your registration and work status before applying.",
    "符合条件的在沪灵活就业外地户籍人员也可按政策参保。费用由个人承担；基数、具体比例和待遇以当地最新公布为准。": "Confirm Shanghai eligibility and the personal cost of flexible-worker contributions.",
    "可用现金减近期到期债务，再除以每月必要净支出。工资以外的确定收入可以扣抵支出；不要把难以及时变现的资产全部算作备用现金。": "Subtract near-term debts from available cash. Compare the remainder with essential monthly spending net of confirmed income.",
    "北京2026年指南：符合条件的非京籍离职人员，公积金封存满半年、且未在异地继续缴存，可申请销户提取。其他情形按具体规定。": "Check the Beijing fund office’s current rules on account status, registration and waiting periods.",
    "用一句话说清楚想找的岗位、城市和能力，不必群发失业经历。": "Tell five peers the role, city and skill you want to use. Keep the message brief and personal.",
    "可以旅行或休息，但先确定预算和重新开始日期；现金流紧张时优先就业或短期合规项目。": "Set a spending limit and a restart date for any break. Adjust to your budget.",
    "主动辞职、缴费不足等可能不能领失业金，但并不意味着无需医保；优先问职工/居民医保和属地灵活就业参保方案。": "If you cannot claim unemployment benefits, check health coverage separately.",
    "重新就业、开始经营等变化可能涉及待遇调整；不能把领取失业金视为绝对稳定收入。": "Ask which changes in employment or business activity must be reported and how they affect payments.",
    "信用卡、贷款等未来集中到期会使简单“总现金÷月开销”明显高估安全期。": "List upcoming loan and card payments separately to avoid overstating your runway.",
    "晒录音、身份证、社保号、完整工资流水可能造成个人隐私或商业秘密泄露。": "Keep recordings, identity numbers, pay records and employer information off public forums.",
    "广州失业金按本市最低工资90%按月计发：官方问答写明现行2250元/月（对应最低工资2500元）；2026年9月1日起最低工资调为2680元/月，按同一公式为2412元/月，新标准起始费款期以社保经办公布为准。缴费1—4年每满1年领1个月，超过4年部分每满半年加1个月，最长24个月。": "Verify Guangzhou’s registration process and the latest calculation basis before applying.",
    "领失业金期间职工医保由失业保险基金支付，个人不缴费。没领失业金的，职工医保停缴次月起停止待遇；广东规定连续参保满2年的灵活就业人员中断3个月内续保不设等待期，超过3个月各市可设不超过6个月等待期。外地户籍可凭广东就业登记证明在就业地以灵活就业身份参保。": "Confirm the end date of coverage, the transfer window and who pays during a claim.",
    "非广州户籍、已解除或终止劳动关系、个人账户封存满半年、未在异地继续缴存、无未结清公积金贷款的，可通过广州住房公积金管理中心公众号办理“异地户口离职”提取，提取后账户注销。广州户籍需满足失业满12个月且男满45岁、女满40岁等其他条件。": "Check the Guangzhou fund office’s rules on residency, account status and contributions elsewhere.",
    "投递无回复看定位/简历；面试失败看能力展示/案例；拿到offer又放弃看薪酬和约束。不要只记录投递总量。": "Look at where applications stop. Review targeting, résumé evidence, interview examples or offers accordingly.",
    "写具体问题、采取的动作和可验证结果。不要捏造转化率、金额或虚构管理经验。": "Describe a specific problem, your actions and verifiable results. Use only accurate figures and responsibilities.",
    "主动联系前同事和行业伙伴，不必只依赖海投。询问实际在招岗位和匹配度。": "Ask past colleagues and industry peers about live openings and realistic fit.",
    "先卖一个你有能力交付的小服务；没人付费前不要为想象中的业务大量投入。": "Test a service you can deliver with one paying customer before committing significant resources.",
    "从特定人群的具体问题开始，参考低粉高传播内容寻找需求信号，但尊重原创，不复制别人内容。": "Start with a real audience problem and your own experience. Respect other creators’ work.",
    "投递量不能替代效果。记录职位要求、实际匹配点、提交日期、回复和面试结果。": "Record requirements, fit, dates, replies and interviews for 30 roles.",
    "每个项目需要：业务问题、本人职责、关键决策、交付结果、可验证证据；不编造提升百分比。": "Document the problem, your responsibility, the decision, the result and the supporting evidence.",
    "客户访谈不是订单；必须区分喜欢、留下联系方式、愿意付费、已到账四种信号。": "Track ten conversations separately from interest, willingness to pay and money received.",
    "先做真实问题卡片，验证收藏和咨询，再决定自媒体是否值得长期投入。": "Test a useful post and look for saves and enquiries before committing more time.",
    "交易金额减平台费用、设备、交通、税费、人工等才有可能接近真实利润。应收款不等于已到账现金。": "Account for platform fees, equipment, travel, tax, labour and other costs when estimating net revenue.",
    "有真实持续业务后再判断是否注册个体户或有限公司。个体户经营债务可能涉及个人或家庭财产；公司有税务、年报、出资等管理义务。经营主体可能影响失业待遇，要依法报告。": "Once demand is recurring, check suitable business structures, responsibilities and operating costs with a qualified adviser.",
    "关注有价值的读者反馈与真实咨询量；不能把播放量或粉丝数当作收入。": "Review actual enquiries and useful feedback over six months. Track income separately from views.",
    "送外卖、快递、短期工作可作候选；先确认劳动/合作方式、实际到手收入、交通安全与保险保障。": "Check working terms, take-home earnings, time and risk before accepting temporary work.",
    "北京政策对私人小客车合乘有本市号牌、本人车辆、顺路非营利、每车每天不超过2次等要求。驾驶前核实车险条款及当地现行规则。": "Check Beijing’s local rules on vehicles, route, frequency and non-commercial use before offering a shared ride.",
    "上海规定强调私人非营利顺路合乘、车辆与驾驶员资格、车上人员责任险。不能擅自当成网约车营运。": "Verify driver, vehicle and passenger insurance requirements with the relevant Shanghai authorities.",
    "每小时收入要扣除交通工具、燃料电费、保养、保险、平台费用及特殊装备，安全责任也要考虑。": "Include equipment, energy, maintenance, insurance and platform costs in the hourly estimate.",
    "不能按全职营运方式理解顺风车。北京有限次数、顺路、车牌及本人所有车辆等规定；须查看保险条款。": "Check local carpooling rules, vehicle conditions, route limits and insurance before deciding.",
    "注册个体户并非社保万能钥匙，有限责任公司也不是零责任。成立主体前核对税务、许可、责任和领金变化。": "Check registration, invoicing, insurance and benefit implications with the relevant agencies before starting a business.",
    "按实际到账而非预期订单记收入，把贷款到期、孩子开销、医疗支出列在同一张表里。": "Record actual receipts each month. List loan payments, childcare and healthcare costs separately.",
    "可以降低岗位或收入预期，也可以换城市，但同时评估当地可获得工作、家庭照护、教育医疗和社交成本。": "Compare job availability, realistic earnings and living costs before changing location or expectations.",
    "家庭成员公开必要财务情况，明确带娃、家务和求职时段。不要把失业者等同于全天免费家务劳动力。": "Discuss essential spending, care, housework and time for job applications with your family.",
    "创业可以继续，必要时也重新求职；专业能力、作品和客户关系要持续维护。": "Keep your work samples, skills and contacts current so you can return to employment if needed.",
    "提前看行业变化、现金安全边际、保险保障和技术技能，避免下次变化时完全没有准备。": "Review industry changes, reserves, insurance and skills each quarter.",
    "便宜房租不代表总成本低。比较收入机会、医疗、育儿、通勤、照护和社保连续性。": "Compare employment, healthcare, childcare, commuting, family care and insurance across both cities.",
    "工作时间、看护时间与睡眠需要同时被记录，不用性别或失业状态决定谁承担全部。": "Plan work, childcare and rest each week. Divide responsibilities by availability and agreement.",
    "如果没有劳动合同、跨省参保、马上退休或已有失业保险领取记录，优先向经办机构核实个案，不要照搬计算结果。": "Ask your agency about individual circumstances, especially missing contracts, previous claims, contributions across provinces or approaching retirement.",
    "搜你的问题，或选一个时间阶段和地区。每张卡片都能展开具体步骤。": "Search by topic or choose a stage and location. Expand a card for detailed instructions in Chinese."
};
    const original = new WeakMap();
    function lookup(s) {
      if (Object.prototype.hasOwnProperty.call(strings,s)) return strings[s];

      return s
        .replace(/^更新 (.+) 的状态$/, 'Update the stage for $1')
        .replace(/^删除记录 (.+)$/, 'Remove record for $1')
        .replace(/^(\d+ \/ \d+) 个结果$/, '$1 results')
        .replace(/^证据累计 (\d+) \/ 24；当前证据最少：(.+)。这是自评.*$/,(_,score,names)=>score+' / 24 points. Practise '+names.split('、').map(n=>strings[n]).join(' and ')+'. This is a self-assessment, not a promotion prediction.')
        .replace(/^持续年度保底税前现金：(.+)\n首年如签字费符合兑现条件：(.+)\n另有非保证浮动奖金预估：(.+)（不计入保底）$/,'Guaranteed annual gross pay $1\nFirst year with eligible signing bonus $2\nAdditional variable bonus $3')
        .replace(/^显示 (\d+) 项 · 总计 (\d+) 项$/, 'Showing $1 of $2 tasks')
        .replace(/^已完成 (\d+) \/ (\d+) 项$/, '$1 of $2 done')
        .replace(/^当前显示\s*(\d+) 项$/, '$1 shown')
        .replace(/^(\d+)项$/, '$1 tasks')
        .replace(/^第(\d+)周$/, 'Week $1')
        .replace(/^(\d+(?:\.\d+)?)个月$/, '$1 months')
        .replace(/^约 ([\d,]+) 元$/, 'About ¥$1')
        .replace(/^(\d+ \/ \d+) 天$/, '$1 days')
        .replace(/^(\d+) 薪$/, '$1 months')
        .replace(/^找到 (\d+) \/ (\d+) 部 \/ 本作品$/, '$1 of $2 titles')
        .replace(/^第(\d+)章 · (.*?) · (\d+\/\d+)$/,(_,n,x,f)=>n+' · '+(strings[x]||x)+' · '+f)
        .replace(/^S(\d+-\d+) · (定位|简历|渠道|面试|入职)$/,(_,id,x)=>'S'+id+' · '+strings[x])
        .replace(/^(?:完成：?|标记完成：?)(.*)$/, (z,k)=>strings[k]?'Mark complete — '+strings[k]:z)
        .replace(/(◈ |▥ |▤ |◎ |↗ )?(电影|电视剧|纪录片|书籍|系统思维|决策判断|情绪与自洽|职业与商业|沟通与关系|执行与成长|职业定位|向上管理|价值表达|影响力与协作|带队与晋升|边界与谈判)(?= · |$| \/ )/g, (z,icon,k)=>(icon||'')+(strings[k]||k));
    }
    window.guideTerm = s => english ? lookup(s) : s;
    function translateNode(node){
      const parent=node.parentElement;
      if(!parent || parent.closest('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,.notice-pop,[data-en],[contenteditable]')) return;
      if(parent.closest('#jobRows td') && !parent.matches('option,button') && !parent.hasAttribute('colspan')) return;
      if(original.has(node)){
        const [zh,en]=original.get(node);
        if(node.data===en || node.data===zh){
          const next=t(zh,en);
          if(next!==node.data)node.data=next;
          return;
        }
        original.delete(node);
      }
      if(!english || !/[\u4e00-\u9fff]/.test(node.data))return;
      const source=node.data, s=source.trim();
      const translation=lookup(s);
      if(s===translation) return;
      if(parent.tagName==='OPTION' && !parent.hasAttribute('value'))parent.value=parent.value;
      const en=source.replace(s,()=>translation);
      original.set(node,[source,en]);
      node.data=en;
    }

    // A separate tab keeps the current exercise and scroll position while reading Chinese material.
    const sourceLinks = new WeakMap();
    function setReadingLink(a) {
      if (!sourceLinks.has(a)) {
        const ref = a.getAttribute('href') || '';
        if (!/^(?!https?:|\/|#)[^?#]+\.(?:html|md|pdf)(?:#.*)?$/i.test(ref)) return;
        sourceLinks.set(a, ['href','target','rel','title'].map(name=>[name,a.getAttribute(name)]));
      }
      const saved=sourceLinks.get(a);
      if (!english) {
        for(const [name,value] of saved) {
          if (value===null) a.removeAttribute(name); else a.setAttribute(name,value);
        }
        return;
      }
      a.target='_blank';
      a.relList.add('noopener');
      a.title='Original in Chinese · Close the new tab to return';
    }
    function localizeReader(scope){
      if(scope.nodeType===1) {
        if(scope.matches('a[href]')) setReadingLink(scope);
        scope.querySelectorAll('a[href]').forEach(setReadingLink);
      }
      if(scope.nodeType===3) return translateNode(scope);
      if(scope.nodeType!==1 || scope.matches('script,style,textarea,svg,#lead,#mast,#support,#practice-note,#manual,[data-en]'))return;
      const nodes=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
      while(nodes.nextNode())translateNode(nodes.currentNode);
      for (const el of [scope,...scope.querySelectorAll('[placeholder],[aria-label]')]) {
        if (el.closest('#lead,#mast,#support,#practice-note,#manual,[data-label-en]'))continue;
        for(const attr of ['placeholder','aria-label']) {
          if (!el.hasAttribute(attr)) continue;
          const key='data-original-'+attr;
          const value=el.getAttribute(key)||el.getAttribute(attr);
          const en=lookup(value);
          if(value!==en){
            el.setAttribute(key,value);
            el.setAttribute(attr,t(value,en));
          }
        }
      }
    }
    new MutationObserver(records=>{
      if(!english)return;
      for(const record of records){
        if(record.type==='characterData')translateNode(record.target);
        else record.addedNodes.forEach(localizeReader);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true});


    function applyLanguage() {
      clearCopyFeedback();
      root.lang=t('zh-CN','en');
      document.title=t(title,"After job loss in China · Andy");
      summary.content=t(abstract,"Choose a stage after losing your job in China. Find a checklist, official sources, health coverage questions and cash flow tools.");
      locale.textContent=t('EN','中文');
      locale.lang=t('en','zh-CN');
      locale.setAttribute('aria-label',t('EN · Switch to English','中文 · 切换为中文'));
      all('[data-en]').forEach(el => {
        if (!el.hasAttribute('data-zh')) el.dataset.zh=el.textContent;
        el.textContent=t(el.dataset.zh,el.dataset.en);
      });
      all('[data-label-en]').forEach(el => {
        if (!el.dataset.labelZh) el.dataset.labelZh=el.getAttribute('aria-label');
        el.setAttribute('aria-label',t(el.dataset.labelZh,el.dataset.labelEn));
      });
      by('en-hint').hidden=!english;
      if (choices.length) choose(active);
      else { update(); refreshPractice(); }
      by('en-hint').textContent="Chinese originals open in a new tab. Close that tab to return to this exercise.";
      localizeReader(document.body);
    }
    locale.onclick = () => {
      english=!english;
      try { localStorage.setItem(prefs,t('zh','en')); } catch {}
      if (params.has('lang')) {
        const here=new URL(location.href);
        here.searchParams.delete('lang');
        try { history.replaceState(null,'',here); } catch {}
      }
      applyLanguage();
    };
    refreshPractice=mountPractice({
      "cases": {
        "before": [
          [
            "离职交接单",
            "Exit checklist"
          ],
          [
            "手头已有的材料",
            "Records I have"
          ],
          [
            "待书面确认的事",
            "Ask for written confirmation"
          ]
        ],
        "week": [
          [
            "本周处理清单",
            "This week’s priorities"
          ],
          [
            "第一件要核对的事",
            "First thing to check"
          ],
          [
            "联系谁，何时完成",
            "Who to contact and when"
          ]
        ],
        "month3": [
          [
            "求职复盘",
            "Job search review"
          ],
          [
            "常停在哪一步",
            "Where I get stuck"
          ],
          [
            "下次只改变一件事",
            "One change to try"
          ]
        ],
        "month6": [
          [
            "一周安排",
            "Weekly plan"
          ],
          [
            "本周必须处理的事",
            "This week’s priority"
          ],
          [
            "留给求职的时间",
            "Time set aside for job hunting"
          ]
        ],
        "year": [
          [
            "重返职场提纲",
            "Return to work"
          ],
          [
            "这一年做成的一件事",
            "One result from this year"
          ],
          [
            "能说明哪项岗位能力",
            "Relevant skill it demonstrates"
          ]
        ]
      },
      "site": "how-to-survive-unemployment",
      "purpose": [
        "把今天要做的事写下来",
        "Plan one step for today"
      ],
      "service": [
        [
          "求职陪跑",
          "Job search coaching"
        ],
        [
          "需要他人反馈？可了解如何梳理目标岗位、项目经历和面试表达。",
          "Get feedback on role fit, project evidence and interview answers."
        ]
      ],
      "target": "career",
      "mode": "record"
    });
    applyLanguage();
  };
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
