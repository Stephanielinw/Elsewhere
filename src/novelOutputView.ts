import {escHtml as esc} from './core/footprints';
import type {ChatMessage} from './core/types';

/** Archived canonical prose remains readable; historical formatting is never loaded. */
export function novelMessageHtml(message:ChatMessage,_roleId:string,_stageId:string,_mode:'meeting'|'theatre'):string {
 return esc(message.text);
}
