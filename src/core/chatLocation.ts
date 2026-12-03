// The label is story text. No coordinates, location permission, or map service
// are used; this marker does not update the role's actual scene state.
export const locationPrompt='\n【模拟定位】只有在情境自然适合时才发送，独占一条消息，original 为 [[LOCATION: 地点名称]]，zh 只写对应中文地名（原文是中文则为空）。只用已知或对话中明确提到的故事地点。定位卡仅表示发送者分享了这个地名，不是 GPS、导航或已到场的证据，不因此改变场景。';
const formatMarker=/^\[\[LOCATION:[ \t]*([^\r\n]+?)\]\]$/i;
export const hasLocationMarker=(value:string)=>/\[\[\s*LOCATION\b/i.test(value);
function placeName(value:string):string {
  if(/[\x00-\x1f\x7f\u2028\u2029]|\[\[|\]\]|[|｜]{2,}|[<>]/.test(value))return '';
  const name=value.trim();
  return name.length<=200?name:'';
}
export function formatChatLocation(value:string):string {
  const name=placeName(value);
  return name?'[[LOCATION: '+name+']]':'';
}
export function parseChatLocation(text:string):string {
  const name=String(text??'').trim().match(formatMarker)?.[1];
  return name?placeName(name):'';
}
export function readLocationReply(original:string,zh:string):{original:string;zh:string}|null {
  if(!hasLocationMarker(original))return null;
  const name=parseChatLocation(original),translated=zh.trim()?placeName(zh):'';
  if(!name||zh.trim()&&!translated)throw Error('模拟定位消息格式无效');
  return {original:formatChatLocation(name),zh:translated===name?'':translated};
}
export function chatLocationSummary(text:string):string {
  const name=parseChatLocation(text);
  return name?'[模拟定位] '+name:text;
}
