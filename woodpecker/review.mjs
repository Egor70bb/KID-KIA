import {Chess} from './chess.js';
// A review board has its own history; it never changes the exercise result.
export class ReviewBoard{
 constructor(fen){this.initialFen=fen;this.reset()}
 reset(){this.chess=new Chess(this.initialFen);this.future=[]}
 play(move){const played=this.chess.move(move);this.future=[];return played}
 undo(){const move=this.chess.undo();if(move)this.future.push({from:move.from,to:move.to,promotion:move.promotion});return move}
 redo(){const move=this.future.pop();return move?this.chess.move(move):null}
}
