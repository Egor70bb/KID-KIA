import {Chess} from './chess.js';
export function parseMove(fen,raw){
 const cleaned=raw.trim().replace(/^\d+\.(?:\.\.)?\s*/,'').replace(/^\.\.\.\s*/,'').replace(/0/g,'O').replace(/[!?]+$/,'');
 if(!cleaned||/\s/.test(cleaned))throw Error('Inserisci una sola mossa, per esempio Cf3 oppure g1f3.');
 // The Italian king symbol R overlaps SAN's rook R: give exact SAN priority.
 const variants=[cleaned,cleaned.replace(/^C/,'N').replace(/^A/,'B').replace(/^T/,'R').replace(/^D/,'Q')];
 for(const san of variants)try{return new Chess(fen).move(san)}catch{}
 throw Error('Mossa non riconosciuta o non legale. Controlla la posizione e la notazione.');
}
export function gradeMove(exercise,raw){const move=parseMove(exercise.fen,raw);if(exercise.sourceWarning)return {status:null,san:move.san,lan:move.lan};const accepted=[exercise.best,...(exercise.accepted||[])].map(san=>parseMove(exercise.fen,san).lan);return {status:accepted.includes(move.lan)?'Ok':'NotOK',san:move.san,lan:move.lan};}
