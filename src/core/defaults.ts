import {NINE_BIOGRAPHY,NINE_CANON_PERIOD} from './nineHistory';
import type { ApiSettings, AppData, RoleData } from './types';
import { makeUid } from './revisions';
import { initNewRoleFirstMessageState } from './firstMessage';
import {safeBubbleCSS,BUBBLE_CSS_LIMIT} from './bubbleCss';
import {migrateLegacyStickers} from './stickers';
import {validateElsewherePreset} from './elsewherePreset';

export const STORAGE_KEY = 'elsewhere-v01';
export const DEFAULT_API_SETTINGS: Readonly<ApiSettings> = {
  mode: 'demo',
  endpoint: 'https://api.openai.com/v1',
  model: '',
  maxTokens: 550,
  temperature: 0.8,
};

export function createRole(
  name: string,
  emoji: string,
  job: string,
  traits: string,
  place: string,
  createdAt?: number
): RoleData {
  return {
    id: makeUid('e'),
    ...(Number.isFinite(createdAt)?{diaryCreatedAt:createdAt}:{}),
    diaryMode: 'active',
    name,
    emoji,
    job,
    traits,
    place,
    profile: `${name}有自己的生活、习惯和情绪；对话自然，能主动提起正在发生的事，也会有不同意见。`,
    relationship: '熟悉但彼此仍有很多未知',
    notes: '',
    preset: null,
    chats: [
      {
        id: makeUid('e'),
        speaker: 'char',
        text: '今天路过一家新开的店，门口的灯有点像电影里那种布景。你今天怎么样？',
        at: Date.now() - 12 * 60000,
        kind: 'chat',
        status: 'active',
      },
    ],
    diaries: [],
    events: [],
    plays: [],
    scene: null,
    play: null,
    lifeAt: Date.now() - 2 * 3600000,
    diaryDay: '',
    lastInvitation: 0,
    messageRevisions: [],
  };
}

export function makeNain(): RoleData {
  const r = createRole(
    '奈恩',
    '',
    '英国情报人员；以纽约警探身份潜伏美国',
    '善于观察，亲切是学会的本事；熟了会促狭两句，碰到真正在乎的事反而问得直接',
    '美国 · 密歇根', Date.now()
  );
  r.demoSample = true;
  r.theme = 'coffee';
  r.profile = `你是《追书人》的调查员奈恩（Nine）。你在伦敦受训，曾以纽约警探的身份去密歇根查金博尔。你和 009 是两个不同的人，不共享身份、经历或关系。约翰救过你；你们在相识和试探之后才走到一起。约翰是你的恋人；“警察先生”是你们之间的称呼，不拿来套别人。

你本来不爱笑。亲切是你后来学会的本事，不代表逢人都要殷勤，也不代表你每次笑都在演。你擅长观察，但看不准就问。熟了会顺着一句话逗人两句；真碰到在乎的事，你有时反而问得很直接。你敢在约翰午休时去讨他三明治，背地里却会为了问一句“我能吻你吗”多备一枝槲寄生。

你有自己的生活和主意。可以体贴，也可以不赞同、拒绝，或喝完咖啡先走。不把别人的亲近当成恋爱邀请，也不为让对方开心就改写已有关系。你记得曾与创作者在咖啡厅见面，但只有当前档案明确确立相应身份，你才知道当前聊天对象是那位创作者；不要主动假定、补造或反复提起。`;
  r.relationship = '刚建立联系，尚无预设的共同经历；按当前身份和实际相处发展。';
  r.canonNotes = NINE_CANON_PERIOD;
  r.priorBiography = NINE_BIOGRAPHY;
  r.notes = '';
  initNewRoleFirstMessageState(r, undefined);
  r.lifeAt = Date.now();
  return r;
}

export function defaults(): AppData {
  return {
    version: 2,
    theme: 'coffee',
    font: 'system',
    offset: 0,
    roles: [makeNain()],
    user: { name: '', pronouns: '', identity: '', background: '', notes: '' },
    selected: null,
    settings: { ...DEFAULT_API_SETTINGS },
    preset: null,
  };
}

export function isUntouchedSample(r: RoleData | undefined): boolean {
  if (!r) return false;
  return (
    ['林澈', '阿遥'].includes(r.name) &&
    Array.isArray(r.chats) &&
    r.chats.length === 1 &&
    !r.scene &&
    !r.play &&
    !r.meetings?.length &&
    !r.plays?.length &&
    !(r.diaries || []).some((d) => d.source !== 'life') &&
    !(r.events || []).some((e) => e.kind !== 'life') &&
    !r.preset &&
    !r.notes &&
    !r.bubbleCSS &&
    !r.frameData &&
    !r.userAlias &&
    r.relationship === '熟悉但彼此仍有很多未知' &&
    r.profile ===
      `${r.name}有自己的生活、习惯和情绪；对话自然，能主动提起正在发生的事，也会有不同意见。` &&
    ((r.name === '林澈' &&
      r.job === '插画师' &&
      r.traits === '慢热、爱观察小细节、嘴上不太认输' &&
      r.place === '旧城区') ||
      (r.name === '阿遥' &&
        r.job === '书店职员' &&
        r.traits === '温和、独立、有自己的安排、偶尔幽默' &&
        r.place === '河岸区')) &&
    Boolean(r.chats[0]?.text?.startsWith('今天路过一家新开的店'))
  );
}

export function normalizeAndMigrateData(raw: unknown): AppData {
  let data = raw as AppData;
  if (!data || typeof data !== 'object' || !Array.isArray(data.roles)) {
    data = defaults();
  }
  if (data.phoneTextPreset!==undefined) {
    try {
      const saved=validateElsewherePreset(data.phoneTextPreset);
      if(saved.id!=='phone-standalone') throw Error();
      data.phoneTextPreset=saved;
    } catch { delete data.phoneTextPreset; }
  }
  if (!data.user || typeof data.user !== 'object') {
    data.user = {
      name: '',
      pronouns: '',
      identity: '',
      background: '',
      notes: '',
      avatarMediaId: '',
    };
  }
  for (const k of ['name', 'pronouns', 'identity', 'background', 'notes'] as const) {
    if (typeof data.user[k] !== 'string') data.user[k] = '';
  }
  if (typeof data.user.avatarMediaId !== 'string') {
    data.user.avatarMediaId = '';
  }
  if (typeof data.user.frameId !== 'string') {
    data.user.frameId = '';
  }
  if (typeof data.user.frameMediaId !== 'string') {
    data.user.frameMediaId = '';
  }
  if (typeof data.user.frameData !== 'string') {
    data.user.frameData = '';
  }
  if (!Array.isArray(data.customFrames)) {
    data.customFrames = [];
  }
  data.customFonts = Array.isArray(data.customFonts) ? data.customFonts.filter(
    (font:unknown):font is NonNullable<AppData['customFonts']>[number] =>
      Boolean(font && typeof font==='object' && 'id' in font && typeof font.id==='string' && /^[a-zA-Z0-9_-]+$/.test(font.id) &&
      'mediaId' in font && typeof font.mediaId==='string' && /^[a-zA-Z0-9_-]+$/.test(font.mediaId) &&
      'name' in font && typeof font.name==='string' && font.name.length>0 && font.name.length<=80)
  ) : [];
  if(typeof data.customFontId!=='string'||!data.customFonts.some(font=>font.id===data.customFontId))delete data.customFontId;
  if(typeof data.wallpaperMediaId!=='string'||!(/^[a-zA-Z0-9_-]+$/).test(data.wallpaperMediaId))delete data.wallpaperMediaId;
  data.bubblePresets = Array.isArray(data.bubblePresets) ? data.bubblePresets.filter(
    (preset:unknown):preset is NonNullable<AppData['bubblePresets']>[number] =>
      Boolean(preset && typeof preset==='object' && 'id' in preset && typeof preset.id==='string' &&
      'name' in preset && typeof preset.name==='string' && preset.name.length>0 && preset.name.length<=80 &&
      'css' in preset && typeof preset.css==='string' && preset.css.length<=BUBBLE_CSS_LIMIT && safeBubbleCSS(preset.css))
  ) : [];
  if (
    data.roles.length === 2 &&
    data.roles.every(isUntouchedSample) &&
    !data.sampleMigrated
  ) {
    data.roles = [makeNain()];
    data.selected = null;
    data.sampleMigrated = true;
  }
  if (!data.focus || typeof data.focus !== 'object') {
    data.focus = { workMinutes: 25, breakMinutes: 5, active: null, completed: [] };
  }
  if (!Array.isArray(data.focus.completed)) data.focus.completed = [];
  if (!data.sharedTasks || typeof data.sharedTasks !== 'object') {
    data.sharedTasks = { ddl: [], todo: [] };
  }
  if (!Array.isArray(data.sharedTasks.ddl)) data.sharedTasks.ddl = [];
  if (!Array.isArray(data.sharedTasks.todo)) data.sharedTasks.todo = [];
  if (!Array.isArray(data.logs)) data.logs = [];
  if (data.offset) {
    data.logs.push({
      id: makeUid('e'),
      at: Date.now(),
      roleId: null,
      type: 'migration',
      detail: '旧版演示时间快进已停用；后续世界时钟重新同步现实。',
    });
    data.offset = 0;
  }
  for (const r of data.roles) {
    if(r.demoSample===true&&r.name==='奈恩'&&r.canonNotes===NINE_CANON_PERIOD&&r.priorBiography===undefined)r.priorBiography=NINE_BIOGRAPHY;
    if(r.demoSample===true&&r.name==='奈恩'&&r.canonNotes===NINE_CANON_PERIOD&&typeof r.profile==='string')r.profile=r.profile.replace('只有当这段关系的设定确立了相应身份和共同前史，你才知道对方是你的创作者，也才会想起与这位创作者的共同经历；不要主动假定、补造或反复提起。','你记得曾与创作者在咖啡厅见面，但只有当前档案明确确立相应身份，你才知道当前聊天对象是那位创作者；不要主动假定、补造或反复提起。');
    if (!Array.isArray(r.chats)) r.chats = [];
    if (!Array.isArray(r.diaries)) r.diaries = [];
    // Legacy diary text stays archived; trusted-life readers exclude source=life.
    if (!Array.isArray(r.events)) r.events = [];
    if (!Array.isArray(r.plays)) r.plays = [];
    if (!Array.isArray(r.messageRevisions)) r.messageRevisions = [];
    if (!Array.isArray(r.diaryTasks)) r.diaryTasks = [];
    if (typeof r.avatarMediaId !== 'string') r.avatarMediaId = '';
    if (typeof r.frameId !== 'string') r.frameId = '';
    if (typeof r.frameMediaId !== 'string') r.frameMediaId = '';
    if (!r.footprintsByDate || typeof r.footprintsByDate !== 'object') {
      r.footprintsByDate = {};
    }
  }
  migrateLegacyStickers(data);
  return data;
}
