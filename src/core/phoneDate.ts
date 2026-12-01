// Presentation only. Stored and model timestamps remain absolute.
export function phoneDateLabel(at:number,reference=Date.now()):string {
 if(!Number.isFinite(at)||!Number.isFinite(reference))return '时间未知';
 const d=new Date(at),n=new Date(reference);
 if(!Number.isFinite(d.getTime())||!Number.isFinite(n.getTime()))return '时间未知';
 const ordinal=(v:Date)=>Date.UTC(v.getFullYear(),v.getMonth(),v.getDate())/86400000;
 const delta=ordinal(n)-ordinal(d);
 if(delta===0)return '今天';
 if(delta===1)return '昨天';
 if(delta===2)return '前天';
 if(delta>=3&&delta<=6)return ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][d.getDay()];
 return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日';
}
export function phoneTimeLabel(at:number,reference=Date.now()):string {
 const day=phoneDateLabel(at,reference);
 if(day==='时间未知')return day;
 const d=new Date(at),pad=(v:number)=>String(v).padStart(2,'0');
 const clock=pad(d.getHours())+':'+pad(d.getMinutes());
 return day==='今天'?clock:day+' '+clock;
}
