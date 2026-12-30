import type {FootprintArtifact,FootprintArtifactItem,RoleData} from './types';

/** Optional visual data from the same schedule response; never a new shared-memory fact. */
const plain=(v:unknown,max:number,multiline=false)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)&&(multiline||!/[\r\n\t]/.test(v))?v.trim():undefined;
const object=(v:unknown):Record<string,unknown>|undefined=>v&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:undefined;
const currency=(v:unknown)=>typeof v==='string'&&/^(?:[A-Z]{3}|[$€£¥￥])$/.test(v)?v:undefined;
const cents=(v:unknown)=>typeof v==='string'&&/^\d{1,5}(?:\.\d{1,2})?$/.test(v)?Math.round(Number(v)*100):undefined;
const amount=(n:number)=> (n/100).toFixed(2);
const purchase=/购买|买[了下]|买早餐|买午餐|买晚餐|买咖啡|买面包|买日用品|点了|点单|结账|付款|付钱|收银|小票|收据|付账|消费|下单/;
const admission=/看电影|影院|电影票|剧院|演出|音乐会|展览|展馆|博物馆|车票|登车|火车|地铁|公交|巴士|机票|航班|门票|入场|购票|买票|球赛/;
const selfDrive=/自己开车|自驾|驾车|开车上班|私家车|开自己的车|步行|骑自行车/;
export function monitorPaper(raw:unknown,role:RoleData,context:{action:string;activity?:string;scene?:string;where?:string;timeLabel?:string}):FootprintArtifact|undefined {
 const obj=object(raw);if(!obj)return;
 const {action}=context, text=[context.activity,context.scene,context.where].join(' ');
 const profile=[role.name,role.place,role.profile,role.canonNotes].join(' ');
 const ancient=/古希腊|古罗马|中世纪|先秦|上古|伊萨卡|Ithaca|Telemachus|古代|城邦|剑与魔法/i.test(profile)&&!/现代|当代|赛博|modern|contemporary|cyber/i.test(profile);
 const kind=obj.kind;
 if(!['receipt','ticket','memo','list','letter','dossier'].includes(String(kind))||action==='sleep')return;
 const header=plain(obj.header,80);if(!header)return;
 const base={format:'keepsake-v1' as const,header,subheader:plain(obj.subheader,100),timeLabel:plain(context.timeLabel??obj.timeLabel,40),serialNo:plain(obj.serialNo,40),footerNote:plain(obj.footerNote,140)};
 if(kind==='receipt'){
  if(ancient||!['eat','drink','shop'].includes(action)||!purchase.test(text)||/没买|没有买|未购买|什么都没买|没有消费/.test(text))return;
  const cur=currency(obj.currency),subtotal=cents(obj.subtotalAmount),tax=cents(obj.taxAmount),total=cents(obj.totalAmount);
  if(!cur||subtotal===undefined||tax===undefined||total===undefined||total<=0||subtotal+tax!==total||!Array.isArray(obj.items)||obj.items.length<1||obj.items.length>8)return;
  const items:FootprintArtifactItem[]=[];let sum=0;
  for(const v of obj.items){
   const it=object(v),name=plain(it?.name,60),qty=plain(it?.qty,3),price=cents(it?.price);
   if(!name||!qty||! /^[1-9]\d{0,2}$/.test(qty)||price===undefined)return;
   sum+=price;items.push({name,qty,price:amount(price)});
  }
  if(sum!==subtotal)return;
  return {...base,kind,paperStyle:'thermal',currency:cur,items,subtotalAmount:amount(subtotal),taxAmount:amount(tax),totalAmount:amount(total)};
 }
 if(kind==='ticket'){
  if(ancient||!['rest','social','travel','walk','shop'].includes(action)||!admission.test(text)||action==='travel'&&selfDrive.test(text)||/没去|未入场|没买票|没有买票/.test(text))return;
  const subheader=base.subheader,showtime=plain(obj.showtime,40),venueDetail=plain(obj.venueDetail,48),seat=plain(obj.seat,48),ticketType=plain(obj.ticketType,40);
  const film=/电影|影院|剧院|演出/.test(text);
  if(!subheader||!showtime||film&&(!venueDetail||!seat))return;
  const cur=currency(obj.currency),total=cents(obj.totalAmount);
  if((obj.currency!==undefined||obj.totalAmount!==undefined)&&(!cur||total===undefined))return;
  return {...base,kind,paperStyle:'ticket',showtime,venueDetail,seat,ticketType,...(total!==undefined?{currency:cur,totalAmount:amount(total)}:{})};
 }
 if(action==='travel'||! /便签|清单|备忘|笔记|写信|信件|书信|短笺|记录|文书|报告|卷宗|档案/.test(text))return;
 const bodyText=plain(obj.bodyText,400,true);
 const items:FootprintArtifactItem[]=[];
 if(Array.isArray(obj.items))for(const v of obj.items.slice(0,8)){const it=object(v),name=plain(it?.name,60);if(name)items.push({name,...(typeof it?.checked==='boolean'?{checked:it.checked}:{}),note:plain(it?.note,60)});}
 if(!bodyText&&!items.length)return;
 if((kind==='letter'||kind==='dossier')&&!bodyText)return;
 const paperStyle=kind==='dossier'?'dossier':kind==='letter'||ancient?'parchment':kind==='list'?'sticky':'sticky';
 return {...base,kind:kind as FootprintArtifact['kind'],paperStyle,bodyText,items:items.length?items:undefined};
}
