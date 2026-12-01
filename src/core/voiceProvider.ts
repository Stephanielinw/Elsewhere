/** ALIGN-06: text-only simulated voice. No audio capture or synthesis. */
export interface VoiceProvider {
 readonly mode:'simulated';
 parse(raw:string):string;
 format(raw:string):string;
}
export const simulatedVoiceProvider:VoiceProvider=Object.freeze({
 mode:'simulated',
 parse(raw:string):string{
  const t=String(raw??'').trim().match(/^\[\[VOICE:\s*([^\r\n]+?)\]\]$/)?.[1]?.trim()||'';
  return t&&t.length<=2000&&!t.includes('[[')&&!t.includes(']]')&&!/[|｜]{2,}/.test(t)&&!/<\/?(?:think|analysis|reasoning|elsewhere_[\w-]+)\b/i.test(t)?t:'';
 },
 format(raw:string):string{
  const t=String(raw??'').trim().replace(/\r?\n/g,' ').trim();
  const marker='[[VOICE: '+t+']]';
  return simulatedVoiceProvider.parse(marker)?marker:'';
 }
});
export const voiceProvider=simulatedVoiceProvider;
export const hasVoiceMarker=(s:string)=>/\[\[\s*VOICE\b/i.test(s);
export const simulatedVoicePrompt='\n【模拟语音消息】适合情境时可发送文字驱动的模拟语音，独占一个气泡。original 严格为 [[VOICE: 原文说话内容]]，可用括号描述可听语气、停顿或嗓音；zh 是同一内容的自然中文译文（中文原话留空）。这是模拟消息，不是实际录音，不得声称已听见真实音频。不使用嵌套控制标记。';
