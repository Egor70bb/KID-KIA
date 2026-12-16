import {ReviewBoard} from './review.mjs?v=20261210-review';
import {parseMove} from './logic.mjs?v=20261210';
import {Chess} from './chess.js';
import {gradeMove} from './logic.mjs?v=20261210';
import {resultsWorkbook} from './xlsx.mjs?v=20261213-422';
const $=s=>document.querySelector(s),key='picchio-woodpecker-1-10-v1';
let exercises=[],results={},drafts={},index=0,loadedExerciseCount=10,selected=null,storageAvailable=true,review=null,reviewId=null;
try{const saved=JSON.parse(localStorage.getItem(key)||'{}');results=saved.results||{};drafts=saved.drafts||{};index=Number.isInteger(saved.index)?saved.index:0;loadedExerciseCount=saved.exerciseCount||10}catch{storageAvailable=false}
const symbols={w:{k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'},b:{k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'}};
const pieceNames={p:'pedone',n:'cavallo',b:'alfiere',r:'torre',q:'donna',k:'re'};
function save(){try{localStorage.setItem(key,JSON.stringify({results,drafts,index,exerciseCount:exercises.length||loadedExerciseCount}))}catch{storageAvailable=false}if(!storageAvailable)$('#storage-note').textContent='Salvataggio nel browser non disponibile. Scarica Excel prima di chiudere la pagina.'}
function drawBoard(){const e=exercises[index],c=results[e.id]?review.chess:new Chess(e.fen),fragment=document.createDocumentFragment();const last=c.history({verbose:true}).at(-1);for(let rank=8;rank>=1;rank--)for(let file=0;file<8;file++){const sq='abcdefgh'[file]+rank,p=c.get(sq),b=document.createElement('button');b.type='button';b.className=`square ${(file+rank)%2===0?'light':'dark'} ${p?.color==='w'?'white':'black'} ${selected===sq?'selected':''} ${last&&(last.from===sq||last.to===sq)?'last-move':''}`;b.dataset.square=sq;b.setAttribute('aria-label',`${sq}, ${p?(p.color==='w'?'Bianco ':'Nero ')+pieceNames[p.type]:'vuota'}`);const icon=document.createElement('span');icon.textContent=p?symbols[p.color][p.type]:'';b.append(icon);if(file===0){const n=document.createElement('small');n.className='rank';n.textContent=rank;b.append(n)}if(rank===1){const n=document.createElement('small');n.className='file';n.textContent='abcdefgh'[file];b.append(n)}fragment.append(b)}$('#board').replaceChildren(fragment);updateReviewControls()}
function render(){const e=exercises[index],r=results[e.id],side=e.fen.split(' ')[1];if(!r){review=null;reviewId=null}else if(reviewId!==e.id||!review){review=new ReviewBoard(e.fen);reviewId=e.id;$('#review-input').value='';$('#review-message').textContent=''}$('#number').textContent=`ESERCIZIO ${e.id} / ${exercises.length}`;$('#game').textContent=e.title;$('#source').textContent=`Libro · pagina ${e.page}`;$('#position').textContent=`${e.id} / ${exercises.length}`;$('#turn').textContent=`Muove il ${side==='w'?'Bianco':'Nero'} · ${e.sourceWarning?'numero di mossa non verificabile':`mossa ${e.fen.split(' ')[5]}`} · Bianco in basso`;
 $('#answer').value=r?.answer??drafts[e.id]??'';$('#answer').disabled=!!r;$('#confirm').disabled=!!r;$('#previous').disabled=index===0;$('#next').disabled=index===exercises.length-1;$('#solution').hidden=!r;$('#source-warning').hidden=!e.sourceWarning;$('#source-warning').textContent=e.sourceWarning||'';$('#manual-result').hidden=!(r&&e.sourceWarning);$('#solution-source').textContent=`Testo originale inglese, pagina ${e.solutionPage}. Le figurine indicano i pezzi indipendentemente dal colore; † = scacco, mate = matto, +– = vantaggio decisivo del Bianco, –+ = vantaggio decisivo del Nero.`;$('#message').textContent='';if(r){$('#verdict').textContent=r.status||'Da verificare';$('#verdict').className=r.status==='NotOK'?'notok':'';$('#comparison').textContent=e.sourceWarning?`La tua risposta: ${r.san}. La soluzione riportata sotto appartiene a un’altra partita (${e.sourceSolutionTitle}). Un eventuale Ok/NotOK è una tua autovalutazione.`:`La tua risposta: ${r.san}. Prima mossa del libro: ${e.best}${e.accepted?.length?' (sono accettate anche le alternative esplicitamente valide nel testo)':''}.`;$('#book-solution').textContent=e.solution}else{$('#book-solution').textContent='';$('#comparison').textContent='';$('#verdict').textContent=''}
 const all=exercises.map(e=>results[e.id]).filter(r=>r?.status==='Ok'||r?.status==='NotOK');$('#progress').textContent=`${all.length} / ${exercises.length}`;$('#score').textContent=`${all.filter(r=>r.status==='Ok').length} Ok · ${all.filter(r=>r.status==='NotOK').length} NotOK`;drawBoard();save();}
$('#answer').addEventListener('input',()=>{drafts[exercises[index].id]=$('#answer').value;save()});
$('#answer-form').addEventListener('submit',event=>{event.preventDefault();const e=exercises[index];if(results[e.id])return;try{const answer=$('#answer').value.trim(),grade=gradeMove(e,answer);results[e.id]={...grade,answer,completedAt:new Date().toISOString()};selected=null;render()}catch(error){$('#message').textContent=error.message}});
document.querySelectorAll('[data-manual-result]').forEach(button=>button.onclick=()=>{const e=exercises[index],r=results[e.id];if(!e.sourceWarning||!r)return;results[e.id]={...r,status:button.dataset.manualResult,manual:true};render()});
$('#previous').onclick=()=>{if(index>0){index--;selected=null;render()}};
$('#next').onclick=()=>{if(index<exercises.length-1){index++;selected=null;render()}};
$('#retry').onclick=()=>{const id=exercises[index].id;delete results[id];delete drafts[id];selected=null;render();$('#answer').focus()};
function updateReviewControls(){
 const navigation=$('#previous').closest('.arrows'),panel=$('#review-controls');navigation.parentElement.classList.add('board-column');if(navigation.nextElementSibling!==panel)navigation.after(panel);
 const active=!!results[exercises[index].id];$('#review-controls').hidden=!active;if(!active)return;
 const c=review.chess,h=c.history({verbose:true});$('#review-undo').disabled=!h.length;$('#review-redo').disabled=!review.future.length;$('#review-reset').disabled=!h.length&&!review.future.length;
 const first=Number(exercises[index].fen.split(' ')[5]),start=exercises[index].fen.split(' ')[1]==='w'?0:1;
 $('#review-history').textContent=h.length?h.map((m,i)=>`${first+Math.floor((i+start)/2)}${m.color==='w'?'.':'...'} ${m.san}`).join('  '):'Posizione iniziale dell’esercizio. Gioca la prima mossa della soluzione, poi la risposta avversaria.';
 $('#turn').textContent=c.isCheckmate()?'Scacco matto.':c.isStalemate()?'Stallo.':`Analisi · muove il ${c.turn()==='w'?'Bianco':'Nero'}${c.isCheck()?' · scacco':''} · Bianco in basso`;
}
function redrawReview(){selected=null;$('#review-message').textContent='';drawBoard()}
$('#review-undo').onclick=()=>{if(review){review.undo();redrawReview()}};
$('#review-redo').onclick=()=>{if(review){review.redo();redrawReview()}};
$('#review-reset').onclick=()=>{if(review){review.reset();redrawReview()}};
$('#review-form').onsubmit=event=>{event.preventDefault();if(!review)return;try{const m=parseMove(review.chess.fen(),$('#review-input').value);review.play({from:m.from,to:m.to,promotion:m.promotion});$('#review-input').value='';redrawReview()}catch(error){$('#review-message').textContent=error.message}};
$('#board').onclick=event=>{
 const target=event.target.closest('[data-square]'),e=exercises[index];if(!target)return;
 const active=!!results[e.id],c=active?review.chess:new Chess(e.fen),message=active?$('#review-message'):$('#message'),sq=target.dataset.square;
 if(c.get(sq)?.color===c.turn()){selected=selected===sq?null:sq;drawBoard();return}if(!selected)return;
 const legal=c.moves({verbose:true}).filter(m=>m.from===selected&&m.to===sq),promotion=active?$('#review-promotion').value:'q';const m=legal.find(m=>!m.promotion||m.promotion===promotion);
 if(!m){message.textContent='Casa di arrivo non legale per il pezzo selezionato.';return}
 if(active){review.play({from:m.from,to:m.to,promotion:m.promotion});redrawReview();return}
 $('#answer').value=m.san;drafts[e.id]=m.san;selected=null;drawBoard();save();message.textContent='Mossa selezionata: premi “Conferma risposta” per vedere la soluzione.';
};
$('#excel').onclick=()=>{const bytes=resultsWorkbook(exercises,results),url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download='Picchio_Esiti.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)};
try{const response=await fetch('./woodpecker/exercises.json?v=20261216-922-2');if(!response.ok)throw Error('Impossibile caricare gli esercizi.');exercises=await response.json();if(loadedExerciseCount===10&&exercises.length>10&&index<10&&exercises.slice(0,10).every(e=>results[e.id]?.status))index=10;loadedExerciseCount=exercises.length;index=Math.max(0,Math.min(index,exercises.length-1));$('#excel').disabled=false;render()}catch(error){$('#game').textContent='Caricamento non riuscito';$('#message').textContent=error.message+' Ricarica la pagina.'}
