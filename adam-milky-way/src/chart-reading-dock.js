import {mountH4BreakoutReport} from './h4-breakout-report-view.js?v=100054';
import {layoutReply} from './adam-answer-layout.js?v=99685';
import {adamChatPhrase,isAdamQuotedMessage,isAdamEditQuestion} from './adam-chat-phrases.js?v=100072';
import {mountStudyView} from './adam-study-view.js?v=100056';
import {mountLocalAdam} from './adam-local.js?v=99858';
import {mountAdamLocalReportPanel} from './adam-local-report-panel.js?v=100059';
import {mountAdamAnswerCopy} from './adam-answer-copy.js?v=99490';
import {adamPlanEvidenceMatches} from './adam-plan-evidence.js?v=99472';
import {createAdamChartPreview} from './adam-chart-preview.js?v=99471';
import {createAdamSessionHistory} from './adam-session-history.js?v=99461';
import {createAdamDraftScope} from './adam-draft-scope.js?v=99466';
import {adamSlashMatches} from './adam-slash-commands.js?v=100075';
import {mountAdamSlashMenu} from './adam-slash-menu.js?v=100080';
import {createAdamChartAttachment} from './adam-chart-attachment.js?v=99462';
import {mountAdamPlusMenu} from './adam-plus-menu.js?v=99947';
import {mountAdamHistoryView} from './adam-history-view.js?v=99680';

// Leave composition, OS shortcuts and keys consumed by nested controls alone.
const plainDockKey=event=>!event.defaultPrevented&&!event.isComposing&&event.keyCode!==229&&
  !event.shiftKey&&!event.ctrlKey&&!event.metaKey&&!event.altKey;

// Reuses the canonical local question form and answer. No model or network.
export function mountChartReadingDock({chart,launcherAnchor,form,answer,phrase,getContext,getScreenshotScope,getDraftIntent,getPlanScope,getPlanEvidence,onIndicatorFavorites,onArchiveCsv,onResearchPanel,imageUpload,getImageReviewDraft,onStop,memory,reportStore,reportTime}){
  if(!chart?.parentNode||!launcherAnchor?.parentNode||!form?.parentNode||!answer?.parentNode||
    !chart.contains(launcherAnchor))return null;
  const doc=chart.ownerDocument, make=tag=>doc.createElement(tag);
  const frame=make('div'),pane=make('section'),toolbar=make('header'),title=make('h2');
  const launch=make('button'),close=make('button'),context=make('p'),prompt=make('p');
  const formHome=doc.createComment('question-form home'),answerHome=doc.createComment('question-answer home');
  const disclosure=form.closest('details.market-question');
  const singleDisclosure=disclosure?.contains(answer)?disclosure:null;
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  frame.className='chart-reading-layout';pane.className='chart-reading-dock';pane.id='chart-reading-dock';
  title.id='chart-reading-title';title.tabIndex=-1;
  pane.hidden=true;pane.setAttribute('aria-labelledby',title.id);
  launch.type=close.type='button';launch.className='chart-reading-launch';
  launch.setAttribute('aria-controls',pane.id);launch.setAttribute('aria-expanded','false');
  context.className='chart-reading-context';
  prompt.className='chart-reading-prompt';
  const scroll=make('div');scroll.className='mw-reading';
  const contextRow=make('div'),imageReviewDraft=make('button');
  contextRow.className='adam-context-row';
  imageReviewDraft.type='button';imageReviewDraft.className='adam-image-review-draft';imageReviewDraft.hidden=true;
  contextRow.append(context,imageReviewDraft);
  const chatTab=make('button'),historyTab=make('button');
  chatTab.type=historyTab.type='button';
  chatTab.className='adam-chat-tab';historyTab.className='adam-past-tab';close.className='adam-dismiss';
  chatTab.setAttribute('aria-pressed','true');historyTab.setAttribute('aria-pressed','false');
  toolbar.append(title,chatTab,historyTab,close);pane.append(toolbar,contextRow,scroll);
  const message=make('p'),status=make('div'),live=make('div'),dots=make('span'),stop=make('button'),retry=make('button');
  message.className='adam-user-message';message.hidden=true;
  status.className='adam-progress';status.hidden=true;
  live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');
  dots.className='adam-progress-dots';dots.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)dots.append(make('i'));
  const progressTitle=make('strong'),progressDetail=make('span');
  const caption=make('div'),progressCopy=make('div'),mark=make('span');
  const checks=make('details'),checksLabel=make('summary'),checksList=make('ul');
  checks.className='adam-task-checks';checks.hidden=true;checks.append(checksLabel,checksList);
  mark.className='adam-task-mark';mark.setAttribute('aria-hidden','true');mark.hidden=true;
  caption.className='adam-task-caption';progressCopy.className='adam-progress-copy';
  caption.append(mark,progressTitle);progressCopy.append(caption,progressDetail);live.append(dots,progressCopy);status.append(live,checks);
  // Display actual work as a compact activity card above the answer.
  const activityHead=make('div'),activityIcon=make('span'),activityName=make('span'),activityMode=make('small');
  const activityBody=make('div'),activitySteps=make('ol'),field=make('div'),activityClock=make('time');
  activityHead.className='adam-activity-head';activityIcon.className='adam-activity-icon';
  activityIcon.setAttribute('aria-hidden','true');
  activityHead.append(activityIcon,activityName,activityMode);
  activityBody.className='adam-activity-body';activitySteps.className='adam-activity-steps';
  field.className='adam-task-field';field.setAttribute('aria-hidden','true');field.hidden=true;
  activityClock.className='adam-activity-clock';activityClock.setAttribute('aria-hidden','true');
  for(let i=0;i<5;i++)field.append(make('span'));
  activityBody.append(field,activitySteps);
  status.prepend(activityHead,activityBody);live.append(activityClock);
  let verifiedChecks=[],acceptedActivityRevision=0,startedAt=0,activityKind='',activityRows=[],clock=null;
  function clockTick(){
    const seconds=Math.max(0,Math.floor((Date.now()-startedAt)/1000));
    set(activityClock,seconds+phrase(' s',' sn'));
    activityClock.dateTime='PT'+seconds+'S';
  }
  function stopClock(){
    if(clock!==null){doc.defaultView.clearInterval(clock);clock=null;}
  }
  function paintActivityRows(){
    activitySteps.replaceChildren(...activityRows.slice(-3).map(({text,checked})=>{
      const row=make('li'),icon=make('span'),label=make('span');
      icon.setAttribute('aria-hidden','true');
      if(checked)row.dataset.verified='true';
      set(icon,checked?'✓':'›');set(label,text);row.append(icon,label);return row;
    }));
  }
  function addActivityRow(text,checked=false){
    if(!text||activityRows.some(row=>row.text===text&&row.checked===checked))return;
    activityRows=[...activityRows.slice(-3),{text,checked}];paintActivityRows();
  }
  function recordVerified(label){
    if(!pending||typeof label!=='string'||!label.trim()||verifiedChecks.includes(label)||verifiedChecks.length>=4)return;
    verifiedChecks.push(label);
    addActivityRow(label,true);
  }
  function clearChecks(){
    verifiedChecks=[];checks.hidden=true;checks.open=false;checksList.replaceChildren();
  }
  function showChecks(){
    checks.hidden=verifiedChecks.length===0;
    set(checksLabel,phrase('Verified checks','Yapılan kontroller')+' · '+verifiedChecks.length);
    checksList.replaceChildren(...verifiedChecks.map(label=>{const item=make('li');set(item,label);return item;}));
  }
  function activity(kind,detail){
    const tracing=kind==='drawing';
    status.dataset.phase='loading';status.dataset.activity=kind;mark.hidden=true;checks.hidden=true;
    set(activityIcon,tracing?'⌁':'✧');
    set(activityName,tracing?phrase('Chart','Grafik'):'ADAM');
    set(activityMode,tracing?'':phrase('Plan','Plan'));
    activityMode.hidden=tracing;
    set(progressTitle,tracing?phrase('Drawing on the chart','Grafiğe çiziliyor'):phrase('Thinking','Düşünüyor'));
    // The faint background is the accepted prompt, never unsent text or hidden reasoning.
    if(!activityKind){
      const echo=Array.from(lastMessage.replace(/\s+/gu,' ')).slice(0,80).join('');
      for(const part of field.children)set(part,echo);
      clockTick();clock=doc.defaultView.setInterval(clockTick,1000);
    }
    if(tracing&&activityKind!==kind){activityRows=[];paintActivityRows();}
    activityKind=kind;
    field.hidden=tracing;
    addActivityRow(detail||(kind==='preparing'?phrase('Reading your request','İsteğini okuyorum'):''));
    set(progressDetail,'');
  }
  stop.type=retry.type='button';stop.hidden=retry.hidden=true;stop.className='adam-stop';retry.className='adam-retry';
  let activeUtility=null;
  const reports=reportStore&&reportTime?mountAdamLocalReportPanel({document:doc,store:reportStore,phrase,formatTime:reportTime}):null;
  if(reports)installUtility(reports.element);
  const copyAnswer=mountAdamAnswerCopy({document:doc,answer,phrase});
  const evidence=make('details'),evidenceLabel=make('summary'),evidenceText=make('p');
  evidence.className='adam-answer-evidence';evidence.hidden=true;
  evidence.append(evidenceLabel,evidenceText);
  function showEvidence(value=''){
    if(evidenceText.textContent!==value){evidence.open=false;set(evidenceText,value);}
    evidence.hidden=!value;
    set(evidenceLabel,phrase('Details','Ayrıntılar'));
  }

  const researchAction=make('button');
  researchAction.type='button';researchAction.hidden=true;researchAction.className='adam-retry adam-research-action';
  let prepareResearchAction=null;
  function showResearchAction(action,original='',label=phrase('Prepare in Workshop','Atölye’de hazırla')){
    const composing=input?.value.trim();
    prepareResearchAction=typeof action==='function'&&(!composing||composing===original)?action:null;
    researchAction.hidden=!prepareResearchAction;
    set(researchAction,label);
  }
  researchAction.addEventListener('click',()=>{
    const action=prepareResearchAction;
    showResearchAction(null);
    action?.();
  });
  scroll.append(prompt,message,status,stop,researchAction);
  const history=createAdamSessionHistory();
  let historyTurn=null;
  const historyView=mountAdamHistoryView({document:doc,layoutReply,list:()=>history.list(),activeId:()=>historyTurn,phrase,
    onClear:()=>{
      const ownedFocus=historyView.element.contains(doc.activeElement);
      history.clearPrevious(historyTurn);
      syncHistory();
      // The clear button just disappeared. Return to Chat, not the input:
      // focusing the composer here would summon a keyboard on touch devices.
      if(ownedFocus&&!pane.hidden)chatTab.focus({preventScroll:true});
    }});
  scroll.insertBefore(historyView.element,message);
  function syncConversationTabs(){
    const visible=historyView.element.open&&!historyView.element.hidden;
    if(chatTab.getAttribute('aria-pressed')!==String(!visible))chatTab.setAttribute('aria-pressed',String(!visible));
    if(historyTab.getAttribute('aria-pressed')!==String(visible))historyTab.setAttribute('aria-pressed',String(visible));
  }
  function selectConversation(previous){
    const visible=Boolean(previous&&!historyView.element.hidden);
    historyView.element.open=visible;
    syncConversationTabs();
    scroll.scrollTop=visible?0:scroll.scrollHeight;
    if(!visible)input?.focus({preventScroll:true});
  }
  chatTab.addEventListener('click',()=>selectConversation(false));
  historyTab.addEventListener('click',()=>selectConversation(true));
  historyView.element.addEventListener('toggle',syncConversationTabs);
  function syncHistory(){
    historyView.render();
    if(historyTab.disabled!==historyView.element.hidden)historyTab.disabled=historyView.element.hidden;
    // An open details element hides its siblings even when itself hidden.
    if(historyTab.disabled&&historyView.element.open)historyView.element.open=false;
    syncConversationTabs();
  }
  const sentFigure=make('figure'),sentPreview=make('img'),sentCaption=make('figcaption');
  let sentAttachment=null;
  sentFigure.className='adam-sent-attachment';
  sentFigure.hidden=true;sentPreview.alt='';sentFigure.append(sentPreview,sentCaption);
  message.after(sentFigure);
  const urls=doc.defaultView.URL,canvas=chart.querySelector('#chart');
  const attachment=getScreenshotScope&&typeof canvas?.toBlob==='function'&&typeof urls?.createObjectURL==='function'?
    createAdamChartAttachment({getScope:getScreenshotScope,makeURL:blob=>urls.createObjectURL(blob),revokeURL:url=>urls.revokeObjectURL(url)}):null;
  let teachMode=false,planMode=false,planPermit=null,planStale=false,planIssue=null,planEvidence=null,planEvidenceStale=false;
  const plan=createAdamChartPreview();
  const card=make('section'),cardTitle=make('strong'),cardSummary=make('p'),cardStatus=make('p');
  const cardApply=make('button'),cardCancel=make('button');
  card.className='adam-chart-plan';card.hidden=true;
  cardStatus.setAttribute('role','status');cardApply.type=cardCancel.type='button';
  card.append(cardTitle,cardSummary,cardStatus,cardApply,cardCancel);scroll.append(card);
  function clearPlan(){
    plan.discard();planStale=false;planIssue=null;planEvidence=null;planEvidenceStale=false;
  }
  const tools=(attachment||reports||memory||imageUpload)?mountAdamPlusMenu({document:doc,phrase,imageUpload,onLocalReports:reports?showReports:null,onChartMemory:memory?showChartMemory:null,
    available:()=>Boolean(attachment&&getScreenshotScope?.()),getPreview:()=>attachment?.current(),onIndicatorFavorites,onArchiveCsv,onResearchPanel,
    getTeachMode:()=>teachMode,onTeachMode:enabled=>{teachMode=enabled;},
    ...(getPlanScope&&getDraftIntent?{
      getPlanMode:()=>planMode,onPlanMode:enabled=>{planMode=enabled;clearPlan();sync();}
    }:{}),
    onCapture:()=>attachment?.capture(canvas),onRemove:()=>attachment?.remove()}):null;
  function refreshSentAttachment(){
    sentFigure.hidden=!sentAttachment;
    if(!sentAttachment){sentPreview.removeAttribute('src');sentCaption.textContent='';return;}
    const {symbol,interval,source,replay}=sentAttachment.scope;
    if(sentPreview.getAttribute('src')!==sentAttachment.url)sentPreview.src=sentAttachment.url;
    set(sentCaption,symbol+' · '+interval+phrase('m',' dk'));
    sentPreview.alt=phrase('Chart snapshot','Grafik görüntüsü');
    sentFigure.title=[source,replay?phrase('Replay','Tekrar'):'',phrase('Visual reference only','Yalnız görsel referans')].filter(Boolean).join(' · ');
  }
  const previousInput=form.querySelector('#question-input'),submit=form.querySelector('button:not([type=button])');
  let input=previousInput;
  if(previousInput?.tagName==='INPUT'){
    input=make('textarea');
    for(const attr of previousInput.attributes)if(!['type','value','size','pattern'].includes(attr.name))input.setAttribute(attr.name,attr.value);
    input.value=previousInput.value;input.rows=1;previousInput.replaceWith(input);
  }
  if(tools&&submit)submit.before(tools.element);
  const local=mountLocalAdam({doc,form,phrase});
  const modelNote=form.previousElementSibling;
  if(modelNote?.classList.contains('adam-model-note'))pane.append(modelNote);
  form.append(stop);
  let preparing=false,pending=false,lastMessage='',lastScope=null,cancelled=false,draftRevision=0;
  const draftScope=createAdamDraftScope(),scopeSafety=make('div'),scopeNotice=make('p'),scopeUse=make('button');
  scopeSafety.className='adam-draft-scope';scopeSafety.hidden=true;scopeNotice.setAttribute('role','status');
  scopeUse.type='button';scopeSafety.append(scopeNotice,scopeUse);
  if(input&&getDraftIntent&&submit)submit.before(scopeSafety);
  let checkedText=null,checkedIntent=null;
  function draftIntent(){
    if(!getDraftIntent||!input?.value.trim()||isAdamQuotedMessage(input.value)||isAdamEditQuestion(input.value))return null;
    if(checkedText!==input.value){checkedText=input.value;checkedIntent=getDraftIntent(adamChatPhrase(checkedText));}
    return checkedIntent;
  }
  function decidedDraft(){
    return draftScope.check(getScreenshotScope?.(),draftIntent()??{});
  }
  const scopeLabel=scope=>[scope.symbol,scope.interval+phrase('m',' dk'),scope.source,...(scope.replay?[phrase('Replay','Tekrar')]:[])].join(' · ');
  function refreshPlan(){
    const item=plan.inspect();
    if(item&&plan.status(getPlanScope?.())==='changed')planStale=true;
    if(item&&planEvidence&&!planStale&&plan.status(getPlanScope?.())==='ready'&&
       !adamPlanEvidenceMatches(planEvidence.note,getPlanEvidence?.(adamChatPhrase(item.input),item.kind)?.note))planEvidenceStale=true;
    card.hidden=!planMode||(!item&&!planIssue);
    if(card.hidden)return;
    set(cardTitle,phrase('Chart plan · Not applied','Grafik planı · Uygulanmadı'));
    set(cardSummary,item?phrase('Find and show: ','Bul ve göster: ')+
      (item.kind==='fvg'?'FVG':phrase('Structure break','Yapı kırılımı'))+' · '+
      scopeLabel({...item.scope,replay:item.scope.replayEnd!==null})+(planEvidence?' · '+planEvidence.summary:''):'');
    set(cardApply,phrase('Apply on chart','Grafikte uygula'));
    set(cardCancel,phrase('Cancel preview','Vazgeç'));
    cardApply.hidden=!item;
    const waiting=item&&plan.status(getPlanScope?.())==='waiting';
    cardApply.disabled=pending||!item||planStale||planEvidenceStale||Boolean(waiting);
    set(cardStatus,planStale?phrase('Chart changed. Send the draft again to prepare a new plan.',
      'Grafik değişti. Yeni plan için taslağı tekrar gönder.'):
      planEvidenceStale?phrase('The chart mark changed. Send again to preview the current mark.','Grafikteki işaret değişti. Güncel plan için taslağı tekrar gönder.'):
      planIssue==='no-match'?phrase('No matching mark in the loaded closed candles.','Yüklenen kapanmış mumlarda eşleşen işaret yok.'):
      planIssue==='market'?phrase('Open the requested symbol before planning.','Plan hazırlamak için istenen sembolü önce aç.'):
      planIssue==='interval'?phrase('Select the requested timeframe before planning.','Plan hazırlamak için istenen mum aralığını önce seç.'):
      planIssue||waiting?phrase('A ready candle chart is required.','Verisi hazır bir mum grafiği gerekiyor.'):'');
  }
  cardApply.addEventListener('click',()=>{
    const item=plan.inspect();
    refreshPlan();
    if(!item||pending||planStale||planEvidenceStale||input?.value.trim()!==item.input||decidedDraft().kind!=='ok')return;
    const result=plan.apply(item.id,getPlanScope?.());
    if(result.kind!=='ready'){if(result.kind==='changed')planStale=true;refreshPlan();return;}
    planPermit=result.command.input;
    try{form.requestSubmit();}finally{planPermit=null;sync();}
  });
  cardCancel.addEventListener('click',()=>{
    clearPlan();sync();input?.focus({preventScroll:true});
  });
  function refreshDraftScope(){
    const decision=decidedDraft();
    scopeSafety.hidden=decision.kind==='ok';scopeUse.hidden=decision.kind!=='changed';
    set(scopeUse,phrase('Use this chart','Bu grafikle devam et'));
    if(decision.kind==='changed')set(scopeNotice,phrase('Draft chart: ','Taslak grafiği: ')+scopeLabel(decision.original)+
      phrase('. Now open: ','. Şu an açık: ')+scopeLabel(decision.current)+'.');
    else if(decision.kind==='waiting')set(scopeNotice,phrase('Wait for the current chart before sending this drawing request.','Bu çizim isteğini göndermeden önce grafiğin yüklenmesini bekle.'));
    else set(scopeNotice,'');
    return decision.kind;
  }
  scopeUse.addEventListener('click',()=>{
    if(decidedDraft().kind==='changed'&&draftScope.accept(getScreenshotScope?.())){sync();input?.focus({preventScroll:true});}
  });
  const slash=input?mountAdamSlashMenu({input,phrase,isPending:()=>pending}):null;
  const studies=mountStudyView({doc,phrase});
  const h4Report=mountH4BreakoutReport({doc,phrase,timeLabel:reportTime??(at=>new Date(at*1000).toISOString())});
  const sync=()=>{
    const scopeKind=refreshDraftScope();refreshPlan();
    if(submit)submit.disabled=pending||scopeKind!=='ok'||!input?.value.trim()||adamSlashMatches(input.value)!==null;
    if(input){input.style.height='auto';input.style.height=Math.min(122,input.scrollHeight)+'px';}
    const imagePrompt=getImageReviewDraft?.();
    imageReviewDraft.hidden=!input||!imagePrompt;
    imageReviewDraft.disabled=pending||Boolean(input?.value.trim());
    if(imagePrompt)set(imageReviewDraft,imagePrompt);
  };
  imageReviewDraft.addEventListener('click',()=>{
    const imagePrompt=getImageReviewDraft?.();
    if(!input||!imagePrompt||pending||input.value.trim())return;
    input.value=imagePrompt;
    input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));
    input.focus({preventScroll:true});
  });
  function prepare(run){
    if(pane.hidden||!lastMessage){run();return;}
    const turn=historyTurn,scope=JSON.stringify(getScreenshotScope?.()??null);
    const follow=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<56;
    preparing=true;
    response('preparing','');
    if(follow)scroll.scrollTop=scroll.scrollHeight;
    const ready=()=>{
      if(turn!==historyTurn||cancelled||!preparing)return;
      preparing=false;
      if(pane.hidden||scope!==JSON.stringify(getScreenshotScope?.()??null)){
        answer.textContent=phrase('The chart changed. Please ask again.','Grafik değişti. İsteğini yeniden gönder.');
        response('notice');return;
      }
      try{run();}
      catch(error){
        console.error('ADAM could not complete the request',error);
        answer.textContent=phrase('Request failed. Please retry.','İsteği tamamlayamadım. Tekrar deneyebilirsin.');
        response('error');
      }
    };
    // Let the work card paint; do not hold a fast reply for an animation.
    doc.defaultView.requestAnimationFrame(()=>doc.defaultView.requestAnimationFrame(ready));
  }
  function settle(kind){
    preparing=false;
    pending=false;status.hidden=true;stop.hidden=true;form.removeAttribute('data-adam-busy');
    stopClock();activityKind='';activityRows=[];paintActivityRows();
    field.hidden=true;for(const part of field.children)set(part,'');
    retry.hidden=!['error','timeout'].includes(kind)||!lastMessage;
    copyAnswer.update(kind);
    sync();
  }
  function terminalStatus(kind,text=''){
    const labels={success:['Completed','Tamamlandı'],error:['Could not complete','İşlem tamamlanamadı'],
      clarify:['More information needed','Ek bilgi gerekiyor'],cancelled:['Cancelled','İptal edildi'],timeout:['Timed out','İşlem zaman aşımına uğradı']};
    status.dataset.phase=kind;status.hidden=false;mark.hidden=false;
    const elapsed=startedAt?Math.max(0,(Date.now()-startedAt)/1000).toFixed(1):null;
    set(mark,kind==='success'?'✓':kind==='cancelled'?'×':'!');
    set(progressTitle,kind==='success'&&elapsed!==null?phrase('Completed · ','Tamamlandı · ')+elapsed+phrase(' sec',' sn'):phrase(...labels[kind]));set(progressDetail,text);showChecks();checks.open=false;
  }
  function response(kind,detail){
    if(kind==='ready'||kind==='notice')layoutReply(answer);
    if(!lastMessage||cancelled||(preparing&&kind!=='preparing'))return;
    if(!['working','drawing','matching','preparing'].includes(kind)){
      if(!pending&&['success','error','timeout','clarify'].includes(status.dataset.phase))return;
      const follow=pending&&scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<60;
      history.finish(historyTurn,{kind:kind==='timeout'?'error':kind==='clarify'?'notice':kind,answer:answer.textContent});
      const pendingBefore=pending;
      if((kind==='error'||kind==='timeout')&&input&&draftRevision===acceptedActivityRevision&&
         (!input.value.trim()||input.value.trim()===lastMessage)){
        draftRevision++;
        input.value=lastMessage;
        draftScope.update({hasDraft:true,scope:lastScope});
      }
      settle(kind);
      if(kind==='clarify'||pendingBefore&&['ready','error','blocked','timeout'].includes(kind))
        terminalStatus(kind==='ready'?'success':kind==='blocked'?'error':kind);
      if(follow&&!historyView.element.open)scroll.scrollTop=scroll.scrollHeight;
      return;
    }
    const follow=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<60;
    pending=true;copyAnswer.update('working');slash?.dismiss();retry.hidden=true;stop.hidden=false;sync();
    form.dataset.adamBusy='true';
    activity(kind,detail);
    status.hidden=false;
    if(follow&&!historyView.element.open)scroll.scrollTop=scroll.scrollHeight;
  }
  function cancel(){
    if(!pending)return;
    const queued=preparing;
    history.finish(historyTurn,{kind:'stopped'});
    settle('cancelled');cancelled=true;
    if(!queued){local.cancel();onStop?.();}
    terminalStatus('cancelled');
    input?.focus({preventScroll:true});
  }
  stop.addEventListener('click',cancel);
  retry.addEventListener('click',()=>{
    if(!input||pending||!lastMessage)return;
    if(input.value.trim()&&input.value.trim()!==lastMessage){
      input.focus();return; // Never overwrite a draft.
    }
    if(!input.value.trim()){
      input.value=lastMessage;
      draftScope.update({hasDraft:true,scope:lastScope});
    }
    if(decidedDraft().kind==='ok')form.requestSubmit();else input.focus({preventScroll:true});
    sync();
  });
  if(input){
    input.addEventListener('input',()=>{
      draftRevision++;
      showResearchAction(null);
      clearPlan();
      draftScope.update({hasDraft:Boolean(input.value.trim()),scope:getScreenshotScope?.()});
      sync();
    });sync();
    input.addEventListener('keydown',event=>{
      if(pane.hidden||event.key!=='Enter'||!plainDockKey(event))return;
      event.preventDefault();
      // Holding Enter after accepting a shortcut must not send the new draft.
      if(event.repeat)return;
      if(!pending&&decidedDraft().kind==='ok'&&input.value.trim()&&adamSlashMatches(input.value)===null)form.requestSubmit();
    });
    form.addEventListener('submit',event=>{
      if(pane.hidden)return;
      const raw=input.value,value=raw.trim();
      if(pending||!value||adamSlashMatches(raw)!==null||decidedDraft().kind!=='ok'){event.preventDefault();event.stopImmediatePropagation();return;}
      const intent=planMode&&draftIntent();
      if(intent?.planKind&&planPermit!==value){
        event.preventDefault();event.stopImmediatePropagation();
        const scope=getPlanScope?.();
        const item=plan.inspect();
        if(!item||item.input!==value||planStale||planEvidenceStale){
          clearPlan();
          if(intent.explicitMarket&&scope&&intent.explicitMarket!==scope.symbol)planIssue='market';
          else if(intent.explicitInterval&&scope&&intent.explicitInterval!==scope.interval)planIssue='interval';
          else if(!scope)planIssue='chart';
          else{
            planEvidence=getPlanEvidence?.(adamChatPhrase(value),intent.planKind)??null;
            if(getPlanEvidence&&!planEvidence)planIssue='no-match';
            else if(!plan.stage({input:value,kind:intent.planKind,scope}))planIssue='chart';
          }
        }
        refreshPlan();
        (cardApply.hidden||cardApply.disabled?cardCancel:cardApply).focus({preventScroll:true});
        return;
      }
      clearPlan();
      showResearchAction(null);
      const acceptedRevision=++draftRevision;acceptedActivityRevision=acceptedRevision;
      lastScope=getScreenshotScope?.()??null;
      draftScope.clear();
      // An accepted question belongs in Chat regardless of how far back
      // the previous-message list was scrolled. Passive updates stay put.
      const fromHistory=historyView.element.open;
      const followReply=fromHistory||scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<48;
      settle('empty');cancelled=false;lastMessage=value;
      historyTurn=history.start({message:value,scope:getContext()});
      if(fromHistory)historyView.element.open=false;
      syncHistory();
      if(sentAttachment)urls.revokeObjectURL(sentAttachment.url);
      sentAttachment=attachment?.take()??null;
      refreshSentAttachment();tools?.resetDraft();
      studies.show(null);
      answer.textContent='';showEvidence();message.hidden=false;pane.classList.add('adam-has-message');set(message,value);
      delete status.dataset.phase;clearChecks();startedAt=Date.now();
      input.placeholder=phrase('Reply to ADAM…','ADAM’a yanıt ver…');
      doc.defaultView.setTimeout(()=>{
        if(draftRevision===acceptedRevision&&input.value===raw){input.value='';sync();}
        if(followReply&&!historyView.element.open)scroll.scrollTop=scroll.scrollHeight;
      });
    },true);


  }
  chart.before(frame);frame.append(pane,chart);launcherAnchor.after(launch);
  form.before(formHome);answer.before(answerHome);
  let originalHidden=false;
  const memoryBox=make('details'),memoryTitle=make('summary'),memoryHelp=make('p'),memoryList=make('ul');
  const memoryLabel=make('label'),memoryToggle=make('input'),memoryToggleText=make('span'),memoryClear=make('button'),memoryStatus=make('p');
  memoryBox.className='adam-memory';memoryToggle.type='checkbox';memoryClear.type='button';
  memoryStatus.setAttribute('role','status');
  memoryLabel.append(memoryToggle,memoryToggleText);
  const editor=make('fieldset'),editTitle=make('legend'),editLabel=make('label'),editHint=make('span');
  const topicSelect=make('select'),saveTopic=make('button'),cancelTopic=make('button');
  const fvgOption=make('option'),breakOption=make('option');
  editor.className='adam-memory-edit';editor.hidden=true;saveTopic.type=cancelTopic.type='button';
  fvgOption.value='fvg';breakOption.value='breaks';topicSelect.append(fvgOption,breakOption);
  editHint.id='adam-memory-topic-label';topicSelect.setAttribute('aria-labelledby',editHint.id);
  editLabel.append(editHint,topicSelect);editor.append(editTitle,editLabel,saveTopic,cancelTopic);
  memoryBox.append(memoryTitle,memoryHelp,memoryLabel,memoryList,editor,memoryClear,memoryStatus);
  let editDraft=null;
  if(memory)installUtility(memoryBox);
  const memoryScopeKey=scope=>JSON.stringify(scope);
  function finishTopicEdit({focus=false}={}){
    const key=editDraft?.key;editDraft=null;editor.hidden=true;
    if(focus){
      const button=[...memoryList.querySelectorAll('button[data-edit-scope]')].find(node=>node.dataset.editScope===key);
      (button??memoryTitle).focus({preventScroll:true});
    }
  }
  topicSelect.addEventListener('change',()=>{saveTopic.disabled=!editDraft||topicSelect.value===editDraft.expected.study;});
  cancelTopic.addEventListener('click',()=>finishTopicEdit({focus:true}));
  saveTopic.addEventListener('click',()=>{
    if(!editDraft||saveTopic.disabled)return;
    const result=memory?.correct(editDraft.scope,editDraft.expected,topicSelect.value)?.kind;
    if(result==='saved'){
      set(memoryStatus,phrase('Chart topic corrected','Grafik konusu düzeltildi'));
    }else{
      set(memoryStatus,result==='changed'?phrase('The chart topic changed. Open it again.','Grafik konusu değişti. Yeniden aç.'):
        phrase('Browser storage unavailable','Tarayıcı depolaması kullanılamıyor'));
    }
    const key=editDraft.key;finishTopicEdit();refreshMemory();
    const button=[...memoryList.querySelectorAll('button[data-edit-scope]')].find(node=>node.dataset.editScope===key);
    (button??memoryTitle).focus({preventScroll:true});
  });
  function refreshMemory(){
    if(!memory)return;
    set(memoryTitle,phrase('Chart memory','Grafik hafızası'));
    set(memoryHelp,phrase('Only the last chart topic for each market, interval and source. Available here for up to 7 days. No messages or prices.','Her sembol, zaman dilimi ve kaynak için yalnız son grafik konusu bu tarayıcıda en fazla 7 gün kullanılır. Mesajlar ve fiyatlar saklanmaz.'));
    set(memoryToggleText,phrase('Remember chart topics on this device','Grafik konularını bu cihazda hatırla'));
    set(memoryClear,phrase('Clear chart memory','Grafik hafızasını temizle'));
    memoryToggle.checked=memory.enabled();
    const rows=memory.entries();
    set(editHint,phrase('Chart topic','Grafik konusu'));
    set(fvgOption,'FVG');set(breakOption,phrase('Structure break','Yapı kırılımı'));
    set(saveTopic,phrase('Apply topic','Konuyu uygula'));set(cancelTopic,phrase('Cancel','Vazgeç'));
    if(editDraft&&!rows.some(row=>memoryScopeKey(row.scope)===editDraft.key&&row.study===editDraft.expected.study&&
      row.time===editDraft.expected.time)){
      finishTopicEdit();set(memoryStatus,phrase('The chart topic changed. Open it again.','Grafik konusu değişti. Yeniden aç.'));
    }
    memoryClear.disabled=!memoryToggle.checked;
    const values=rows.map(({scope,study})=>[scope[0],scope[1]+phrase('m',' dk'),scope[2],study==='fvg'?'FVG':phrase('Structure break','Yapı kırılımı')].join(' · '));
    const forgetLabel=phrase('Forget','Unut');
    const editText=phrase('Correct','Düzelt');
    const renderedKey=JSON.stringify([forgetLabel,editText,values,rows.map(row=>row.time)]);
    if(memoryList.dataset.rows!==renderedKey){
      memoryList.dataset.rows=renderedKey;
      memoryList.replaceChildren(...rows.map(({scope,study,time},index)=>{
        const row=make('li'),text=make('span'),forget=make('button'),edit=make('button'),actions=make('div');
        const [symbol,interval,source]=scope;
        text.textContent=values[index];forget.type='button';forget.textContent=forgetLabel;
        forget.setAttribute('aria-label',forgetLabel+': '+values[index]);
        forget.addEventListener('click',()=>{
          const ok=memory.forget({symbol,interval,source});
          set(memoryStatus,ok?phrase('Chart topic forgotten','Grafik konusu unutuldu'):
            phrase('Could not forget this topic','Bu grafik konusu silinemedi'));
          if(!ok)return;
          refreshMemory();
          const buttons=memoryList.querySelectorAll('button:not([data-edit-scope])');
          (buttons[Math.min(index,buttons.length-1)]??memoryTitle).focus({preventScroll:true});
        });
        edit.type='button';edit.textContent=editText;edit.dataset.editScope=memoryScopeKey(scope);
        edit.setAttribute('aria-label',editText+': '+values[index]);
        edit.addEventListener('click',()=>{
          editDraft={scope:{symbol,interval,source},key:edit.dataset.editScope,expected:{study,time}};
          set(editTitle,phrase('Correct: ','Düzelt: ')+[symbol,interval+phrase('m',' dk'),source].join(' · '));
          topicSelect.value=study;saveTopic.disabled=true;editor.hidden=false;set(memoryStatus,'');
          topicSelect.focus({preventScroll:true});
        });
        actions.className='adam-memory-actions';actions.append(forget,edit);row.append(text,actions);
        return row;
      }));
    }
    memoryList.hidden=!values.length;
  }
  memoryToggle.addEventListener('change',()=>{
    const next=memoryToggle.checked,ok=memory?.setEnabled(next);
    set(memoryStatus,ok?(next?phrase('Chart memory on','Grafik hafızası açık'):phrase('Chart memory off and cleared','Grafik hafızası kapatıldı ve temizlendi')):
      phrase('Browser storage unavailable','Tarayıcı depolaması kullanılamıyor'));
    refreshMemory();
  });
  memoryClear.addEventListener('click',()=>{
    set(memoryStatus,memory?.clear()?phrase('Chart memory cleared','Grafik hafızası temizlendi'):
      phrase('Could not clear storage','Tarayıcı depolaması temizlenemedi'));
    refreshMemory();
  });
  doc.defaultView.addEventListener('storage',event=>{if(event.key===null||event.key.startsWith('adam-local-context'))refreshMemory();});
  function refresh(){
    set(title,phrase('ADAM 5.0 · Chart reading','ADAM 5.0 · Grafik okuma'));
    set(launch,'ADAM');
    set(chatTab,phrase('Chat','Sohbet'));set(historyTab,phrase('All chats','Tüm sohbetler'));
    historyTab.title=phrase('Previous messages in this tab','Bu sekmedeki önceki mesajlar');
    set(close,phrase('Close','Kapat'));close.setAttribute('aria-label',phrase('Close','Kapat'));
    set(stop,phrase('Stop','Durdur'));stop.setAttribute('aria-label',phrase('Stop','Durdur'));
    set(retry,phrase('Retry','Tekrar dene'));
    if(input){
      input.placeholder=lastMessage?phrase('Reply to ADAM…','ADAM’a yanıt ver…'):phrase('Message ADAM…','ADAM’a yaz…');
      input.setAttribute('aria-label',phrase('Message to ADAM','ADAM’a gönderilecek mesaj'));
    }
    if(submit){set(submit,phrase('Send','Gönder'));submit.setAttribute('aria-label',phrase('Send','Gönder'));}
    set(prompt,phrase('What are we working on?','Ne üzerinde çalışıyoruz?'));
    const label=getContext();
    set(context,label||phrase('No matching candle chart','Eşleşen mum grafiği yok'));

    local.refresh();tools?.refresh();
    copyAnswer.refresh();
    reports?.refresh();
    slash?.refresh();
    sync();
    refreshSentAttachment();
    refreshMemory();
    syncHistory();
  }
  function open({focus=true}={}){
    if(!pane.hidden)return;
    if(singleDisclosure){originalHidden=singleDisclosure.hidden;singleDisclosure.hidden=true;}
    scroll.append(answer,studies.panel,h4Report.root,evidence,copyAnswer.element,retry);pane.append(form);
    pane.hidden=false;frame.classList.add('reader-open');launch.setAttribute('aria-expanded','true');
    refresh();sync();
    if(focus){title.focus({preventScroll:true});title.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  function dismiss(returnFocus=true){
    if(pane.hidden)return;
    if(preparing)cancel();
    tools?.close();slash?.dismiss();closeUtility(false);clearPlan();refreshPlan();
    formHome.after(form);answerHome.after(answer);
    if(singleDisclosure)singleDisclosure.hidden=originalHidden;
    pane.hidden=true;frame.classList.remove('reader-open');launch.setAttribute('aria-expanded','false');
    if(returnFocus){launch.focus({preventScroll:true});launch.scrollIntoView({block:'nearest',behavior:'instant'});}
  }
  launch.addEventListener('click',()=>pane.hidden?open():dismiss());
  close.addEventListener('click',dismiss);
  pane.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&plainDockKey(event)){
      event.preventDefault();event.stopPropagation();
      if(activeUtility)closeUtility(true);else dismiss();
    }
  });
  refresh();
  function showChart({protectDraft=false}={}){
    if(protectDraft&&input?.value.trim()&&draftRevision!==acceptedActivityRevision)return false;
    if(doc.defaultView.matchMedia('(max-width:760px)').matches)dismiss(false);
    const canvas=chart.querySelector('#chart');
    canvas?.focus({preventScroll:true});
    canvas?.scrollIntoView({block:'nearest',behavior:'instant'});
    return true;
  }
  function installUtility(element){
    element.hidden=true;
    pane.append(element);
    element.addEventListener('toggle',()=>{
      if(activeUtility===element&&!element.open)closeUtility(true);
    });
  }
  function closeUtility(restore){
    if(!activeUtility)return;
    const element=activeUtility;activeUtility=null;
    element.open=false;element.hidden=true;
    if(restore)(tools?.element.querySelector('button')??input)?.focus({preventScroll:true});
  }
  function revealUtility(element){
    if(activeUtility!==element){closeUtility(false);activeUtility=element;}
    element.hidden=false;
  }
  function showReports(){
    if(pane.hidden||!reports)return;
    revealUtility(reports.element);reports.open();
  }
  function showWorkspacePanel(node){
    if(pane.hidden||!node)return false;
    if(node.parentNode!==pane)installUtility(node);
    revealUtility(node);node.open=true;
    node.querySelector('summary')?.focus({preventScroll:true});
    return node.open&&!node.hidden;
  }
  function showChartMemory(){
    if(pane.hidden||!memory||!memoryBox.isConnected)return false;
    revealUtility(memoryBox);
    refreshMemory();
    memoryBox.open=true;
    memoryTitle.focus({preventScroll:true});
    memoryTitle.scrollIntoView({block:'nearest',behavior:'instant'});
    return memoryBox.open;
  }
  function offerAction(run,label){
    const accepted=historyTurn;
    queueMicrotask(()=>{
      if(pane.hidden||accepted!==historyTurn||cancelled)return;
      showResearchAction(()=>{if(!pending&&!input?.value.trim()&&accepted===historyTurn)run();},lastMessage,label);
    });
  }
  function ask(text){
    if(!input||input.value.trim()||pending||pane.hidden)return;
    input.value=text;input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));form.requestSubmit();
  }
  return {commandText:adamChatPhrase,prepare,showStudies:studies.show,showH4Report:h4Report.show,isPreparing:()=>preparing,local,offerAction,ask,showReports,refresh,open,showChart,showChartMemory,showWorkspacePanel,response,recordVerified,showEvidence,showResearchAction,refreshReports:()=>reports?.refresh(),isOpen:()=>!pane.hidden,teachingEnabled:()=>teachMode};
}
