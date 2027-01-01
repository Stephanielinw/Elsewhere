import {archiveMessages,archiveChunks,archiveRecord,autoArchiveGroup,closedArchiveGroups,nextArchivePart,parseArchivePart,type ArchiveGroup,type EpisodeArchive} from './core/episodeArchive';
import {PRIOR_LIMIT,readPriorDocument} from './core/priorMemories';
import {NINE_CREATOR_HISTORY} from './core/nineHistory';
import {memoryCards,hasNineHistory,validateMemoryCards,type MemoryCard,type ManualMemoryCard} from './core/memoryCards';
import {recallRelevance} from './core/relevantRecall';
import {clearOldArchiveData,resetSingleWorld} from './core/archiveReset';
import {authoredMemoryEntries,applyNewRelationship,needsFirstOpening,AUTHORED_MEMORY_LIMIT,AUTHORED_MEMORY_LINE_LIMIT,FIRST_MEETING_OPENING_LIMIT} from './core/relationshipStart';
import {imprintReply,prepareImprints,settleImprints,updateWorldTools,worldRuleInstruction,worldTools} from './core/worldTools';
import {branches,createBranch,continueBranch,branchConversation,branchProse,BRANCH_INPUT_LIMIT,type ParallelBranch} from './core/parallelStory';
import {renderWorldTools,type StoryView,type WorldTab} from './worldToolsView';
import {chatLocationSummary,formatChatLocation,parseChatLocation} from './core/chatLocation';
import {mountPhoneTextPresetEditor} from './phoneTextPresetEditor';
import {normalizeCanonInput} from './core/canonIdentity';
import {HISTORY_FILE_LIMIT,historyIndexMessages,historySourceLines,indexHistory,openingRoute,readHistoryImport,type HistoryPair,type RoleActivation} from './core/roleCreation';
import {makePortfolioEntry,PLAYER_IDENTITY_LABELS,playerIdentityFromForm,portfolioRows,switchPortfolio} from './core/portfolio';
import type {PlayerIdentityKind,PortfolioEntry} from './core/types';
import {virtualPhotoFields,galleryPhotoText,resolvePhotoInputs,blobPhotoData,compressGalleryFile} from './core/chatPhotos';
import photoUserAsset from './assets/chat-photo-user.webp';
import photoAiAsset from './assets/chat-photo-ai.webp';
import {bilingualChatContract,parseBilingualChat,bilingualFields,bilingualRecovery} from './core/bilingualChat';
import {voiceProvider} from './core/voiceProvider';
import {roleFrozen,freezeRevision,freezeRequestCurrent,scheduleFreeze,cancelFreezeSchedule,enterFreeze,leaveFreeze,claimFreezeFarewell,recordFreezeFarewell,freezePrompt,recordFreezeContext} from './core/roleFreeze';
import {freezeDiaryDate,diaryDateEligible} from './core/diary';
import {remoteOnly,remoteContext,switchRemote,claimRemoteEvent,recordRemoteEvent,retryRemoteEvent,remoteEventInstruction,parseRemoteEvent} from './core/roleRemote';
import {callLabel,callStatusLabel,callCard,callTurns,createCallCard,callCardText,finishCallCard,recoverCalls,makeCallTurn,parseCallReply,callPrompt} from './core/phoneCall';
import type {PhoneCallKind} from './core/types';
import {SAVE_ACCESS_EVENT,normalizeStoredWorld,traceStorage,validateStoredWorld,type SaveSession} from './core/storageSession';
import {backupImpact,downloadBackup,prepareBackup,readBackupFile} from './core/backup';
import {openAvatarCrop,type AvatarCrop} from './core/avatarCrop';
import {avatarView,hasStockNineAvatar,renderWithAvatars} from './avatarView';
import ninePortrait from './assets/nine-portrait.jpg';
import {createChatHistory} from './chatHistoryView';
import {frameDraft,frameStyle,saveFrameOnly,DEFAULT_FRAME_SCALE,type FrameDraft,type AvatarFrameFields} from './core/avatarAppearance';
import {archiveMeeting} from './core/meetingHistory';
import {meetingCardHtml,meetingRecordHtml} from './meetingHistoryView';
import {createModelDiagnostics,type ModelDiagnosticTask} from './core/modelDiagnostics';
import {diagnosticPersistence} from './core/modelDiagnosticStore';
import {renderModelLogs} from './modelLogView';
import {dogtopia} from './core/dogtopia';
import {meetingPlan,createEncounter,isFarewell,encounterHistory,updateEncounterLocation,commitSceneDecision} from './core/encounter';
import {createSceneObservation,sceneStateKey} from './core/sceneState';
import {sceneMonitorInstruction,sceneMonitorSnapshot} from './core/sceneMonitor';
import {prepareSceneReply,splitSceneReply,sceneReplyMatches,resolveSceneReply} from './core/sceneReply';
import {phoneMessagesAt,messageSourceIndex,stageMessagesAt,scenePlaceAt} from './core/messageProvenance';
import {identityName,identityContext,buildNativeContext,compileNativeConversation,compileNovelConversation,compileOpeningPrompt,type NativePromptOptions} from './core/prompt';
import {ConversationCompileError,requestMessages,promptStructure,type ConversationCompilation} from './core/conversationPrompt';
import {loadElsewhereRequestPreset as loadRequestPreset} from './core/presetLibrary';
import {PresetPreparationError} from './core/nativePrompt/presetIssue';
import type {NativePreset} from './core/nativePrompt/types';
import {createNovelTasks,commitNovelReply,prepareNovelRegeneration,parseNovelResponse,NovelOutputError,safeNovelText,novelRequestTimeout,novelSourceKey,type NovelKind} from './core/novelGeneration';
import {monitorItemsForDisplay} from './core/monitorPresentation';
import {uiIcon,plainUiLabel,normalizeIconTheme,setUiIconTheme,installDoodleIcons} from './uiIcons';
import {doodleIcons,doodleAnimation,doodleNotice} from './doodleAssets';
import {BRAND_ICON_ASSET_PATH,LANDING_MARK_ICON_DATA_URL} from './brandIcon';
import {createDoodleMotion} from './doodleMotion';
import {chatTiming,setChatFocused,enqueueChat,prepareChatDue,refreshChatPace,claimChatBatch,canChooseChatScene,chatSceneEntry,setChatScene,chatBatchValid,chatRevisionKey,completeChatBatch,failChatBatch,recoverChatTiming,retryChatTiming,reviseChatTiming,scheduledChatReplyAt,sourceStillValid,messageStillValid} from './core/chatScheduler';
import {compileChatBatchPrompt,buildPhoneRegeneration,parseChatResponse as parseModelChatResponse,readChatResponseBody,phoneReopenRecovery} from './core/chatBatchPrompt';
import {startRequestDeadline} from './core/requestDeadline';
import {describeChatVoice,chatVoiceSummary} from './core/chatVoice';
import {preparePersonalReply,splitPersonalReply,applyPersonalReply,personalTicketValid,collectRoleLife} from './core/roleLife';
import {syncLifeBudget,reserveLifeAttempt} from './core/lifeBudget';
import {diaryRequestKey,diarySourceHash,readDiaryReceipt,replaceDiaryReceipt,type DiaryReceipt} from './core/diaryRequests';
import {diaryEvidenceValid,diarySourceReader,type DiaryReceiptEvidence} from './core/diaryEvidence';
import {diaryFingerprint} from './core/diaryFingerprint';
import {readLifeJournal,writeLifeJournal,type LifeTask} from './core/autonomousLife';
import {claimMonitorTask,monitorTaskFor,monitorWindow,prepareMonitorSchedule,commitMonitorSchedule} from './core/monitorSchedule';
import {roleMemoryText,roleCurrentState} from './core/roleMemoryView';
import {validWorldZone,worldDate,worldHour} from './core/worldClock';
import {prepareTimeline,withTimeline,increaseLimit,splitTimelineReply,timelinePayload,applyTimeline,advanceTimeline,timelineState,attachThoughts,replyThoughtGroup,resolveDiaryLife} from './core/worldTimeline';
import {advanceLifePlans,lifeStageOccupied,updateStageAttendance} from './core/lifeExecution';
import {lifeSourcesValid} from './core/roleLife';
import {syncRoleMemory,compactRoleMemory,memoryFactText} from './core/memory';
import {paceDelay,outreachAllowed,proactiveMode,currentPaceActivity} from './core/chatPace';
import {studyAvailable,studyChannel,studyActiveIds,studyPresence,studyAccept,studyPause,studyResume,studySpans,studyParticipantMs} from './core/studyRoom';
import {claimProactive,proactiveTaskValid,finishProactive,recordProactiveDelivery,recoverProactive,proactiveInstruction,parseProactiveReply,type ProactiveTask} from './core/proactiveChat';
import {createChatVoiceDialog} from './chatVoiceView';
import {createHomeTasks} from './homeTasksView';
import {createHomePager} from './homePager';
import {novelMessageHtml} from './novelOutputView';
import {novelControl,novelFailureDetails,type NovelPhase} from './novelRequestView';
import {safeBubbleCSS} from './core/bubbleCss';
import {DEVICE_API_KEY,readDeviceApiKey,saveDeviceApiKey} from './core/deviceApiKey';
import {normalizeApiBase} from './core/modelDiscovery';
import {appearanceTheme} from './core/appearance';
import {createTerminalAppearance,appearanceFontFamily,hydrateAppearanceFont} from './terminalAppearance';
import {completionLimit} from './core/outputBudget';
import {estimateTextTokens} from './core/contextBudget';
import {stickerPacks,stickerById,stickerPrompt,splitStickerBubbles,stickerMessageFields,validateStickerPacks} from './core/stickers';
import {dogStickerCover,dogStickerImage} from './stickerAssets';
import {migrateUntouchedNainDemo,NAIN_BACKUP_PREFIX} from './core/nainStart';
import { createTerminalApi } from './terminalApi';
import { createNativePresetManager } from './nativePresetManager';
import type {
  ActiveFocusSession,
  ChatBatch,
  SceneData,
  AppData,
  ChatMessage,
  CustomAvatarFrame,
  DiaryTaskStatus,
  EventRecord,
  MessageQuote,
  PlayData,
  RevisionScope,
  RoleData,
  UserProfileData,
} from './core/types';
import {
  STORAGE_KEY,
  createRole,
  defaults,
} from './core/defaults';
import {
  createMediaSources,
  mediaGet,
  mediaPut,
  mediaAddMany,
  stageBackupMedia,
} from './core/media';
import {
  buildQuoteMetadata,
  editMessage,
  ensureRevisionsList,
  forgetChatMessagePermanently,
  getActiveEvents,
  getActiveMessages,
  getScopeMessages,
  makeUid,
  phoneReplyTurn,
  prepareRegenerateReply,
  retractMessage,
  retractOwnChatMessage,
} from './core/revisions';
import {
  AVATAR_FRAME_AUDIT_STATS,
  PRESET_AVATAR_FRAMES,
  filterPresetAvatarFrames,
  findPresetFrameByIdOrUrl,
  isAllowedFrameSource,
} from './core/avatarFrames';
import {
  buildFootprintCalendarMonth,
  renderSafeFootprintArtifact,
  getOrBuildDailyFootprints,
  resolveSafeMonitorDateKey,
} from './core/footprints';
import {
  applyGeneratedCharacterDiary,
  buildCharacterDiaryPrompt,
  collectDailyDiaryFacts,
  cleanGeneratedDiaryText,
  createUserDiary,
  getCharacterDiaryDateKey,
  getLocalDayBounds,
  hasCharacterDiaryForDate,
  isDiarySharedWithRole,
   parseDateKeyParts,
  shareDiaryWithRole,
  shiftDateKey,
  syncRoleDiaryTasks,
  toLocalDateKey,
} from './core/diary';
import {
  applyGeneratedFirstMessage,
  canUseRealModel,
  initNewRoleFirstMessageState,
  awaitingFirstMessage,
  awaitingNainOpening,
} from './core/firstMessage';
import {
  captureUIState,
  restoreUIState,
  shouldDeferFullRenderOnTick,
} from './core/domGuard';
import {
  dateStr,
  dt,
  hm,
  retrieve,
  routine,
  splitNaturalChatBubbles,
  userTasksSummary,
} from './core/prompt';
import {
  FOCUS_DEFAULT_MINUTES,
  buildFocusLiveLogAiPrompt,
  buildFocusSummaryAiPrompt,
  clampFocusMinutes,
  computeFocusElapsedMs,
  computeFocusRemainingMs,
  createActiveFocusSession,
  ensureFocusStateNormalized,
  formatDurationMinutesAndSeconds,
  formatFocusTaskSummary,
  getFocusSessionsForDate,
  normalizeFocusTasks,
  settleActiveFocusSession,
  stepFocusMinutes,
  syncActiveFocusLiveLogs,
} from './core/focus';

export function initElsewhereApp(saveSession:SaveSession): void {
  installDoodleIcons(doodleIcons);
  document.head.append(document.createComment(doodleNotice));
  const doodleMotion=createDoodleMotion(doodleAnimation);
  const nativePresetManager = createNativePresetManager({currentRole:()=>{const r=role();return r?{id:r.id,name:r.name}:null;},roles:()=>data.roles.map(r=>({id:r.id,name:r.name})),leave:()=>go('home')});
  const modelDiagnostics=createModelDiagnostics({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value),removeItem:key=>localStorage.removeItem(key)},diagnosticPersistence());
  const readObservedChatBody=(response:Response)=>readChatResponseBody(response,modelDiagnostics.json);
  function parseChatResponse(body:unknown,allowOptionalTruncation=false):string{
    try{const value=parseModelChatResponse(body,allowOptionalTruncation);try{modelDiagnostics.parsed(body,value);}catch{}return value;}
    catch(error){try{modelDiagnostics.parsed(body,undefined,error instanceof Error?error.message:'解析失败');}catch{}throw error;}
  }
  const terminalApi = createTerminalApi({settings:()=>data.settings,key:()=>token,notify:message=>notify(message),save:(settings,key)=>{
    if(!saveSession.current())throw new Error(saveError());
    const previous=data.settings,previousKey=localStorage.getItem(DEVICE_API_KEY);
    try {
      saveDeviceApiKey(localStorage,settings.endpoint,key);
      data.settings={...settings,autonomousLife:previous.autonomousLife,lifeDailyLimit:previous.lifeDailyLimit,proactiveMode:previous.proactiveMode};
      if(!save())throw new Error('设置保存失败，原配置已保留。');
    } catch {
      data.settings=previous;
      try { if(previousKey===null)localStorage.removeItem(DEVICE_API_KEY);else localStorage.setItem(DEVICE_API_KEY,previousKey); } catch { throw new Error('本地存储不可用，无法保存设置。请检查浏览器存储权限。'); }
      throw new Error('设置保存失败，原配置和 Key 已保留。');
    }
    const nextKey=key.trim();
    if(nextKey!==token||previous.endpoint!==settings.endpoint||previous.model!==settings.model
      ||previous.mode!==settings.mode||previous.temperature!==settings.temperature||previous.maxTokens!==settings.maxTokens)apiConnectionVersion++;
    token=nextKey;
    for(const item of data.roles)syncRoleDiaryTasks(item,data.settings,now(),{zone:activeWorldZone()});
    if(canUseRealModel(data.settings))void processDiaryQueue();
  }});
  const terminalAppearance=createTerminalAppearance({data:()=>data,role:()=>role(),save:()=>save(),saveError:()=>saveError(),apply:()=>applyTerminalAppearance(),notify:message=>notify(message)});
  const $ = <T extends HTMLElement = HTMLElement>(s: string): T | null =>
    document.querySelector<T>(s);
  const esc = (s: unknown): string =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        }[c] || c)
    );
  const uid = (): string => makeUid('e');
  const now = (): number => Date.now();

  const rawLoaded=saveSession.initial.value,originalSave=saveSession.raw;
  const normalizedData=normalizeStoredWorld(rawLoaded);
  const nainMigration=originalSave&&saveSession.hasWriter()?migrateUntouchedNainDemo(normalizedData,saveSession.storage,Date.now(),originalSave):{data:normalizedData,cleaned:false,error:undefined};
  let data: AppData = nainMigration.data;

  let view = 'landing';
  let lastRenderedView = 'landing';
  let writingPresetTab: 'chat'|'novel' = 'novel';
  let roleFormReturnView: 'chat' | 'roleinfo' | 'landing' = 'landing';
  let pendingScrollAnchorSelector = '';
  let diaryTab: 'char' | 'me' = 'char';
  let roleWizardTab=0,roleHistoryPairs:HistoryPair[]=[],roleHistoryChoice=-1,roleHistoryStatus='',roleHistoryLoading=false,roleHistoryVersion=0;
  const roleActivations=new WeakSet<RoleData>();
  let formMode: 'new' | 'edit' = 'new';
  let editingRoleId: string | null = null;
  let deleteRoleId: string | null = null;
  let busy = false;
  let restoringBackup=false,exportingBackup=false,portfolioSwitching=false;
  const activeModelReads=new Map<Pick<ReturnType<typeof startRequestDeadline>,'cancel'|'check'>,boolean>();
  let modelPageEpoch=0;
  let modelPageHidden=false;
  const intermissionQuietMs=30_000;
  const curtainOperations=new WeakSet<PlayData>();
  const curtainRecovery=new WeakMap<PlayData,string>();
  const intermissionOperations=new WeakMap<PlayData,AbortController>();
  const intermissionRecovery=new WeakMap<PlayData,{sourceId:string;text:string}>();
  let token = readDeviceApiKey(localStorage,data.settings.endpoint);
  let apiConnectionVersion = 0;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  const activeChatRequests = new Map<string,AbortController>();
  const chatTyping = new Set<string>();
  let chatPanel = '';
  type LivePhone={world:AppData;owner:RoleData;card:ChatMessage;controller:AbortController;connection:number;dialog:HTMLDialogElement;busy:boolean;error:string;retry:boolean;draft:string;visual:string};
  let livePhone:LivePhone|null=null;
  type DraftMode = 'chat' | NovelKind | 'intermission';
  type DraftBinding = {
    world:AppData; owner:RoleData; mode:DraftMode; stage:SceneData|PlayData|null;
    form:HTMLFormElement; input:HTMLTextAreaElement;
  };
  const draftMemory = new Map<string,string>();
  const draftWorldCandidates = new WeakMap<AppData,string>();
  let mountedDrafts:DraftBinding[] = [];
  let novelViewKind:NovelKind='scene';
  let systemLogDate:string|null=null;
  let systemLogMode='all',systemLogLayout:'usage'|'detail'='usage',systemLogDetail='';
  type VoiceOperation = {
    id:number;world:AppData;owner:RoleData;
    phase:'waiting'|'recording'|'finishing'|'saving'|'done';
    recoveryOnly:boolean;recoveryOffered?:boolean;stream?:MediaStream;recorder?:MediaRecorder;
    startedAt:number;seconds:number;caption:string;quote:ChatMessage['quote'];
    stopTimer?:ReturnType<typeof setTimeout>;
  };
  const voiceLimit=8*1024*1024;
  let voiceOperation:VoiceOperation|null=null,voiceSequence=0,voicePageHidden=false;
  const voiceFinishing=new Map<VoiceOperation,Blob|null>();
  const voiceRecoveries=new WeakMap<RoleData,Map<number,{world:AppData;blob:Blob|null}>>();
  const mediaSources = createMediaSources(mediaGet);
  const avatarLoadingIds=new Set<string>();
  const avatarPreviewURLs=new Map<string,boolean>();
  let roleAvatarUploadVersion=0,userAvatarUploadVersion=0;
  let draftUserAvatarCrop:AvatarCrop|undefined,draftRoleAvatarCrop:AvatarCrop|undefined;

  async function makeAvatarPreview(blob:Blob):Promise<string>{
    const url=URL.createObjectURL(blob);avatarPreviewURLs.set(url,true);
    try{const image=new Image();image.src=url;await image.decode();return url;}
    catch(error){avatarPreviewURLs.delete(url);URL.revokeObjectURL(url);throw error;}
  }

  async function stageAvatarPhoto(blob:Blob):Promise<string>{
    const id=makeUid('ava');avatarLoadingIds.add(id);
    try{
      await mediaPut(id,blob);
      if(!await mediaSources.getDecoded(id))throw new Error('头像尚未解码');
      return id;
    }finally{avatarLoadingIds.delete(id);}
  }
  const profileSaves=new WeakSet<HTMLFormElement>();
  async function stageFormAvatar(form:HTMLFormElement,blob:Blob):Promise<string>{
    profileSaves.add(form);
    const submit=form.querySelector<HTMLButtonElement>('[type="submit"]');
    if(submit)submit.disabled=true;
    try{return await stageAvatarPhoto(blob);}
    finally{profileSaves.delete(form);if(submit)submit.disabled=false;}
  }
  let detailId = '';

  // Phase 1 state: IME composition guard, inline message editing, quote replying, revision history drawer
  let isComposing = false;
  let editingMessageId: string | null = null;
  let editingMessageScope: RevisionScope = 'chat';
  let editingMessageDraft = '';
  let quotingMessage: MessageQuote | null = null;
  let showRevisionsDrawer = false;

  type StagedFrameState = FrameDraft;

  // UI 01-B & UI 02 state: staged avatar & avatar frame draft for UserProfile and RoleForm
  let draftUserAvatarBlob: Blob | null = null;
  let draftUserAvatarPreviewUrl = '';
  let draftUserAvatarRemove = false;
  let draftUserFormValues: Record<string, string> | null = null;
  let draftUserFrame: StagedFrameState | null = null;

  let draftRoleAvatarBlob: Blob | null = null;
  let draftRoleAvatarPreviewUrl = '';
  let draftRoleAvatarRemove = false;
  let draftRoleFormValues: Record<string, string> | null = null;
  let draftRoleFrame: StagedFrameState | null = null;

  // UI 02 state: Terminal staged custom avatar frame asset upload preview
  let stagedTerminalFrameBlob: Blob | null = null;
  let stagedTerminalFramePreviewUrl = '';
  let stagedTerminalFrameName = '';

  // Daily AI Diary sequential queue state & local calendar day watcher
  let diaryQueueBusy = false;
  const unsavedDiaryBodies=new WeakMap<RoleData,Map<string,string>>();
  let lastObservedLocalDay = roleDate(now());

  // Track A state: Monitor Daily Footprints date, tab, calendar drawer, and AI enrichment state
  let monitorDateKey = roleDate(now());
  let showFootprintCalendar = false;
  let footprintCalYear = new Date(now()).getFullYear();
  let footprintCalMonth = new Date(now()).getMonth() + 1;

  // Track B, UI 02 & UI 03-A state: Preset & Custom Avatar Frame Modal Picker
  let frameGallerySourceTab: 'preset' | 'custom' = 'preset';
  let frameGallerySearch = '';
  let frameGalleryPage = 0;
  const FRAME_PAGE_SIZE = 36;
  let frameModalOwner: 'role' | 'user' | null = null;
  let modalFrameDraft: StagedFrameState | null = null;
  let frameModalAdjustOpen = false;
  const modalFrameChoices = new Map<string, StagedFrameState>();

  // UI 03-B state: Focus companion system (task input draft, history date picker, settlement modal, AI summary retry)
  let focusTaskInputDraft = '';
  let focusHistoryDateKey = toLocalDateKey(now());
  let focusSettlementModalSessionId: string | null = null;
  let focusSummaryOperation: {world:AppData} | null = null;
  let studyJoinBusy=false;
  let focusLiveOperation: {world:AppData;session:ActiveFocusSession} | null = null;

  function buildStagedFrameFromOwner(owner?: AvatarFrameFields | null): StagedFrameState {
    return frameDraft(owner);
  }

  function getOrInitUserFrameDraft(): StagedFrameState {
    if (!draftUserFrame) {
      draftUserFrame = buildStagedFrameFromOwner(data.user);
    }
    return draftUserFrame;
  }

  function getOrInitRoleFrameDraft(r?: RoleData | null): StagedFrameState {
    if (!draftRoleFrame) {
      draftRoleFrame = buildStagedFrameFromOwner(r);
    }
    return draftRoleFrame;
  }

  function getActiveModalOrFormFrameDraft(
    ownerType: 'role' | 'user',
    r?: RoleData | null
  ): StagedFrameState {
    if (frameModalOwner === ownerType && modalFrameDraft) {
      return modalFrameDraft;
    }
    return ownerType === 'user'
      ? getOrInitUserFrameDraft()
      : getOrInitRoleFrameDraft(r);
  }

  function selectModalFrame(staged:StagedFrameState,asset:Pick<StagedFrameState,'frameId'|'frameData'|'frameMediaId'>):void {
    if(staged.frameId===asset.frameId) return;
    modalFrameChoices.set(staged.frameId,{...staged});
    Object.assign(staged,modalFrameChoices.get(asset.frameId)||{...asset,frameScale:DEFAULT_FRAME_SCALE,frameX:0,frameY:0,frameLayoutVersion:2});
  }

  function closeFrameModal(): void {
    frameModalOwner = null;
    modalFrameDraft = null;
    frameModalAdjustOpen = false;
    modalFrameChoices.clear();
  }

  function formatFrameDraftSummary(
    staged: StagedFrameState,
    savedOwner?: {
      frameId?: string;
      frameMediaId?: string;
      frameData?: string;
      frameScale?: number;
      frameX?: number;
      frameY?: number;
      frameLayoutVersion?: 1|2;
    } | null
  ): string {
    const savedNorm = buildStagedFrameFromOwner(savedOwner);
    const isModified =
      staged.frameId !== savedNorm.frameId ||
      staged.frameMediaId !== savedNorm.frameMediaId ||
      staged.frameData !== savedNorm.frameData ||
      Number(staged.frameScale) !== Number(savedNorm.frameScale) ||
      Number(staged.frameX) !== Number(savedNorm.frameX) ||
      Number(staged.frameY) !== Number(savedNorm.frameY) || staged.frameLayoutVersion !== savedNorm.frameLayoutVersion;
    const suffix = isModified ? '（待保存草稿）' : '';
    if (
      staged.frameId === 'none' ||
      (!staged.frameData &&
        !staged.frameMediaId &&
        (!staged.frameId || staged.frameId === 'none'))
    ) {
      return `当前头像框：不使用头像框${suffix}`;
    }
    const preset = findPresetFrameByIdOrUrl(staged.frameId || staged.frameData);
    if (preset) {
      return `当前头像框：${preset.label}${suffix}`;
    }
    const customItem = (data.customFrames || []).find(
      (x) =>
        x.id === staged.frameId ||
        (x.mediaId && x.mediaId === staged.frameMediaId)
    );
    if (customItem) {
      return `当前头像框：${customItem.name}${suffix}`;
    }
    return `当前头像框：自定义头像框${suffix}`;
  }

  function resetUserAvatarDraft(): void {
    userAvatarUploadVersion++;
    draftUserAvatarCrop=undefined;
    draftUserAvatarBlob = null;
    draftUserAvatarPreviewUrl = '';
    draftUserAvatarRemove = false;
    draftUserFormValues = null;
    draftUserFrame = null;
    if (frameModalOwner === 'user') {
      closeFrameModal();
    }
  }

  function resetRoleAvatarDraft(): void {
    roleWizardTab=0;roleHistoryPairs=[];roleHistoryChoice=-1;roleHistoryStatus='';roleHistoryLoading=false;roleHistoryVersion++;
    roleAvatarUploadVersion++;
    draftRoleAvatarCrop=undefined;
    draftRoleAvatarBlob = null;
    draftRoleAvatarPreviewUrl = '';
    draftRoleAvatarRemove = false;
    draftRoleFormValues = null;
    draftRoleFrame = null;
    if (frameModalOwner === 'role') {
      closeFrameModal();
    }
  }

  function resetStagedTerminalFrame(): void {
    if (stagedTerminalFramePreviewUrl) {
      URL.revokeObjectURL(stagedTerminalFramePreviewUrl);
    }
    stagedTerminalFrameBlob = null;
    stagedTerminalFramePreviewUrl = '';
    stagedTerminalFrameName = '';
  }

  function captureFormValues(formId: string): Record<string, string> | null {
    const formEl = document.getElementById(formId) as HTMLFormElement | null;
    if (!formEl) return null;
    const fd = new FormData(formEl);
    const out: Record<string, string> = {};
    fd.forEach((val, key) => {
      if (typeof val === 'string') out[key] = val;
    });
    return out;
  }

  function ensureFocusData(): void {
    data.focus = ensureFocusStateNormalized(data.focus, data.roles);
  }
  ensureFocusData();
  // Legacy busy carried no receipt. Only newly scheduled moments are eligible for dispatch.
  if(data.focus?.active)delete data.focus.active.liveLogBusy;

  const avatar = (r?: RoleData | null): string =>
    Array.from(String(r?.name || '?').trim() || '?')[0] || '?';

  const userAvatarChar = (u?: UserProfileData | null): string =>
    Array.from(String(u?.name || '我').trim() || '我')[0] || '我';

  function installBubbleCSS(): void {
    const previous = document.querySelector('#elsewhere-bubbles-css');
    if (previous) previous.remove();
    const currentRole = role();
    if (
      !currentRole?.bubbleCSS ||
      typeof document.createElement !== 'function' ||
      !document.head?.append
    ) {
      return;
    }
    const el = document.createElement('style');
    el.id = 'elsewhere-bubbles-css';
    el.textContent = safeBubbleCSS(currentRole.bubbleCSS);
    document.head.append(el);
  }

  function syslog(
    type: string,
    detail: string,
    extra: Record<string, unknown> = {}
  ) {
    if (!Array.isArray(data.logs)) data.logs = [];
    const record = {
      id: uid(),
      at: Date.now(),
      roleId: data.selected || null,
      type,
      detail: String(detail).slice(0, 1100),
      ...extra,
    };
    data.logs.push(record);
    if (data.logs.length > 500) data.logs.splice(0, data.logs.length - 500);
    return record;
  }

  const userAvatarTag = (u?: UserProfileData | null, cl='avatar', opts?: Parameters<typeof avatarView>[3]) => avatarView(u,'user',cl,{...opts,loadedUrl:opts?.removed||opts?.previewUrl?undefined:mediaSources.peek(u?.avatarMediaId||'')});
  const avatarTag = (r?: RoleData | null, cl='avatar', opts?: Parameters<typeof avatarView>[3]) => avatarView(r,'role',cl,{...opts,defaultSrc:ninePortrait,loadedUrl:opts?.removed||opts?.previewUrl?undefined:mediaSources.peek(r?.avatarMediaId||'')});

  function syncModalAdjustInputsToStaged(
    ownerType: 'role' | 'user',
    staged: StagedFrameState
  ): void {
    const wrap = document.getElementById(`frame-adjust-${ownerType}`);
    if (!wrap) return;
    const sizeEl = wrap.querySelector<HTMLInputElement>('[name="size"]');
    const xEl = wrap.querySelector<HTMLInputElement>('[name="x"]');
    const yEl = wrap.querySelector<HTMLInputElement>('[name="y"]');
    if (sizeEl && sizeEl.value !== '') {
      const parsed = Number(sizeEl.value);
      if (Number.isFinite(parsed)) {
        staged.frameScale = Math.max(0.5, Math.min(3, parsed));
      }
    }
    if (xEl && xEl.value !== '') {
      const parsed = Number(xEl.value);
      if (Number.isFinite(parsed)) {
        staged.frameX = Math.max(-80, Math.min(80, parsed));
      }
    }
    if (yEl && yEl.value !== '') {
      const parsed = Number(yEl.value);
      if (Number.isFinite(parsed)) {
        staged.frameY = Math.max(-80, Math.min(80, parsed));
      }
    }
  }

  function computeFrameModalStatusInfo(staged: StagedFrameState): {
    activeFrameId: string;
    activePresetItem: ReturnType<typeof findPresetFrameByIdOrUrl>;
    activeCustomItem: CustomAvatarFrame | undefined;
    isRemoteActive: boolean;
    currentStatusText: string;
  } {
    const activeFrameId =
      staged.frameId ||
      (staged.frameData
        ? findPresetFrameByIdOrUrl(staged.frameData)?.id || 'custom'
        : staged.frameMediaId
        ? 'custom'
        : 'none');
    const activePresetItem = findPresetFrameByIdOrUrl(
      staged.frameId || staged.frameData
    );
    const activeCustomItem = (data.customFrames || []).find(
      (x) =>
        x.id === staged.frameId ||
        (x.mediaId && x.mediaId === staged.frameMediaId)
    );
    const isRemoteActive = Boolean(
      staged.frameData && /^https:\/\//i.test(staged.frameData) && !staged.frameMediaId
    );
    const currentStatusText =
      activeFrameId === 'none' ||
      (!staged.frameData &&
        !staged.frameMediaId &&
        (!staged.frameId || staged.frameId === 'none'))
        ? '当前预览：不使用头像框'
        : activePresetItem
        ? `当前预览：${activePresetItem.label} (#${String(
            activePresetItem.index
          ).padStart(3, '0')})${
            staged.frameMediaId ? ' · 本地缓存' : ' · GIF 素材'
          }`
        : activeCustomItem
        ? `当前预览：${activeCustomItem.name}（用户上传）`
        : '当前预览：自定义头像框';

    return {
      activeFrameId,
      activePresetItem,
      activeCustomItem,
      isRemoteActive,
      currentStatusText,
    };
  }

  function renderFrameAdjustDrawerHtml(
    ownerType: 'role' | 'user',
    staged: StagedFrameState
  ): string {
    return `<div id="frame-adjust-${ownerType}" data-frame-adjust-owner="${ownerType}" data-testid="frame-adjust-drawer" class="frame-adjust-drawer">
      <div class="frame-adjust-grid">
        <label>缩放比例 <input class="field" data-frame-adjust-input="size" data-owner="${ownerType}" name="size" type="number" min="0.5" max="3" step="0.05" value="${
          Number(staged.frameScale) || 1.25
        }"></label>
        <label>水平偏移 X <input class="field" data-frame-adjust-input="x" data-owner="${ownerType}" name="x" type="number" min="-80" max="80" value="${
          Number(staged.frameX) || 0
        }"></label>
        <label>垂直偏移 Y <input class="field" data-frame-adjust-input="y" data-owner="${ownerType}" name="y" type="number" min="-80" max="80" value="${
          Number(staged.frameY) || 0
        }"></label>
      </div>
      <div class="row between" style="margin-top:8px;gap:8px">
        <span class="tiny muted">调整数值将实时同步至上方预览</span>
        <div class="row" style="gap:6px">
          <button class="btn small ghost" type="button" data-action="resetframeadjust" data-owner="${ownerType}" data-testid="frame-adjust-reset-btn">重置默认</button>
          <button class="btn small secondary" type="button" data-action="applyframedraftadjust" data-owner="${ownerType}" data-testid="frame-adjust-apply-btn-${ownerType}">更新位置预览</button>
        </div>
      </div>
    </div>`;
  }

  function renderFramePresetGridAndPaginationHtml(
    ownerType: 'role' | 'user',
    displayName: string,
    staged: StagedFrameState
  ): { gridHtml: string; paginationHtml: string } {
    const { activeFrameId } = computeFrameModalStatusInfo(staged);
    const filteredPresets = filterPresetAvatarFrames({
      query: frameGallerySearch,
    });
    const totalPages = Math.max(
      1,
      Math.ceil(filteredPresets.length / FRAME_PAGE_SIZE)
    );
    const safePage = Math.max(0, Math.min(totalPages - 1, frameGalleryPage));
    const pageSlice = filteredPresets.slice(
      safePage * FRAME_PAGE_SIZE,
      (safePage + 1) * FRAME_PAGE_SIZE
    );
    const baseChar = Array.from(String(displayName).trim() || '?')[0] || '?';

    const gridHtml = `${
      safePage === 0 && !frameGallerySearch
        ? `<button type="button" class="frame-cell frame-cell-none ${
            activeFrameId === 'none' ? 'selected' : ''
          }" data-action="selectpresetframe" data-owner="${ownerType}" data-frame-id="none" data-testid="preset-frame-none">
            <div class="frame-thumb-box"><span class="frame-none-glyph">∅</span></div>
            <span class="frame-cell-label">不使用头像框</span>
            <small class="frame-cell-tag">默认无框</small>
          </button>`
        : ''
    }${
      pageSlice.length
        ? pageSlice
            .map((item) => {
              const isSel =
                staged.frameId === item.id || staged.frameData === item.url;
              return `<button type="button" class="frame-cell ${
                isSel ? 'selected' : ''
              }" data-action="selectpresetframe" data-owner="${ownerType}" data-frame-id="${esc(
                item.id
              )}" data-testid="preset-frame-item-${esc(
                item.id
              )}" title="${esc(item.label)} (${esc(item.fileHint)})">
                <div class="frame-thumb-box">
                  <span class="frame-thumb-base">${esc(baseChar)}</span>
                  <img class="frame-thumb-img frame-thumb-fitted" style="${esc(frameStyle({frameId:item.id,frameLayoutVersion:2}))}" src="${esc(
                    item.url
                  )}" alt="${esc(item.label)}" loading="lazy">
                </div>
                <span class="frame-cell-label">${esc(item.label)}</span>
                <small class="frame-cell-tag">#${String(item.index).padStart(
                  3,
                  '0'
                )} · ${esc(item.fileHint)}</small>
              </button>`;
            })
            .join('')
        : `<div class="sub" style="grid-column:1/-1;text-align:center;padding:16px 0">没有找到匹配的预设头像框，试试清空搜索词。</div>`
    }`;

    const paginationHtml = `<button type="button" class="btn small secondary" data-action="framepage" data-delta="-1" ${
      safePage <= 0 ? 'disabled' : ''
    }>‹ 上一页</button>
    <span class="tiny muted">第 ${safePage + 1} / ${totalPages} 页（共 ${
      filteredPresets.length
    } 款）</span>
    <button type="button" class="btn small secondary" data-action="framepage" data-delta="1" ${
      safePage >= totalPages - 1 ? 'disabled' : ''
    }>下一页 ›</button>`;

    return { gridHtml, paginationHtml };
  }

  function renderFrameModalBodyInnerHtml(
    ownerType: 'role' | 'user',
    displayName: string,
    staged: StagedFrameState
  ): string {
    const { activeFrameId } = computeFrameModalStatusInfo(staged);
    const customList = Array.isArray(data.customFrames) ? data.customFrames : [];
    const baseChar = Array.from(String(displayName).trim() || '?')[0] || '?';

    if (frameGallerySourceTab === 'preset') {
      const { gridHtml, paginationHtml } = renderFramePresetGridAndPaginationHtml(
        ownerType,
        displayName,
        staged
      );
      return `<div class="frame-preset-section">
        <div class="frame-filter-bar">
          <input type="search" id="frame-search-input" data-testid="frame-search-input" class="field frame-search-field" placeholder="搜索编号（如 #001、#073）或文件名（如 IMG-5574）…" value="${esc(
            frameGallerySearch
          )}">
        </div>
        <div class="frame-grid" data-testid="preset-frame-grid">${gridHtml}</div>
        <div class="frame-pagination" data-testid="frame-pagination">${paginationHtml}</div>
      </div>`;
    }

    return `<div class="frame-custom-section" data-testid="custom-frame-section">
      <div class="row between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <span class="tiny muted">已入库的自定义头像框素材（共 ${
          customList.length
        } 款，可在「终端」批量管理）</span>
        <label class="btn small ghost" style="cursor:pointer" data-testid="upload-custom-frame-label">
          ＋ 直接上传素材并选用
          <input type="file" id="frame-file-${ownerType}" data-frame-upload-owner="${ownerType}" accept="image/png,image/svg+xml,image/gif,image/webp,.svg,.gif" hidden>
        </label>
      </div>
      ${
        customList.length
          ? `<div class="frame-grid" data-testid="custom-frame-grid">
              <button type="button" class="frame-cell frame-cell-none ${
                activeFrameId === 'none' ? 'selected' : ''
              }" data-action="selectpresetframe" data-owner="${ownerType}" data-frame-id="none" data-testid="custom-tab-frame-none">
                <div class="frame-thumb-box"><span class="frame-none-glyph">∅</span></div>
                <span class="frame-cell-label">不使用头像框</span>
                <small class="frame-cell-tag">默认无框</small>
              </button>
              ${customList
                .map((cf) => {
                  const isSel =
                    staged.frameId === cf.id ||
                    (cf.mediaId && staged.frameMediaId === cf.mediaId) ||
                    (cf.dataUrl && staged.frameData === cf.dataUrl);
                  return `<div class="frame-cell custom-frame-cell ${
                    isSel ? 'selected' : ''
                  }" data-testid="custom-frame-item-${esc(cf.id)}">
                    <button type="button" class="frame-custom-pick" data-action="selectcustomframe" data-owner="${ownerType}" data-custom-id="${esc(
                      cf.id
                    )}">
                      <div class="frame-thumb-box">
                        <span class="frame-thumb-base">${esc(baseChar)}</span>
                        ${
                          cf.mediaId
                            ? `<img class="frame-thumb-img" data-media-id="${esc(
                                cf.mediaId
                              )}" alt="${esc(cf.name)}">`
                            : `<img class="frame-thumb-img" src="${esc(
                                cf.dataUrl || ''
                              )}" alt="${esc(cf.name)}">`
                        }
                      </div>
                      <span class="frame-cell-label">${esc(cf.name)}</span>
                    </button>
                    <button type="button" class="frame-custom-del" title="删除自定义框" data-action="deletecustomframe" data-custom-id="${esc(
                      cf.id
                    )}">×</button>
                  </div>`;
                })
                .join('')}
            </div>`
          : `<div class="sub" style="padding:14px 0;text-align:center">还没有已上传的自定义头像框素材。可在「终端 → 头像框素材管理」上传预览并加入图库，或点击上方按钮上传。</div>`
      }
    </div>`;
  }

  function updateAvatarBoxFrameInPlace(
    avatarBoxEl: HTMLElement | null,
    staged: StagedFrameState
  ): void {
    if (!avatarBoxEl) return;
    delete avatarBoxEl.dataset.avatarRenderKey;

    let resolvedMediaId = '';
    let resolvedUrl = '';
    let resolvedFrameId = staged.frameId || '';

    if (staged.frameMediaId) {
      resolvedMediaId = staged.frameMediaId;
      if (!resolvedFrameId) resolvedFrameId = 'custom_media';
    } else if (staged.frameData && isAllowedFrameSource(staged.frameData)) {
      resolvedUrl = staged.frameData;
    } else if (staged.frameId && staged.frameId !== 'none') {
      const preset = findPresetFrameByIdOrUrl(staged.frameId);
      if (preset) {
        resolvedUrl = preset.url;
        resolvedFrameId = preset.id;
      }
    }

    const hasFrame = Boolean(resolvedMediaId || resolvedUrl);
    if (!hasFrame) {
      avatarBoxEl.classList.remove('has-avatar-frame');
      avatarBoxEl.querySelector<HTMLElement>('img.avatar-frame')?.remove();
      return;
    }

    avatarBoxEl.classList.add('has-avatar-frame');
    let frameImg = avatarBoxEl.querySelector<HTMLImageElement>('img.avatar-frame');
    if (!frameImg) {
      frameImg = document.createElement('img');
      frameImg.className = 'avatar-frame';
      frameImg.alt = '';
      avatarBoxEl.appendChild(frameImg);
    }

    frameImg.classList.remove('frame-img-error');
    frameImg.style.cssText = frameStyle(staged);
    frameImg.dataset.frameId = resolvedFrameId;

    if (resolvedMediaId) {
      frameImg.dataset.mediaId = resolvedMediaId;
      void hydrateMedia(avatarBoxEl);
    } else {
      delete frameImg.dataset.mediaId;
      delete frameImg.dataset.hydratedKey;
      if (frameImg.getAttribute('src') !== resolvedUrl) {
        frameImg.setAttribute('src', resolvedUrl);
      }
      void hydrateMedia(avatarBoxEl);
    }
  }

  function getModalBaseOwnerAndDisplayName(ownerType: 'role' | 'user'): {
    baseOwner: RoleData | UserProfileData | null;
    displayName: string;
  } {
    if (ownerType === 'role') {
      const baseRole =
        formMode === 'edit'
          ? data.roles.find((x) => x.id === editingRoleId) || null
          : null;
      const nameInput = document.querySelector<HTMLInputElement>(
        '#role-form [name="name"]'
      );
      const displayName =
        nameInput?.value.trim() ||
        draftRoleFormValues?.name ||
        baseRole?.name ||
        '新角色';
      return { baseOwner: baseRole, displayName };
    }
    const nameInput = document.querySelector<HTMLInputElement>(
      '#user-profile-form [name="name"]'
    );
    const displayName =
      nameInput?.value.trim() ||
      draftUserFormValues?.name ||
      data.user.name ||
      '我';
    return { baseOwner: data.user, displayName };
  }

  function patchFrameModalSelectionInPlace(ownerType: 'role' | 'user'): void {
    const modalSheet = document.querySelector<HTMLElement>(
      '[data-testid="avatar-frame-modal"]'
    );
    if (!modalSheet) return;
    const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
    const staged = getActiveModalOrFormFrameDraft(
      ownerType,
      baseOwner as RoleData | null
    );
    const { activeFrameId, isRemoteActive, currentStatusText } =
      computeFrameModalStatusInfo(staged);

    // 1. Update only the overlay <img class="avatar-frame"> inside the top preview
    const livePreviewEl =
      modalSheet.querySelector<HTMLElement>('.frame-live-preview');
    updateAvatarBoxFrameInPlace(livePreviewEl, staged);

    // 2. Update status label in modal header
    const statusEl = modalSheet.querySelector<HTMLElement>(
      `[data-testid="frame-active-status-${ownerType}"]`
    );
    if (statusEl) {
      statusEl.textContent = currentStatusText;
    }

    // 3. Update offline cache button in preview actions row
    const actionsRow = modalSheet.querySelector<HTMLElement>(
      '.frame-modal-preview .frame-preview-info .row'
    );
    const existingCacheBtn = modalSheet.querySelector<HTMLElement>(
      `[data-testid="frame-cache-btn-${ownerType}"]`
    );
    if (isRemoteActive && !existingCacheBtn && actionsRow) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn small ghost';
      btn.dataset.action = 'cacheactiveframe';
      btn.dataset.owner = ownerType;
      btn.dataset.testid = `frame-cache-btn-${ownerType}`;
      btn.innerHTML = uiIcon('download')+' 离线缓存';
      actionsRow.appendChild(btn);
    } else if (!isRemoteActive && existingCacheBtn) {
      existingCacheBtn.remove();
    }

    // 4. Update .selected state on thumbnail cells in-place without rebuilding the grid
    modalSheet.querySelectorAll<HTMLElement>('.frame-cell').forEach((cell) => {
      if (cell.dataset.action === 'selectpresetframe') {
        const fid = cell.dataset.frameId || 'none';
        if (fid === 'none') {
          cell.classList.toggle('selected', activeFrameId === 'none');
        } else {
          const presetItem = findPresetFrameByIdOrUrl(fid);
          const isSel =
            staged.frameId === fid ||
            Boolean(presetItem && staged.frameData === presetItem.url);
          cell.classList.toggle('selected', isSel);
        }
      } else if (cell.classList.contains('custom-frame-cell')) {
        const pickBtn = cell.querySelector<HTMLElement>(
          '[data-action="selectcustomframe"]'
        );
        const cid = pickBtn?.dataset.customId || '';
        const cf = (data.customFrames || []).find((x) => x.id === cid);
        const isSel = Boolean(
          cf &&
            (staged.frameId === cf.id ||
              (cf.mediaId && staged.frameMediaId === cf.mediaId) ||
              (cf.dataUrl && staged.frameData === cf.dataUrl))
        );
        cell.classList.toggle('selected', isSel);
      }
    });
    patchFrameModalAdjustDrawerInPlace(ownerType);
  }

  function patchFrameModalAdjustDrawerInPlace(ownerType: 'role' | 'user'): void {
    const modalSheet = document.querySelector<HTMLElement>(
      '[data-testid="avatar-frame-modal"]'
    );
    if (!modalSheet) return;
    const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
    const staged = getActiveModalOrFormFrameDraft(
      ownerType,
      baseOwner as RoleData | null
    );
    const toggleBtn = modalSheet.querySelector<HTMLElement>(
      '[data-testid="toggle-frame-adjust-btn"]'
    );
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', frameModalAdjustOpen);
      toggleBtn.setAttribute(
        'aria-expanded',
        frameModalAdjustOpen ? 'true' : 'false'
      );
      toggleBtn.innerHTML = `${uiIcon('settings')} 缩放与位置微调 ${
        frameModalAdjustOpen ? '▴' : '▾'
      }`;
    }
    const existingDrawer = document.getElementById(`frame-adjust-${ownerType}`);
    if (frameModalAdjustOpen) {
      if (!existingDrawer) {
        const previewBlock = modalSheet.querySelector<HTMLElement>(
          '.frame-modal-preview'
        );
        previewBlock?.insertAdjacentHTML(
          'afterend',
          renderFrameAdjustDrawerHtml(ownerType, staged)
        );
      } else {
        const sizeEl = existingDrawer.querySelector<HTMLInputElement>('[name="size"]');
        const xEl = existingDrawer.querySelector<HTMLInputElement>('[name="x"]');
        const yEl = existingDrawer.querySelector<HTMLInputElement>('[name="y"]');
        if (sizeEl) sizeEl.value = String(Number(staged.frameScale) || 1.25);
        if (xEl) xEl.value = String(Number(staged.frameX) || 0);
        if (yEl) yEl.value = String(Number(staged.frameY) || 0);
      }
    } else if (existingDrawer) {
      existingDrawer.remove();
    }
  }

  function patchFrameModalPresetGridInPlace(ownerType: 'role' | 'user'): void {
    const modalSheet = document.querySelector<HTMLElement>(
      '[data-testid="avatar-frame-modal"]'
    );
    if (!modalSheet) return;
    const { baseOwner, displayName } = getModalBaseOwnerAndDisplayName(ownerType);
    const staged = getActiveModalOrFormFrameDraft(
      ownerType,
      baseOwner as RoleData | null
    );
    const gridEl = modalSheet.querySelector<HTMLElement>(
      '[data-testid="preset-frame-grid"]'
    );
    const pageEl = modalSheet.querySelector<HTMLElement>(
      '[data-testid="frame-pagination"]'
    );
    if (!gridEl || !pageEl) return;
    const { gridHtml, paginationHtml } = renderFramePresetGridAndPaginationHtml(
      ownerType,
      displayName,
      staged
    );
    gridEl.innerHTML = gridHtml;
    pageEl.innerHTML = paginationHtml;
    const modalBody = modalSheet.querySelector<HTMLElement>('.frame-modal-body');
    if (modalBody) modalBody.scrollTop = 0;
    void hydrateMedia(gridEl);
  }

  function patchFrameModalBodyAndTabsInPlace(ownerType: 'role' | 'user'): void {
    const modalSheet = document.querySelector<HTMLElement>(
      '[data-testid="avatar-frame-modal"]'
    );
    if (!modalSheet) return;
    const { baseOwner, displayName } = getModalBaseOwnerAndDisplayName(ownerType);
    const staged = getActiveModalOrFormFrameDraft(
      ownerType,
      baseOwner as RoleData | null
    );
    const customList = Array.isArray(data.customFrames) ? data.customFrames : [];

    const presetTabBtn = modalSheet.querySelector<HTMLElement>(
      '[data-testid="frame-tab-preset"]'
    );
    const customTabBtn = modalSheet.querySelector<HTMLElement>(
      '[data-testid="frame-tab-custom"]'
    );
    if (presetTabBtn) {
      presetTabBtn.classList.toggle('active', frameGallerySourceTab === 'preset');
      presetTabBtn.textContent = `预设头像框 (${AVATAR_FRAME_AUDIT_STATS.uniqueUrls})`;
    }
    if (customTabBtn) {
      customTabBtn.classList.toggle('active', frameGallerySourceTab === 'custom');
      customTabBtn.textContent = `用户上传的头像框 (${customList.length})`;
    }

    const modalBody = modalSheet.querySelector<HTMLElement>('.frame-modal-body');
    if (modalBody) {
      modalBody.innerHTML = renderFrameModalBodyInnerHtml(
        ownerType,
        displayName,
        staged
      );
      modalBody.scrollTop = 0;
      void hydrateMedia(modalBody);
    }
    patchFrameModalSelectionInPlace(ownerType);
  }

  function openFrameModalInPlace(ownerType: 'role' | 'user'): void {
    const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
    if (ownerType === 'role') {
      draftRoleFormValues = captureFormValues('role-form');
      const formDraft = getOrInitRoleFrameDraft(baseOwner as RoleData | null);
      modalFrameDraft = { ...formDraft };
    } else {
      draftUserFormValues = captureFormValues('user-profile-form');
      const formDraft = getOrInitUserFrameDraft();
      modalFrameDraft = { ...formDraft };
    }
    frameModalOwner = ownerType;
    frameModalAdjustOpen = false;
    modalFrameChoices.clear();

    document
      .querySelector<HTMLElement>('[data-testid="avatar-frame-modal-backdrop"]')
      ?.remove();
    const phoneHost = document.querySelector<HTMLElement>('.phone') || $('#app');
    if (!phoneHost) {
      render(false);
      return;
    }
    phoneHost.insertAdjacentHTML(
      'beforeend',
      renderAvatarFrameModal(ownerType, baseOwner)
    );
    const modalBackdrop = phoneHost.querySelector<HTMLElement>(
      '[data-testid="avatar-frame-modal-backdrop"]'
    );
    if (modalBackdrop) {
      void hydrateMedia(modalBackdrop);
    }
  }

  function closeFrameModalInPlace(): void {
    closeFrameModal();
    document
      .querySelector<HTMLElement>('[data-testid="avatar-frame-modal-backdrop"]')
      ?.remove();
    clearMediaURLs();
  }

  function applyFrameModalInPlace(ownerType: 'role' | 'user'): boolean {
    if (!modalFrameDraft) return false;
    syncModalAdjustInputsToStaged(ownerType, modalFrameDraft);
    const appliedDraft: StagedFrameState = { ...modalFrameDraft };
    const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
    if (baseOwner && !saveFrameOnly(baseOwner, appliedDraft, save)) {
      return false;
    }

    if (ownerType === 'role') {
      draftRoleFrame = appliedDraft;
    } else {
      draftUserFrame = appliedDraft;
    }

    closeFrameModalInPlace();

    // Surgically update the avatar preview box and summary label on the underlying form without re-rendering #role-form / #user-profile-form
    const editorSelector =
      ownerType === 'role'
        ? '[data-testid="role-avatar-editor"]'
        : '[data-testid="user-avatar-editor"]';
    const editorCard = document.querySelector<HTMLElement>(editorSelector);
    if (editorCard) {
      const formPreviewBox =
        editorCard.querySelector<HTMLElement>('.avatar-preview-box');
      updateAvatarBoxFrameInPlace(formPreviewBox, appliedDraft);
    }

    const labelSelector =
      ownerType === 'role'
        ? '[data-testid="role-frame-current-label"]'
        : '[data-testid="user-frame-current-label"]';
    const labelEl = document.querySelector<HTMLElement>(labelSelector);
    if (labelEl) {
      labelEl.textContent = formatFrameDraftSummary(appliedDraft, baseOwner);
    }
    return true;
  }

  function renderAvatarFrameModal(
    ownerType: 'role' | 'user',
    baseOwner?: RoleData | UserProfileData | null
  ): string {
    const staged = getActiveModalOrFormFrameDraft(
      ownerType,
      baseOwner as RoleData | null
    );
    const displayName =
      ownerType === 'role'
        ? draftRoleFormValues?.name || (baseOwner as RoleData | null)?.name || '新角色'
        : draftUserFormValues?.name || (baseOwner as UserProfileData | null)?.name || '我';
    const ownerLabel =
      ownerType === 'role'
        ? `角色头像框 · ${displayName}`
        : `个人头像框 · ${displayName}`;

    const mergedOwner = {
      ...(baseOwner || {}),
      name: displayName,
      avatarCrop:baseOwner?.avatarCrop||(ownerType==='role'?draftRoleAvatarCrop:draftUserAvatarCrop),
      frameId: staged.frameId,
      frameMediaId: staged.frameMediaId,
      frameData: staged.frameData,
      frameScale: staged.frameScale,
      frameX: staged.frameX,
      frameY: staged.frameY,
      frameLayoutVersion: staged.frameLayoutVersion,
    };

    const { isRemoteActive, currentStatusText } =
      computeFrameModalStatusInfo(staged);
    const customList = Array.isArray(data.customFrames) ? data.customFrames : [];

    const previewAvatarHtml =
      ownerType === 'role'
        ? avatarTag(mergedOwner as RoleData, 'avatar large frame-live-preview', {
            previewUrl: baseOwner ? undefined : draftRoleAvatarPreviewUrl,
            removed: baseOwner ? false : draftRoleAvatarRemove,
            fallbackName: displayName,
          })
        : userAvatarTag(mergedOwner as UserProfileData, 'avatar large frame-live-preview', {
            previewUrl: baseOwner ? undefined : draftUserAvatarPreviewUrl,
            removed: baseOwner ? false : draftUserAvatarRemove,
            fallbackName: displayName,
          });

    return `<div class="frame-modal-backdrop" data-testid="avatar-frame-modal-backdrop">
      <div class="frame-modal-sheet" role="dialog" aria-modal="true" aria-label="${esc(
        ownerLabel
      )}" data-testid="avatar-frame-modal" data-frame-owner="${ownerType}">
        <div class="frame-modal-header">
          <div>
            <h3 class="frame-modal-title">${esc(ownerLabel)}</h3>
            <div class="tiny muted" data-testid="frame-active-status-${ownerType}">${esc(
              currentStatusText
            )}</div>
          </div>
          <button type="button" class="frame-modal-close" data-action="cancelframemodal" aria-label="关闭头像框弹窗">×</button>
        </div>

        <div class="frame-modal-preview">
          <div class="frame-preview-avatar-wrap">
            ${previewAvatarHtml}
          </div>
          <div class="frame-preview-info">
            <b>实时叠加预览 · ${esc(displayName)}</b>
            <p class="tiny muted">${baseOwner ? '应用后立即保存头像框；姓名、人设和新头像草稿仍需单独保存。' : '应用到新角色草稿，创建角色后正式保存。'}</p>
            <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
              <button type="button" class="btn small secondary" data-action="selectpresetframe" data-owner="${ownerType}" data-frame-id="none" data-testid="frame-clear-btn-${ownerType}">不使用头像框</button>
              <button type="button" class="btn small ghost frame-adjust-toggle ${
                frameModalAdjustOpen ? 'active' : ''
              }" data-action="toggleframeadjust" data-testid="toggle-frame-adjust-btn" aria-expanded="${
                frameModalAdjustOpen ? 'true' : 'false'
              }">${uiIcon('settings')} 缩放与位置微调 ${frameModalAdjustOpen ? '▴' : '▾'}</button>
              ${
                isRemoteActive
                  ? `<button type="button" class="btn small ghost" data-action="cacheactiveframe" data-owner="${ownerType}" data-testid="frame-cache-btn-${ownerType}">${uiIcon('download')} 离线缓存</button>`
                  : ''
              }
            </div>
          </div>
        </div>

        ${
          frameModalAdjustOpen
            ? renderFrameAdjustDrawerHtml(ownerType, staged)
            : ''
        }

        <div class="tabs frame-source-tabs" role="tablist" aria-label="头像框来源切换">
          <button type="button" data-action="framesourcetab" data-tab="preset" class="${
            frameGallerySourceTab === 'preset' ? 'active' : ''
          }" data-testid="frame-tab-preset">预设头像框 (${
            AVATAR_FRAME_AUDIT_STATS.uniqueUrls
          })</button>
          <button type="button" data-action="framesourcetab" data-tab="custom" class="${
            frameGallerySourceTab === 'custom' ? 'active' : ''
          }" data-testid="frame-tab-custom">用户上传的头像框 (${customList.length})</button>
        </div>

        <div class="frame-modal-body">
          ${renderFrameModalBodyInnerHtml(ownerType, displayName, staged)}
        </div>

        <div class="frame-modal-footer">
          <button type="button" class="btn secondary frame-modal-btn" data-action="cancelframemodal" data-testid="cancel-frame-modal-btn">取消</button>
          <button type="button" class="btn frame-modal-btn" data-action="applyframemodal" data-testid="apply-frame-modal-btn">${baseOwner ? '应用' : '应用到创建草稿'}</button>
        </div>
      </div>
    </div>`;
  }

  function renderTerminalFrameAssetManagerCard(): string {
    const customList = Array.isArray(data.customFrames) ? data.customFrames : [];
    const hasStaged = Boolean(stagedTerminalFrameBlob && stagedTerminalFramePreviewUrl);
    return `<div class="card frame-asset-manager-card" data-testid="terminal-frame-asset-manager">
      <div class="row between" style="align-items:flex-start;gap:10px">
        <div>
          <h3 style="margin-bottom:4px">头像框素材管理（图库上传与维护）</h3>
          <div class="tiny muted">终端仅负责本地头像框素材的上传预览、入库与清理，<strong>不会直接改动任何角色正在使用的头像框</strong>。若要为角色更换头像框，请前往该角色的「人物编辑页」。</div>
        </div>
        <span class="pill" data-testid="terminal-custom-frame-count">已入库 ${customList.length} 款</span>
      </div>

      <div class="row between" style="margin:12px 0 10px;flex-wrap:wrap;gap:8px">
        <label class="btn small secondary" style="cursor:pointer" data-testid="terminal-stage-frame-label">
          ＋ 选择本地头像框文件预览 (PNG / SVG / GIF / WebP)
          <input type="file" id="terminal-frame-file-input" data-testid="terminal-frame-file-input" accept="image/png,image/svg+xml,image/gif,image/webp,.svg,.gif" hidden>
        </label>
        <span class="tiny muted">预设图库共内置 ${AVATAR_FRAME_AUDIT_STATS.uniqueUrls} 款去重动态 GIF（<code>preset_frame_001..363</code>）</span>
      </div>

      ${
        hasStaged
          ? `<div class="frame-staging-preview-box" data-testid="terminal-frame-staging-box">
              <div class="frame-preview-stage" style="margin:0">
                <div class="frame-preview-avatar-wrap frame-checkerboard">
                  ${avatarView({name:'预',frameLayoutVersion:1},'role','avatar large frame-live-preview',{framePreviewUrl:stagedTerminalFramePreviewUrl})}
                </div>
                <div class="frame-preview-info" style="flex:1">
                  <b>待确认素材预览 · 尚未写入图库</b>
                  <p class="tiny muted">请检查透明通道与动态效果。确认无误后点击「确认加入头像框图库」；点击「取消上传」将直接丢弃，不会写入 IndexedDB。</p>
                  <div class="fieldrow" style="margin:6px 0">
                    <label class="tiny">素材名称</label>
                    <input class="field" id="terminal-staged-frame-name" data-testid="terminal-staged-frame-name" value="${esc(
                      stagedTerminalFrameName
                    )}" maxlength="36" placeholder="输入头像框名称">
                  </div>
                  <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">
                    <button type="button" class="btn small" data-action="confirmterminalframeupload" data-testid="terminal-frame-confirm-btn">${uiIcon('check')} 确认加入头像框图库</button>
                    <button type="button" class="btn small ghost" data-action="cancelterminalframeupload" data-testid="terminal-frame-cancel-btn">${uiIcon('close')} 取消上传</button>
                  </div>
                </div>
              </div>
            </div>`
          : ''
      }

      <div class="section" style="margin-top:12px">已上传的自定义头像框素材 · ${customList.length} 款</div>
      ${
        customList.length
          ? `<div class="frame-grid" data-testid="terminal-custom-frame-grid">
              ${customList
                .map(
                  (cf) => `<div class="frame-cell custom-frame-cell" data-testid="terminal-custom-frame-item-${esc(
                    cf.id
                  )}">
                    <div class="frame-custom-pick" style="cursor:default">
                      <div class="frame-thumb-box frame-checkerboard">
                        <span class="frame-thumb-base">样</span>
                        ${
                          cf.mediaId
                            ? `<img class="frame-thumb-img" data-media-id="${esc(
                                cf.mediaId
                              )}" alt="${esc(cf.name)}">`
                            : `<img class="frame-thumb-img" src="${esc(
                                cf.dataUrl || ''
                              )}" alt="${esc(cf.name)}">`
                        }
                      </div>
                      <span class="frame-cell-label">${esc(cf.name)}</span>
                    </div>
                    <button type="button" class="frame-custom-del" title="从图库删除该素材" data-action="deletecustomframe" data-custom-id="${esc(
                      cf.id
                    )}" data-testid="terminal-delete-custom-frame-${esc(cf.id)}">×</button>
                  </div>`
                )
                .join('')}
            </div>`
          : `<div class="sub" style="padding:10px 0">图库中暂无用户上传的自定义头像框素材。</div>`
      }
    </div>`;
  }

  const role = (): RoleData | undefined =>
    data.roles.find((r) => r.id === data.selected);

  const ongoing = (r?: RoleData | null): boolean => Boolean(r?.scene || r?.play);
  const isFocused = (r?: RoleData | null): boolean =>
    Boolean(r?.chatTiming?.focused);
  const pendingFor = (r?: RoleData | null): number =>
    (r?.pendingReplies || []).length;
  const activeFocus = (): ActiveFocusSession | null => data.focus?.active || null;

  function isRoleInActiveFocus(r: RoleData, f = activeFocus()): boolean {
    if (!f) return false;
    if(f.studyRoom)return studyActiveIds(f).includes(r.id);
    if (Array.isArray(f.participantRoleIds)) {
      return f.participantRoleIds.includes(r.id);
    }
    return Boolean(f.companion && f.ownerId === r.id);
  }

  function activeWorldZone(){return validWorldZone(data.worldTimeZone)?data.worldTimeZone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}
  function roleDate(at:number){return worldDate(at,activeWorldZone());}
  function roleTime(at:number){return roleDate(at)+' '+worldHour(at,activeWorldZone());}
  function activity(r: RoleData, t: number) {
    const raw = routine(r, t),a=raw.label==='当前活动未确认'?{...raw,label:'还没有新的生活记录',where:'',doing:'等待生活更新'}:raw;
    if(roleFrozen(r,t))return {...a,label:'角色休眠中',where:'',doing:'已暂停角色生活推进'};
    if(awaitingNainOpening(r))return {...a,label:'等待首条消息',where:r.place,doing:'尚未开始正式互动'};
    const f = activeFocus();
    if (
      f &&
      isRoleInActiveFocus(r, f) &&
      (f.status === 'running' || f.status === 'paused')
    ) {
      const pState = (f.participants || []).find((p) => p.roleId === r.id);
      return {
        ...a,
        doing:
          f.status === 'paused'
            ? '共同专注暂时暂停，稍作休息'
            : pState?.statusText || '和你各自在自己的地方专注，暂时少看手机',
        label: f.status === 'paused' ? '共同专注暂停' : '共同专注',
      };
    }
    return a;
  }

  function focusElapsed(f: ActiveFocusSession): number {
    return computeFocusElapsedMs(f, Date.now());
  }

  const focusRemaining = (f: ActiveFocusSession): number =>
    computeFocusRemainingMs(f, Date.now());

  function chatAvailability(r: RoleData, t = now()) {
    const af = activeFocus();
    if (af && isRoleInActiveFocus(r, af) && af.status === 'running') {
      return {
        type: 'later' as const,
        dueAt: now() + focusRemaining(af),
        reason: '我们不是说好先专心做自己的事吗？等这一轮结束再聊。',
      };
    }
    if (r.scene || r.play) return {
      type: 'later' as const,
      dueAt: t + 3600000,
      reason: '当前场景还没有结束。',
    };
    return {
      type: 'accepted' as const,
      dueAt: null,
      reason: '我现在有空。来，认真聊一会儿。',
    };
  }

  const saveError = ():string => {
    switch(saveSession.error){
      case 'uncertain':return '存档写入结果不确定，请刷新核对。新旧附件均保留。';
      case 'changed':return '此页面的存档版本已过期，未覆盖。请先复制未保存内容，再重新读取。';
      case 'read-only':return '当前页面只有读取权限。请保留草稿。若有其他 Elsewhere 标签页，请关闭后重新读取；若浏览器无法安全协调写入，则继续只读。';
      case 'unavailable':return '无法读取当前存档，未写入。请刷新后继续。';
      default:return '存档未保存，原记录保留。';
    }
  };
  function refreshSaveAccess():void{
    const notice=$<HTMLElement>('[data-world-save-notice]');
    if(!notice)return;
    const current=saveSession.current();
    notice.hidden=current;
    if(!current)notice.querySelector('span')!.textContent=saveError();
  }
  function postModel(task:ModelDiagnosticTask,url:string,options:Omit<RequestInit,'body'>&{body:Record<string,unknown>},onDispatch?:()=>void,owner?:{role?:RoleData;taskId?:string;presetTrace?:unknown}):Promise<Response>{
    if(!saveSession.current())return Promise.reject(new Error('请求尚未发送。'+saveError()));
    const rules=worldRuleInstruction(data,task),messages=options.body.messages;
    const request=rules&&Array.isArray(messages)?{...options.body,messages:withTimeline(messages,rules)}:options.body;
    const body=JSON.stringify(request);
    onDispatch?.();
    return modelDiagnostics.fetch(task,request,options.signal,()=>fetch(url,{...options,body}),{endpoint:url,headers:options.headers,roleId:owner?.role?.id,roleName:owner?.role?.name,profileId:data.portfolio?.activeId||'legacy',profileName:data.user.name,taskId:owner?.taskId,presetTrace:owner?.presetTrace});
  }
  async function readModelBeforeDeadline<T>(read:(signal:AbortSignal)=>Promise<T>,parent?:AbortSignal,keepOnBFCache=false,timeoutMs=90_000):Promise<T>{
    if(modelPageHidden)throw new DOMException('页面已离开，未发送请求','AbortError');
    const request=startRequestDeadline(read,parent,timeoutMs);
    activeModelReads.set(request,keepOnBFCache);
    try{return await request.result;}
    finally{activeModelReads.delete(request);}
  }
  function checkWriteAccess():boolean{
    if(saveSession.current())return true;
    notify(saveError());refreshSaveAccess();
    return false;
  }
  const save = (world=data): boolean => {
    const originalId=world.draftWorldId,originalZone=world.worldTimeZone,memories=world.roles.map(r=>[r,r.memory] as const);
    let assigned=false,confirmed=false;
    try {
      if(!draftNamespace(world)&&saveSession.hasWriter()){
        const candidate=draftWorldCandidates.get(world)||crypto.getRandomValues(new Uint32Array(4))
          .reduce((id,part)=>id+part.toString(16).padStart(8,'0'),'');
        draftWorldCandidates.set(world,candidate);
        world.draftWorldId=candidate;
        assigned=true;
      }
      if(!validWorldZone(world.worldTimeZone)&&saveSession.hasWriter())world.worldTimeZone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
      for(const r of world.roles)syncRoleMemory(r,now());
      if(!saveSession.write(JSON.stringify(world))){notify(saveError());refreshSaveAccess();return false;}
      confirmed=true;
      if(assigned&&world===data){
        for(const [scope,value] of draftMemory)storeDraft(scope,value);
      }
      return true;
    } catch {
      notify('存档无法序列化，未写入。');
      return false;
    } finally {
      if(!confirmed){
        for(const [r,memory]of memories)r.memory=memory;
        world.worldTimeZone=originalZone;
      }
      if(assigned&&!confirmed){
        if(originalId===undefined)delete world.draftWorldId;
        else world.draftWorldId=originalId;
      }
    }
  };
  function saveLogged(type:string,detail:string,extra?:Record<string,unknown>):boolean{
    const logs=data.logs;
    data.logs=[...(logs||[])];
    syslog(type,detail,extra);
    if(save())return true;
    data.logs=logs;
    return false;
  }
  function restoreFields<T extends object>(value:T,snapshot:T):void{
    for(const key of Object.keys(value))if(!Object.hasOwn(snapshot,key))Reflect.deleteProperty(value,key);
    Object.assign(value,snapshot);
  }

  const notify = (msg: string): void => {
    if (typeof document.createElement !== 'function') return;
    document.querySelector('.toast')?.remove();
    const host = $('.phone');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    host.append(el);
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 3200);
  };
  function offerUnstoredReply(text:string):void{
    const dialog=document.createElement('dialog');
    dialog.className='preset-dialog';
    dialog.innerHTML='<form method="dialog" class="preset-dialog-body"><h2>回复已返回，保存未确认</h2><p>可以先复制这次的回复，再重新读取存档核对。应用不会因保存失败自动重发这条请求。</p><textarea class="field" aria-label="可复制的未确认回复" readonly rows="5"></textarea><button class="btn">关闭</button></form>';
    dialog.querySelector('textarea')!.value=text;
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
  }

  function offerDiaryResult(text:string,reason:string,retry?:()=>void):void{
    document.querySelector<HTMLDialogElement>('.diary-result-dialog[open]')?.close();
    const dialog=document.createElement('dialog');
    dialog.className='preset-dialog diary-result-dialog';
    dialog.setAttribute('aria-labelledby','diary-result-heading');
    dialog.innerHTML='<form method="dialog" class="preset-dialog-body"><h2 id="diary-result-heading">日记正文已生成，尚未归档</h2><p class="preset-dialog-lead"></p><textarea class="field" aria-label="可复制的未确认回复" readonly></textarea><div class="diary-task-actions"><button type="button" class="btn small secondary" data-select>全选</button><button type="button" class="btn small secondary" data-copy>复制全文</button><button type="button" class="btn small" data-save>保存已有结果</button><button class="btn small ghost" autofocus>关闭</button></div></form>';
    dialog.querySelector('p')!.textContent=reason;
    const field=dialog.querySelector('textarea')!;
    field.value=text;
    const select=()=>{field.focus();field.select();field.setSelectionRange(0,field.value.length);};
    dialog.querySelector<HTMLButtonElement>('[data-select]')!.onclick=select;
    dialog.querySelector<HTMLButtonElement>('[data-copy]')!.onclick=async()=>{
      try{await navigator.clipboard.writeText(text);notify('已复制日记全文');}
      catch{select();notify('已全选正文，请使用系统的复制操作');}
    };
    const saveResult=dialog.querySelector<HTMLButtonElement>('[data-save]')!;
    saveResult.hidden=!retry;
    saveResult.onclick=()=>{dialog.close();retry?.();};
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog);
    dialog.showModal();
  }

  const entry = (
    r: RoleData,
    kind: EventRecord['kind'],
    title: string,
    detail: string,
    at = now(),
    extra: Partial<EventRecord> = {}
  ): EventRecord => {
    const e: EventRecord = {
      id: uid(),
      kind,
      title,
      detail,
      at,
      status: 'active',
      ...extra,
    };
    r.events.push(e);
    return e;
  };

  function eMemory(
    r: RoleData,
    text: string,
    speaker: 'me' | 'char',
    kind: EventRecord['kind'] = 'chat',
    at = now(),
    messageId?: string
  ): EventRecord {
    return entry(
      r,
      kind,
      speaker === 'me' ? '你说过' : `${r.name}说过`,
      text,
      at,
      { speaker, messageId, knownBy: ['user', r.id],...(messageId?{sourceRevision:r.chats.find(m=>m.id===messageId)?.revisionCount||0}:{}) }
    );
  }

  function requestChatFocus(r:RoleData):void {
    const before=r.chatTiming?structuredClone(r.chatTiming):undefined;
    setChatFocused(r,!isFocused(r));
    if(!save()){r.chatTiming=before;return;}
    render(false);pumpChatSchedules();
  }

  function chatDelay(r:RoleData,quietAt:number):number {
    const availability=chatAvailability(r,quietAt);
    if(availability.dueAt)return Math.max(1000,availability.dueAt-quietAt);
    return Math.max(0,paceDelay(r,quietAt,Math.min(now(),quietAt)).dueAt-quietAt);
  }

  const novelTasks=createNovelTasks();
  type NovelProgress={id:string;phase:NovelPhase;state:'not-sent'|'unknown'|'returned'|'archived';warning?:boolean;code?:NonNullable<SceneData['novelAttempt']>['code'];presetIssue?:NonNullable<SceneData['novelAttempt']>['presetIssue'];httpStatus?:number;finishReason?:string;startedAt:number;elapsedMs?:number;text?:string;retryValid?:()=>boolean;offerError?:boolean};
  const novelProgress=new WeakMap<SceneData|PlayData,NovelProgress>();
  let novelDialog:{element:HTMLDialogElement;valid:()=>boolean}|undefined;
  function novelAttemptId(p:SceneData|PlayData):string{return novelProgress.get(p)?.id||p.novelAttempt?.id||'legacy:'+p.id;}
  function novelRetrySource(r:RoleData,p:SceneData|PlayData){
    if(view!=='novel'||role()!==r||busy||novelTasks.has(r.id)||p.endedAt||data.settings.mode!=='api'||!token.trim()||!canUseRealModel(data.settings)||!saveSession.current())return;
    if(novelViewKind==='play'?r.play!==p||r.play.paused:r.scene!==p)return;
    const progress=novelProgress.get(p),attempt=p.novelAttempt;
    if((progress?.code||attempt?.code)==='stale'||progress?.retryValid&&!progress.retryValid())return;
    const original=attempt?.inputId&&getActiveMessages(p.messages).find(m=>m.id===attempt.inputId);
    if(attempt?.inputId&&(!original||original.editedAt&&original.editedAt>attempt.at))return;
    if(attempt?.regenerateId){
      const plan=prepareNovelRegeneration(r,novelViewKind,attempt.regenerateId);
      if(!plan)return;
      return getActiveMessages(p.messages).find(m=>m.id===plan.sourceId&&m.speaker==='me');
    }
    const latest=(novelViewKind==='play'?getActiveMessages(p.messages):encounterHistory(r,p.messages)).at(-1);
    if(novelViewKind==='scene'&&r.scene===p&&needsFirstOpening(r.scene,now())&&!attempt?.inputId&&attempt?.state!=='archived')return {text:''};
    if(latest?.speaker!=='me'||attempt?.state==='archived'||attempt?.inputId&&attempt.inputId!==latest.id||attempt&&latest.editedAt&&latest.editedAt>attempt.at)return;
    if(novelViewKind==='scene'&&r.scene?.opening&&r.scene.opening.status!=='archived'&&!openingSourcesValid(r,r.scene))return;
    return latest;
  }
  function novelStatusHtml(r:RoleData,p:SceneData|PlayData):string{
    const progress=novelProgress.get(p),active=!!progress&&novelTasks.has(r.id,progress.id),attempt=p.novelAttempt;
    const archived=attempt?.state==='archived'&&(!progress||progress.phase==='archived');
    const opening=novelViewKind==='scene'?r.scene?.opening:undefined;
    const failed=!active&&!archived&&Boolean(progress||attempt||opening&&opening.status!=='archived'||novelRetrySource(r,p));
    const attributes=`data-novel-feedback data-novel-status="${active?progress?.phase||'preparing':archived?'archived':failed?'failed':'idle'}" data-novel-state="${progress?.state||attempt?.state||'not-sent'}" ${opening&&opening.status!=='archived'?`data-scene-opening="${esc(opening.status)}"`:''}`;
    return `<div class="novel-feedback" ${attributes} ${!failed&&!(archived&&attempt?.warning)?'hidden':''}>${failed?`<button type="button" class="novel-error-marker" data-action="novel-details" data-role-id="${esc(r.id)}" data-stage-id="${esc(p.id)}" data-attempt-id="${esc(novelAttemptId(p))}">${uiIcon('warning')} ${progress?.code==='cancelled'||attempt?.code==='cancelled'?'本次等待已停止':!progress&&!attempt&&opening?.status==='unsent'?'首次回复待生成':'生成未完成'} · 查看详情</button>`:archived&&attempt?.warning?'<span role="status">正文已保存 · 部分辅助信息未采用</span>':''}</div>`;
  }
  function refreshNovelControls():void{
    if(novelDialog&&!novelDialog.valid())novelDialog.element.close();
    const r=role(),p=r&&(novelViewKind==='play'?r.play:r.scene),form=$<HTMLFormElement>('#novel-form');
    if(view!=='novel'||!r||!p||!form||form.dataset.roleId!==r.id||form.dataset.stageId!==p.id)return;
    const progress=novelProgress.get(p),active=!!progress&&novelTasks.has(r.id,progress.id),control=novelControl(active,progress?.phase),button=form.querySelector<HTMLButtonElement>('[data-novel-control]');
    form.setAttribute('aria-busy',String(active));
    if(button){
      button.type=control.stop?'button':'submit';button.disabled=control.disabled||!active&&(busy||!!(novelViewKind==='scene'&&r.scene?.opening&&r.scene.opening.status!=='archived'));
      button.setAttribute('aria-label',control.label);button.title=control.label;button.dataset.state=active?progress?.phase||'preparing':'idle';
      button.dataset.roleId=r.id;button.dataset.stageId=p.id;button.dataset.attemptId=novelAttemptId(p);
      if(control.stop)button.dataset.action='cancel-novel';else delete button.dataset.action;
      const icon=uiIcon(control.icon);if(button.innerHTML!==icon)button.innerHTML=icon;
    }
    const feedback=form.previousElementSibling;
    if(feedback?.hasAttribute('data-novel-feedback')){
      const template=document.createElement('template');template.innerHTML=novelStatusHtml(r,p);
      if(!feedback.isEqualNode(template.content.firstElementChild))feedback.replaceWith(template.content);
    }
    if(!active&&!busy&&progress?.offerError){progress.offerError=false;if(!document.querySelector('dialog[open]'))openNovelFailure(r,p);}
  }
  function openNovelFailure(r:RoleData,p:SceneData|PlayData):void{
    if(novelDialog?.element.open||view!=='novel'||role()!==r||novelTasks.has(r.id))return;
    const world=data,kind=novelViewKind,id=novelAttemptId(p),progress=novelProgress.get(p),attempt=progress||p.novelAttempt;
    const valid=()=>data===world&&view==='novel'&&role()===r&&novelViewKind===kind&&(kind==='play'?r.play:r.scene)===p&&novelAttemptId(p)===id&&!p.endedAt;
    if(!valid())return;
    const details=novelFailureDetails(attempt||{state:kind==='scene'&&r.scene?.opening?.status==='unknown'?'unknown':'not-sent'});
    if(!attempt&&kind==='scene'&&r.scene?.opening?.status==='unsent'){details.description='场景已保存，首次请求尚未发送。';details.code='NOVEL_NOT_SENT';}
    const source=p.novelAttempt?.inputId&&(kind==='scene'?encounterHistory(r,p.messages):getActiveMessages(p.messages)).find(m=>m.id===p.novelAttempt!.inputId);
    if(progress?.retryValid&&!progress.retryValid()||p.novelAttempt?.inputId&&(!source||source.editedAt&&source.editedAt>p.novelAttempt.at)||kind==='scene'&&r.scene?.opening&&r.scene.opening.status!=='archived'&&!openingSourcesValid(r,r.scene)){
      Object.assign(details,novelFailureDetails({state:attempt?.state||'unknown',code:'stale'}));
    }
    const dialog=document.createElement('dialog'),focus=document.activeElement;
    dialog.className='preset-dialog novel-failure-dialog';dialog.setAttribute('aria-labelledby','novel-failure-title');
    dialog.innerHTML=`<div class="preset-dialog-body"><h2 id="novel-failure-title">本次生成未完成</h2><p>${esc(details.description)}</p>${details.detail?`<p>${esc(details.detail)}</p>`:''}<p class="novel-recovery-help">${esc(details.recovery)}</p><small class="novel-error-code">${esc(details.code)}</small>${progress?.text?'<button type="button" class="btn secondary" data-novel-recovery="copy" data-action="copy-novel-reply">查看／复制已有正文</button>':''}${attempt?.code==='preset'||attempt?.presetIssue?'<button type="button" class="btn secondary" data-novel-recovery="preset">检查当前角色预设</button>':''}<div class="novel-failure-actions"><button type="button" class="btn secondary" data-novel-recovery="close" autofocus>取消本次</button><button type="button" class="btn" data-novel-recovery="retry" data-action="retry-novel" ${novelRetrySource(r,p)?'':'disabled'}>重新调用</button></div></div>`;
    dialog.addEventListener('click',event=>{
      const action=event.target instanceof Element?event.target.closest<HTMLElement>('[data-novel-recovery]')?.dataset.novelRecovery:undefined;
      if(action==='close'){dialog.close();return;}
      if(!valid()){dialog.close();return;}
      if(action==='copy'&&progress?.text){dialog.close();offerUnstoredReply(progress.text);}
      if(action==='preset'){dialog.close();if(!busy)go('presets');}
      if(action==='retry')retryNovel(r,p,kind,id,()=>dialog.close());
    });
    dialog.addEventListener('close',()=>{
      if(novelDialog?.element===dialog)novelDialog=undefined;
      dialog.remove();
      if(valid()&&!document.querySelector('dialog[open]')){
        if(focus instanceof HTMLElement&&focus!==document.body&&focus.isConnected&&focus.closest('#novel-form,[data-action=novel-details]'))focus.focus({preventScroll:true});
        else $<HTMLButtonElement>('[data-action=novel-details]')?.focus({preventScroll:true});
      }
    },{once:true});
    novelDialog={element:dialog,valid};document.body.append(dialog);dialog.showModal();
  }
  function retryNovel(r:RoleData,p:SceneData|PlayData,kind:NovelKind,id:string,close:()=>void):void{
    const latest=novelRetrySource(r,p);
    if(!latest||novelViewKind!==kind||novelAttemptId(p)!==id||!checkWriteAccess())return;
    const confirmed=p.novelAttempt?confirmNovelRetry(p):kind==='scene'&&r.scene?.opening?.status==='unsent'||window.confirm('旧记录无法确认上次请求是否已发送，重试可能再次计费。确定继续？');
    if(!confirmed)return;
    // Confirmation may let another tab change the save; check ownership again before dispatch.
    if(!novelRetrySource(r,p)||!saveSession.current()||novelAttemptId(p)!==id)return;
    close();
    if(kind==='scene'&&r.scene?.opening&&r.scene.opening.status!=='archived'){void runMeetingOpening(r,r.scene);render(false);return;}
    busy=true;render(false);
    void generateNovelReply(r,kind,latest.text,p.novelAttempt?.regenerateId).catch(error=>notify(error instanceof Error?error.message:'本次生成未完成')).finally(()=>{busy=novelTasks.has(data.selected||'');if(view==='novel'&&role()===r)render(false);});
  }
  function confirmNovelRetry(p:SceneData|PlayData):boolean{
    return !p.novelAttempt||p.novelAttempt.state==='archived'||p.novelAttempt.state==='not-sent'||window.confirm('上次请求可能已被服务商处理，重试或重新生成可能再次计费。确定继续？');
  }

  const applyingSceneReplies=new Set<string>();
  async function applySavedSceneReply(r:RoleData,item:ChatMessage):Promise<void> {
    const ticket=item.sceneReply;if(!ticket||applyingSceneReplies.has(ticket.requestId))return;
    if(ticket.sceneId===null&&r.pendingReplies?.some(job=>job.replyTurnId===item.replyTurnId))return;
    traceStorage('scene-ticket-found',{pending:r.pendingReplies?.length||0,hasScene:!!r.scene});
    applyingSceneReplies.add(ticket.requestId);
    let retryable=false;
    const messages=ticket.sceneId===null?r.chats:r.scene?.id===ticket.sceneId?r.scene.messages:[];
    const replies=item.replyTurnId?messages.filter(m=>m.replyTurnId===item.replyTurnId):messages.filter(m=>m===item);
    try{
      traceStorage('scene-validation-started');
      if(!data.roles.includes(r)||ticket.sceneId===null&&(r.chatTiming?.pending.length||r.chatTiming?.inFlight)||!await sceneReplyMatches(r,data.user,ticket,replies))throw new Error('场景事件来源已变化');
      if(item.sceneReply!==ticket) return;
      delete item.sceneReply;
      const parsed=ticket.payload?resolveSceneReply(r,data.user,ticket,replies,now()):null;
      const decision=parsed?.action==='arrive'||ticket.sceneId===null&&parsed?.action!=='plan'?null:parsed;
      if(!decision){if(!save())throw new Error('状态确认保存失败');return;}
      retryable=true;
      traceStorage('scene-save-started');
      const result=commitSceneDecision(r,decision,now(),uid(),save,{requestId:ticket.requestId,replyIds:replies.map(m=>m.id),contextIds:ticket.contextIds});
      traceStorage('scene-save-confirmed',{hasScene:!!r.scene,result});
      if(result==='left'){
        if(!archiveScene(r))throw new Error('见面归档未完成');
        if(role()===r&&view==='novel'&&novelViewKind==='scene')go('chat');
      }else if(result==='none'&&!save())throw new Error('状态确认保存失败');
      if(result!=='none')syslog('scene-state','同次生成的场景事件已保存',{roleId:r.id,action:decision.action,source:ticket.sceneId||r.scene?.id});
      if(role()===r&&(view==='home'||view==='novel'&&novelViewKind==='scene'))render(false);
    }catch{
      traceStorage('scene-apply-failed',{reason:retryable?'save-failed':'source-invalid'});
      if(retryable)item.sceneReply=ticket;else delete item.sceneReply;
      syslog('scene-state','场景事件未采用；正文及已有状态保留，不追加模型请求',{roleId:r.id,requestId:ticket.requestId,code:retryable?'scene-state-save-failed':'scene-event-stale-or-invalid'});save();
    }finally{applyingSceneReplies.delete(ticket.requestId);}
  }
  function resumeLocalSceneReplies(r:RoleData):void {
    if(!saveSession.current()||roleFrozen(r))return;
    for(const item of [...r.chats,...(r.scene?.messages||[])])if(item.sceneReply)void applySavedSceneReply(r,item);
  }
  type RequestPromptOptions=NativePromptOptions&{preset:NativePreset;presetId:string};
  const promptTraces=new Map<string,ReturnType<typeof promptStructure>&{profileRevision:number;requestedPresetId:string;actualPresetId:string;profileOwnerRoleId:string;profileSource:string;actualPresetHash:string;profileBaseHash:string;preset_entries?:{id:string;name:string;role:string;enabled:boolean;chars:number}[];sentAt?:number;voice?:ReturnType<typeof chatVoiceSummary>}>();
  const chatVoiceDialog=createChatVoiceDialog({role,load:id=>loadRequestPreset('chat',id),save,trace:id=>{const t=promptTraces.get(id);return t?.mode==='chat'&&t.sentAt?t:undefined;}});
  function includeScenePromptTrace(r:RoleData):void {
    const trace=promptTraces.get(r.id);
    if(trace)trace.messages=[{order:1,role:'system',source:'同次场景事件控制'},...trace.messages.map(m=>({...m,order:m.order+1}))];
  }
  async function promptRecovery(error:ConversationCompileError):Promise<'retry'|'cancel'>{
    return new Promise(resolve=>{
      const dialog=document.createElement('dialog');dialog.className='preset-dialog';
      const problems=error.compilation.diagnostics.filter(d=>d.severity==='error');
      dialog.innerHTML=`<div class="preset-dialog-body"><h2>这次请求尚未发送</h2><p>配置和已发送消息均已保留。请检查下列条目；不会自动换用其他预设。</p><ul>${problems.map(d=>`<li>${esc(d.sourceId||'配置')} · ${esc(d.code)}：${esc(d.message)}</li>`).join('')}</ul><div class="row"><button class="btn" data-prompt-recover="retry">重试</button><button class="btn ghost" data-prompt-recover="cancel">取消</button></div></div>`;
      const finish=(choice:'retry'|'cancel')=>{dialog.close();dialog.remove();resolve(choice);};
      dialog.addEventListener('cancel',e=>{e.preventDefault();finish('cancel');});
      dialog.addEventListener('click',event=>{const action=event.target instanceof Element?event.target.closest<HTMLElement>('[data-prompt-recover]')?.dataset.promptRecover:'';
        if(action==='retry'||action==='cancel')finish(action);
      });document.body.append(dialog);dialog.showModal();
    });
  }
  async function compileRequest(r:RoleData,kind:'chat'|'scene'|'play'|'intermission',build:(options:RequestPromptOptions)=>ConversationCompilation,valid:()=>boolean,scoped?:{signal:AbortSignal;stage?:(phase:NovelPhase)=>void}){
    if(roleFrozen(r))throw Error('角色休眠中，请先解除冻结');
    if(kind==='scene'&&remoteOnly(r))throw Error('当前仅限线上互动');
    while(true){
      const mode=kind==='scene'?'meeting':kind==='play'?'theatre':kind;
      scoped?.stage?.('preparing');
      const snapshot=scoped?await readModelBeforeDeadline(signal=>loadRequestPreset(mode,r.id,signal),scoped.signal,false,30_000):await loadRequestPreset(mode,r.id);
      scoped?.stage?.('compiling');
      if(roleFrozen(r)||!valid())throw new Error('请求来源已变化，未发送');
      try{
        const compileStarted=performance.now();
        const compilation=build({profile:snapshot.profile,preset:snapshot.preset,presetId:snapshot.actualPresetId,elsewherePreset:snapshot.elsewherePreset});
        const injectedPreset=kind==='chat'&&compilation.messages.some(m=>m.sourceId.startsWith('preset:'))?(data.phoneTextPreset??dogtopia('chat')):snapshot.elsewherePreset;
        if(scoped?.stage)syslog('novel-lifecycle','预设编译完成',{roleId:null,mode:kind,compileMs:Math.round(performance.now()-compileStarted),promptMessages:compilation.messages.length,estimatedInputTokens:estimateTextTokens(compilation.messages.map(m=>m.content).join('\n')),requestedCharacters:snapshot.profile.length.max,presetId:snapshot.actualPresetId});
        promptTraces.set(r.id,{...promptStructure(compilation),profileRevision:snapshot.revision,requestedPresetId:snapshot.requestedPresetId,actualPresetId:snapshot.actualPresetId,profileOwnerRoleId:snapshot.roleId,profileSource:snapshot.configSource,actualPresetHash:snapshot.presetHash,profileBaseHash:snapshot.profileBaseHash,preset_entries:injectedPreset?.entries.map(({id,name,role,enabled,content})=>({id,name,role,enabled,chars:content.length})),...(kind==='chat'?{voice:chatVoiceSummary(describeChatVoice(snapshot.profile,r))}:{})});
        const messages=requestMessages(compilation);
        if(roleFrozen(r)||!valid())throw new Error('请求来源已变化，未发送');
        return messages;
      }catch(error){
        if(scoped||!(error instanceof ConversationCompileError))throw error;
        const action=await promptRecovery(error);if(action==='cancel')throw new Error('Prompt 编译未完成，请在预设 App 检查配置；原消息保留');
      }
    }
  }

  async function requestPhoneReply(r:RoleData,messages:{role:string;content:string}[],signal:AbortSignal,task:'chat'|'first-message'|'proactive'='chat',onDispatch?:()=>void,extra=0,photoSources:ChatMessage[]=[],sourceValid:()=>boolean=()=>true,contextAt=now()):Promise<string> {
      const settings={...data.settings};
      const remote=remoteContext(r,contextAt);
      const stickerRule=stickerPrompt(data)+bilingualChatContract+(remote?'\n'+remote:''),system=messages.findIndex(m=>m.role==='system');
      messages=system<0?[{role:'system',content:stickerRule},...messages]:messages.map((m,i)=>i===system?{...m,content:m.content+stickerRule}:m);
      const world=data,connection=apiConnectionVersion,credential=token;
      const revision=freezeRevision(r),remoteRevision=r.remote?.revision;
      const valid=()=>data===world&&world.roles.includes(r)&&r.remote?.revision===remoteRevision&&freezeRequestCurrent(r,revision)&&!signal.aborted&&sourceValid()&&apiConnectionVersion===connection&&saveSession.current()&&!modelPageHidden;
      const wire=await resolvePhotoInputs(messages,r,photoSources,async id=>blobPhotoData(await mediaGet(id)),valid);
      if(!valid())throw Error('请求来源已改变，未发送');
      const pendingResponse=postModel(task,settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{
        method:'POST',signal,
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},
        body:{model:settings.model,messages:wire,stream:false,temperature:+settings.temperature,...(extra?increaseLimit(settings,'chat',extra):completionLimit(settings,task==='proactive'?'chat':task))},
      },onDispatch,{role:r,taskId:r.chatTiming?.inFlight?.id,presetTrace:promptTraces.get(r.id)});
      const trace=promptTraces.get(r.id);if(trace?.mode==='chat')trace.sentAt=now();
      chatTyping.add(r.id);
      if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
      const reply=parseChatResponse(await readObservedChatBody(await pendingResponse),Boolean(extra));
      if(!valid())throw Error('请求来源已改变，回复未归档');return reply;
  }

  async function runChatBatch(r:RoleData,batch:ChatBatch):Promise<void> {
    let dispatched=false,responseReceived=false;const pageEpoch=modelPageEpoch,replyAt=scheduledChatReplyAt(batch,now());
    const controller=new AbortController();activeChatRequests.set(r.id,controller);
    try{
      const compiled:{value?:ConversationCompilation}={};
      const messages=await compileRequest(r,'chat',options=>{const result=compileChatBatchPrompt(data,r,batch,replyAt,options);compiled.value=result;return result;},()=>data.roles.includes(r)&&chatBatchValid(r,batch),batch.reopenRetried?{signal:controller.signal}:undefined);
      const imprints=prepareImprints(data,r,batch.sources.filter(m=>!m.kind||m.kind==='chat').map(m=>m.text).join(' '),replyAt,batch.id);
      let prepared:Awaited<ReturnType<typeof prepareSceneReply>>|undefined;
      if(!imprints.instruction&&!r.scene&&!r.play&&compiled.value){const at=replyAt,context=buildNativeContext(data,r,'chat','',{nowTs:at,currentInputs:batch.sources});prepared=await prepareSceneReply(r,data.user,createSceneObservation(r,context),compiled.value,{requestId:batch.id,now:at,inputIds:batch.sources.map(m=>m.id)});}
      if(!data.roles.includes(r)||!chatBatchValid(r,batch))return;
      if(prepared)includeScenePromptTrace(r);
      const usedIds=new Set(compiled.value?.messages.flatMap(m=>m.sourceIds||[])||[]);
      const freezeText=freezePrompt(r),freezeContext=freezeText?{revision:freezeRevision(r),scheduleId:r.freeze?.schedule?.id,reconnect:!!r.freeze?.reconnect&&!r.freeze.reconnect.explanation}:undefined;
      const initial=prepared?.messages||messages;
      const contextual=freezeText?[{role:'system',content:freezeText},...initial]:initial;
      const personal=preparePersonalReply(r,contextual,replyAt,batch.id,'',r.chats.filter(m=>usedIds.has(m.id)),'chat',true);
      // Impressions use their own private channel, never co-author factual life/scene sidecars.
      const timeline=imprints.instruction?undefined:prepareTimeline(data,r,replyAt,batch.id,'chat',undefined,Infinity,false);
      const wire=withTimeline(imprints.instruction?contextual:withTimeline(personal.messages,timeline?.instruction),imprints.instruction);
      const raw=await readModelBeforeDeadline(signal=>requestPhoneReply(r,wire,signal,'chat',()=>{dispatched=true;},timeline?.extra,batch.sources,()=>chatBatchValid(r,batch),replyAt),controller.signal);
      responseReceived=true;
      const privateReply=splitTimelineReply(raw),receivedImprints=imprintReply(imprints,privateReply.payload);
      const extracted=splitSceneReply(privateReply.text),text=extracted.text;
      if(!data.roles.includes(r)||!chatBatchValid(r,batch)){
        if(r.chatTiming?.inFlight?.id===batch.id){reviseChatTiming(r,now());save();}
        return;
      }
      const bubbles=splitPhoneBubbles(text,r);
      if(!bubbles.length)throw new Error('回复中没有有效的手机消息');
      const timingBefore=structuredClone(r.chatTiming),outboxBefore=r.pendingReplies;
      if(!completeChatBatch(r,batch))return;
      const turnId=makeUid('turn'),base=now();
      r.pendingReplies=[...(r.pendingReplies||[]),...bubbles.map((bubble,i)=>({id:uid(),replyTo:batch.sources.at(-1)!.id,replyTurnId:turnId,bubbles:[bubble.original],translationsZh:[bubble.zh],dueAt:base+i*240,replyAt:Math.min(base,replyAt+i*240),sources:batch.sources,chatBatchId:batch.id,...(i===bubbles.length-1&&receivedImprints?{imprintReply:receivedImprints}:{}),...(i===bubbles.length-1&&freezeContext?{freezeContext}:{}),...(i===bubbles.length-1&&privateReply.payload&&!imprints.instruction?{personalReply:{ticket:personal.ticket,payload:privateReply.payload}}:{}),...(timeline&&privateReply.payload&&!imprints.instruction&&i===bubbles.length-1?{timelineReply:{ticket:timeline.ticket,payload:privateReply.payload,publicText:bubbles.map(row=>bilingualFields(data,row).text).join('\n')}}:{}),...(prepared&&extracted.payload&&!imprints.instruction&&i===bubbles.length-1?{sceneReply:{...prepared.ticket,payload:extracted.payload}}:{})}))];
      if(!save()){r.chatTiming=timingBefore;r.pendingReplies=outboxBefore;offerUnstoredReply(bilingualRecovery(bubbles));throw new Error('回复已返回，保存未确认；重新发送可能再次计费');}
      deliverPending(r);
    }catch(error){
      if(data.roles.includes(r)&&r.chatTiming?.inFlight?.id===batch.id){
        const recover=!responseReceived&&chatBatchValid(r,batch)
          ?error instanceof DOMException&&error.name==='AbortError'&&pageEpoch!==modelPageEpoch?{}:phoneReopenRecovery(error,dispatched,now())
          :undefined;
        const reason=(error instanceof Error&&error.name!=='AbortError'?error.message:'回复请求已中断，请重试')
          +(recover&&dispatched?' 原消息已保存，重试可能再次计费。':'');
        failChatBatch(r,batch,reason,recover);save();
      }
    }finally{
      if(activeChatRequests.get(r.id)===controller){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}
      if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
    }
  }


  /** Save a detached candidate first. Stale operations keep the old object and cannot commit to the new role. */
  function commitRoleFreeze(owner:RoleData,at:number,frozen:boolean,refresh=true):boolean{
    if(!saveSession.current()||!data.roles.includes(owner))return false;
    const next=structuredClone(owner),index=data.roles.indexOf(owner),oldFocus=data.focus;
    if(frozen){
      if(!enterFreeze(next,at))return false;
      try{
        if(next.scene){const cutoff=Math.max(at,next.scene.startedAt,...next.scene.messages.map(m=>m.at));archiveMeeting(next,cutoff,()=>true);}
        if(next.play){const p=next.play;p.endedAt=Math.max(at,p.startedAt,...p.messages.map(m=>m.at),...(p.intermissionMessages||[]).map(m=>m.at));delete p.intermissionQueue;next.plays.push(p);next.play=null;}
        for(const m of callCardsForFreeze(next))finishCallCard(m,'interrupted',Math.max(at,m.callRecord!.connectedAt??m.callRecord!.startedAt),'角色已休眠');
        for(const p of next.lifePlans||[])for(const step of p.intents){if(step.status==='pending'||step.status==='running'){step.status=step.status==='pending'?'expired':'interrupted';step.reason='角色休眠，未确认完成';}}
        for(const e of next.events){const rec=e.lifeRecord,t=rec?.timeline;if(!rec||!t)continue;if(t.state==='pending')t.state='expired';else if(t.state==='running'){if(at<=t.from)t.state='expired';else{t.state='interrupted';rec.until=Math.min(rec.until,at);}}}
        for(const task of next.lifeTasks||[])if(task.status==='attempted'){task.status='cancelled';task.error='角色休眠，未归档';}
        if(next.firstMessageState?.status==='generating')next.firstMessageState={status:'failed',error:'角色休眠，请解除冻结后手动重试',updatedAt:at};
        for(const task of next.diaryTasks||[])if(task.status==='generating'){task.status='uncertain';task.lastError='角色休眠，旧请求可能已发送';task.updatedAt=at;}
        next.lifeAt=at;
        if(oldFocus?.active&&isRoleInActiveFocus(owner,oldFocus.active)){
          const copy=structuredClone(oldFocus),f=copy.active!;
          if(f.studyRoom){studyPresence(f,owner.id,'left',at,'角色已进入休眠，本次陪伴在此结束。');}
          else {f.participantRoleIds=(f.participantRoleIds||[]).filter(id=>id!==owner.id);
          f.participants=f.participants?.map(p=>p.roleId===owner.id?{...p,accepted:false,statusText:'角色已休眠'}:p);}
          const remaining=f.studyRoom?studyActiveIds(f):(f.participantRoleIds||[]);
          if(f.ownerId===owner.id)f.ownerId=remaining[0]||null;
          f.companion=remaining.length>0;data.focus=copy;
        }
      }catch(error){data.focus=oldFocus;notify(error instanceof Error?error.message:'冻结未保存');return false;}
    }else if(!leaveFreeze(next,at))return false;
    data.roles[index]=next;
    if(!save()){data.roles[index]=owner;data.focus=oldFocus;return false;}
    if(frozen){
      activeChatRequests.get(owner.id)?.abort();activeChatRequests.delete(owner.id);chatTyping.delete(owner.id);
      if(novelTasks.cancel(owner.id)&&data.selected===owner.id)busy=false;
      if(owner.play)intermissionOperations.get(owner.play)?.abort();
      if(livePhone?.owner===owner)closePhoneDialog(livePhone,false);
      if(voiceOperation?.owner===owner)leaveVoicePanel();
      if(data.selected===owner.id){setChatPanel('');quotingMessage=null;editingMessageId=null;if(['novel','intermission','drama'].includes(view))view='chat';}
    }
    if(refresh&&data.selected===owner.id)render(false);
    return true;
  }
  const callCardsForFreeze=(r:RoleData)=>r.chats.filter(m=>m.callRecord&&['dialing','connected'].includes(m.callRecord.status));
  function pumpFreezeDeadlines(refresh=true):void{
    for(const r of [...data.roles]){const plan=r.freeze?.schedule;if(plan&&plan.at<=now())commitRoleFreeze(r,plan.at,true,refresh);}
  }
  async function pumpFreezeFarewell():Promise<void>{
    if(document.hidden||modelPageHidden||busy||diaryQueueBusy||lifeBusy||proactiveBusy||activeChatRequests.size||!saveSession.current()||!token.trim()||!canUseRealModel(data.settings))return;
    const r=data.roles.find(r=>!r.activation&&!roleFrozen(r)&&!r.scene&&!r.play&&!isRoleInActiveFocus(r)&&!r.chatTiming?.pending.length&&!r.chatTiming?.inFlight&&!r.pendingReplies?.length&&r.freeze?.schedule?.farewell&&!r.freeze.schedule.farewellText&&!r.freeze.schedule.attemptedAt&&r.freeze.schedule.at-now()<=30*60000);
    if(!r)return;
    const before=structuredClone(r.freeze),ticket=claimFreezeFarewell(r,now());if(!ticket)return;
    if(!save()){r.freeze=before;return;}
    const controller=new AbortController();activeChatRequests.set(r.id,controller);
    const valid=()=>data.roles.includes(r)&&freezeRequestCurrent(r,ticket.revision)&&r.freeze?.schedule?.id===ticket.id&&!controller.signal.aborted;
    try{
      const messages=await compileRequest(r,'chat',options=>compileNativeConversation(data,r,'chat','',{...options,nowTs:now(),openingTask:'角色即将暂时离开。根据关系自然发送一次离别手机消息，不虚构玩家发言或已经发生的事情。'+freezePrompt(r)}),valid);
      if(!valid())return;
      const reply=await readModelBeforeDeadline(signal=>requestPhoneReply(r,messages,signal,'chat',undefined,0,[],valid),controller.signal);
      if(!valid())return;
      const rows=splitPhoneBubbles(reply,r);if(!rows.length)return;
      const chats=r.chats.length,events=r.events.length,prior=structuredClone(r.freeze),turnId=uid(),at=now();
      const fields=rows.map(row=>bilingualFields(data,row));
      if(!recordFreezeFarewell(r,ticket,fields.map(f=>f.text).join('\n'),at))return;
      for(const field of fields){const id=uid();r.chats.push({id,speaker:'char',...field,at,status:'active',replyTurnId:turnId});eMemory(r,field.text,'char','chat',at,id);}
      if(!save()){r.chats.length=chats;r.events.length=events;r.freeze=prior;}
    }catch{/* Durable attempted marker prevents automatic rebilling. */}
    finally{if(activeChatRequests.get(r.id)===controller){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}if(role()===r&&view==='chat')patchDynamicRegionsOnTick();}
  }

  function remoteBusy(r:RoleData):boolean{
    return Boolean(r.activation)||roleFrozen(r)||!!r.scene||!!r.chatTiming?.inFlight||activeChatRequests.has(r.id)||!!r.pendingReplies?.length||busy||diaryQueueBusy||lifeBusy||proactiveBusy||livePhone?.owner===r||isRoleInActiveFocus(r);
  }
  function toggleRemote(r:RoleData):void{
    if(!checkWriteAccess())return;
    if(remoteBusy(r))return notify('请先完成当前互动或解除冻结，再切换仅限线上状态');
    const before=structuredClone(r.remote),timing=structuredClone(r.chatTiming);
    if(!switchRemote(r,!remoteOnly(r),uid(),now()))return;
    if(!save()){r.remote=before;r.chatTiming=timing;return;}
    render(false);void pumpRemoteEvents();
  }
  async function pumpRemoteEvents():Promise<void>{
    if(document.hidden||modelPageHidden||busy||diaryQueueBusy||lifeBusy||proactiveBusy||activeChatRequests.size||!saveSession.current()||!token.trim()||!canUseRealModel(data.settings))return;
    const r=data.roles.find(r=>!remoteBusy(r)&&!r.play&&!r.chatTiming?.pending.length&&r.remote?.events.at(-1)?.status==='pending');
    if(!r)return;
    const before=structuredClone(r.remote),ticket=claimRemoteEvent(r);if(!ticket)return;
    if(!save()){r.remote=before;return;}
    const world=data,rev=freezeRevision(r),connection=apiConnectionVersion,controller=new AbortController(),eventInstruction=remoteEventInstruction(r);
    activeChatRequests.set(r.id,controller);
    const valid=()=>data===world&&world.roles.includes(r)&&freezeRequestCurrent(r,rev)&&r.remote?.revision===ticket.revision&&r.remote.events.at(-1)?.id===ticket.id&&r.remote.events.at(-1)?.status==='attempted'&&saveSession.current()&&!controller.signal.aborted&&connection===apiConnectionVersion&&!modelPageHidden;
    try{
      const messages=await compileRequest(r,'chat',options=>compileNativeConversation(world,r,'chat','',{...options,nowTs:now(),openingTask:eventInstruction}),valid);
      if(!valid())return;
      const settings={...world.settings},credential=token;
      const wire=[...messages,{role:'user',content:eventInstruction}];
      const raw=await readModelBeforeDeadline(async signal=>{
        if(!valid())throw Error('角色状态已变化');
        const response=await postModel('remote',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:{model:settings.model,messages:wire,stream:false,temperature:settings.temperature,...completionLimit(settings,'chat')}},undefined,{role:r,taskId:ticket.id,presetTrace:promptTraces.get(r.id)});
        return parseChatResponse(await readObservedChatBody(response));
      },controller.signal);
      if(!valid())return;
      const parsed=parseRemoteEvent(raw),fields=bilingualFields(data,{original:parsed.original,zh:parsed.zh});
      const prior=structuredClone(r.remote),chats=r.chats.length,events=r.events.length,at=now(),id=uid();
      if(!recordRemoteEvent(r,ticket,parsed.reason,parsed.original))return;
      r.chats.push({id,speaker:'char',...fields,at,status:'active',replyTurnId:ticket.id});
      eMemory(r,fields.text,'char','chat',at,id);
      if(!save()){r.remote=prior;r.chats.length=chats;r.events.length=events;}
    }catch{/* Attempt persisted; no automatic duplicate call. */}
    finally{
      if(activeChatRequests.get(r.id)===controller)activeChatRequests.delete(r.id);
      if(role()===r)safeRenderWhenNotTyping();
    }
  }
  function pumpChatSchedules():void {
    if(!saveSession.current())return;
    const backstage=role()?.play,queue=backstage?.intermissionQueue;
    if(view==='intermission'&&!document.hidden&&backstage?.paused&&Array.isArray(queue?.ids)&&queue.ids.length&&!queue.blocked&&queue.dueAt<=now())void requestIntermissionReply(false);
    // Like Parallel, reopening can drain overdue retries without sending a burst.
    let reopenedCount=data.roles.filter(r=>r.chatTiming?.inFlight?.reopenRetried).length;
    for(const r of data.roles){
      if(r.activation||roleFrozen(r)||!r.chatTiming||livePhone?.owner===r)continue;
      const before=structuredClone(r.chatTiming),at=now();
      prepareChatDue(r,at,quietAt=>chatDelay(r,quietAt));
      if(!(before.replyDueAt!==undefined&&at>=Math.max(before.quietUntil,before.replyDueAt)))refreshChatPace(r,at,(anchor,when)=>paceDelay(r,anchor,when));
      const sceneWaiting=chatSceneEntry(r.chatTiming);
      const awaitingReopen=r.chatTiming.reopenRetry?.state==='armed'&&(document.hidden||modelPageHidden||reopenedCount>=2);
      const batch=awaitingReopen||activeChatRequests.has(r.id)||isRoleInActiveFocus(r)||sceneWaiting&&(busy||document.hidden||role()!==r||view!=='chat'||r.pendingReplies?.length)
        ?null:claimChatBatch(r,at,Boolean(token.trim())&&canUseRealModel(data.settings));
      if(JSON.stringify(r.chatTiming)!==JSON.stringify(before)){
        if(!save()){
          r.chatTiming=before;
          if(batch){before.blocked='failed';before.error='调度未能确认保存，本次请求尚未发送。';}
          if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
          return;
        }
        if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
      }
      if(batch?.entry)void runMeetingRound(r,batch);
      else if(batch){if(batch.reopenRetried)reopenedCount++;void runChatBatch(r,batch);}
    }
  }

  let proactiveBusy=false;
  async function runProactive(r:RoleData,task:ProactiveTask):Promise<void> {
    const controller=new AbortController();activeChatRequests.set(r.id,controller);
    const valid=()=>data.roles.includes(r)&&proactiveMode(data.settings.proactiveMode)!=='off'&&outreachAllowed(r,now(),activeWorldZone())&&!isRoleInActiveFocus(r)&&livePhone?.owner!==r&&proactiveTaskValid(r,task);
    try{
      const messages=await compileRequest(r,'chat',options=>compileNativeConversation(data,r,'chat','',{...options,nowTs:now(),openingTask:proactiveInstruction(task)}),valid);
      if(!valid())return;
      const personal=preparePersonalReply(r,messages,now(),task.id);
      const response=parseProactiveReply(await requestPhoneReply(r,personal.messages,controller.signal,'proactive'),task);
      if(!valid())return;
      if(!response.send){
        const previous=structuredClone(r.proactive),privateBefore=r.personalThreads;
        if(response.payload)applyPersonalReply(r,personal.ticket,response.payload,now());
        finishProactive(r,task,'skipped');
        if(!save()){r.proactive=previous;r.personalThreads=privateBefore;throw new Error('私人关注未能保存');}
        return;
      }
      const bubbles=splitPhoneBubbles(response.text,r);if(!bubbles.length)throw new Error('主动联系没有有效正文');
      const outbox=r.pendingReplies,previous=structuredClone(r.proactive),base=now();
      r.pendingReplies=[...(outbox||[]),...bubbles.map((bubble,i)=>({id:uid(),replyTo:'',replyTurnId:task.id,proactiveId:task.id,bubbles:[bubble.original],translationsZh:[bubble.zh],dueAt:base+i*240,...(i===bubbles.length-1&&response.payload?{personalReply:{ticket:personal.ticket,payload:response.payload}}:{})}))];
      finishProactive(r,task,'queued');
      if(!save()){r.pendingReplies=outbox;r.proactive=previous;throw new Error('主动消息未能保存');}
      deliverPending(r);
      syslog('chat-contact','角色自主联系已入队',{roleId:r.id,source:task.id});
    }catch(error){
      finishProactive(r,task,'failed',error instanceof Error?error.message:'联系失败');save();
      syslog('chat-contact','主动联系未发送；保留冷却，不自动重试',{roleId:r.id,code:'contact-failed'});
    }finally{
      const saved=r.proactive?.attempts.find(t=>t.id===task.id);
      if(saved?.status==='attempted'){finishProactive(r,task,'cancelled');save();}
      if(activeChatRequests.get(r.id)===controller){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}
      proactiveBusy=false;
      if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
    }
  }
  function pumpProactive():void {
    if(document.hidden||proactiveBusy||busy||diaryQueueBusy||lifeBusy||activeChatRequests.size||!token.trim()||!canUseRealModel(data.settings))return;
    for(const r of data.roles){
      if(r.activation||isRoleInActiveFocus(r)||livePhone?.owner===r)continue;
      const previous=r.proactive?structuredClone(r.proactive):undefined,task=claimProactive(data.roles,r,now(),true,proactiveMode(data.settings.proactiveMode),activeWorldZone());
      if(!task)continue;
      if(!save()){r.proactive=previous;return;}
      proactiveBusy=true;void runProactive(r,task);return;
    }
  }

  // The journal is only a durable cost ledger; formal life remains in role.events.
  let lifeBusy=false,lifeController:AbortController|null=null,lifeJournalError='';
  let lifeClaims:LifeTask[]=[],lifeRunningRoleId='';
  const lifeApiReady=()=>Boolean(token.trim())&&canUseRealModel(data.settings);
  const lifeBusyReason=(r:RoleData)=>isRoleInActiveFocus(r)||novelTasks.has(r.id)||livePhone?.owner===r?'当前角色有正在进行的活动。':'';
  const monitorRequests=new Map<RoleData,{world:AppData;anchor:number}>();
  const lifeVersion=(r:RoleData)=>JSON.stringify([r.freeze,r.remote,r.chats,r.scene,r.meetings,r.play,r.plays,r.events,r.personalThreads,r.memory,r.lifePlans,r.name,r.profile,r.job,r.traits,r.place,r.relationship,r.canonNotes,r.notes,r.canonIdentity]);
  function storedLifeVersion(id:string):string {
    const stored=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null') as AppData|null;
    const r=stored?.roles?.find(r=>r.id===id);if(!r)throw Error('生活来源已变化');return lifeVersion(r);
  }
  function timelineFocusSpans(r:RoleData,at:number):[number,number][] {
    const completed=(data.focus?.completed||[]).filter(f=>f.participantRoleIds?.includes(r.id)||f.companion&&f.ownerId===r.id);
    const spans=completed.flatMap(f=>studySpans(f,r.id,f.finishedAt));
    const current=activeFocus();
    if(current)spans.push(...studySpans(current,r.id,at+1));
    return spans;
  }
  const monitorHistoryChecked=new WeakSet<RoleData>();
  function pumpLifeExecution():void {
    if(document.hidden||modelPageHidden||!saveSession.current())return;
    for(const r of data.roles){
      if(r.activation||roleFrozen(r))continue;
      const recover=!monitorHistoryChecked.has(r);
      if(!recover&&!r.lifePlans?.length&&!r.events.some(e=>['pending','running'].includes(e.lifeRecord?.timeline?.state||'')))continue;
      const before={plans:structuredClone(r.lifePlans),events:structuredClone(r.events),tasks:structuredClone(r.lifeTasks)};
      const available=!isRoleInActiveFocus(r)&&!novelTasks.has(r.id)&&!(livePhone?.owner===r&&livePhone.card.callRecord?.status==='connected');
      const current=now(),timelineChanged=advanceTimeline(r,current,available,timelineFocusSpans(r,current),recover?activeWorldZone():undefined);
      const legacyChanged=advanceLifePlans(r,current,available&&data.settings.autonomousLife!==false&&!r.lifeTasks?.some(t=>t.monitorAnchor!==undefined&&t.status==='completed')&&!activeChatRequests.has(r.id)&&!timelineState(r,current),sources=>lifeSourcesValid(r,sources,current));
      if(!timelineChanged&&!legacyChanged){monitorHistoryChecked.add(r);continue;}
      if(!save()){r.lifePlans=before.plans;r.events=before.events;r.lifeTasks=before.tasks;return;}
      monitorHistoryChecked.add(r);
      if(role()===r){
        if(view==='monitor')render(false);
        else if(view==='home')patchDynamicRegionsOnTick();
      }
    }
  }
  // Only opening today's monitor or the end of a real meeting requests a schedule.
  // The timer executes already accepted activities locally; it never fans out AI requests.
  function requestMonitor(r:RoleData):void {
    const w=monitorWindow(data,r,now());
    monitorRequests.set(r,{world:data,anchor:w.start});
    pumpRoleLife();
  }
  function pumpRoleLife(requestedRoleId?:string,retry=false):void {
    const modelBusy=lifeBusy||busy||diaryQueueBusy||proactiveBusy||Boolean(activeChatRequests.size);
    if(document.hidden||modelPageHidden||!saveSession.current()||modelBusy||!lifeApiReady()){
      if(requestedRoleId)notify(modelBusy?'有其他任务正在运行，请等它完成。':'当前无法生成，请检查 API 和存档权限。');
      return;
    }
    const current=role(),owner=requestedRoleId?data.roles.find(r=>r.id===requestedRoleId):[...monitorRequests.keys()][0]||((view==='monitor'&&monitorDateKey===roleDate(now()))?current:undefined);
    if(!owner)return;
    const queued=monitorRequests.get(owner);
    if(queued&&(queued.world!==data||queued.anchor!==monitorWindow(data,owner,now()).start||!data.roles.includes(owner))){monitorRequests.delete(owner);return;}
    if(owner.activation||roleFrozen(owner)||owner.scene||lifeStageOccupied(owner)||lifeBusyReason(owner)){
      monitorRequests.delete(owner);return;
    }
    if(!navigator.locks){lifeJournalError='此浏览器无法安全协调多标签页，未发送请求。';if(requestedRoleId)notify(lifeJournalError);return;}
    // Fast path for already settled or failed requests. A failed request never auto-retries.
    try{if(!retry&&monitorTaskFor(data,owner,now(),[...readLifeJournal(localStorage),...lifeClaims])){monitorRequests.delete(owner);return;}}catch{lifeJournalError='生活调用记录无法核验，未发送请求。';return;}
    if(lifeJournalError&&!requestedRoleId)return;
    lifeBusy=true;
    const world=data,epoch=modelPageEpoch,connection=apiConnectionVersion,credentialAtClaim=token;
    const requestCurrent=()=>data===world&&modelPageEpoch===epoch&&!modelPageHidden&&connection===apiConnectionVersion&&token===credentialAtClaim&&lifeApiReady();
    void navigator.locks.request('elsewhere-life-budget-v1',{ifAvailable:true},async lock=>{
      if(!lock){if(requestedRoleId)notify('另一个页面正在安排日程，请等它完成。');return;}
      if(!requestCurrent())return;
      lifeJournalError='';
      let journal:LifeTask[];try{journal=await syncLifeBudget([...readLifeJournal(localStorage),...data.roles.flatMap(r=>r.lifeTasks||[])]);lifeClaims=journal;}catch{lifeJournalError='生活调用记录无法核验，未发送请求。';return;}
      if(localStorage.getItem(STORAGE_KEY)!==saveSession.raw){lifeJournalError='其他标签页更新了存档，请刷新后继续。';return;}
      const r=owner;
      if(!data.roles.includes(r)||r.scene||lifeStageOccupied(r)||lifeBusyReason(r)||roleFrozen(r))return;
      if(queued&&queued.anchor!==monitorWindow(data,r,now()).start){monitorRequests.delete(r);return;}
      const previous=r.lifeTasks?structuredClone(r.lifeTasks):undefined;
      const task=claimMonitorTask(data,r,now(),journal,retry);
      monitorRequests.delete(r);
      if(!task){if(requestedRoleId)notify('这段日程已经安排或目前无法重新生成。');return;}
      try{if(!await reserveLifeAttempt(task,journal)){r.lifeTasks=previous;lifeJournalError='这项任务已经领取，请刷新后检查记录。';return;}}catch{r.lifeTasks=previous;lifeJournalError='生活请求无法安全领取，未发送请求。';return;}
      journal=[...journal,task];lifeClaims=journal;
      try{writeLifeJournal(localStorage,journal);}catch{r.lifeTasks=previous;lifeJournalError='无法保存生活调用记录，未发送请求。';return;}
      let maySave=true,version='',committed=false;
      const controller=new AbortController();lifeController=controller;lifeRunningRoleId=r.id;
      if(view==='monitor'&&role()===r)render(false);
      try{
        task.transport='not-sent';
        if(!requestCurrent()||!data.roles.includes(r)||roleFrozen(r)||r.scene||lifeStageOccupied(r)||lifeBusyReason(r)||localStorage.getItem(STORAGE_KEY)!==saveSession.raw||!save())throw Error('生活任务未能保存');
        const prepared=prepareMonitorSchedule(data,r,task,timelineFocusSpans(r,task.to)),settings={...data.settings},credential=token,focusBasis=JSON.stringify(data.focus);version=lifeVersion(r);
        if(storedLifeVersion(r.id)!==version)throw Error('生活来源已变化');
        if(!prepared.ticket.monitor?.windows.length){
          task.status='completed';if(!save())throw Error('生活记录保存失败');return;
        }
        syslog('life','独立生活日程生成',{roleId:r.id,taskId:task.id});
        if(modelPageHidden||roleFrozen(r)||controller.signal.aborted)throw Error('请求未派发');
        task.transport='unknown';task.dispatchedAt=now();if(!save())throw Error('生活领取未确认');
        let httpStatus=0;
        const received=await readModelBeforeDeadline(async signal=>{
          const res=await postModel('life',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:{model:settings.model,messages:prepared.messages,temperature:settings.temperature,max_tokens:8192,stream:false}},undefined,{role:r,taskId:task.id});
          httpStatus=res.status;if(!res.ok)throw Error('HTTP '+httpStatus);
          const body=await readObservedChatBody(res) as {usage?:{prompt_tokens?:number;completion_tokens?:number}};
          return {raw:parseChatResponse(body),usage:body.usage};
        },controller.signal);
        maySave=localStorage.getItem(STORAGE_KEY)===saveSession.raw&&storedLifeVersion(r.id)===version;
        if(controller.signal.aborted||!requestCurrent()||roleFrozen(r)||r.scene||!maySave||!data.roles.includes(r)||lifeStageOccupied(r)||lifeBusyReason(r)||lifeVersion(r)!==version||JSON.stringify(data.focus)!==focusBasis)throw Error('生活来源或任务已变化');
        task.transport='returned';if(received.usage)task.usage={...(Number.isSafeInteger(received.usage.prompt_tokens)&&received.usage.prompt_tokens!>=0?{input:received.usage.prompt_tokens}:{}),...(Number.isSafeInteger(received.usage.completion_tokens)&&received.usage.completion_tokens!>=0?{output:received.usage.completion_tokens}:{})};
        const priorEvents=r.events;
        commitMonitorSchedule(data,r,task,prepared,received.raw,now());
        if(localStorage.getItem(STORAGE_KEY)!==saveSession.raw||!save()){r.events=priorEvents;throw Error('生活记录保存失败');}
        committed=true;
        syslog('life','独立生活日程已保存',{roleId:r.id,taskId:task.id});
      }catch(error){
        if(!committed)r.events=r.events.filter(e=>e.lifeRecord?.taskId!==task.id);
        try{maySave=maySave&&data===world&&data.roles.includes(r)&&localStorage.getItem(STORAGE_KEY)===saveSession.raw;}catch{maySave=false;}
        task.status=controller.signal.aborted?'cancelled':'failed';
        const reason=error instanceof Error?error.message:'';
        const known=['生活来源或任务已变化','生活记录保存失败','生活响应不是完整JSON','生活日程不完整','生活日程超出范围','生活时间线未通过校验','生活任务未能保存','生活领取未确认','生活来源已变化'];
        task.error=controller.signal.aborted?'已取消或超时':/^HTTP \d{3}$/.test(reason)||known.includes(reason)?reason:'响应或来源未通过校验';
        if(task.transport!=='not-sent')modelDiagnostics.failTask(task.id,task.error);
        if(maySave)save();
        if(data===world&&role()===r)notify('监控生成失败：'+task.error+'。可在监控中重新生成。');
        syslog('life','独立生活日程未保存，不自动重试',{roleId:r.id,code:task.status});
      }finally{
        if(lifeController===controller){lifeController=null;lifeRunningRoleId='';}
        try{writeLifeJournal(localStorage,journal);}catch{lifeJournalError='生活调用记录保存失败，未自动重试。';}
        if(view==='monitor'&&role()?.id===r.id)render(false);
      }
    }).catch(()=>{lifeJournalError='生活任务协调失败，未发送请求。';}).finally(()=>{lifeBusy=false;if(view==='monitor'&&role())render(false);});
  }

  function acceptPhoneMessage(r:RoleData,item:ChatMessage,updateComposer=true):boolean{return acceptPhoneMessages(r,[item],updateComposer);}
  function acceptPhoneMessages(r:RoleData,items:ChatMessage[],updateComposer=true):boolean {
    if(!items.length||roleFrozen(r)||!data.roles.includes(r)||!saveSession.current())return false;
    const item=items[0];
    if(livePhone?.owner===r){notify('请先结束当前通话');return false;}
    const timing=r.chatTiming;
    if(timing?.inFlight?.entry||timing?.pending.length&&chatSceneEntry(timing)&&item.at>=timing.quietUntil){
      notify('本轮线下聚合已结束，未发送的内容仍保留。');return false;
    }
    const timingBefore=r.chatTiming?structuredClone(r.chatTiming):undefined;
    const chatsBefore=r.chats.length,eventsBefore=r.events.length,planBefore=r.meetingPlan,memoryBefore=r.memory;
    for(const item of items){r.chats.push(item);eMemory(r,item.text,'me','chat',item.at,item.id);enqueueChat(r,item.id,item.at);}
    const last=items.at(-1)!;syncRoleMemory(r,last.at);r.meetingPlan=meetingPlan(r,last.at);
    // Save the initial normal-mode deadline in the same transaction as the user input.
    // A close immediately after sending must not lose the scheduled waiting time.
    refreshChatPace(r,now(),(anchor,when)=>paceDelay(r,anchor,when));
    if(!save()){r.chats.length=chatsBefore;r.events.length=eventsBefore;r.chatTiming=timingBefore;r.meetingPlan=planBefore;r.memory=memoryBefore;return false;}
    if(r.proactive?.attempts.some(t=>t.status==='attempted'))activeChatRequests.get(r.id)?.abort();
    if(updateComposer&&role()===r)quotingMessage=null;
    // Accepted sends reveal the new bubble after the caller restores its draft/focus.
    queueMicrotask(()=>{
      const pane=$<HTMLElement>('#scroll-area');
      if(view==='chat'&&role()?.id===r.id&&pane?.dataset.roleId===r.id)chatHistory.followEnd();
    });
    return true;
  }

  function revisePhoneSchedule(r:RoleData,cancel=true,editedOrWithdrawnId?:string,previousJobs:RoleData['pendingReplies']=[]):void {
    if(cancel){activeChatRequests.get(r.id)?.abort();chatTyping.delete(r.id);}
    r.meetingPlan=meetingPlan(r,now());
    if(!r.chatTiming&&!previousJobs?.length)return;
    reviseChatTiming(r,now(),editedOrWithdrawnId,previousJobs);
  }

  async function requestAiLiveLogForActiveSession(
    sessionId: string,
    momentId: string,
    roleId: string
  ): Promise<void> {
    const world=data,f=activeFocus();
    if(!f||f.id!==sessionId||f.status!=='running'||modelPageHidden||
      focusLiveOperation?.session===f||!canUseRealModel(world.settings)||!saveSession.current())return;
    const roleItem=world.roles.find(r=>r.id===roleId);
    const moment=f.moments.find(m=>m.id===momentId&&m.roleId===roleId);
    if(!roleItem||roleFrozen(roleItem)||!moment||moment.aiAttempt||!f.participantRoleIds?.includes(roleId))return;

    const settings=world.settings,credential=token,connection=apiConnectionVersion,epoch=modelPageEpoch;
    const elapsedMin=Math.max(1,Math.round(focusElapsed(f)/60000));
    const promptText=buildFocusLiveLogAiPrompt(roleItem,f,elapsedMin);
    const basis=()=>JSON.stringify([f.runSince,f.tasks,roleItem.name,roleItem.job,roleItem.place,roleItem.traits,roleItem.scene?.id,roleItem.remote?.revision,moment.title,moment.detail,f.participants?.map(p=>[p.roleId,p.presence,p.channel,p.joinedAt,p.leftAt])]);
    const source=basis();
    const attempt={id:uid(),status:'unknown' as const};
    moment.aiAttempt=attempt;
    if(!save()){delete moment.aiAttempt;return;}

    const operation={world,session:f};
    focusLiveOperation=operation;
    const current=()=>data===world&&activeFocus()===f&&f.status==='running'&&
      focusLiveOperation===operation&&epoch===modelPageEpoch&&!roleFrozen(roleItem)&&world.roles.includes(roleItem)&&
      isRoleInActiveFocus(roleItem,f)&&f.moments.includes(moment)&&moment.aiAttempt===attempt&&basis()===source&&(!f.studyRoom||focusRemaining(f)>0&&!document.hidden);
    try {
      if(!current()||connection!==apiConnectionVersion||settings!==world.settings||credential!==token||!saveSession.current())return;
      const json=await readModelBeforeDeadline(async signal=>{
        const res=await postModel('focus-log',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{
          method:'POST',signal,
          headers:{'Content-Type':'application/json',...(credential?{Authorization:'Bearer '+credential}:{})},
          body:{model:settings.model,messages:[{role:'user',content:promptText}],temperature:+settings.temperature||0.7,...completionLimit(settings,'focus-log')},
        },undefined,{role:roleItem,taskId:attempt.id});
        if(!res.ok)throw Error('Focus 实况请求未完成');
        return modelDiagnostics.json(res);
      });
      const raw=String(json.choices?.[0]?.message?.content||'').trim();
      const match=raw.match(/\{[\s\S]*\}/);
      if(!match||!current()||!saveSession.current())return;
      const parsed=JSON.parse(match[0]);
      const previous={...moment};
      const newer=f.moments.slice(f.moments.indexOf(moment)+1).some(m=>m.roleId===roleId);
      const participant=newer?undefined:f.participants?.find(p=>p.roleId===roleId);
      const previousParticipant=participant&&structuredClone(participant);
      const countBefore=f.moments.length;
      if(parsed.detail){
        if(parsed.title)moment.title=String(parsed.title).slice(0,48);
        moment.detail=String(parsed.detail).slice(0,220);
        if(parsed.innerThought)moment.innerThought=String(parsed.innerThought).slice(0,120);
        moment.isAiGenerated=true;
      }
      if(participant&&parsed.statusText){
        participant.statusText=String(parsed.statusText).slice(0,60);
        if(parsed.innerThought)participant.currentThought=String(parsed.innerThought).slice(0,120);
      }
      if(f.studyRoom&&participant){
        if(typeof parsed.ownTask==='string'&&parsed.ownTask.trim())participant.ownTask=parsed.ownTask.trim().slice(0,100);
        const next=parsed.presence==='leave'?'left':parsed.presence==='away'?'away':parsed.presence==='return'?'present':null;
        if(next&&typeof parsed.notice==='string'&&parsed.notice.trim())studyPresence(f,roleId,next,Date.now(),parsed.notice);
      }
      moment.aiAttempt={...attempt,status:'archived'};
      if(!save()){
        restoreFields(moment,previous);
        f.moments.length=countBefore;
        if(participant&&previousParticipant)restoreFields(participant,previousParticipant);
        return;
      }
      if(view==='focus')render(false);
    }catch{
      // Keep the grounded moment and its receipt. Only a newly scheduled moment can send again.
    }finally{
      if(focusLiveOperation===operation)focusLiveOperation=null;
    }
  }

  async function requestAiFocusSummariesForSession(sessionId: string, manualTrigger = false): Promise<void> {
    const world=data,epoch=modelPageEpoch;
    if(focusSummaryOperation?.world===world||modelPageHidden)return;
    ensureFocusData();
    const rec = world.focus?.completed.find(item => item.id === sessionId);
    const membership = [...(rec?.participantRoleIds || [])];
    const participants = new Map(world.roles.filter(r => membership.includes(r.id)&&!roleFrozen(r)).map(r => [r.id, r]));
    if (!rec || !participants.size) return;
    if (!canUseRealModel(world.settings)) {
      if (manualTrigger) notify('尚未连接可用 API，原专注小结已保留。');
      return;
    }

    const previousRun = rec.summaryRun;
    const legacyInterrupted = !previousRun && (rec.summaryStatus === 'generating' || rec.summaryStatus === 'failed');
    if (!manualTrigger && (previousRun || legacyInterrupted)) return;
    const savedIds = new Set(rec.roleSummaries?.filter(item => item.source === 'ai').map(item => item.roleId));
    const remaining = [...new Set(previousRun?.remainingRoleIds || membership.filter(id => !legacyInterrupted || !savedIds.has(id)))]
      .filter(id => participants.has(id));
    const pendingRoleId = previousRun?.pendingRoleId;
    const pending = pendingRoleId && remaining.includes(pendingRoleId) ? pendingRoleId : undefined;
    if (remaining.length && (pending || legacyInterrupted)
      && !window.confirm('上次请求可能已被服务商处理，重试可能再次计费。确认继续？')) return;
    if (!remaining.length) {
      rec.summaryStatus = 'ready';
      delete rec.summaryError;
      delete rec.summaryRun;
      save();
      render(false);
      return;
    }

    const settings = Object.freeze({...world.settings, endpoint:normalizeApiBase(world.settings.endpoint)});
    const connection = Object.freeze({settings, key:token, version:apiConnectionVersion});
    let storedCredential: string|null;
    try {storedCredential = localStorage.getItem(DEVICE_API_KEY);}
    catch {notify('无法核对设备凭据，未发送专注小结请求。');return;}
    if (readDeviceApiKey(localStorage, settings.endpoint) !== connection.key || !saveSession.current()) {
      notify('连接或存档已变化，请重新读取后再生成小结。');
      return;
    }
    const connectionCurrent = () => {
      if(data!==world||epoch!==modelPageEpoch||connection.version!==apiConnectionVersion||!saveSession.current())return false;
      try {return localStorage.getItem(DEVICE_API_KEY) === storedCredential;}
      catch {return false;}
    };
    const progress: NonNullable<typeof rec.summaryRun> = {
      remainingRoleIds:pending?[pending,...remaining.filter(id=>id!==pending)]:remaining,
      ...(pending?{pendingRoleId:pending,pendingAttemptId:previousRun?.pendingAttemptId}:{}),
    };
    const original = {summaryRun:previousRun, summaryStatus:rec.summaryStatus, summaryError:rec.summaryError,studySummaryPending:rec.studySummaryPending};
    delete rec.studySummaryPending;
    rec.summaryRun = progress;
    rec.summaryStatus = 'generating';
    delete rec.summaryError;
    if (!save()) {Object.assign(rec,original);return;}

    const operation={world};
    focusSummaryOperation=operation;
    const currentRecord = () => data === world && focusSummaryOperation === operation
      && [...participants.values()].every(participant => world.roles.includes(participant))
      ? world.focus?.completed.find(item => item.id === sessionId && item.summaryRun === progress && item.summaryStatus === 'generating'
        && item.participantRoleIds?.length === membership.length && membership.every((id,index)=>item.participantRoleIds?.[index]===id))
      : undefined;
    let failure = 'AI 小结请求未完成。';
    try {
      render(false);
      for (const roleId of progress.remainingRoleIds) {
        const roleItem = participants.get(roleId)!;
        const current = currentRecord();
        if (!current) return;
        if(roleFrozen(roleItem)||!world.roles.includes(roleItem)){failure='角色状态已变化，小结未发送';break;}
        if (!connectionCurrent()) {failure = '连接或存档已变化，已停止发送剩余小结。';break;}

        const prompt = buildFocusSummaryAiPrompt(roleItem, current);
        const previousPending=progress.pendingRoleId,previousAttempt=progress.pendingAttemptId;
        const attemptId=uid();
        const restorePending=()=>{
          progress.pendingRoleId=previousPending;
          progress.pendingAttemptId=previousAttempt;
        };
        // A refresh after this commit cannot tell whether the POST left the browser.
        progress.pendingRoleId = roleId;
        progress.pendingAttemptId=attemptId;
        if(!save()){restorePending();failure='小结领取未能确认保存。';break;}
        if (!connectionCurrent()) {
          restorePending();
          failure = '连接或存档已变化，已停止发送剩余小结。';
          break;
        }
        const json=await readModelBeforeDeadline(async signal=>{
          const res=await postModel('focus-summary',settings.endpoint + '/chat/completions', {
            method: 'POST',
            signal,
            redirect: 'error',
            headers: {
              'Content-Type': 'application/json',
              ...(connection.key ? {Authorization:'Bearer ' + connection.key} : {}),
            },
            body: {
              model:settings.model,
              messages:[{role:'user',content:prompt}],
              temperature:+settings.temperature || 0.7,
              ...completionLimit(settings,'focus-summary'),
            },
          },undefined,{role:roleItem,taskId:attemptId});
          if(!res.ok){failure=`AI 小结请求未完成（HTTP ${res.status}）。`;throw Error(failure);}
          return modelDiagnostics.json(res);
        });
        const text = String(json.choices?.[0]?.message?.content || '').trim();
        if (!text) {failure = '模型未返回有效小结。';break;}
        const latest = currentRecord();
        if(!latest||epoch!==modelPageEpoch||progress.pendingAttemptId!==attemptId||
          buildFocusSummaryAiPrompt(roleItem,latest)!==prompt||!saveSession.current())return;

        const previousSummaries = latest.roleSummaries, previousRemaining = progress.remainingRoleIds;
        const summaries = [...(previousSummaries || [])];
        const index = summaries.findIndex(item=>item.roleId===roleId);
        const summary = {roleId,roleName:roleItem.name,text:text.slice(0,320),at:now(),source:'ai' as const};
        if (index >= 0) summaries[index] = summary;
        else summaries.push(summary);
        latest.roleSummaries = summaries;
        progress.remainingRoleIds = previousRemaining.filter(id => id !== roleId);
        delete progress.pendingRoleId;
        delete progress.pendingAttemptId;
        const complete = !progress.remainingRoleIds.length;
        if (complete) {
          latest.summaryStatus = 'ready';
          delete latest.summaryRun;
        }
        if (!save()) {
          latest.roleSummaries = previousSummaries;
          latest.summaryStatus = 'generating';
          latest.summaryRun = progress;
          progress.remainingRoleIds = previousRemaining;
          progress.pendingRoleId = roleId;
          progress.pendingAttemptId=attemptId;
          failure = '小结写入未确认。';
          break;
        }
        if (complete) {
          if (manualTrigger) notify('已更新 AI 角色专注小结');
          return;
        }
      }
    } catch(error) {
      if(error instanceof Error&&error.name==='TimeoutError')failure='AI 小结响应超时。';
    } finally {
      const current = currentRecord();
      if(current&&epoch===modelPageEpoch&&saveSession.current()){
        current.summaryStatus = 'failed';
        current.summaryError = failure + (progress.pendingRoleId
          ? '请求可能已被服务商处理。结果未确认，未自动重试。'
          : '已保存的小结保留，剩余请求尚未发送。');
        save();
        if (manualTrigger) notify(current.summaryError);
      }
      if(focusSummaryOperation===operation){
        focusSummaryOperation=null;
        if (data === world) render(false);
      }
    }
  }

  async function pumpStudyJoin():Promise<void>{
    const world=data,f=activeFocus(),room=f?.studyRoom,t=Date.now();
    if(!f||!room||f.status!=='running'||view!=='focus'||document.hidden||modelPageHidden||room.pending||studyJoinBusy||focusLiveOperation||focusSummaryOperation||busy||lifeBusy||diaryQueueBusy||proactiveBusy||activeChatRequests.size||!saveSession.current()||t<room.nextJoinAt||focusRemaining(f)<120000||!canUseRealModel(world.settings))return;
    const r=world.roles.find(r=>!room.joinChecked.includes(r.id)&&!f.participantRoleIds?.includes(r.id)&&studyAvailable(r,t)&&!livePhone&&r.chats.some(m=>m.speaker==='me'&&m.at<=t));
    if(!r)return;
    const oldChecked=room.joinChecked,oldDue=room.nextJoinAt;
    room.joinChecked=[...oldChecked,r.id];room.nextJoinAt=t+5*60000;
    if(!save()){room.joinChecked=oldChecked;room.nextJoinAt=oldDue;return;}
    studyJoinBusy=true;
    const epoch=modelPageEpoch,connection=apiConnectionVersion,settings=world.settings,credential=token,rev=freezeRevision(r);
    const basis=JSON.stringify([r.name,r.job,r.traits,r.relationship,r.scene?.id,r.remote?.revision]);
    const valid=()=>data===world&&activeFocus()===f&&f.studyRoom===room&&f.status==='running'&&!room.pending&&!document.hidden&&!modelPageHidden&&epoch===modelPageEpoch&&connection===apiConnectionVersion&&world.roles.includes(r)&&freezeRequestCurrent(r,rev)&&studyAvailable(r,Date.now())&&saveSession.current()&&basis===JSON.stringify([r.name,r.job,r.traits,r.relationship,r.scene?.id,r.remote?.revision]);
    try{
      if(!valid())return;
      const prompt='你是'+r.name+'，职业/身份：'+r.job+'，性格：'+r.traits+'，与用户关系：'+r.relationship+'。用户正在自习，是否愿意按自己的作息申请一起做各自的工作？当前活动类别：'+currentPaceActivity(r,t).kind+'。你尚未加入，不知道其他参与者或现场情况。不必申请，可以拒绝。只输出 JSON：{"join":true或false,"reason":"对用户说的简短申请"}';
      const json=await readModelBeforeDeadline(async signal=>{const res=await postModel('study-join',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',...(credential?{Authorization:'Bearer '+credential}:{})},body:{model:settings.model,messages:[{role:'user',content:prompt}],temperature:+settings.temperature||0.7,...completionLimit(settings,'focus-log')}},undefined,{role:r});if(!res.ok)throw Error('自习室申请未完成');return modelDiagnostics.json(res);});
      const raw=String(json.choices?.[0]?.message?.content||'').match(/\{[\s\S]*\}/);if(!raw||!valid())return;
      const parsed=JSON.parse(raw[0]);if(parsed.join!==true||typeof parsed.reason!=='string'||!parsed.reason.trim())return;
      room.pending={roleId:r.id,reason:parsed.reason.trim().slice(0,180),at:Date.now()};
      if(!save()){delete room.pending;return;}if(view==='focus')render(false);
    }catch{/* Persisted attempt is not retried automatically. */}finally{studyJoinBusy=false;}
  }

  function checkStudyDeparture(at=Date.now()):boolean{
    const f=activeFocus();if(!f?.studyRoom||f.status!=='running'||!saveSession.current())return false;
    if(computeFocusRemainingMs(f,at)<=0){return completeFocusIfDue();}
    const before=structuredClone(f);if(!studyPause(f,at))return false;
    if(f.studyRoom.departures>=4){
      const oldFocus=structuredClone(data.focus),events=data.roles.map(r=>r.events.slice());
      const rec=settleActiveFocusSession(data,'failed',at);
      if(!save()){data.focus=oldFocus;data.focus!.active=before;data.roles.forEach((r,i)=>r.events=events[i]);return false;}
      if(rec){focusSettlementModalSessionId=rec.id;focusHistoryDateKey=rec.dateKey||toLocalDateKey(at);}
      return true;
    }
    if(!save()){restoreFields(f,before);return false;}
    return true;
  }

  function syncStudyPresence():boolean{
    const f=activeFocus(),t=Date.now();if(!f?.studyRoom||f.status!=='running'||document.hidden||!saveSession.current())return false;
    const before=structuredClone(f);let changed=false;
    for(const p of f.participants||[]){if(!p.accepted||p.presence==='left')continue;
      const r=data.roles.find(r=>r.id===p.roleId);
      if(!r||roleFrozen(r,t)||p.channel==='in_person'&&(r.scene?.id!==p.sceneId||studyChannel(r)!=='in_person')||r&&['sleep','occupied'].includes(currentPaceActivity(r,t).kind)){
        changed=studyPresence(f,p.roleId,'left',t,r&&!roleFrozen(r,t)?'我得先离开一下，今天就陪你到这里。你继续。':'陪伴已中断：角色当前不可用。')||changed;
      }
    }
    if(changed&&!save()){restoreFields(f,before);return false;}
    return changed;
  }

  function syncFocusMoments(): boolean {
    const f = activeFocus();
    if (!f || f.status !== 'running'||f.studyRoom&&(document.hidden||modelPageHidden||view!=='focus'||focusRemaining(f)<=0)) return false;
    const previous=f.moments,previousCount=previous?.length||0,previousDue=f.nextLiveLogDueAt;
    const participants=f.participants?.map(p=>({...p}));
    const added = syncActiveFocusLiveLogs(f, data.roles, now());
    if (added.length > 0) {
      if(!save()){
        f.moments=previous;
        if(previous)previous.length=previousCount;
        f.nextLiveLogDueAt=previousDue;
        f.participants=participants;
        return false;
      }
      const latest = added[added.length - 1];
      if (latest.roleId && canUseRealModel(data.settings)) {
        void requestAiLiveLogForActiveSession(f.id, latest.id, latest.roleId);
      }
      return true;
    }
    return false;
  }

  function completeFocusIfDue(): boolean {
    if(restoringBackup)return false;
    const f = activeFocus();
    if (!f || f.status !== 'running' || focusRemaining(f) > 0) return false;
    syncFocusMoments();
    const before=data.focus&&structuredClone(data.focus),events=data.roles.map(r=>r.events.slice());
    const settled = settleActiveFocusSession(data, 'completed', now());
    if (!settled) return false;
    focusSettlementModalSessionId = settled.id;
    focusHistoryDateKey = settled.dateKey || toLocalDateKey(now());
    syslog(
      'focus',
      `完成专注计时 ${settled.plannedMinutes} 分钟（任务：${formatFocusTaskSummary(
        settled.tasks
      )}）`
    );
    const saved=save();
    if(!saved){data.focus=before;data.roles.forEach((r,i)=>r.events=events[i]);focusSettlementModalSessionId=null;return false;}
    if (
      saved && canUseRealModel(data.settings) &&
      (settled.participantRoleIds || []).length > 0
    ) {
      void requestAiFocusSummariesForSession(settled.id, false);
    }
    return true;
  }

  function startCompanionFocus(): void {
    if(!checkWriteAccess())return;
    ensureFocusData();
    completeFocusIfDue();
    if (activeFocus()) {
      notify('已有正在进行的计时，先结束它。');
      return;
    }
    const taskInputEl = document.getElementById(
      'focus-task-input'
    ) as HTMLInputElement | null;
    if (taskInputEl) {
      focusTaskInputDraft = taskInputEl.value;
    }
    const tasks = normalizeFocusTasks(
      data.focus!.draftTasks,
      focusTaskInputDraft
    );
    const finalTasks = tasks.length > 0 ? tasks : ['自由专注'];
    const minutes = clampFocusMinutes(
      data.focus!.workMinutes || FOCUS_DEFAULT_MINUTES,
      false
    );
    const invitedRoleIds = [...(data.focus!.draftInvitedRoleIds || [])].filter(
      (id) => data.roles.some((r) => r.id === id&&!roleFrozen(r))
    );

    const session = createActiveFocusSession({
      minutes,
      tasks: finalTasks,
      invitedRoleIds,
      roles: data.roles,
      nowTs: now(),strictStudyRoom:true,
    });
    const before=structuredClone(data.focus);
    data.focus!.active = session;
    data.focus!.draftTasks = [];
    focusTaskInputDraft = '';
    focusSettlementModalSessionId = null;
    view = 'focus';

    const participantNames = (session.participantRoleIds || [])
      .map((rid) => data.roles.find((r) => r.id === rid)?.name)
      .filter(Boolean)
      .join('、');

    syslog(
      'focus',
      `开始专注计时 ${minutes} 分钟 · 任务：${formatFocusTaskSummary(
        finalTasks
      )} · 陪伴：${participantNames || '独自专注'}`
    );
    if(!save()){data.focus=before;notify('自习室未保存，未开始计时。');return;}
    render(false);
  }

  function pauseFocus(): void {
    const f = activeFocus();
    if (!f || f.status !== 'running' || !checkWriteAccess()) return;
    if(f.studyRoom){checkStudyDeparture();render(false);return;}
    syncFocusMoments();
    completeFocusIfDue();
    if (!activeFocus()) return;
    f.elapsedMs = focusElapsed(f);
    f.runSince = null;
    f.status = 'paused';
    save();
    render(false);
  }

  function resumeFocus(): void {
    const f = activeFocus();
    if (!f || f.status !== 'paused' || !checkWriteAccess()) return;
    const nowTs = Date.now();
    if(f.studyRoom){if(document.hidden)return;const before=structuredClone(f);if(studyResume(f,nowTs)){if(!save())restoreFields(f,before);render(false);}return;}
    f.runSince = nowTs;
    f.status = 'running';
    // Shift nextLiveLogDueAt forward if it was in the past during pause
    if (typeof f.nextLiveLogDueAt === 'number' && f.nextLiveLogDueAt <= nowTs) {
      f.nextLiveLogDueAt = nowTs + 3 * 60 * 1000;
    }
    save();
    render(false);
  }

  function stopFocus(): void {
    const f = activeFocus();
    if (!f || !checkWriteAccess()) return;
    if (f.status === 'running') syncFocusMoments();
    const before=structuredClone(data.focus),events=data.roles.map(r=>r.events.slice());
    const settled = settleActiveFocusSession(data, 'ended_early', now());
    if (settled) {
      focusSettlementModalSessionId = settled.id;
      focusHistoryDateKey = settled.dateKey || toLocalDateKey(now());
      syslog(
        'focus',
        `提前结束专注计时 · 实际有效时长 ${formatDurationMinutesAndSeconds(
          settled.actualElapsedMs || 0
        )}`
      );
    }
    if(!save()){data.focus=before;data.roles.forEach((r,i)=>r.events=events[i]);focusSettlementModalSessionId=null;return;}
    if(settled?.participantRoleIds?.length&&canUseRealModel(data.settings)){
      void requestAiFocusSummariesForSession(settled.id,false);
    }
    render(false);
  }

  function renderFocusMomentsHtml(f: ActiveFocusSession): string {
    const moments = (f.moments || []).slice().sort((a, b) => a.at - b.at);
    if (!moments.length) {
      return '<p class="sub">正在准备各自手头的事务…</p>';
    }
    return moments
      .map(
        (m, i) =>
          `<div class="focus-moment ${
            i === moments.length - 1 ? 'latest' : ''
          }" data-testid="focus-live-log-item-${i}">
            <span class="focus-moment-icon">${uiIcon(m.icon || 'hourglass')}</span>
            <div class="focus-moment-body">
              <div class="focus-moment-head">
                <b>${esc(m.title)}</b>
                <time>${hm(m.at)}</time>
              </div>
              <p>${esc(m.detail)}</p>
              ${
                m.innerThought
                  ? `<div class="focus-moment-thought">${uiIcon('chat')} 内心：${esc(
                      m.innerThought
                    )}</div>`
                  : ''
              }
            </div>
          </div>`
      )
      .join('');
  }

  function renderFocusTick(): void {
    const el = document.querySelector('#focus-clock');
    if (!el) return;
    const f = activeFocus();
    if (!f) return;
    const ms = focusRemaining(f);
    const sec = Math.ceil(ms / 1000);
    el.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(
      sec % 60
    ).padStart(2, '0')}`;
    const ring = document.querySelector<HTMLElement>('#focus-ring');
    if (ring?.style?.setProperty) {
      ring.style.setProperty(
        '--progress',
        String(Math.min(100, 100 * (1 - ms / f.durationMs))) + '%'
      );
    }
  }

  function splitChatBubbles(text: string, r?: RoleData | null): string[] {
    text=splitSceneReply(text).text;
    const bubbles = splitNaturalChatBubbles(text, r || role());
    return bubbles.length ? bubbles : [String(text || '').trim()].filter(Boolean);
  }

  function splitPhoneBubbles(text:string,r:RoleData){return parseBilingualChat(data,splitSceneReply(text).text,chunk=>splitChatBubbles(chunk,r));}

  function deliverPending(r?:RoleData):boolean {
    if(!r?.pendingReplies?.length||r.activation||roleFrozen(r)||!data.roles.includes(r)||livePhone?.owner===r)return false;
    const freezeBefore=structuredClone(r.freeze),worldToolsBefore=data.worldTools;
    const before=r.pendingReplies,chats=r.chats.slice(),events=r.events.length,firstMessage=r.firstMessageState,planBefore=r.meetingPlan,privateBefore=r.personalThreads,memoryBefore=r.memory,proactiveBefore=r.proactive?structuredClone(r.proactive):undefined;
    const previousThoughts=new Map<ChatMessage,ChatMessage['privateThought']>();
    const remaining=[];let changed=false;
    for(const job of before){
      const contact=job.proactiveId?r.proactive?.attempts.find(t=>t.id===job.proactiveId):undefined;
      if(job.proactiveId&&(!contact||proactiveMode(data.settings.proactiveMode)==='off'||!outreachAllowed(r,now(),activeWorldZone())||isRoleInActiveFocus(r)||!proactiveTaskValid(r,contact))){if(contact)finishProactive(r,contact,'cancelled');changed=true;continue;}
      if(job.sources&&((r.scene||r.play)||!job.sources.every(source=>sourceStillValid(r,source)))){changed=true;continue;}
      if(job.dueAt>now()){remaining.push(job);continue;}
      const turnId=job.replyTurnId||job.id;
      for(const [index,bubble] of job.bubbles.entries()){
        const at=Number.isFinite(job.replyAt)&&job.replyAt!>=0&&job.replyAt!<=now()?job.replyAt!+index:now()+index,item:ChatMessage={id:uid(),speaker:'char',...bilingualFields(data,{original:bubble,zh:job.translationsZh?.[index]||''}),at,replyTo:job.replyTo,replyTurnId:turnId,status:'active',...(job.proactiveId?{proactive:true}:{}),...(job.sources?{replySourceIds:job.sources.map(m=>m.id)}:{})};
        if(job.sceneReply&&index===job.bubbles.length-1)item.sceneReply=job.sceneReply;
        const pos=job.replyAt!==undefined?r.chats.findIndex(m=>m.at>at):-1;if(pos<0)r.chats.push(item);else r.chats.splice(pos,0,item);eMemory(r,item.text,'char','chat',at,item.id);
        if(r.firstMessageState?.status!=='ready')r.firstMessageState={status:'ready',updatedAt:at};
      }
      if(job.imprintReply){
        const next=settleImprints(data,r,job.imprintReply,turnId,Math.max(...r.chats.filter(m=>m.replyTurnId===turnId).map(m=>m.at)));
        if(next)data.worldTools=next;
      }
      if(job.freezeContext)recordFreezeContext(r,job.freezeContext,r.chats.filter(m=>m.replyTurnId===turnId&&m.speaker==='char').map(m=>m.text).join('\n'),now());
      if(contact)recordProactiveDelivery(r,contact);
      if(job.timelineReply){
        const {ticket,payload,publicText}=job.timelineReply,aux=timelinePayload(payload);
        const bubbles=r.chats.filter(m=>m.replyTurnId===turnId&&m.speaker==='char');
        for(const message of bubbles)previousThoughts.set(message,message.privateThought);
        attachThoughts(r,bubbles,aux,ticket.id);
        // Settle only an already-returned legacy attachment; new phone requests have life=false.
        if(ticket.life&&ticket.zone===data.worldTimeZone&&data.settings.autonomousLife!==false&&!monitorTaskFor(data,r,now(),[]))applyTimeline(r,ticket,aux,now(),timelineFocusSpans(r,now()),publicText);
      }
      if(job.personalReply)applyPersonalReply(r,job.personalReply.ticket,job.personalReply.payload,Number.isFinite(job.replyAt)?job.replyAt!:now(),r.chats.filter(m=>m.replyTurnId===turnId));
      if(contact&&before.filter(other=>other.proactiveId===contact.id).at(-1)===job)finishProactive(r,contact,'sent');
      changed=true;
    }
    r.pendingReplies=remaining;
    if(changed){r.meetingPlan=meetingPlan(r,now());syncRoleMemory(r,now());}
    if(changed&&!save()){for(const [message,thought]of previousThoughts)message.privateThought=thought;r.pendingReplies=before;r.chats=chats;r.events.length=events;r.firstMessageState=firstMessage;r.meetingPlan=planBefore;r.personalThreads=privateBefore;r.memory=memoryBefore;r.proactive=proactiveBefore;r.freeze=freezeBefore;data.worldTools=worldToolsBefore;return false;}
    if(changed)resumeLocalSceneReplies(r);
    return changed;
  }

  function simulate(r: RoleData): void {
    const end = now();if(r.activation||roleFrozen(r,end))return;
    if(awaitingNainOpening(r)){r.lifeAt=end;return;}
    if (!Number.isFinite(r.lifeAt)) r.lifeAt = end;
    if (end <= r.lifeAt) return;
    // Elapsed time advances without fabricating hourly life events or proactive messages.
    r.lifeAt = end;
    syncRoleDiaryTasks(r, data.settings, end,{zone:activeWorldZone()});
    if (canUseRealModel(data.settings)) {
      void processDiaryQueue();
    }
  }

  const glyph = (name:string):string => uiIcon(name,'app-symbol');

  const header = (title: string, back = 'home', right = ''): string =>
    `<div class="top"><button class="back-btn" data-action="view" data-view="${esc(
      back
    )}" aria-label="返回">‹ <span>返回</span></button><div class="grow"><h1>${esc(
      title
    )}</h1></div>${right}${back!=='home'?`<button type="button" class="icon-btn mobile-home" data-action="home" aria-label="返回手机桌面">${uiIcon('home')}</button>`:''}</div>`;

  const appTile = (id: string, name: string): string =>
    `<button class="app-icon" data-action="view" data-view="${id}" aria-label="打开${name}"><span class="tile tile-${id}">${uiIcon(id,'app-symbol',true)}</span><span class="app-name">${name}</span></button>`;

  const dock = (): string =>
    `<nav class="dock" aria-label="常用应用">${[
      ['chat', '聊天'],
      ['focus', '自习室'],
      ['drama', '戏剧'],
      ['terminal', '终端'],
    ]
      .map(([id, name]) => appTile(id, name))
      .join('')}</nav>`;

  const shell = (content: string, hasDock = true): string =>
    `<div class="shell"><div class="phone ${
      view === 'home'
        ? 'home-view'
        : view === 'landing'
        ? 'landing-view'
        : view === 'novel' || view === 'meetingdetail'
        ? 'novel-view'+(view==='meetingdetail'?' meeting-record-view':'')
        : view === 'intermission'
        ? 'novel-view intermission-view'
        : view === 'chat'
        ? 'chat-view'
        : 'app-view'
    } theme-${esc(
      appearanceTheme(data.theme)
    )}"><div class="wallpaper${data.wallpaperMediaId?' has-custom-wallpaper':''}" aria-hidden="true">${data.wallpaperMediaId?`<img class="wallpaper-image" data-media-id="${esc(data.wallpaperMediaId)}" alt="">`:''}</div><aside class="world-save-notice" data-world-save-notice hidden><span role="status"></span> <button class="btn small secondary" data-action="reloadworld">重新读取</button></aside>${content}${
      hasDock && view === 'home' ? dock() : ''
    }<button class="home-indicator" data-action="home" aria-label="返回手机桌面"><span></span></button></div></div>`;

  function screenLanding(): string {
    const u = data.user || {
      name: '',
      pronouns: '',
      identity: '',
      background: '',
      notes: '',
    };
    const hasUserDetails = Boolean(
      (u.identity && u.identity.trim()) ||
        (u.background && u.background.trim()) ||
        (u.notes && u.notes.trim())
    );
    const userSub = u.pronouns
      ? `${u.pronouns} · 名字、身份、背景、性格及其他设定`
      : '名字、身份、背景、性格及其他设定';

    return shell(
      `<div class="landing" data-testid="landing-page">
        <header class="landing-heading">
          <div class="landing-brand-lockup">
            <div class="landing-mark"><img class="landing-mark-icon" src="${LANDING_MARK_ICON_DATA_URL}" data-icon-src="${BRAND_ICON_ASSET_PATH}" alt="Elsewhere" /></div>
            <div class="landing-heading-copy">
              <div class="logo">ELSEWHERE / PERSONAL SPACE</div>
              <h1 class="brand">欢迎回来。</h1>
              <p class="lead">选择一个角色，打开你们的手机。</p>
            </div>
          </div>
          ${renderPortfolioSwitcher()}
        </header>

        <section class="landing-card landing-profile-card" data-testid="card-my-profile" aria-label="我的资料">
          <div class="landing-card-header">
            <div class="landing-card-title-group">
              <h2 class="landing-card-title">我的资料</h2>
              <span class="landing-card-subtitle">当前身份 · 可逐角色覆写</span>
            </div>
            <button type="button" class="btn small ghost landing-card-action" data-action="view" data-view="userprofile">编辑资料</button>
          </div>
          <div class="landing-card-body landing-profile-scroll" data-testid="profile-scroll-area">
            <button type="button" class="role profile-entry-row" data-action="view" data-view="userprofile">
              ${userAvatarTag(u, 'avatar')}
              <span class="login-role-info">
                <span class="who">${esc(u.name || '填写我自己的信息')}</span>
                <span class="about">${esc(userSub)}</span>
              </span>
              <span class="right" aria-hidden="true">›</span>
            </button>${
              hasUserDetails
                ? `<div class="landing-user-details" data-testid="profile-details-content">${
                    u.identity && u.identity.trim()
                      ? `<div class="landing-user-detail-item"><span class="detail-label">现实/通用身份</span><div class="detail-text">${esc(
                          u.identity
                        )}</div></div>`
                      : ''
                  }${
                    u.background && u.background.trim()
                      ? `<div class="landing-user-detail-item"><span class="detail-label">背景与经历</span><div class="detail-text">${esc(
                          u.background
                        )}</div></div>`
                      : ''
                  }${
                    u.notes && u.notes.trim()
                      ? `<div class="landing-user-detail-item"><span class="detail-label">性格、习惯与边界</span><div class="detail-text">${esc(
                          u.notes
                        )}</div></div>`
                      : ''
                  }</div>`
                : ''
            }
          </div>
        </section>

        <section class="landing-card landing-roles-card" data-testid="card-my-roles" aria-label="我的角色">
          <div class="landing-card-header">
            <div class="landing-card-title-group">
              <h2 class="landing-card-title">我的角色</h2>
              <span class="landing-role-count" data-testid="role-count-badge">${
                data.roles.length
              } 个</span>
            </div>
            <button type="button" class="btn small landing-create-btn" data-action="newrole" data-testid="create-role-btn">＋ 创建角色</button>
          </div>
          <div class="landing-card-body landing-roles-scroll" data-testid="roles-scroll-area">
            ${
              data.roles.length
                ? data.roles
                    .map(
                      (r, idx) =>
                        `<div class="role role-row" data-role-index="${idx}" data-role-id="${esc(
                          r.id
                        )}"><button type="button" class="role-main" data-action="enter" data-id="${esc(
                          r.id
                        )}">${avatarTag(
                          r,
                          'avatar'
                        )}<span class="login-role-info"><span class="who">${esc(
                          r.name
                        )}</span><span class="about">${esc(r.job)} · ${esc(
                          r.place
                        )}</span></span><span class="right" aria-hidden="true">›</span></button><button type="button" class="role-edit" aria-label="编辑${esc(
                          r.name
                        )}" title="编辑角色" data-action="editrole" data-id="${esc(
                          r.id
                        )}">${glyph('profile')}</button></div>`
                    )
                    .join('')
                : `<div class="landing-empty-roles">还没有角色，点击右上角「创建角色」开始一段新的人生。</div>`
            }
          </div>
        </section>

        <section class="landing-backup-bar" data-testid="landing-backup-section" aria-label="存档与跨地址迁移">
          <div class="landing-backup-info">
            <strong class="landing-backup-title">存档与跨地址迁移</strong>
            <span>支持从旧版或本地备份一键恢复角色与媒体附件，或下载单文件离线版</span>
          </div>
          <div class="landing-backup-actions">
            <button type="button" class="btn small secondary" data-action="export">导出备份</button>
            <label class="btn small ghost landing-restore-btn">恢复备份<input id="landing-backup-file" type="file" accept=".json" hidden></label>
            <button type="button" class="btn small ghost" data-action="downloadstandalone">下载独立离线版 (.html)</button>
            <button type="button" class="btn small secondary archive-reset-btn" data-action="resetarchives">清空全部存档</button>
          </div>
          ${nainBackupExportSection()}
        </section>

        <div class="footer-note">演示仅预设原创角色奈恩；旧版本已有存档不会被强行删除。</div>
      </div>`,
      false
    );
  }

  function nainBackupKeys(): {key:string;at:number}[] {
    try{
      const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i));
      return keys.flatMap(key=>{
        if(!key?.startsWith(NAIN_BACKUP_PREFIX))return [];
        const stamp=key.slice(key.lastIndexOf(':')+1);
        const at=Number(stamp);
        return /^\d{1,15}$/.test(stamp)&&Number.isFinite(new Date(at).getTime())?[{key,at}]:[];
      }).sort((a,b)=>b.at-a.at);
    }catch{return [];}
  }

  function nainBackupExportSection():string {
    const keys=nainBackupKeys();
    if(!keys.length)return '';
    return `<details class="landing-legacy-backups"><summary>旧版奈恩恢复副本 · ${keys.length} 份</summary>
      <p class="tiny muted">这是旧工具保存的整份存档快照。导出不会改动当前存档。</p>
      <div class="landing-backup-actions">${keys.map(({key,at})=>`<button class="btn small secondary" type="button" data-action="exportnainbackup" data-backup-key="${esc(key)}">导出 ${esc(new Date(at).toLocaleString())}</button>`).join('')}</div></details>`;
  }

  function playerFormFields(values:{playerKind?:string;playerWork?:string;playerEra?:string},namePrefix:string):string{
    const kind=values.playerKind||'self',canon=kind==='canon';
    return `<div class="fieldrow"><label for="${namePrefix}-identity-kind">身份类型</label>
      <select id="${namePrefix}-identity-kind" class="field" name="playerKind" data-player-identity-kind>${Object.entries(PLAYER_IDENTITY_LABELS).map(([key,label])=>`<option value="${key}"${kind===key?' selected':''}>${label}</option>`).join('')}</select></div>
      <div data-player-canon-fields${canon?'':' hidden'}>
        <div class="fieldrow"><label for="${namePrefix}-identity-work">作品</label><input id="${namePrefix}-identity-work" class="field" name="playerWork" maxlength="120" value="${esc(values.playerWork||'')}"${canon?' required':' disabled'}></div>
        <div class="fieldrow"><label for="${namePrefix}-identity-era">时间线</label><input id="${namePrefix}-identity-era" class="field" name="playerEra" maxlength="120" value="${esc(values.playerEra||'')}" placeholder="例如：第二季结束后"${canon?' required':' disabled'}></div>
      </div>`;
  }

  function syncPlayerFormFields(select:HTMLSelectElement):void{
    const canon=select.value==='canon',fields=select.form?.querySelector<HTMLElement>('[data-player-canon-fields]');
    if(fields){fields.hidden=!canon;fields.querySelectorAll<HTMLInputElement>('input').forEach(input=>{input.disabled=!canon;input.required=canon;});}
  }

  function renderPortfolioSwitcher():string{
    const rows=portfolioRows(data);
    const current=esc(rows[0].user.name.trim()||'我的档案');
    if(rows.length===1)return `<span class="landing-portfolio landing-portfolio-label" data-testid="landing-portfolio">${current}</span>`;
    return `<details class="landing-portfolio" data-testid="landing-portfolio">
      <summary class="landing-portfolio-label" aria-label="当前档案：${current}"><span class="landing-portfolio-name">${current}</span><span aria-hidden="true">${uiIcon('down')}</span></summary>
      <div class="landing-portfolio-list" aria-label="切换档案">${rows.filter(row=>!row.active).map(({id,user})=>
        `<button type="button" data-action="switchportfolio" data-id="${esc(id)}">${esc(user.name.trim()||'原有身份')}${user.playerIdentity?`<small>${PLAYER_IDENTITY_LABELS[user.playerIdentity.kind]}</small>`:''}</button>`
      ).join('')}</div></details>`;
  }

  function currentPlayerFields(user:UserProfileData):Record<string,string>{
    const player=user.playerIdentity;
    return {
      name:user.name||'',pronouns:user.pronouns||'',background:user.background||'',notes:user.notes||'',
      playerKind:player?.kind||'self',playerWork:player?.kind==='canon'?player.work:'',playerEra:player?.kind==='canon'?player.era:''
    };
  }

  function portfolioFormFields(fd:FormData){
    return {kind:String(fd.get('playerKind')||'self') as PlayerIdentityKind,
      name:String(fd.get('name')||''),work:String(fd.get('playerWork')||''),era:String(fd.get('playerEra')||'')};
  }

  function portfolioCanSwitch(creating:boolean):boolean {
    if(isComposing||busy||exportingBackup||restoringBackup||activeModelReads.size||activeChatRequests.size||
      livePhone||voiceOperation||voiceFinishing.size||avatarLoadingIds.size||stickerPackBusy||diaryQueueBusy||
      lifeBusy||proactiveBusy||focusLiveOperation||focusSummaryOperation||studyJoinBusy||activeFocus()){
      notify('还有任务正在进行。请先完成或结束当前任务，再切换身份。');return false;
    }
    if(view==='userprofile'){
      const form=captureFormValues('user-profile-form'),previous=currentPlayerFields(data.user);
      const newForm=captureFormValues('portfolio-create-form');
      if(!creating&&newForm&&['name','playerWork','playerEra'].some(key=>newForm[key]?.trim())){
        notify('请先保存或清空正在填写的新身份。');return false;
      }
      if(draftUserAvatarBlob||draftUserAvatarRemove||(draftUserFrame&&JSON.stringify(draftUserFrame)!==JSON.stringify(buildStagedFrameFromOwner(data.user)))||
        (form&&Object.entries(previous).some(([key,value])=>(form[key]||'')!==value))){
        notify('请先保存或取消当前资料修改，再切换身份。');return false;
      }
    }
    captureDrafts();
    const namespace=draftNamespace(data);
    for(const [scope,value] of draftMemory){
      if(!value)continue;
      try{if(namespace&&sessionStorage.getItem(namespace+scope)===value)continue;}catch{/* This draft only exists in this document. */}
      notify('有聊天草稿未能保存到本标签页。请先发送或复制草稿。');return false;
    }
    return true;
  }

  function activatePortfolio(selection:string|PortfolioEntry):void {
    if(portfolioSwitching||!portfolioCanSwitch(typeof selection!=='string')||!checkWriteAccess())return;
    try{
      const next=switchPortfolio(data,selection);
      if(next===data)return;
      const raw=JSON.stringify(next);
      validateStoredWorld(JSON.parse(raw));
      if(!saveSession.writeAndSeal(raw)){notify(saveError());refreshSaveAccess();return;}
      // A document runs one world only: stale model/recording callbacks cannot write or read another projection.
      portfolioSwitching=true;
      window.location.reload();
    }catch(error){notify(error instanceof Error?error.message:'身份未能安全切换。');}
  }

  function screenUserProfile(): string {
    const u = data.user;
    const stagedFrame = getOrInitUserFrameDraft();
    const previewUser: UserProfileData = {
      ...u,
      avatarCrop:draftUserAvatarPreviewUrl?draftUserAvatarCrop:u.avatarCrop,
      frameId: stagedFrame.frameId,
      frameMediaId: stagedFrame.frameMediaId,
      frameData: stagedFrame.frameData,
      frameScale: stagedFrame.frameScale,
      frameX: stagedFrame.frameX,
      frameY: stagedFrame.frameY,
      frameLayoutVersion: stagedFrame.frameLayoutVersion,
    };
    const fv = {...currentPlayerFields(u),...draftUserFormValues};
    const hasActiveUserAvatar = Boolean(
      draftUserAvatarPreviewUrl || (!draftUserAvatarRemove && u.avatarMediaId)
    );
    const statusLabel = draftUserAvatarPreviewUrl
      ? '已选择新头像（点击下方「保存我的资料」后生效）'
      : draftUserAvatarRemove
      ? '已标记移除头像（保存后恢复默认占位头像）'
      : u.avatarMediaId
      ? '当前已设置全局个人头像'
      : '默认占位头像 · 支持 PNG / JPG / WebP / GIF';

    const userFrameSummary = formatFrameDraftSummary(stagedFrame, u);

    return shell(
      `${header(
        '我的资料',
        'landing'
      )}<div class="viewport"><div class="h2">在这些世界里，你是谁？</div><p class="sub">当前身份里的角色默认认识这份资料。不同身份各有自己的角色、聊天、日记和关系。针对单个角色的称呼或秘密，仍可在该角色的「人物」页面填写。</p>
      <div class="card"><details class="portfolio-create-identity"><summary>新增身份</summary>
        <form id="portfolio-create-form" class="fieldrow">
          <p class="sub">新身份从自己的空世界开始。旧身份和记录不会改变。</p>
          <label for="portfolio-create-name">名字 / 称呼</label><input id="portfolio-create-name" class="field" name="name" required maxlength="80">
          ${playerFormFields({},'portfolio-create')}
          <button class="btn small secondary" type="submit">保存并切换到此身份</button>
        </form></details></div><form id="user-profile-form">
        <div class="card avatar-editor-card" data-testid="user-avatar-editor">
          <div class="avatar-editor-row">
            ${userAvatarTag(previewUser, 'avatar large avatar-preview-box', {
              previewUrl: draftUserAvatarPreviewUrl,
              removed: draftUserAvatarRemove,
              fallbackName: fv.name || u.name || '我',
            })}
            <div class="avatar-editor-meta">
              <div class="avatar-editor-title">个人头像（全局用户资料）</div>
              <div class="avatar-editor-sub" data-testid="user-avatar-status">${esc(
                statusLabel
              )}</div>
              <div class="avatar-editor-sub tiny" data-testid="user-frame-current-label" style="margin-top:2px">${esc(
                userFrameSummary
              )}</div>
              <div class="avatar-editor-actions">
                <label class="btn small secondary avatar-upload-label" data-testid="user-avatar-upload-btn">
                  ${hasActiveUserAvatar ? '更换头像' : '上传头像'}
                  <input type="file" id="user-avatar-input" data-testid="user-avatar-input" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
                </label>
                <button type="button" class="btn small secondary" data-action="openframemodal" data-owner="user" data-testid="open-user-frame-modal-btn">选择头像框</button>
                ${
                  hasActiveUserAvatar
                    ? `<button type="button" class="btn small ghost" data-action="removeuseravatar" data-testid="remove-user-avatar-btn">移除头像</button>`
                    : ''
                }
              </div>
            </div>
          </div>
          <div class="avatar-privacy-hint">本地图片保存在浏览器 IndexedDB 媒体库，支持备份导出与恢复；个人头像框与各角色头像框彼此独立。</div>
        </div>
        <div class="card"><p class="sub">这里修改的是当前身份，不会新建一套聊天。想扮演另一位人物，请使用上面的「新增身份」。</p>${playerFormFields(fv,'portfolio-edit')}<div class="fieldrow"><label>我的名字 / 称呼</label><input class="field" name="name" value="${esc(
          fv.name
        )}" maxlength="80" placeholder="角色应该怎样叫我？"></div><div class="fieldrow"><label>代词 / 称谓（可选）</label><input class="field" name="pronouns" value="${esc(
        fv.pronouns
      )}" maxlength="100" placeholder="例如：她 / 他 / TA"></div><div class="fieldrow"><label>过往经历 / 背景</label><textarea class="field long-field" name="background" placeholder="角色应该知道的背景……">${esc(
        fv.background
      )}</textarea></div><div class="fieldrow"><label>其他补充</label><textarea class="field" name="notes" placeholder="补充描述……">${esc(
        fv.notes
      )}</textarea></div><button class="btn full" type="submit" data-testid="save-user-profile-btn">保存我的资料</button><button class="btn full secondary" type="button" data-action="canceluserprofile" data-testid="cancel-user-profile-btn" style="margin-top:8px">取消修改并返回</button></div></form>
      </div>${frameModalOwner === 'user' ? renderAvatarFrameModal('user', u) : ''}`,
      false
    );
  }

  const wizardLabels=['基本信息','角色历史','初次互动'];
  function renderRoleWizard(fv:Record<string,string>,avatarCard:string,nameField:string):string {
    const type=fv.isCanon==='yes',pair=roleHistoryPairs[roleHistoryChoice];
    const field=(label:string,key:string,max:number,multi=false)=>{
      const attributes=`id="role-new-${key}" class="field" name="${key}" maxlength="${max}"`;
      return `<div class="fieldrow"><label for="role-new-${key}">${label}</label>${multi?`<textarea ${attributes}>${esc(fv[key]||'')}</textarea>`:`<input ${attributes} value="${esc(fv[key]||'')}">`}</div>`;
    };
    return shell(`${header('创建角色','landing')}<div class="viewport role-create"><form id="role-form" novalidate>
      <div class="role-create-tabs" role="group" aria-label="创建步骤">${wizardLabels.map((title,i)=>`<button class="btn small ${roleWizardTab===i?'':'secondary'}" type="button" data-action="role-wizard-tab" data-id="${i}" aria-pressed="${roleWizardTab===i}">${i+1}. ${title}</button>`).join('')}</div>
      <section ${roleWizardTab===0?'':'hidden'} aria-label="基本信息">${nameField}${avatarCard}
        <label class="role-canon-toggle"><input type="checkbox" name="isCanon" id="role-canon-toggle" value="yes" ${type?'checked':''}> 同人角色</label>
        <div id="role-canon-fields" ${type?'':'hidden'}>${field('原作','canonWork',120)}${field('原作时间线','canonEra',120)}</div>
        <div id="role-original-fields" ${type?'hidden':''}>${field('年龄','age',60)}${field('外貌','appearance',1000,true)}${field('职业','job',150)}${field('世界观','place',1000,true)}${field('性格特征','traits',2000,true)}</div>
      </section>
      <section ${roleWizardTab===1?'':'hidden'} aria-label="角色历史">
        <p class="sub">可选。第一次进入角色手机时，AI 会整理分类、关键词和小结。这些会归入正式记忆，不会变成新聊天里的消息。</p>
        ${field('写下角色历史','roleHistory',6000,true)}
        <label class="btn small secondary avatar-upload-label">导入聊天 JSON<input type="file" id="role-history-file" accept=".json,application/json" hidden></label>
        <p class="sub">支持 Parallel 的文字存档和单段聊天 JSON。只导入你选中的聊天文字，不带附件或 API 设置。</p>
        ${roleHistoryStatus?`<p class="sub" role="status">${esc(roleHistoryStatus)}</p>`:''}
        ${roleHistoryStatus&&!roleHistoryPairs.length?'<button type="button" class="btn small ghost" data-action="role-history-remove">移除文件</button>':''}
        ${roleHistoryPairs.length?`<div class="fieldrow"><label for="role-history-choice">选择要导入的对话</label><select id="role-history-choice" class="field"><option value="-1">请选择</option>${roleHistoryPairs.map((item,i)=>`<option value="${i}" ${i===roleHistoryChoice?'selected':''}>${esc(item.label)}（${item.lines.length} 条）</option>`).join('')}</select></div><button type="button" class="btn small ghost" data-action="role-history-remove">移除导入</button>`:''}
        ${pair?`<details class="card" open><summary>将导入 ${pair.lines.length} 条 · 预览前 6 条</summary>${pair.lines.slice(0,6).map(row=>`<p class="sub"><strong>${esc(row.speaker)}</strong> ${esc(row.text.slice(0,300))}</p>`).join('')}</details>`:''}
      </section>
      <section ${roleWizardTab===2?'':'hidden'} aria-label="初次互动">
        <div class="fieldrow"><label for="role-relationship">你们已经认识吗？</label><select class="field" name="relationshipStart" id="role-relationship"><option value="">请选择</option><option value="known" ${fv.relationshipStart==='known'?'selected':''}>已认识</option><option value="stranger" ${fv.relationshipStart==='stranger'?'selected':''}>不认识</option></select></div>
        <p class="sub" id="role-known-hint" ${fv.relationshipStart==='known'?'':'hidden'}>已认识的角色会发来第一条线上消息。</p>
        <div class="fieldrow" id="role-first-route" ${fv.relationshipStart==='stranger'?'':'hidden'}><label for="role-opening-route">你们怎么认识？</label><select class="field" name="openingRoute" id="role-opening-route"><option value="">请选择</option><option value="online" ${fv.openingRoute==='online'?'selected':''}>线上认识</option><option value="face" ${fv.openingRoute==='face'?'selected':''}>面对面见面</option></select></div>
        ${field('开头（选填，留空由 AI 写）','firstMeetingOpening',FIRST_MEETING_OPENING_LIMIT,true)}
        <p class="sub">确认创建只保存角色，不会调用 AI。第一次进入角色手机才会开始开场准备。</p>
      </section>
      <div class="role-create-actions">${roleWizardTab<2?`<button class="btn full" type="button" data-action="role-wizard-tab" data-id="${roleWizardTab+1}">下一步</button>`:`<button class="btn full" type="submit" data-testid="save-role-form-btn">确认创建</button>`}
        <button class="btn full secondary" type="button" data-action="cancelroleform" data-testid="cancel-role-form-btn">取消并返回</button></div>
      </form></div>`,false);
  }

  function screenRoleForm(): string {
    const r =
      formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : null;
    const stagedFrame = getOrInitRoleFrameDraft(r);
    const previewRole = r
      ? ({
          ...r,
          avatarCrop:draftRoleAvatarPreviewUrl?draftRoleAvatarCrop:r.avatarCrop,
          frameId: stagedFrame.frameId,
          frameMediaId: stagedFrame.frameMediaId,
          frameData: stagedFrame.frameData,
          frameScale: stagedFrame.frameScale,
          frameX: stagedFrame.frameX,
          frameY: stagedFrame.frameY,
          frameLayoutVersion: stagedFrame.frameLayoutVersion,
        } as RoleData)
      : ({
          id: 'new_role_preview',
          avatarCrop:draftRoleAvatarCrop,
          name: draftRoleFormValues?.name || '新',
          frameId: stagedFrame.frameId,
          frameMediaId: stagedFrame.frameMediaId,
          frameData: stagedFrame.frameData,
          frameScale: stagedFrame.frameScale,
          frameX: stagedFrame.frameX,
          frameY: stagedFrame.frameY,
          frameLayoutVersion: stagedFrame.frameLayoutVersion,
        } as RoleData);
    const fv = draftRoleFormValues || {
      name: r?.name || '',
      job: r?.job || '',
      traits: r?.traits || '',
      place: r?.place || '',
      profile: r?.profile || '',
      relationship: r?.relationship || '',
      canonNotes: r?.canonNotes || '',
      canonWork:'',
      canonEra:'',
    };
    const hasActiveRoleAvatar = Boolean(
      draftRoleAvatarPreviewUrl || (!draftRoleAvatarRemove && r?.avatarMediaId)
    );
    const stockAvatar=hasStockNineAvatar(r);
    const roleAvatarStatus = draftRoleAvatarPreviewUrl
      ? '已选择新角色头像（点击下方保存按钮后生效）'
      : draftRoleAvatarRemove
      ? (stockAvatar?'已标记恢复内置默认头像（保存后生效）':'已标记删除头像（保存后恢复角色名首字占位头像）')
      : r?.avatarMediaId
      ? '当前已设置该角色专属头像'
      : stockAvatar?'内置默认头像 · 支持独立上传与更换':'默认首字占位头像 · 支持独立上传与更换';
    const roleFrameSummary = formatFrameDraftSummary(stagedFrame, r);

    const avatarCard=`        <div class="card avatar-editor-card" data-testid="role-avatar-editor">
          <div class="avatar-editor-row">
            ${avatarTag(previewRole, 'avatar large avatar-preview-box', {
              previewUrl: draftRoleAvatarPreviewUrl,
              removed: draftRoleAvatarRemove,
              fallbackName: fv.name || r?.name || '新',
            })}
            <div class="avatar-editor-meta">
              <div class="avatar-editor-title">角色独立头像</div>
              <div class="avatar-editor-sub" data-testid="role-avatar-status">${esc(
                roleAvatarStatus
              )}</div>
              <div class="avatar-editor-sub tiny" ${r?'':'hidden'} data-testid="role-frame-current-label" style="margin-top:2px">${esc(
                roleFrameSummary
              )}</div>
              <div class="avatar-editor-actions">
                <label class="btn small secondary avatar-upload-label" data-testid="role-avatar-upload-btn">
                  ${hasActiveRoleAvatar||stockAvatar ? '更换头像' : '上传头像'}
                  <input type="file" id="role-avatar-input" data-testid="role-avatar-input" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
                </label>
                <button type="button" class="btn small secondary" data-action="openframemodal" data-owner="role" data-testid="open-role-frame-modal-btn" ${r?'':'hidden'}>选择头像框</button>
                ${
                  hasActiveRoleAvatar
                    ? `<button type="button" class="btn small ghost" data-action="removeroleavatar" data-testid="remove-role-avatar-btn">${stockAvatar?'恢复默认头像':'删除头像'}</button>`
                    : ''
                }
              </div>
            </div>
          </div>
          <div class="avatar-privacy-hint">每个角色头像与头像框彼此独立并联动角色选择页、桌面、聊天与人物页；修改头像不会重置人设、聊天、记忆或头像框。</div>
        </div>
`;
    const nameField=`        <div class="fieldrow"><label for="role-name">名字</label><input id="role-name" class="field" name="name" required maxlength="60" value="${esc(
          fv.name
        )}" placeholder="角色名字"></div>`;
    if(!r)return renderRoleWizard(fv,avatarCard,nameField);
    return shell(
      `${header('编辑角色',roleFormReturnView)}<div class="viewport"><div class="h2">修订角色资料</div>
      <p class="sub">仅修改作者设定、头像与头像框，保留全部聊天、记忆、日记与时间线；未点击保存直接返回不会覆盖原设置。</p>
      ${r.canonIdentity?'<p class="sub">原作身份：'+esc(r.canonIdentity.name+' · '+r.canonIdentity.work+' · '+(r.canonIdentity.requestedEra||r.canonIdentity.era))+'</p>':''}
      <form id="role-form">${avatarCard}${nameField}
      <div class="fieldrow"><label>职业 / 日常身份</label><input class="field" name="job" maxlength="150" value="${esc(fv.job)}" placeholder="角色如何生活"></div>
      <div class="fieldrow"><label>性格与表达习惯</label><textarea class="field" name="traits" placeholder="不要只写标签，也可以写行为习惯">${esc(fv.traits)}</textarea></div>
      <div class="fieldrow"><label>生活区域 / 世界</label><input class="field" name="place" maxlength="150" value="${esc(fv.place)}"></div>
      <div class="fieldrow"><label>完整角色定义 / 原作设定</label><textarea class="field long-field" name="profile" placeholder="角色完整过去、性格、行动边界、世界观……">${esc(fv.profile)}</textarea></div>
      <div class="fieldrow"><label>当前关系与故事起点</label><textarea class="field" name="relationship" placeholder="例如：初识的邻居 / 多年前的搭档">${esc(fv.relationship)}</textarea></div>
      <div class="fieldrow"><label>背景补充 / 原作时间线说明</label><textarea class="field" name="canonNotes">${esc(fv.canonNotes)}</textarea></div>
      <button class="btn full" type="submit" data-testid="save-role-form-btn">保存角色修改</button>
      <button class="btn full secondary" type="button" data-action="cancelroleform" data-testid="cancel-role-form-btn" style="margin-top:8px">取消修改并返回</button></form>
      <div class="card danger-zone"><h3>删除这个角色</h3><p>会连同该角色的聊天、日记、记忆、戏剧与个人手机设置一并删除。请先导出完整备份。</p><div class="row"><button class="btn small secondary" data-action="export">导出备份</button><button class="btn small danger-btn" data-action="askdelete" data-id="${esc(r.id)}">删除 ${esc(r.name)}</button></div></div>
      </div>${frameModalOwner==='role'?renderAvatarFrameModal('role',r):''}`,false
    );
  }

  function screenDeleteRole(): string {
    const r = data.roles.find((x) => x.id === deleteRoleId);
    if (!r) {
      view = 'landing';
      return screenLanding();
    }
    return shell(
      `${header(
        '确认删除',
        'roleform'
      )}<div class="viewport"><div class="h2">真的要删除 ${esc(
        r.name
      )} 吗？</div><div class="card danger-zone"><p>这会清除角色本地的全部聊天、角色日记、四层记忆索引、戏剧档案与独立手机外观。共享的 DDL、To-do 和用户全局资料不会受到影响。</p><p><b>删除后无法撤销。</b> 建议先导出备份。</p><form id="delete-role-form"><div class="fieldrow"><label>输入角色名字「${esc(
        r.name
      )}」确认</label><input class="field" name="confirmName" autocomplete="off" required placeholder="输入完整名字"></div><button class="btn full danger-btn">确认永久删除</button></form><button class="btn full secondary" data-action="canceldelete" style="margin-top:10px">取消，保留角色</button></div></div>`,
      false
    );
  }

  const homePager=createHomePager();
  const homeTasks=createHomeTasks({tasks:()=>data.sharedTasks!,save,notify,glyph});
  const chatHistory=createChatHistory({world:()=>data,owner:()=>role(),isChat:()=>view==='chat',refresh:()=>patchDynamicRegionsOnTick()});

  let worldTab:WorldTab='rules',worldEditing:string|undefined;
  const worldStories=new WeakMap<AppData,StoryView>();
  const storyView=():StoryView=>worldStories.get(data)||{stage:'list'};
  function showStory(page:StoryView):void {
    worldStories.set(data,page);render(false);
    if(page.stage==='thread'){
      const area=document.querySelector<HTMLElement>('.world-story-transcript');
      if(area)area.scrollTop=area.scrollHeight;
    }
  }
  function screenWorldTools():string {
    return shell(header('世界扰动')+'<div class="viewport world-tools">'+renderWorldTools(data,worldTab,worldEditing,storyView())+'</div>',false);
  }
  function commitWorldTools(change:Parameters<typeof updateWorldTools>[1]):boolean{
    if(!checkWriteAccess())return false;
    try{
      const before=data.worldTools;
      data.worldTools=updateWorldTools(data,change);
      if(save())return true;
      data.worldTools=before;
      return false;
    }catch(error){notify(error instanceof Error?error.message:'未保存世界设定');return false;}
  }
  function saveStoryBranches(world:AppData,rows:ParallelBranch[]):boolean {
    const before=world.worldTools;
    world.worldTools={...worldTools(world),branches:rows};
    if(save())return true;
    world.worldTools=before;return false;
  }
  async function requestWorldStory(id:string,draft:string):Promise<void>{
    const world=data,current=storyView(),input=draft.trim();
    if(current.id!==id||current.stage!=='thread'||current.busy||!checkWriteAccess())return;
    const branch=branches(world).find(s=>s.id===id);
    const selected=world.roles.find(r=>!r.activation&&r.id===branch?.roleId);
    if(!selected||!branch)return notify('角色或故事已不在当前档案。');
    if(branch.turns.length&&(!input||input.length>BRANCH_INPUT_LIMIT))return notify('请填写要接续的内容。');
    const operation:StoryView={stage:'thread',id,draft,busy:true};
    showStory(operation);
    const connection=apiConnectionVersion,credential=token,settings={...world.settings};
    const owned=()=>data===world&&worldStories.get(world)===operation;
    const valid=()=>owned()&&world.roles.includes(selected)&&branches(world).find(s=>s.id===id)===branch&&
      connection===apiConnectionVersion&&credential===token&&saveSession.current();
    try{
      if(!credential.trim()||!canUseRealModel(settings))throw Error('尚未连接模型，请到终端配置 API。');
      const result=await readModelBeforeDeadline(async signal=>{
        // This branch uses the face-to-face writing preset, but not the real meeting or its availability gates.
        const preset=await loadRequestPreset('meeting',selected.id,signal);
        if(!valid()||signal.aborted)throw Error('档案或故事已变化，未发送请求。');
        const messages=requestMessages(branchConversation(world,selected,branch,branch.turns.length?input:'',now(),preset));
        if(!valid()||signal.aborted)throw Error('档案或故事已变化，未发送请求。');
        const response=await postModel('parallel-world',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{
          method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},
          body:{model:settings.model,messages,temperature:settings.temperature,stream:false,...completionLimit(settings,'parallel-world')},
        },undefined,{role:selected,taskId:branch.id,presetTrace:{presetId:preset.actualPresetId,entries:preset.elsewherePreset?.entries.map(({id,name,role,enabled,content})=>({id,name,role,enabled,chars:content.length}))}});
        return parseChatResponse(await readObservedChatBody(response));
      });
      if(!valid())throw Error('档案、API 或故事已变化，未采用这次回复。');
      const next=continueBranch(branch,branch.turns.length?input:'',branchProse(result),now());
      if(!saveStoryBranches(world,branches(world).map(s=>s===branch?next:s)))throw Error('未能保存这次续写，旧正文已保留。');
      operation.draft='';
    }catch(error){
      if(owned())operation.error='续写失败：'+(error instanceof Error?error.message:'请重试。');
    }finally{
      operation.busy=false;
      if(owned()&&view==='worldtools'&&worldTab==='story')showStory(operation);
    }
  }

  function screenHome(): string {
    const r = role()!;
    const a = activity(r, now());
    const pending = pendingFor(r);
    const when = new Date(Date.now());
    const weekdays = [
      '星期日',
      '星期一',
      '星期二',
      '星期三',
      '星期四',
      '星期五',
      '星期六',
    ];
    const activeChats = getActiveMessages(r.chats);
    const awaitingFirst =
      !activeChats.length && r.firstMessageState?.status === 'awaiting_api';
    const captionText = pending
      ? `${pending} 条消息等待回复`
      : awaitingFirst
      ? '等待连接模型生成首条消息'
      : esc(a.doing);

    return shell(
      `<div class="home-launcher"><div class="home-topbar-area"><div class="home-topbar-shell"><div class="home-topbar-glass" aria-hidden="true"></div><nav class="home-topbar-content" aria-label="首页导航"><span class="home-topbar-brand">ELSEWHERE</span><div class="home-topbar-links"><button type="button" class="home-topbar-button" data-action="view" data-view="userprofile" aria-label="编辑我的资料">我的资料</button><button type="button" class="home-topbar-button" data-action="view" data-view="roleinfo">角色资料</button></div><button type="button" class="home-topbar-button home-role-switch" data-action="view" data-view="landing" aria-label="切换角色" title="当前角色：${esc(r.name)}"><b class="home-role-name">${esc(r.name)}</b><span>切换角色</span>${uiIcon('down')}</button></nav></div></div><div class="home-pages" tabindex="0" aria-label="手机桌面分页"><section class="home-page" aria-label="第一页：时钟与任务"><div class="home-desktop">
 <div class="homescreen-clock"><div class="homescreen-date">${
   when.getMonth() + 1
 }月${when.getDate()}日 · ${
        weekdays[when.getDay()]
      }</div><div class="homescreen-time">${hm(Date.now())}</div></div>
 <button class="home-widget" data-action="openconversation" data-role-id="${esc(r.id)}"><div class="home-widget-top"><div class="widget-person">${avatarTag(
   r,
   'widget-avatar'
 )}<div><b>${esc(r.name)}</b><small>${esc(a.label)}${a.where?' · '+esc(a.where):''}</small></div></div><span class="widget-arrow">›</span></div><div class="widget-divider"></div><div class="widget-bottom"><span class="widget-caption">${captionText}</span><span class="widget-action">${r.scene&&r.scene.endedAt===undefined?'返回见面':'打开聊天'} →</span></div></button>
 <div class="shared-widgets" id="home-task-cards">${homeTasks.renderCards()}</div>

 ${
   activeFocus()
     ? `<button class="home-ongoing" data-action="view" data-view="focus">专注 · 正在${
         activeFocus()!.phase === 'break' ? '休息' : '专注'
       } · 继续计时 <span>›</span></button>`
     : ''
 }
 ${r.play?`<button class="home-ongoing" data-action="resume">${uiIcon('drama')} 继续未落幕的戏剧 <span>›</span></button>`:''}

 </div></section><section class="home-page home-page-apps" aria-label="第二页：应用"><div class="home-desktop">
 <div class="home-apps">${[
   ['diary', '日记'],
   ['monitor', '监控'],
   ['status', '状态'],
   ['presets', '预设'],
   ['worldtools', '世界扰动'],
 ]
   .map(([id, name]) => appTile(id, name))
   .join('')}</div>
 </div></section></div></div><nav class="page-dots" aria-label="桌面分页"><button type="button" data-home-page="0" aria-label="第一页：时钟与任务"><span></span></button><button type="button" data-home-page="1" aria-label="第二页：日记、监控、状态、预设与世界扰动"><span></span></button></nav>`
    );
  }

  const legacyStickerNames:Record<string,string>={cat:'猫咪',bear:'小熊',heart:'爱心',sparkle:'闪亮',coffee:'咖啡',moon:'晚安',flower:'花花',dice:'骰子'};

  function attachmentIcon(kind: string): string {
    const paths: Record<string, string> = {
      voicecall:'<path d="M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-3-1-6-4-7-7l2-2z"/>',
      videocall:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
      voice:
        '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4m-4 0h8"/>',
      location:'<path d="M19 10c0 4-7 10-7 10S5 14 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
      photo:
        '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m5 18 5-5 3 3 3-4 4 5"/>',
      sticker:
        '<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M8 11h.1M16 11h.1M9 15q3 3 6 0"/>',
      packet:
        '<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M3 10h18M9 6l3-4 3 4M12 11v7"/>',
      more: '<path d="M12 4v16M4 12h16"/>',
      close: '<path d="M5 5l14 14M19 5 5 19"/>',
    };
    return `<svg class="attachment-symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
      paths[kind] || paths.more
    }</svg>`;
  }

  function quoteBubbleHtml(m: ChatMessage, r: RoleData): string {
    if (!m.quote) return '';
    const who = m.quote.speaker === 'me' ? '我' : r.name;
    const target=view==='chat'&&typeof m.quote.id==='string'&&m.quote.id;
    return `<${target?'button type="button" data-action="jumpchatquote" data-id="'+esc(target)+'" data-quote-message="'+esc(m.id)+'" data-quote-role="'+esc(r.id)+'" data-quote-world="'+esc(data.draftWorldId||'')+'"':'div'} class="bubble-quote"><b>引用 ${esc(who)}</b>${esc(
      chatLocationSummary(m.quote.text)
    )}</${target?'button':'div'}>`;
  }

  const phoneLocationLabel=(m:ChatMessage)=>!m.kind||m.kind==='chat'?parseChatLocation(m.text):'';
  const phoneLocationMap=()=>`<svg class="phone-location-map" viewBox="0 0 280 125" aria-hidden="true" focusable="false">
    <path class="phone-location-water" d="M223 0h57v125h-73q7-17 5-32-8-26 12-47 10-13-1-46Z"/>
    <path class="phone-location-garden" d="M17 18 64 7l23 38-17 20-46-2Zm156 55 28 13-6 26-43-9Z"/>
    <path class="phone-location-path" d="m-16 89 71-18 32 8 43-34 34-4 34-41M38-15l29 36 36 18 19 28 32 13 31 51M-4 119l74-12 30-34 31 9 41-28 49 3 62-23m-12 63-59 8-28-8-35 21-25 13"/>
    <path class="phone-location-path minor" d="m95-4 58 29m18-17 52 20M-5 33l29 6m0 38 8 31m51 4 22 16m65-88-15 15m54 15 44 12"/>
    <ellipse class="phone-location-pin-shadow" cx="140" cy="86" rx="15" ry="4"/>
    <path class="phone-location-pin" d="M140 81s-20-19-20-31a20 20 0 1 1 40 0c0 12-20 31-20 31Z"/>
    <circle class="phone-location-pin-center" cx="140" cy="49" r="7"/>
  </svg>`;
  function phoneLocationCard(m:ChatMessage,name:string):string{
    return `<button type="button" class="phone-location-card" data-action="openchatlocation" data-id="${esc(m.id)}" aria-label="查看模拟定位：${esc(name)}"><span class="phone-location-card-head"><b>${esc(name)}</b>${m.translationZh?`<small lang="zh-Hans">${esc(m.translationZh)}</small>`:''}</span>${phoneLocationMap()}</button>`;
  }

  function callClock(ms:number):string{const sec=Math.max(0,Math.floor(ms/1000));return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
  function phoneTranscript(r:RoleData,id:string):string{
    const rows=callTurns(r,id);
    return rows.length?rows.map(m=>{const t=m.callTurn!;return '<article class="phone-call-turn '+(m.speaker==='me'?'mine':'theirs')+'"><small>'+esc(m.speaker==='me'?'我':r.name)+' · '+esc(hm(m.at))+'</small>'+(t.description?'<div class="phone-call-description">'+esc(t.description)+'</div>':'')+(t.original?'<div class="phone-call-original">'+esc(t.original)+'</div>':'')+(t.zh?'<div class="phone-call-translation">'+esc(t.zh)+'</div>':'')+'</article>';}).join(''):'<p class="phone-call-empty">尚无实际通话内容</p>';
  }
  function openPhoneCallRecord(r:RoleData,id:string):void{
    const card=callCard(r,id);if(!card?.callRecord)return;
    const c=card.callRecord,dialog=document.createElement('dialog');dialog.className='phone-call-dialog phone-call-archive';
    dialog.setAttribute('aria-label','通话记录');dialog.innerHTML='<header><small>CALL RECORD</small><h2>'+esc(callLabel(c.kind))+'</h2><p>'+esc(r.name)+' · '+callStatusLabel(c.status)+(c.connectedAt!==undefined?' · '+callClock((c.endedAt??now())-c.connectedAt):'')+'</p></header><div class="phone-call-transcript">'+phoneTranscript(r,id)+'</div><footer><button type="button" class="btn secondary" data-call-close>关闭</button></footer>';
    dialog.addEventListener('click',e=>{if((e.target as Element).closest('[data-call-close]'))dialog.close();});
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
  }
  function callOwned(op:LivePhone):boolean{
    return livePhone===op&&!roleFrozen(op.owner)&&data===op.world&&data.roles.includes(op.owner)&&role()===op.owner&&view==='chat'&&!op.owner.scene&&!op.owner.play&&callCard(op.owner,op.card.id)===op.card&&activeChatRequests.get(op.owner.id)===op.controller&&!op.controller.signal.aborted&&op.connection===apiConnectionVersion&&saveSession.current()&&!modelPageHidden;
  }
  function renderPhoneCall(op:LivePhone):void{
    if(livePhone!==op)return;
    const c=op.card.callRecord!,video=c.kind==='video',connected=c.status==='connected',ended=!['dialing','connected'].includes(c.status),r=op.owner;
    op.dialog.innerHTML='<header><small>'+ (video?'VIDEO CALL':'VOICE CALL')+' · 模拟通话</small><h2>'+esc(r.name)+'</h2><p>'+callStatusLabel(c.status)+' <span data-call-clock>'+ (c.connectedAt!==undefined?callClock((c.endedAt??now())-c.connectedAt):'')+'</span></p></header>'+(video?'<div class="phone-video-stage"><div class="phone-video-symbol">'+attachmentIcon('videocall')+'</div><small>模拟视频画面 · 镜头描述见下方</small></div>':'')+'<div class="phone-call-transcript">'+phoneTranscript(r,c.id)+'</div>'+(op.error?'<p class="phone-call-error" role="alert">'+esc(op.error)+'</p>':'')+(op.busy?'<p class="phone-call-wait" role="status">'+(connected?'等待对方回应…':'正在连接…')+'</p>':'')+(connected&&!ended?'<div class="phone-call-compose">'+(video?'<label>镜头内画面（可选）<textarea data-call-visual maxlength="2000" placeholder="只描述镜头内明确可见的内容">'+esc(op.visual)+'</textarea></label>':'')+'<label>你说的话<textarea data-call-draft maxlength="4000" placeholder="输入想说的话">'+esc(op.draft)+'</textarea></label></div>':'')+'<footer>'+(ended?'<button type="button" class="btn secondary" data-call-action="close">关闭</button>':'<button type="button" class="phone-hangup" data-call-action="hangup">挂断</button>'+(connected?'<button type="button" class="btn primary" data-call-action="speak" '+(op.busy||op.retry?'disabled':'')+'>说话</button>':'')+(op.retry&&!op.busy?'<button type="button" class="btn secondary" data-call-action="retry">重试回应</button>':''))+'</footer>';
    const log=op.dialog.querySelector<HTMLElement>('.phone-call-transcript');if(log)log.scrollTop=log.scrollHeight;
  }
  function closePhoneDialog(op:LivePhone,refresh=true):void{
    op.controller.abort();if(activeChatRequests.get(op.owner.id)===op.controller)activeChatRequests.delete(op.owner.id);
    if(livePhone===op)livePhone=null;op.dialog.remove();if(refresh&&data===op.world&&role()===op.owner&&view==='chat')render(false);
  }
  function endPhoneCall(op:LivePhone,status:'ended'|'cancelled'|'interrupted'='ended',reason='你已挂断',refresh=true):void{
    if(livePhone!==op)return;
    const c=op.card.callRecord!,prior={...c},oldText=op.card.text;
    if(data===op.world&&data.roles.includes(op.owner)&&callCard(op.owner,c.id)===op.card&&saveSession.current()){
      if(finishCallCard(op.card,c.status==='dialing'&&status==='ended'?'cancelled':status,now(),reason)&&!save(op.world)){Object.assign(c,prior);delete c.endedAt;if(prior.reason===undefined)delete c.reason;op.card.text=oldText;notify('通话结束记录未确认保存，请重新读取存档');}
    }
    closePhoneDialog(op,refresh);
  }
  async function generatePhoneCall(op:LivePhone,opening:boolean):Promise<void>{
    if(!callOwned(op)||op.busy)return;
    op.busy=true;op.error='';renderPhoneCall(op);
    const r=op.owner,c=op.card.callRecord!,valid=()=>callOwned(op)&&c.status===(opening?'dialing':'connected');
    try{
      const input=opening?'玩家正在拨打你的'+callLabel(c.kind)+'。请判断是否接听。':'在刚刚接通的电话中继续回应玩家最后一次实际发言。';
      const messages=await compileRequest(r,'chat',options=>compileNativeConversation(op.world,r,'chat',input,{...options,nowTs:now(),openingTask:input}),valid,{signal:op.controller.signal});
      if(!valid())return;
      const contract=callPrompt(c.kind,opening)+'\n'+remoteContext(r),system=messages.findIndex(m=>m.role==='system');
      const history=callTurns(r,c.id).slice(-24).map(m=>({role:m.speaker==='me'?'user':'assistant',content:m.text}));
      const wire=[...(system<0?[{role:'system',content:contract},...messages]:messages.map((m,i)=>i===system?{...m,content:m.content+contract}:m)),{role:'system',content:'下列为本通电话已保存的真实发言（若和此前历史重叠，只是同一条消息）。'},...history,{role:'user',content:input}];
      const settings={...op.world.settings};
      const raw=await readModelBeforeDeadline(async signal=>{
        const response=await postModel('call',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:{model:settings.model,messages:wire,stream:false,temperature:+settings.temperature,...completionLimit(settings,'chat')}},undefined,{role:r,taskId:c.id,presetTrace:promptTraces.get(r.id)});
        return parseChatResponse(await readObservedChatBody(response));
      },op.controller.signal);
      if(!valid())return;
      const reply=parseCallReply(raw,c.kind,opening),prior={...c},oldText=op.card.text,chatLen=r.chats.length,eventLen=r.events.length,firstBefore=r.firstMessageState;
      const at=Math.max(now(),c.startedAt,callTurns(r,c.id).at(-1)?.at??0);
      if(opening&&reply.action==='decline')finishCallCard(op.card,'declined',at,'对方未接听');
      else{
        if(opening){c.status='connected';c.connectedAt=at;}
        if(reply.original||reply.description){const item=makeCallTurn(uid(),c,'char',at,reply.original,reply.zh,reply.description);r.chats.push(item);eMemory(r,item.text,'char','chat',at,item.id);r.firstMessageState={status:'ready',updatedAt:at};}
        if(reply.action==='hangup')finishCallCard(op.card,'ended',at,'对方已挂断');else op.card.text=callCardText(c);
      }
      if(!save(op.world)){r.chats.length=chatLen;r.events.length=eventLen;r.firstMessageState=firstBefore;op.card.callRecord=prior;op.card.text=oldText;offerUnstoredReply([reply.description,reply.original,reply.zh].filter(Boolean).join('\n'));throw Error('通话回复保存未确认，原记录保留；重试可能再次计费');}
      op.retry=false;
      if(c.status==='connected')pumpLifeExecution();
    }catch(error){
      if(!valid())return;
      op.error=error instanceof Error?error.message:'通话请求失败';
      if(opening){const old={...c},oldText=op.card.text;finishCallCard(op.card,'error',now(),'连接未成功');if(!save(op.world)){op.card.callRecord=old;op.card.text=oldText;}}
      else op.retry=true;
    }finally{
      op.busy=false;
      if(livePhone===op){
        if(!callOwned(op)&&['dialing','connected'].includes(op.card.callRecord!.status)){endPhoneCall(op,'interrupted','连接或存档状态已变化');return;}
        if(!['dialing','connected'].includes(op.card.callRecord!.status)&&activeChatRequests.get(r.id)===op.controller)activeChatRequests.delete(r.id);
        renderPhoneCall(op);
      }
    }
  }
  async function startPhoneCall(r:RoleData,kind:PhoneCallKind):Promise<void>{
    if(roleFrozen(r))return notify('角色休眠中，请先解除冻结');
    if(livePhone||r.chats.some(m=>m.callRecord&&['dialing','connected'].includes(m.callRecord.status))||busy||diaryQueueBusy||lifeBusy||activeChatRequests.has(r.id)||r.chatTiming?.inFlight||r.chatTiming?.pending.length||r.pendingReplies?.length||r.scene||r.play||isRoleInActiveFocus(r))return notify('当前有未完成的互动，请完成后再拨打');
    if(!token.trim()||!canUseRealModel(data.settings)||!checkWriteAccess())return notify('请先连接真实 API，再拨打模拟电话');
    const card=createCallCard(uid(),kind,now());r.chats.push(card);
    if(!save()){r.chats.pop();return;}
    setChatPanel('');render(false);
    const dialog=document.createElement('dialog');dialog.className='phone-call-dialog';dialog.setAttribute('aria-label',callLabel(kind));
    const op:LivePhone={world:data,owner:r,card,controller:new AbortController(),connection:apiConnectionVersion,dialog,busy:false,error:'',retry:false,draft:'',visual:''};
    livePhone=op;activeChatRequests.set(r.id,op.controller);
    dialog.addEventListener('input',e=>{const el=e.target as HTMLTextAreaElement;if(el.hasAttribute('data-call-draft'))op.draft=el.value;if(el.hasAttribute('data-call-visual'))op.visual=el.value;});
    dialog.addEventListener('cancel',e=>{e.preventDefault();endPhoneCall(op);});
    dialog.addEventListener('click',e=>{
      const button=(e.target as Element).closest<HTMLButtonElement>('[data-call-action]');if(!button||button.disabled||livePhone!==op)return;
      const action=button.dataset.callAction;if(action==='close'){closePhoneDialog(op);return;}if(action==='hangup'){endPhoneCall(op);return;}
      if(action==='retry'){if(op.retry&&!op.busy&&callOwned(op))void generatePhoneCall(op,false);return;}
      if(action!=='speak'||!callOwned(op)||op.busy||op.retry||card.callRecord?.status!=='connected')return;
      const original=op.draft.trim(),description=kind==='video'?op.visual.trim():'';
      if((!original&&!description)||original.length>4000||description.length>2000)return notify('请填写有效发言或镜头内画面');
      const item=makeCallTurn(uid(),card.callRecord,'me',Math.max(now(),card.callRecord.connectedAt??0,callTurns(r,card.id).at(-1)?.at??0),original,'',description),events=r.events.length;
      r.chats.push(item);eMemory(r,item.text,'me','chat',item.at,item.id);
      if(!save(op.world)){r.chats.pop();r.events.length=events;return;}
      op.draft='';op.visual='';void generatePhoneCall(op,false);
    });
    document.body.append(dialog);renderPhoneCall(op);dialog.showModal();void generatePhoneCall(op,true);
  }

  function bubbleContent(m: ChatMessage, r: RoleData): string {
    const qHtml = quoteBubbleHtml(m, r);
    const simulated=(!m.kind||m.kind==='chat')?voiceProvider.parse(m.text):'';
    if(simulated)return `${qHtml}<div class="voice-attachment simulated-voice"><div class="voice-title">${attachmentIcon('voice')} <span>模拟语音</span></div><div class="attachment-caption">${esc(simulated)}</div>${m.speaker==='char'&&m.translationZh&&m.translationZh!==simulated?`<div class="chat-reading-translation" lang="zh-Hans">${esc(voiceProvider.parse(m.translationZh)||m.translationZh)}</div>`:''}</div>`;
    if (m.kind === 'sticker') {
      const builtin=dogStickerImage(m.sticker);
      if(builtin&&!m.mediaId)return `${qHtml}<div class="image-sticker"><img src="${esc(builtin)}" alt="${esc(m.caption||'表情包')}" loading="lazy"><span>${esc(m.caption||'表情包')}</span></div>`;
      return m.mediaId
        ? `${qHtml}<div class="image-sticker"><img data-media-id="${esc(
            m.mediaId
          )}" alt="自定义表情包" loading="lazy"><span>${esc(
            m.caption || '自定义表情'
          )}</span></div>`
        : `${qHtml}<div class="legacy-sticker-note">[旧版表情：${esc(legacyStickerNames[m.sticker||'']||'贴纸')}]</div>`;
    }
    if (m.kind === 'photo'&&m.photoKind==='virtual') {
      return `${qHtml}<div class="image-attachment virtual-photo"><img src="${esc(m.speaker==='me'?photoUserAsset:photoAiAsset)}" alt="点击查看照片描写" loading="lazy"><small>虚拟照片</small></div>`;
    }
    if (m.kind === 'photo') {
      return `${qHtml}<div class="image-attachment"><img data-media-id="${esc(
        m.mediaId || ''
      )}" alt="聊天照片" loading="lazy">${
        m.caption
          ? `<div class="attachment-caption">${esc(m.caption)}</div>`
          : ''
      }</div>`;
    }
    if (m.kind === 'voice') {
      return `${qHtml}<div class="voice-attachment"><div class="voice-title">${attachmentIcon(
        'voice'
      )} <span>语音消息 ${
        m.seconds ? `· ${Number(m.seconds)} 秒` : ''
      }</span></div><audio controls preload="metadata" data-media-id="${esc(
        m.mediaId || ''
      )}" aria-label="播放语音消息"></audio>${
        m.caption
          ? `<div class="attachment-caption">文字说明：${esc(m.caption)}</div>`
          : ''
      }</div>`;
    }
    if (m.kind === 'packet') {
      return `${qHtml}<div class="packet-bubble"><div class="packet-top">${attachmentIcon(
        'packet'
      )} <span>虚拟红包</span></div><div class="packet-amount">¥${Number(
        m.amount || 0
      ).toFixed(2)}</div><div class="packet-wish">${esc(
        m.wish || '给你一个红包'
      )}</div><div class="packet-foot">游戏内互动 · 非真实转账 · 已送达</div></div>`;
    }
    return `${qHtml}${esc(m.text)}${m.speaker==='char'&&(!m.kind||m.kind==='chat')&&m.translationZh&&m.translationZh!==m.text?`<div class="chat-reading-translation" lang="zh-Hans">${esc(m.translationZh)}</div>`:''}`;
  }

  function renderRevisionsDrawer(r: RoleData, scope: RevisionScope): string {
    if (!showRevisionsDrawer) return '';
    const list = ensureRevisionsList(r)
      .filter((rev) => rev.scope === scope)
      .slice()
      .reverse();
    const actionLabel: Record<string, string> = {
      edit: '已编辑',
      retract: '已撤回',
      regenerate: '重抽替换',
    };
    return `<section class="revision-drawer" aria-label="修订历史记录">
      <div class="drawer-heading">
        <b>修订历史档案 · ${list.length} 条记录（旧版本已退出模型上下文与记忆检索）</b>
        <button type="button" data-action="togglerevisions" aria-label="关闭修订历史">${attachmentIcon(
          'close'
        )}</button>
      </div>
      <div class="revision-list">
        ${
          list.length
            ? list
                .map(
                  (rev) => `<div class="revision-item">
              <div class="revision-item-head">
                <span><span class="revision-badge">${esc(
                  actionLabel[rev.action] || rev.action
                )}</span>${rev.speaker === 'me' ? '我' : esc(r.name)}</span>
                <time>${dt(rev.at)}</time>
              </div>
              <div class="revision-old">原内容：${esc(rev.previousText)}</div>
              ${
                rev.newText
                  ? `<div class="revision-new">修订后：${esc(rev.newText)}</div>`
                  : ''
              }
            </div>`
                )
                .join('')
            : '<div class="sub" style="text-align:center;padding:12px 0">暂无编辑、撤回或重抽记录。</div>'
        }
      </div>
    </section>`;
  }

  let selectedStickerPack='builtin-dogs',stickerPackBusy=false;
  function stickerImage(item:{id:string;mediaId?:string;caption:string}):string {
    const src=dogStickerImage(item.id);
    return `<img ${item.mediaId?'data-media-id="'+esc(item.mediaId)+'"':'src="'+esc(src)+'"'} alt="${esc(item.caption)}" loading="lazy">`;
  }
  function chatDrawer(): string {
    if (!chatPanel) return '';
    const titles: Record<string, string> = {
      more: '发送什么？',
      voice: '语音消息',
      sticker: '表情包',
      photo: '发送照片',
      packet: '发虚拟红包',
    };
    const bar = `<div class="drawer-heading"><b>${
      titles[chatPanel] || '聊天工具'
    }</b><button data-action="closepanel" aria-label="关闭聊天工具">${attachmentIcon(
      'close'
    )}</button></div>`;
    if (chatPanel === 'more') {
      const tools = [
        ['voice', '语音', 'chatpanel'],
        ['voicecall', '语音通话', 'startphonecall'],
        ['videocall', '视频通话', 'startphonecall'],
        ['photo', '照片', 'chatpanel'],
        ['sticker', '表情包', 'chatpanel'],
        ['packet', '红包', 'chatpanel'],
        ['location', '定位', 'openlocationcomposer'],
      ];
      const pageSize = 6;
      const pageCount = Math.ceil(tools.length / pageSize);
      const pages = Array.from({length: pageCount}, (_, index) =>
        `<div class="chat-tool-grid" role="group" aria-label="第 ${index+1} 页">${tools.slice(index*pageSize,(index+1)*pageSize).map(([id,label,action]) =>
          `<button type="button" data-action="${action}" data-panel="${id}">${attachmentIcon(id)}<span>${label}</span></button>`
        ).join('')}</div>`
      ).join('');
      const dots = pageCount>1 ? `<nav class="chat-tool-dots" aria-label="聊天工具分页">${Array.from({length:pageCount},(_,index)=>
        `<button type="button" data-chat-tool-page="${index}" aria-label="第 ${index+1} 页" aria-current="${index===0?'page':'false'}"><span></span></button>`
      ).join('')}</nav>` : '';
      return `<section class="chat-drawer" aria-label="聊天工具菜单">${bar}<div class="chat-tool-pages" tabindex="0" aria-label="左右滑动切换聊天工具">${pages}</div>${dots}</section>`;
    }
    if (chatPanel === 'sticker') {
      const packs=stickerPacks(data),active=packs.find(p=>p.id===selectedStickerPack)||packs[0],creating=selectedStickerPack==='create';
      const tabs='<div class="shared-sticker-tabs" aria-label="表情包系列"><button type="button" class="'+(creating?'active':'')+'" data-action="selectstickerpack" data-id="create" aria-label="新建表情包系列"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20 4 12C-1 6 8 1 12 7c4-6 13-1 8 5z"/></svg></button>'+packs.map(p=>'<button type="button" data-action="selectstickerpack" data-id="'+esc(p.id)+'" class="'+(!creating&&p.id===active.id?'active':'')+'" aria-label="'+esc(p.name)+'">'+(p.id==='builtin-dogs'?'<img src="'+esc(dogStickerCover)+'" alt="">':stickerImage(p.items[0]))+'</button>').join('')+'</div>';
      const body=creating?'<div class="shared-sticker-create"><p class="drawer-note">创建一次，所有角色都可以使用。不会自动发送。</p><input class="caption-field" id="sticker-pack-name" placeholder="系列名称" maxlength="80"><label class="file-pick">'+attachmentIcon('photo')+' 选择图片（最多 24 张，每张 8MB）<input type="file" id="sticker-pack-files" multiple accept="image/png,image/jpeg,image/gif,image/webp" class="file-input"></label><div id="sticker-pack-labels"></div><button type="button" class="minor-btn" data-action="createstickerpack">保存系列</button></div>':'<div class="sticker-grid">'+active.items.map(item=>'<button type="button" data-action="sendsharedsticker" data-id="'+esc(item.id)+'">'+stickerImage(item)+'<small>'+esc(item.caption)+'</small></button>').join('')+'</div>';
      return '<section class="chat-drawer" aria-label="表情包选择">'+bar+tabs+body+'<p class="drawer-note">所有角色共享表情包库</p></section>';
    }
    if (chatPanel === 'photo') {
      return `<section class="chat-drawer" aria-label="发送照片">${bar}<p class="drawer-note">图库可选择多张真实照片；拍照只发送你填写的描写。</p><div class="photo-choice"><label class="file-pick">${attachmentIcon('photo')} 图库<input type="file" id="photo-upload" accept="image/*" multiple class="file-input"></label><button type="button" class="minor-btn" data-action="virtualphoto">${attachmentIcon('photo')} 拍照</button></div></section>`;
    }
    if (chatPanel === 'voice') {
      const owner=role(),phase=voiceOperation?.phase;
      const waiting=phase==='waiting',recording=phase==='recording',finishing=phase==='finishing'||phase==='saving';
      const label=waiting?'等待麦克风授权':recording?'结束并发送':finishing?'正在收尾或保存':'开始录音';
      const recovery=owner?[...(voiceRecoveries.get(owner)||[])].filter(([,item])=>item.world===data):[];
      const recoveryMarkup=recovery.map(([id,item])=>`<div class="drawer-note" role="status">${item.blob?`
        语音保存未确认。可以下载录音并核对聊天记录。
        <button type="button" class="minor-btn" data-action="download-voice-recovery" data-id="${id}">下载未确认的录音</button>
        <button type="button" class="minor-btn" data-action="discard-voice-recovery" data-id="${id}">移除恢复项</button>
      `:'浏览器尚未交付录音结尾，无法确认录音完整。'}</div>`).join('');
      return `<section class="chat-drawer" aria-label="发送语音">${bar}
        <p class="drawer-note">模拟语音 · 输入你想说的话，可用括号描述语气或停顿。不调用麦克风。</p>
        <textarea class="caption-field" id="simulated-voice-text" rows="3" maxlength="2000" placeholder="（嗓音沙哑）刚醒，怎么了？" aria-label="模拟语音内容"></textarea>
        <button type="button" class="minor-btn" data-action="sendsimulatedvoice" ${voiceOperation?'disabled':''}>发送模拟语音</button>
        <p class="drawer-note">旧版真实音频附件（保留原能力，不接入实时语音服务）。点击录音，再点击结束并发送；也可以选择音频文件。</p>
        <input class="caption-field" id="voice-caption" placeholder="可选：语音的文字内容（角色才能理解）" maxlength="800">
        <div class="voice-actions">
          <button data-action="recordtoggle" class="record-btn" ${waiting||finishing?'disabled':''}>${attachmentIcon('voice')} ${label}</button>
          ${waiting||recording?'<button data-action="recordcancel" class="minor-btn">取消</button>':''}
        </div>
        ${recoveryMarkup}
        <label class="file-pick">${attachmentIcon('voice')} 选择现有音频文件（最大 8MB）<input type="file" id="audio-upload" accept="audio/*" class="file-input"></label>
        <p class="drawer-note">没有文字内容的语音可以播放，但当前 AI 无法听懂；不会假装已经听过。</p>
      </section>`;
    }
    if (chatPanel === 'packet') {
      return `<section class="chat-drawer" aria-label="虚拟红包">${bar}<form id="packet-form"><div class="packet-fields"><label>金额（虚拟 ¥）<input name="amount" type="number" inputmode="decimal" required min="0.01" max="200" step="0.01" placeholder="6.66"></label><label>祝福语<input name="wish" maxlength="100" placeholder="收下这份心意" value="收下这份心意"></label></div><p class="drawer-note">仅故事内的趣味红包，不扣除真实货币，不连接支付服务或钱包。</p><button class="packet-submit" ${
        busy ? 'disabled' : ''
      }>发送虚拟红包</button></form></section>`;
    }
    return '';
  }

  function renderFirstMessageCard(r: RoleData): string {
    if(chatTyping.has(r.id)||r.chatTiming?.pending.length||r.chatTiming?.inFlight)return '';
    const activeChats = getActiveMessages(r.chats);
    if (activeChats.some(m=>m.speaker==='char')) return '';
    const fm = r.firstMessageState;
    if (!fm || fm.status === 'ready') return '';
    if (fm.status === 'generating') {
      return `<div class="first-message-card" data-testid="first-message-card">
        <h3>正在生成 ${esc(r.name)} 的首条消息…</h3>
        <p>正在根据「${esc(r.name)}」的人设、世界观与你们的关系起点生成第一条开场白。</p>
      </div>`;
    }
    if (fm.status === 'failed') {
      return `<div class="first-message-card" data-testid="first-message-card">
        <h3>首条消息生成未成功</h3>
        <p>原因：${esc(
          fm.error || '请求失败'
        )}。系统不会使用固定模板冒充角色发言，请检查「终端」API 设置后重试。</p>
        <div class="first-message-actions">
          <button type="button" class="btn small" data-action="genfirstmsg" ${
            busy ? 'disabled' : ''
          }>重试生成首条消息</button>
          <button type="button" class="btn small secondary" data-action="view" data-view="terminal">前往终端检查 API</button>
        </div>
      </div>`;
    }
    return `<div class="first-message-card" data-testid="first-message-card">
      <h3>等待 ${esc(r.name)} 发送第一条消息</h3>
      <p>新角色已创建。根据项目规范，首条消息须基于「${esc(
        r.name
      )}」的实际人设与关系由真实模型生成；当前尚未配置 API，因此系统<strong>不会编造固定欢迎语冒充 AI 回复</strong>。你可以先前往终端配置 API 并点击下方按钮生成，或直接由你先发消息。</p>
      <div class="first-message-actions">
        <button type="button" class="btn small" data-action="genfirstmsg" ${
          busy ? 'disabled' : ''
        }>由模型生成首条消息</button>
        <button type="button" class="btn small secondary" data-action="view" data-view="terminal">前往终端配置 API</button>
      </div>
    </div>`;
  }

  function closeBubbleActionSheet():void {
    appRoot.querySelector('#chat-bubble-action-sheet')?.remove();
  }
  function openBubbleActionSheet(r:RoleData,id:string):void {
    closeBubbleActionSheet();
    if(view!=='chat'||r.id!==role()?.id)return;
    const active=getActiveMessages(r.chats),msg=active.find(m=>m.id===id);
    if(!msg||msg.speaker==='note')return;
    const quoted=msg.speaker==='me'?'你':r.name;
    const count=phoneReplyTurn(active,msg).length||1;
    const menu=[
      ...(msg.kind==='photo'?[['viewphoto','查看照片']]:[]),
      ['quotemsg','引用'],
      ...((!msg.kind||msg.kind==='chat'||msg.photoKind==='virtual')?[['starteditmsg','编辑']]:[]),
      ...(msg.speaker==='me'?[['retractmsg','撤回']]:[['regenmsg',`重抽这一轮（${count}条）`]]),
      ['forgetchatmsg','永久删除']
    ];
    const sheet=document.createElement('div');
    sheet.id='chat-bubble-action-sheet';
    sheet.className='chat-bubble-action-overlay';
    sheet.innerHTML=`<button class="chat-bubble-action-backdrop" type="button" data-action="closebubbleactions" aria-label="关闭消息操作"></button>
      <div class="chat-bubble-action-dialog" role="dialog" aria-modal="true" aria-label="消息操作">
        <div class="chat-bubble-action-caption">来自 ${esc(quoted)} 的消息</div>
        <div class="chat-bubble-action-excerpt">${esc(chatLocationSummary(msg.text).slice(0,150))}</div>
        <div class="chat-bubble-action-grid">${menu.map(([act,label])=>`<button type="button" data-action="${act}" data-scope="chat" data-id="${esc(msg.id)}" ${act==='regenmsg'&&busy?'disabled':''} class="chat-bubble-action-option ${act==='forgetchatmsg'?'is-danger':''}">${esc(label)}</button>`).join('')}</div>
        <button type="button" class="chat-bubble-action-cancel" data-action="closebubbleactions">取消</button>
      </div>`;
    appRoot.appendChild(sheet);
    sheet.querySelector<HTMLElement>('.chat-bubble-action-option')?.focus();
  }

  function renderChatMessagesHtml(r: RoleData): string {
    const page=chatHistory.windowFor(r),timeline=page.items;
    return `<div class="chat-privacy">你与 ${esc(
      r.name
    )} 的私人对话 · ${esc(dateStr(now()))}</div>
    ${renderFirstMessageCard(r)}
    ${page.start?'<button type="button" class="chat-load-older" data-action="loadchatolder">加载更早消息</button>':''}
    ${timeline
      .map((item, i) => {
        const m=item.kind==='message'?item.message:null;
        const dayChanged=i===0||new Date(timeline[i-1].at).toDateString()!==new Date(item.at).toDateString();
        const daymark=dayChanged?`<div class="daymark" data-chat-key="day:${esc(item.kind+':'+item.id)}">${dateStr(item.at)}</div>`:'';
        if(item.kind==='meeting')return daymark+meetingCardHtml(item.scene,r);
        if(!m)return '';
        if(m.callRecord){const call=m.callRecord;return daymark+`<div class="phone-call-card-row" data-chat-key="message:${esc(m.id)}" data-msg-id="${esc(m.id)}"><button type="button" class="phone-call-card" data-action="openphonecallrecord" data-id="${esc(call.id)}">${attachmentIcon(call.kind==='video'?'videocall':'voicecall')}<span><b>${callLabel(call.kind)}</b><small>${callStatusLabel(call.status)}${call.connectedAt!==undefined?' · '+callClock((call.endedAt??now())-call.connectedAt):''}</small></span></button><small>${hm(m.at)}</small></div>`;}
        const isEditingThis =
          editingMessageId === m.id && editingMessageScope === 'chat';
        const sharedPlace=phoneLocationLabel(m);
        return `${
          daymark
        }<div class="message ${
          m.speaker === 'me' ? 'mine' : 'theirs'
        }" data-chat-key="message:${esc(m.id)}" data-msg-id="${esc(m.id)}">${
          m.speaker === 'char' ? `<button type="button" class="thought-avatar" data-action="reply-thought" data-role-id="${esc(r.id)}" data-id="${esc(m.id)}" aria-label="查看${esc(r.name)}这一轮的心声">${avatarTag(r,'avatar sm')}</button>` : ''
        }<div class="message-inner">${sharedPlace?quoteBubbleHtml(m,r)+phoneLocationCard(m,sharedPlace):`<div role="button" tabindex="0" data-action="openbubbleactions" data-scope="chat" data-id="${esc(m.id)}" aria-label="点击这条消息查看操作" class="bubble ${
          m.kind && m.kind !== 'chat' ? 'bubble-' + esc(m.kind) : ''
        }">${bubbleContent(m, r)}</div>`}
        ${
          isEditingThis
            ? `<form id="inline-edit-form" class="inline-edit-form" data-scope="chat" data-id="${esc(
                m.id
              )}">
                <textarea name="editText" required aria-label="编辑消息内容">${esc(
                  editingMessageDraft
                )}</textarea>
                <div class="inline-edit-actions">
                  <button type="button" class="btn small secondary" data-action="canceleditmsg">取消</button>
                  <button type="submit" class="btn small">保存修改</button>
                </div>
              </form>`
            : `<div class="message-meta-row"><small>${hm(m.at)}${m.proactive ? ' · 主动消息' : ''}${m.editedAt ? ' · <span class="edited-tag">已编辑</span>' : ''}</small></div>`
        }
        </div></div>`;
      })
      .join('')}${renderChatTyping(r)}`;
  }

  function catPawSvg(isDark: boolean): string {
    return `<svg class="cat-paw-svg ${
      isDark ? 'paw-dark' : 'paw-light'
    }" viewBox="0 0 24 24" aria-hidden="true">
      <ellipse class="paw-toe" cx="6.2" cy="9.4" rx="2.0" ry="2.6" transform="rotate(-22 6.2 9.4)"/>
      <ellipse class="paw-toe" cx="10.1" cy="6.8" rx="2.0" ry="2.7" transform="rotate(-7 10.1 6.8)"/>
      <ellipse class="paw-toe" cx="14.3" cy="6.8" rx="2.0" ry="2.7" transform="rotate(8 14.3 6.8)"/>
      <ellipse class="paw-toe" cx="18.0" cy="9.5" rx="2.0" ry="2.6" transform="rotate(22 18.0 9.5)"/>
      <path class="paw-pad" d="M8.1 13.3c1.1-1.6 2.3-2.3 3.9-2.3s2.8.7 3.9 2.3c1.3 1.8 1.9 3.6 1.1 5.0-.7 1.3-2.3 1.7-3.6 1.4-.6-.1-1.1-.3-1.4-.3s-.8.2-1.4.3c-1.3.3-2.9-.1-3.6-1.4-.8-1.4-.2-3.2 1.1-5.0Z"/>
    </svg>`;
  }

  function renderChatFeedback(r:RoleData):string {
    const state=r.chatTiming;
    if(!state?.blocked)return '';
    return `<details class="chat-error-notice"><summary>${uiIcon('warning')}${state.blocked==='api'?'消息已保存，尚未连接':'回复未完成'} · 查看详情</summary><p>${esc(state.blocked==='api'?'请在终端连接 API，待回复消息会保留。':state.error||'连接未成功，待回复消息已保留。')}</p>${state.blocked==='failed'?'<button type="button" class="chat-focus-action" data-action="retrychatbatch">重试回复</button>':''}</details>`;
  }

  function renderChatTyping(r:RoleData):string {
    return chatTyping.has(r.id)&&!ongoing(r)?'<div class="chat-typing" data-testid="chat-typing" role="status" aria-live="polite"><span class="chat-typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>对方正在输入中…</span></div>':'';
  }

  function screenChat(): string {
    const r = role()!;
    if(roleFrozen(r))return shell('<div class="chat-header"><button class="chat-back" data-action="view" data-view="home">‹ 桌面</button><div class="chat-contact"><b>'+esc(r.name)+'</b><small>角色休眠中</small></div></div><div class="chat-conversation" id="scroll-area" data-role-id="'+esc(r.id)+'">'+renderChatMessagesHtml(r)+'</div><section class="card"><p>休眠期间不接收消息或推进生活，历史保留。</p><button class="btn full" data-action="freeze-resume">解除冻结</button></section>',false);
    const offline=!remoteOnly(r)&&!!(chatSceneEntry(r.chatTiming)||r.chatTiming?.inFlight?.entry);
    const focused = isFocused(r);
    const pawStateClass = focused ? 'is-dark' : 'is-light';
    const pawTitle = focused
      ? '热聊模式 · 点击切换为日常联系'
      : '日常联系 · 点击开启热聊模式';
    return shell(
      `<div class="chat-header"><button class="chat-back" data-action="view" data-view="home" aria-label="返回桌面">‹<small>桌面</small></button><div class="chat-contact">${avatarTag(
        r,
        'chat-contact-avatar'
      )}<b>${esc(r.name)}</b><small><i></i>${esc(
        remoteOnly(r)?'仅限线上互动':activity(r, now()).label
      )}</small></div><div class="chat-header-actions"><button type="button" class="chat-paw-btn ${pawStateClass}" data-action="focuschat" data-testid="chat-focus-paw-btn" data-paw-state="${
        focused ? 'dark' : 'light'
      }" aria-pressed="${focused}" aria-label="${pawTitle}" title="${pawTitle}">${catPawSvg(
        focused
      )}</button><button type="button" class="chat-more" data-action="chatroleedit" data-testid="chat-role-edit-btn" aria-label="进入角色修改页面" title="编辑当前角色资料">${uiIcon('ellipsis')}</button></div></div>
 <div class="chat-feedback" data-chat-feedback ${r.chatTiming?.blocked?'':'hidden'}>${renderChatFeedback(r)}</div>
 ${curtainStatus(r.plays.filter(p=>Array.isArray(p.curtainReply?.attempts)&&p.curtainReply.attempts.at(-1)?.status!=='archived').at(-1))}
 <div class="chat-conversation" id="scroll-area" data-role-id="${esc(r.id)}">${renderChatMessagesHtml(
   r
 )}</div>
 ${chatDrawer()}
 ${
   quotingMessage
     ? `<div class="compose-quote-bar">
        <div class="quote-preview">正在引用 ${esc(
          quotingMessage.speaker === 'me' ? '我' : r.name
        )}：「${esc(chatLocationSummary(quotingMessage.text))}」</div>
        <button type="button" data-action="cancelquote" aria-label="取消引用">取消引用</button>
      </div>`
     : ''
 }
 <form class="compose" id="message-form"><textarea id="message-input" data-scoped-draft rows="1" placeholder="发送信息" aria-label="输入消息"></textarea><button type="button" class="compose-plus" data-action="chatpanel" data-panel="more" aria-label="打开聊天功能" aria-expanded="${chatPanel==='more'}">${chatPanel==='more'?attachmentIcon('close'):attachmentIcon('more')}</button><button type="button" class="compose-offline" data-action="offline-round" aria-label="线下模式" aria-pressed="${offline}" ${canChooseChatScene(r.chatTiming,now())&&!ongoing(r)?'':'disabled'} title="选择本轮聚合结束后进入面对面">线下</button><button class="send-btn" aria-label="发送消息">${uiIcon('send')}</button></form>`,
      false
    );
  }

  function screenDiary(): string {
    const r = role()!;
    const entries = [...r.diaries]
      .filter((x) => x.speaker === diaryTab && !(x.speaker === 'char' && x.source === 'life'))
      .sort((a, b) => {
        if (diaryTab === 'char') {
          const ka = getCharacterDiaryDateKey(a);
          const kb = getCharacterDiaryDateKey(b);
          if (ka !== kb) return kb.localeCompare(ka);
        }
        return b.at - a.at;
      });
    const pendingTasks =
      diaryTab === 'char'
        ? (r.diaryTasks || [])
            .filter(
              (t) =>
                t.status !== 'completed' && !hasCharacterDiaryForDate(r, t.dateKey)
            )
            .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
        : [];

    return shell(
      `${header(
        '日记',
        'home'
      )}<div class="viewport"><div class="h2">那些没有说出口的话。</div><div class="tabs"><button data-action="diarytab" data-tab="char" class="${
        diaryTab === 'char' ? 'active' : ''
      }">${esc(
        r.name
      )}的日记</button><button data-action="diarytab" data-tab="me" class="${
        diaryTab === 'me' ? 'active' : ''
      }">我的日记</button></div>${
        diaryTab === 'me'
          ? `<form id="diary-form"><textarea name="text" class="field" placeholder="写下今天的事。你的私人日记默认完全私密，只有点击「分享」后角色才会知晓。" required></textarea><button class="btn small" style="margin-top:8px">保存私人日记</button></form>`
          : `<div class="hint">每天世界时间 00:00，系统会基于前一天真实发生的聊天、见面、共同专注与角色生活，由 AI 以 ${esc(
              r.name
            )} 的第一人称归档一篇私人日记。你读过日记，不等于角色知道你读过。</div>`
      }${diaryTab==='char'?`<div class="section">日记生成策略</div><div class="tabs">${(['active','daily','off'] as const).map(mode=>`<button type="button" data-action="diarymode" data-mode="${mode}" class="${(r.diaryMode||'active')===mode?'active':''}">${mode==='active'?'互动日记':mode==='daily'?'独立生活日记':'停止生成'}</button>`).join('')}</div><div class="hint">零点自动结算；关闭应用后下次打开自动检查。仅为已结束且有资格的日期生成；翻阅日记不会请求模型。</div>`:''}${
        diaryTab === 'char' && pendingTasks.length
          ? `<div class="section">待补写与生成状态 · ${pendingTasks.length} 篇</div>
             <div class="diary-task-list" data-testid="diary-task-list">
               ${pendingTasks
                 .map((t) => {
                   const bounds = getLocalDayBounds(t.dateKey,activeWorldZone());
                   const sum =
                     t.factSummary || collectDailyDiaryFacts(r, t.dateKey).summary;
                   const factText = sum.hasUserInteraction
                     ? `当日素材：${sum.chatCount} 条聊天${
                         sum.sceneCount ? ` · ${sum.sceneCount} 条见面记录` : ''
                       }${sum.focusCount ? ` · ${sum.focusCount} 次共同专注` : ''}${
                         sum.sharedDiaryCount
                           ? ` · ${sum.sharedDiaryCount} 篇你分享的日记`
                           : ''
                       }`
                     : '当日无直接用户互动 · 将书写角色独立日常与思绪';
                   const statusBadge =
                     t.status === 'generating'
                       ? `<span class="diary-task-badge generating">${uiIcon('hourglass')} 正在生成…</span>`
                       : t.status === 'ready'
                       ? `<span class="diary-task-badge pending">正文已生成 · 待保存</span>`
                       : t.status === 'stale'
                       ? `<span class="diary-task-badge pending">正文已生成 · 待复核</span>`
                       : t.status === 'claimed'
                       ? `<span class="diary-task-badge awaiting">已领取 · 发送状态待核对</span>`
                       : t.status === 'uncertain'
                       ? `<span class="diary-task-badge failed">请求结果未确认 · 可能已计费</span>`
                       : t.status === 'failed'
                       ? `<span class="diary-task-badge failed">${uiIcon('warning')} 生成失败</span>`
                       : t.status === 'awaiting_api'
                       ? `<span class="diary-task-badge awaiting">${uiIcon('plug')} 待连接 API 补写</span>`
                       : `<span class="diary-task-badge pending">${uiIcon('clock')} 待补写队列</span>`;
                   return `<div class="card diary-task-card" data-diary-task-date="${esc(
                     t.dateKey
                   )}" data-diary-task-status="${esc(t.status)}">
                     <div class="diary-task-head">
                       <div>
                         <b class="diary-task-title">${uiIcon('deadline')} ${esc(bounds.label)}（${esc(
                     t.dateKey
                   )}）</b>
                         <div class="diary-task-sub">${esc(factText)}</div>
                       </div>
                       ${statusBadge}
                     </div>
                     ${
                       t.lastError
                         ? `<div class="diary-task-error">原因：${esc(
                             t.lastError
                           )}</div>`
                         : t.status === 'awaiting_api'
                         ? `<div class="diary-task-note">未使用假模板代替生成。请在「终端」配置自定义 API 与模型后点击生成。</div>`
                         : ''
                     }
                     <div class="diary-task-actions">
                       <button type="button" class="btn small ${
                     ['failed','uncertain','ready','stale'].includes(t.status) ? '' : 'secondary'
                       }" data-action="retrydiary" data-date="${esc(
                     t.dateKey
                   )}" ${
                     t.status === 'generating' || diaryQueueBusy ? 'disabled' : ''
                   }>${
                     t.status === 'generating'
                       ? '正在生成…'
                       : t.status === 'ready'
                       ? '保存已有结果'
                       : t.status === 'stale'||unsavedDiaryBodies.get(r)?.has(t.dateKey)
                       ? '查看并复制正文'
                       : ['claimed','uncertain','failed'].includes(t.status)
                       ? '核对状态或恢复'
                       : '立即生成'
                   }</button>
                       ${t.status==='ready'? `<button type="button" class="btn small ghost" data-action="viewdiaryresult" data-date="${esc(t.dateKey)}" ${diaryQueueBusy?'disabled':''}>查看正文</button><button type="button" class="btn small ghost" data-action="regeneratediary" data-date="${esc(t.dateKey)}" ${diaryQueueBusy?'disabled':''}>重新生成</button>`:''}
                       ${
                         t.status === 'awaiting_api'
                           ? `<button type="button" class="btn small ghost" data-action="view" data-view="terminal">前往终端配置 API</button>`
                           : ''
                       }
                     </div>
                   </div>`;
                 })
                 .join('')}
             </div>`
          : ''
      }<div class="section">日记档案 · ${entries.length} 篇</div>${
        entries.length
          ? entries
              .map((e) => {
                if (e.speaker === 'char') {
                  const dKey = getCharacterDiaryDateKey(e);
                  const bounds = getLocalDayBounds(dKey);
                  const sum = e.factSummary;
                  const sourceSummary = sum
                    ? sum.hasUserInteraction
                      ? `基于当日 ${sum.chatCount} 条聊天${
                          sum.sceneCount ? ` · ${sum.sceneCount} 段见面` : ''
                        }${sum.focusCount ? ` · ${sum.focusCount} 次共同专注` : ''}${
                          sum.sharedDiaryCount
                            ? ` · ${sum.sharedDiaryCount} 篇分享日记`
                            : ''
                        }`
                      : '基于角色当日独立生活与思绪'
                    : 'AI 归档私人日记';
                  return `<article class="entry diary-char-entry" data-diary-id="${esc(
                    e.id
                  )}" data-diary-date="${esc(dKey)}">
                    <div class="diary-entry-head">
                      <time class="diary-archive-date">${uiIcon('deadline')} ${esc(
                        bounds.label
                      )}（${esc(dKey)}）</time>
                      <span class="diary-char-meta">${
                        e.wordCount ? `${esc(e.wordCount)} 字 · ` : ''
                      }${
                    e.generatedAt ? `写于 ${dt(e.generatedAt)}` : dt(e.at)
                  }</span>
                    </div>
                    <div class="diary-body-text">${esc(e.text)}</div>
                    <div class="diary-entry-foot">
                      <span class="diary-fact-badge">${uiIcon('sparkles')} ${esc(sourceSummary)}</span>
                    </div>
                  </article>`;
                }
                const isShared = isDiarySharedWithRole(e, r.id);
                return `<div class="entry" data-diary-id="${esc(
                  e.id
                )}"><time>${dt(e.at)}</time><div class="diary-body-text">${esc(
                  e.text
                )}</div><div class="diary-entry-foot">
                        ${
                          isShared
                            ? `<span class="shared-badge">${uiIcon('check')} 已主动分享给 ${esc(
                                r.name
                              )} · 对方已知情</span>`
                            : `<span class="privacy-badge">${uiIcon('lock')} 私密日记（${esc(
                                r.name
                              )}不知情）</span>
                               <button type="button" class="btn small secondary" data-action="sharediary" data-id="${esc(
                                 e.id
                               )}">分享给 ${esc(r.name)}</button>`
                        }
                      </div></div>`;
              })
              .join('')
          : `<div class="card"><p>${
              diaryTab === 'char'
                ? `还没有已归档的${esc(
                    r.name
                  )}私人日记。系统会在每天世界时间 00:00 自动为刚结束的前一天生成日记。`
                : '还没有私人日记。写下的内容默认仅你自己可见。'
            }</p></div>`
      }</div>`
    );
  }

  function renderFootprintCalendarDrawer(r: RoleData, selectedDateKey: string): string {
    if (!showFootprintCalendar) return '';
    const cal = buildFootprintCalendarMonth(
      r,
      footprintCalYear,
      footprintCalMonth,
      selectedDateKey,
      now(),activeWorldZone()
    );
    const todayKey = roleDate(now());
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const emptyCells = Array.from({ length: cal.leadingEmptyDays })
      .map(() => `<span class="fp-cal-empty"></span>`)
      .join('');
    const dayCells = cal.cells
      .map((cell) => {
        const cls = [
          'fp-cal-day',
          cell.isSelected ? 'is-selected' : '',
          cell.isToday ? 'is-today' : '',
          cell.hasActivity ? 'has-activity' : '',
          cell.isFuture ? 'is-future' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return `<button type="button" class="${cls}" data-action="monitordate" data-date="${esc(
          cell.dateKey
        )}" data-testid="fp-cal-day-${esc(cell.dateKey)}" ${
          cell.isFuture ? 'disabled title="未来日期尚未发生"' : ''
        }>
          <span class="fp-cal-num">${cell.day}</span>
          ${cell.hasActivity ? `<span class="fp-cal-paw" title="当天有生活足迹">${uiIcon('paw')}</span>` : '<span class="fp-cal-dot"></span>'}
        </button>`;
      })
      .join('');

    return `<section class="card fp-calendar-drawer" data-testid="footprint-calendar-drawer" aria-label="足迹日历">
      <div class="fp-cal-header">
        <button type="button" class="btn small secondary" data-action="footprintcalmonth" data-delta="-1" data-testid="fp-cal-prev-month">‹ 上月</button>
        <strong class="fp-cal-title">${esc(cal.monthLabel)} · 足迹日历</strong>
        <button type="button" class="btn small secondary" data-action="footprintcalmonth" data-delta="1" data-testid="fp-cal-next-month">下月 ›</button>
      </div>
      <div class="fp-cal-weekdays">
        ${weekdays.map((w) => `<span>${w}</span>`).join('')}
      </div>
      <div class="fp-cal-grid">
        ${emptyCells}${dayCells}
      </div>
      <div class="fp-cal-footer">
        <span class="tiny muted">${uiIcon('paw')} 表示当天有保留的历史资料</span>
        <div class="row" style="gap:6px">
          <button type="button" class="btn small ghost" data-action="monitordate" data-date="${esc(
            todayKey
          )}">回到今天</button>
          <button type="button" class="btn small secondary" data-action="togglefootprintcal">收起日历</button>
        </div>
      </div>
    </section>`;
  }

  function screenMonitor(): string {
    const r=role()!,at=now(),today=roleDate(at);
    monitorDateKey=resolveSafeMonitorDateKey(monitorDateKey,at,activeWorldZone());
    const bounds=getLocalDayBounds(monitorDateKey,activeWorldZone()),cutoff=Math.min(at,bounds.endMs);
    const archive=getOrBuildDailyFootprints(r,monitorDateKey,at,activeWorldZone());
    const items=monitorItemsForDisplay(r,data.user,archive.items,at,activeWorldZone()),life=collectRoleLife(r,cutoff);
    let state=lifeJournalError,task:LifeTask|undefined;
    const running=lifeRunningRoleId===r.id;
    try{task=monitorTaskFor(data,r,at,[...readLifeJournal(localStorage),...lifeClaims]);}catch{state='生活调用记录无法核验，未发送请求。';}
    const ready=lifeApiReady()&&saveSession.current()&&!!navigator.locks&&!roleFrozen(r)&&!r.scene&&!lifeStageOccupied(r)&&!lifeBusyReason(r);
    const failed=task&&!['completed','quiet'].includes(task.status),retry=!!failed&&!running;
    const showStatus=running||retry||!!state||(!task&&!r.scene&&!roleFrozen(r)&&!lifeStageOccupied(r));
    state||=running?'正在生成日程…':failed?'监控生成失败：'+(task?.error||'上次请求未确认')+'。':!lifeApiReady()?'请先连接 API。':'等待生成今日日程。';
    const list=items.map(item=>`<article class="footprint-card life-timeline-item" data-testid="footprint-item" data-fp-category="${esc(item.category)}" data-fp-id="${esc(item.id)}">
      <time class="fp-time-badge" datetime="${esc(new Date(item.timestamp).toISOString())}" title="${esc(worldHour(item.timestamp,activeWorldZone()))}">${esc(worldHour(item.timestamp,activeWorldZone()).split(' ')[0])}</time><div class="life-timeline-content"><button type="button" class="life-record-open" data-action="monitor-detail" data-id="${esc(item.id)}" data-role-id="${esc(r.id)}" aria-label="查看${esc(item.title)}"><h3>${esc(item.title)}</h3>${item.where||item.category==='life'?`<span class="life-location tiny muted">${uiIcon('map')}${esc(item.where||'地点尚未确认')}</span>`:''}<p class="life-narrative">${esc(item.summary)}</p></button>
      ${item.artifact?`<button type="button" class="fp-artifact-trigger" data-action="monitor-detail" data-id="${esc(item.id)}" data-role-id="${esc(r.id)}" aria-label="查看${item.artifact.kind==='list'?'手写清单':'生活物件'}：${esc(item.artifact.header)}">${renderSafeFootprintArtifact(item.artifact)}<small>展开物件</small></button>`:''}</div></article>`).join('');
    const thoughts=life.threads.filter(t=>t.at<=cutoff).slice(0,3);
    return shell(`${header('生活监控','home')}<div class="viewport monitor-life">
      <div class="row between"><div><div class="label">DAILY FOOTPRINTS</div><h2>日常足迹</h2></div>${avatarTag(r,'avatar large')}</div>
      <p class="sub life-current-status" data-testid="role-life-status">${esc(activity(r,at).label)}${activity(r,at).where?' · '+esc(activity(r,at).where):''}</p>
      ${monitorDateKey===today&&showStatus?`<div class="row wrap" data-testid="life-retry-panel"><p class="tiny muted" role="status">${esc(state)}</p>
        ${!running&&(retry||!task||lifeJournalError)?`<button type="button" class="btn small secondary" data-action="retryautonomouslife" data-role-id="${esc(r.id)}" data-retry="${retry?'yes':'no'}" ${ready?'':'disabled'}>${retry?'重新生成':'生成今日日程'}</button>`:''}</div>`:''}
      <div class="fp-date-bar" data-testid="monitor-date-bar">
        <button class="btn small secondary fp-nav-btn" data-action="monitordate" data-date="${esc(shiftDateKey(monitorDateKey,-1))}" data-testid="monitor-prev-day" aria-label="前一天">‹ 前一天</button>
        <button class="fp-date-display" data-action="togglefootprintcal" data-testid="monitor-date-display"><strong>${esc(bounds.label)}</strong><small>${esc(monitorDateKey)} · ${monitorDateKey===today?'今天':'历史归档'} ▾</small></button>
        <button class="btn small secondary fp-nav-btn" data-action="monitordate" data-date="${esc(shiftDateKey(monitorDateKey,1))}" data-testid="monitor-next-day" ${monitorDateKey<today?'':'disabled'} aria-label="后一天">后一天 ›</button>
      </div>${renderFootprintCalendarDrawer(r,monitorDateKey)}
      <div class="footprints-list" data-testid="footprints-list">${list||`<div class="fp-empty-card" data-testid="footprint-calm-empty">${uiIcon('leaf')}<h3>这一天还没有留下记录</h3></div>`}</div>
      ${thoughts.length?`<details class="life-private" data-testid="life-private"><summary>随手记下的话</summary><p class="tiny muted">这是${esc(r.name)}自己记下的想法、计划或判断，不等于外部事实，也不表示已经告诉了你。</p>${thoughts.map(t=>`<p>${esc(t.text)}<br><time class="tiny muted">${esc(roleTime(t.at))}</time></p>`).join('')}</details>`:''}

    </div>`);
  }

  function openMonitorDetail(id:string):void {
    const r=role(),world=data;if(!r||view!=='monitor')return;
    const at=now(),date=resolveSafeMonitorDateKey(monitorDateKey,at,activeWorldZone()),item=monitorItemsForDisplay(r,data.user,getOrBuildDailyFootprints(r,date,at,activeWorldZone()).items,at,activeWorldZone()).find(i=>i.id===id);if(!item)return;
    const dialog=document.createElement('dialog'),focus=document.activeElement;dialog.className='preset-dialog monitor-detail';
    const scene=item.category==='scene'?r.meetings?.find(s=>item.id==='fp_scene_'+s.id):undefined;
    const full=item.category==='life'?`<p class="life-detail-text">${esc(item.summary)}</p>`:scene?meetingRecordHtml(r,scene).replace('id="scroll-area"','data-monitor-record-area'):((item.rawTranscript||[]).map(t=>`<p class="life-detail-text"><span class="tiny muted">${esc(t.speakerLabel)} · ${esc(worldHour(t.at,activeWorldZone()))}</span><br>${esc(t.text)}</p>`).join('')||`<p class="life-detail-text">${esc(item.summary)}</p>`);
    const event=item.category==='life'?collectRoleLife(r,at).events.find(e=>e.id===item.sourceEventIds[0]):undefined;
    const thoughts=event?.lifeRecord?collectRoleLife(r,at).threads.filter(t=>t.requestId===event.lifeRecord!.taskId&&t.at<=event.at):[];
    dialog.innerHTML=`<form method="dialog" class="preset-dialog-body"><div class="row between"><h2>${esc(item.title)}</h2><button class="btn small ghost" aria-label="关闭记录">关闭</button></div><p class="tiny muted">${esc(roleTime(item.timestamp))}${item.where?' · '+esc(item.where):''}</p>${item.artifact?renderSafeFootprintArtifact(item.artifact):''}${full}${thoughts.length?`<details><summary>那次计划时记下的话 · 主观想法</summary>${thoughts.map(t=>`<p class="life-detail-text">${esc(t.text)}<br><time class="tiny muted">${esc(roleTime(t.at))}</time></p>`).join('')}</details>`:''}<details class="life-provenance"><summary>记录依据</summary><p class="tiny muted">${esc(item.category==='drama'?'这是现实中的排演参与记录，剧内剧情不是现实事实。':item.category==='scene'?'按原发言与叙述保留，不将主张视为外部证实；结束交互不推断双方告别或谁离开。':'来自有效的已保存记录。')}${event?.lifeRecord&&collectRoleLife(r,at).historicalProfileEventIds.has(event.id)?' 旧档案仅解释当时，不能证明当前职业、地点或关系。':''}</p><p class="tiny muted">${[...item.sourceEventIds,...item.sourceMessageIds].map(esc).join(' · ')}</p>${event?.lifeRecord?`<button type="button" class="btn small ghost" data-action="retractlife" data-id="${esc(event.id)}">撤回此模拟记录</button>`:''}</details></form>`;
    dialog.addEventListener('click', event => {
      const target = (event.target as Element).closest<HTMLButtonElement>('[data-action=retractlife]');
      if (!target || data !== world || role() !== r || view !== 'monitor' || !checkWriteAccess()) return;
      const record = collectRoleLife(r, now()).events.find(e => e.id === target.dataset.id && e.lifeRecord);
      if (!record || !confirm('撤回这条模拟生活记录？原文会保留，后续聊天和日记不再把它当作有效生活事实。')) return;
      const previous = record.status;
      record.status = 'retracted';
      if (!save()) { record.status = previous; return; }
      dialog.close();
      render(false);
    });
    dialog.addEventListener('close',()=>{dialog.remove();if(data===world&&role()===r&&focus instanceof HTMLElement&&focus.isConnected)focus.focus({preventScroll:true});},{once:true});document.body.append(dialog);dialog.showModal();
  }

  function renderFocusSettlementModal(): string {
    if (!focusSettlementModalSessionId) return '';
    ensureFocusData();
    const rec = (data.focus?.completed || []).find(
      (c) => c.id === focusSettlementModalSessionId
    );
    if (!rec) return '';

    const isCompleted = rec.completionStatus !== 'ended_early'&&rec.completionStatus!=='failed';
    const taskLabel = formatFocusTaskSummary(rec.tasks);
    const plannedMin = rec.plannedMinutes || rec.minutes || FOCUS_DEFAULT_MINUTES;
    const actualDurationText = formatDurationMinutesAndSeconds(
      typeof rec.actualElapsedMs === 'number'
        ? rec.actualElapsedMs
        : plannedMin * 60000
    );
    const participantIds = rec.participantRoleIds || [];
    const participantRoles = participantIds
      .map((rid) => data.roles.find((r) => r.id === rid))
      .filter((r): r is RoleData => Boolean(r));
    const declinedParticipants = (rec.participants || []).filter(
      (p) => !p.accepted
    );
    const moments = (rec.moments || []).slice().sort((a, b) => a.at - b.at);
    const summaries = rec.roleSummaries || [];

    return `<div class="frame-modal-backdrop focus-settlement-backdrop" data-testid="focus-settlement-modal" role="dialog" aria-modal="true" aria-label="专注结算报告">
      <div class="frame-modal-sheet focus-settlement-sheet">
        <div class="frame-modal-header">
          <div class="frame-modal-title-wrap">
            <span class="frame-modal-kicker">FOCUS REPORT · 专注结算与归档</span>
            <h3 class="frame-modal-title">${
              isCompleted ? '本轮自习已完成' : rec.completionStatus==='failed'?'本轮自习失败 · 离开四次':'本轮专注已提前结束'
            }</h3>
          </div>
          <button type="button" class="frame-modal-close" data-action="closesettlementmodal" data-testid="close-settlement-modal-btn" aria-label="关闭专注报告">×</button>
        </div>

        <div class="focus-settlement-body">
          <div class="focus-settlement-status-row">
            <span class="focus-status-badge ${
              isCompleted ? 'is-completed' : 'is-early'
            }" data-testid="settlement-status-badge">${
              isCompleted ? `${uiIcon('check')} 已完成` : `${uiIcon('square')} 提前结束`
            }</span>
            <span class="focus-settlement-date">${esc(
              rec.dateKey || toLocalDateKey(rec.finishedAt)
            )}</span>
          </div>

          <div class="focus-settlement-grid">
            <div class="focus-settlement-stat">
              <span class="stat-label">专注任务</span>
              <strong class="stat-val" data-testid="settlement-tasks">${esc(
                taskLabel
              )}</strong>
            </div>
            <div class="focus-settlement-stat">
              <span class="stat-label">计划 / 实际有效时长</span>
              <strong class="stat-val" data-testid="settlement-durations">计划 ${esc(plannedMin)} 分钟 · 实际 ${esc(
                actualDurationText
              )}</strong>
            </div>
            <div class="focus-settlement-stat">
              <span class="stat-label">开始与结束时间</span>
              <span class="stat-sub">${hm(rec.startedAt)} – ${hm(
                rec.finishedAt
              )}（${dt(rec.finishedAt)}）</span>
            </div>
            <div class="focus-settlement-stat">
              <span class="stat-label">共同专注角色</span>
              <span class="stat-sub" data-testid="settlement-participants">${
                participantRoles.length > 0
                  ? esc(participantRoles.map((r) => r.name).join('、'))
                  : '独自专注（无角色参与）'
              }</span>
            </div>
          </div>

          ${
            declinedParticipants.length > 0
              ? `<div class="focus-declined-note" data-testid="settlement-declined-note">
                  ${declinedParticipants
                    .map(
                      (p) =>
                        `<div>• ${esc(p.roleName)} 未参与：${esc(
                          p.reason
                        )}（未写入共同专注记忆）</div>`
                    )
                    .join('')}
                </div>`
              : ''
          }

          <div class="focus-settlement-summaries-box">
            <div class="row between" style="margin-bottom:8px">
              <h4 style="margin:0;font-size:13px">${
                participantRoles.length > 0 ? '角色专注小结' : '专注完成报告'
              }</h4>
              ${
                participantRoles.length > 0
                  ? `<button type="button" class="btn small ghost" data-action="retryfocussummary" data-session-id="${esc(
                      rec.id
                    )}" data-testid="retry-focus-summary-btn" ${
                      focusSummaryOperation?.world === data ? 'disabled' : ''
                    }>${
                      focusSummaryOperation?.world === data
                        ? '正在生成…'
                        : rec.summaryRun || rec.summaryStatus === 'failed' || rec.summaryStatus === 'generating'
                        ? '↻ 重试生成角色小结'
                        : '↻ 重新生成小结'
                    }</button>`
                  : ''
              }
            </div>
            ${
              rec.summaryError || (rec.summaryRun?.pendingRoleId&&focusSummaryOperation?.world!==data)
                ? `<div class="hint" style="margin-bottom:8px" data-testid="settlement-summary-error">${esc(
                    rec.summaryError||'此前小结请求的结果未确认，可能已计费。未自动重试。'
                  )}</div>`
                : ''
            }
            ${
              participantRoles.length > 0
                ? `<div class="focus-role-summary-list" data-testid="settlement-role-summaries">
                    ${participantRoles
                      .map((pRole) => {
                        const sumItem = summaries.find(
                          (s) => s.roleId === pRole.id
                        );
                        const requestState = rec.summaryRun?.pendingRoleId === pRole.id
                          ? '可能已发送 · 结果未确认'
                          : rec.summaryRun?.remainingRoleIds.includes(pRole.id)
                            ? '尚未发送'
                            : sumItem?.source === 'ai' ? '已成功保存' : '';
                        return `<div class="focus-role-summary-card" data-testid="settlement-summary-${esc(
                          pRole.id
                        )}">
                          <div class="row" style="gap:8px;margin-bottom:6px">
                            ${avatarTag(pRole, 'avatar sm')}
                            <div>
                              <b>${esc(pRole.name)}</b>
                              <div class="tiny muted">${esc(
                                pRole.job || ''
                              )} · ${
                                sumItem?.source === 'ai'
                                  ? 'AI 实时小结'
                                  : '人设纪实小结'
                              }</div>
                            </div>
                          </div>
                          <p class="focus-role-summary-text">${esc(
                            sumItem?.text ||
                              `${pRole.name}陪你记录下了这段 ${actualDurationText} 的「${taskLabel}」专注时光。`
                          )}</p>
                          ${requestState ? `<small data-focus-request-state>${esc(requestState)}</small>` : ''}
                        </div>`;
                      })
                      .join('')}
                  </div>`
                : `<div class="focus-solo-summary-card" data-testid="settlement-solo-summary">
                    <p>这是一段属于你自己的独自专注时间。你在「${esc(
                      taskLabel
                    )}」上有效投入了 ${esc(
                    actualDurationText
                  )}（${
                    isCompleted ? '已完成计划时长' : '提前结束'
                  }），本次记录已归档至「我的计时记录」。</p>
                  </div>`
            }
          </div>

          <details class="focus-settlement-livelog" open data-testid="settlement-livelog-details">
            <summary>展开查看本次专注 Live Log（${moments.length} 条记录）</summary>
            <div class="focus-moments settlement-moments-list">
              ${moments
                .map(
                  (m) => `<div class="focus-moment">
                    <span class="focus-moment-icon">${uiIcon(m.icon || 'hourglass')}</span>
                    <div class="focus-moment-body">
                      <div class="focus-moment-head">
                        <b>${esc(m.title)}</b>
                        <time>${hm(m.at)}</time>
                      </div>
                      <p>${esc(m.detail)}</p>
                      ${
                        m.innerThought
                          ? `<div class="focus-moment-thought">${uiIcon('chat')} 内心：${esc(
                              m.innerThought
                            )}</div>`
                          : ''
                      }
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </details>
        </div>

        <div class="frame-modal-footer">
          <button type="button" class="btn full" data-action="closesettlementmodal" data-testid="confirm-settlement-modal-btn">完成并收起报告</button>
        </div>
      </div>
    </div>`;
  }

  function screenFocus(): string {
    ensureFocusData();
    const f = activeFocus();
    const work = clampFocusMinutes(
      data.focus!.workMinutes || FOCUS_DEFAULT_MINUTES,
      false
    );
    const draftTasks = data.focus!.draftTasks || [];
    const draftInvited = data.focus!.draftInvitedRoleIds || [];
    const todayKey = toLocalDateKey(now());
    const selectedDateKey = focusHistoryDateKey || todayKey;
    const dayRecords = getFocusSessionsForDate(
      data.focus!.completed,
      selectedDateKey
    );
    const dayTotalElapsedMs = dayRecords.reduce(
      (acc, item) =>
        acc +
        (typeof item.actualElapsedMs === 'number'
          ? item.actualElapsedMs
          : (item.minutes || 0) * 60000),
      0
    );

    const activeParticipants = (f?.participants || []).filter(
      (p) => p.accepted&&p.presence!=='left'
    );
    const declinedParticipants = (f?.participants || []).filter(
      (p) => !p.accepted
    );

    return shell(
      `${header(
        '自习室',
        'home'
      )}<div class="viewport" data-testid="focus-screen">
        <div class="label">STUDY ROOM · 共同自习</div>
        <div class="h2">给自己留一段安静的时间。</div>
        <p class="sub">各自工作，彼此陪伴。切出页面暂停计时，前三次可继续，第四次本轮失败。</p>

        ${
          f
            ? `<div class="focus-card focus-active-card" data-testid="focus-active-card">
                <div class="focus-kicker">${
                  f.status === 'paused'
                    ? '已暂停 · 暂停期间不累计有效时长'
                    : '专注计时中 · 手机通知已静音收拢'
                }</div>
                <div class="focus-ring" id="focus-ring" style="--progress:${Math.round(
                  100 * (1 - focusRemaining(f) / f.durationMs)
                )}%">
                  <div class="focus-ring-inner">
                    <strong id="focus-clock" data-testid="focus-running-clock">${String(
                      Math.floor(Math.ceil(focusRemaining(f) / 1000) / 60)
                    ).padStart(2, '0')}:${String(
                      Math.ceil(focusRemaining(f) / 1000) % 60
                    ).padStart(2, '0')}</strong>
                    <span>计划 ${esc(f.minutes)} 分钟</span>
                  </div>
                </div>

                ${f.studyRoom?`<div class="tiny muted" data-testid="study-departures">离开次数 ${f.studyRoom.departures}/3</div>`:''}
                ${f.studyRoom?.pending?`<div class="frame-modal-backdrop" role="dialog" aria-modal="true" aria-label="自习室加入申请"><div class="frame-modal-sheet"><h3>${esc(data.roles.find(r=>r.id===f.studyRoom?.pending?.roleId)?.name||'角色')} 想要进入自习室</h3><p>${esc(f.studyRoom.pending.reason)}</p><div class="row"><button class="btn ghost" data-action="studyjoin" data-accept="no">拒绝</button><button class="btn" data-action="studyjoin" data-accept="yes">接受</button></div></div></div>`:''}
                <div class="focus-active-task-banner" data-testid="focus-active-tasks">
                  <span class="focus-task-kicker">我正在专注</span>
                  <div class="focus-task-pills">
                    ${(f.tasks && f.tasks.length ? f.tasks : ['自由专注'])
                      .map(
                        (t) => `<span class="focus-task-chip">${esc(t)}</span>`
                      )
                      .join('')}
                  </div>
                </div>

                <div class="focus-participants-panel" data-testid="focus-active-participants">
                  <div class="focus-panel-title">
                    <b>${
                      activeParticipants.length > 0
                        ? `正在陪伴的角色（${activeParticipants.length} 人）`
                        : '独自专注模式'
                    }</b>
                    <span class="focus-live-indicator">${
                      f.status === 'paused' ? 'PAUSED' : 'LIVE LOG'
                    }</span>
                  </div>
                  ${
                    activeParticipants.length > 0
                      ? `<div class="focus-participant-cards">
                          ${activeParticipants
                            .map((p) => {
                              const pRole = data.roles.find(
                                (x) => x.id === p.roleId
                              );
                              return `<div class="focus-participant-card" data-testid="focus-participant-${esc(
                                p.roleId
                              )}">
                                <div class="row" style="gap:10px;align-items:flex-start">
                                  ${
                                    pRole
                                      ? avatarTag(pRole, 'avatar sm')
                                      : `<span class="avatar sm">${esc(
                                          p.roleName[0] || '?'
                                        )}</span>`
                                  }
                                  <div class="grow">
                                    <div class="row between">
                                      <b>${esc(p.roleName)}</b>
                                      <span class="tiny muted">${esc(
                                        p.channel?(p.channel==='in_person'?'线下同桌':'视频通话'):(pRole?.place || '')
                                      )}</span>
                                    </div>
                                    ${p.ownTask?`<div class="tiny muted">自己的任务：${esc(p.ownTask)}</div>`:''}
                                    <div class="focus-participant-status">${esc(
                                      f.status === 'paused'
                                        ? '计时已暂停，正在桌边稍作休息'
                                        : p.statusText
                                    )}</div>
                                    ${
                                      p.currentThought
                                        ? `<div class="focus-participant-thought">${uiIcon('chat')} 内心：${esc(
                                            p.currentThought
                                          )}</div>`
                                        : ''
                                    }
                                  </div>
                                </div>
                              </div>`;
                            })
                            .join('')}
                        </div>`
                      : `<p class="sub" style="margin:6px 0 0">本轮未邀请角色或无角色参与，安静投入自己的节奏。</p>`
                  }
                  ${
                    declinedParticipants.length > 0
                      ? `<div class="focus-declined-note" data-testid="focus-active-declined">
                          ${declinedParticipants
                            .map(
                              (p) =>
                                `<div>• ${esc(p.roleName)} 暂未参与：${esc(
                                  p.reason
                                )}（不会写入共同专注记忆）</div>`
                            )
                            .join('')}
                        </div>`
                      : ''
                  }
                </div>

                <div class="focus-companion" data-testid="focus-live-log-section">
                  <div class="row between" style="margin-bottom:8px">
                    <div>
                      <b style="font-size:13px">实时陪伴动态 · Live Log</b>
                      <div class="tiny muted">按真实时间顺序记录陪伴状态与角色心绪</div>
                    </div>
                    <button type="button" class="btn small ghost" data-action="focusrefreshlog" data-testid="focus-refresh-log-btn" ${
                      f.status === 'paused' ? 'disabled' : ''
                    }>＋ 记录此刻动态</button>
                  </div>
                  <div class="focus-moments" id="focus-moments" data-testid="focus-live-log-list" aria-live="polite">
                    ${renderFocusMomentsHtml(f)}
                  </div>
                </div>

                <div class="focus-buttons">
                  <button type="button" class="btn secondary" data-action="focuspause" data-testid="focus-pause-btn">${
                    f.status === 'running' ? '暂停' : '继续'
                  }</button>
                  <button type="button" class="btn ghost" data-action="focusstop" data-testid="focus-stop-btn">提前结束</button>
                </div>
              </div>`
            : `<div class="focus-card focus-setup-hero-card" data-testid="focus-duration-card">
                <div class="focus-kicker">FOCUS TIMER · 点击或滑动设置本次计划专注时长</div>
                <div class="focus-duration-stepper">
                  <button type="button" class="btn small secondary focus-step-btn" data-action="focusstepminutes" data-delta="-1" data-testid="focus-minus-btn" aria-label="减少 5 分钟">− 5</button>
                  <div class="focus-standby-wrap">
                    <div class="focus-standby" data-testid="focus-planned-clock">${String(
                      work
                    ).padStart(2, '0')}:00</div>
                    <div class="focus-planned-badge" data-testid="focus-planned-label">${work} 分钟</div>
                  </div>
                  <button type="button" class="btn small secondary focus-step-btn" data-action="focusstepminutes" data-delta="1" data-testid="focus-plus-btn" aria-label="增加 5 分钟">＋ 5</button>
                </div>
                <div class="focus-slider-wrap">
                  <input type="range" id="focus-minutes-slider" min="5" max="120" step="5" value="${work}" data-testid="focus-minutes-slider" aria-label="专注时长滑块（5至120分钟）">
                </div>
                <div class="focus-preset-chips">
                  ${[5, 15, 25, 45, 60, 90, 120]
                    .map(
                      (m) =>
                        `<button type="button" class="focus-preset-chip ${
                          work === m ? 'active' : ''
                        }" data-action="focussetminutes" data-minutes="${m}" data-testid="focus-preset-${m}">${m} 分钟</button>`
                    )
                    .join('')}
                </div>
              </div>

              <div class="card focus-setup-tasks-card" data-testid="focus-tasks-card">
                <div class="row between" style="margin-bottom:6px">
                  <h3 style="margin:0">我正在专注什么</h3>
                  <span class="tiny muted">支持自由输入或添加多项任务</span>
                </div>
                <div class="focus-task-input-row">
                  <input type="text" id="focus-task-input" class="field" placeholder="输入任务名称，如：整理方案、阅读文献..." value="${esc(
                    focusTaskInputDraft
                  )}" data-testid="focus-task-input">
                  <button type="button" class="btn small secondary" data-action="addfocustask" data-testid="focus-add-task-btn">＋ 添加</button>
                </div>
                ${
                  draftTasks.length > 0
                    ? `<div class="focus-draft-task-list" data-testid="focus-draft-tasks">
                        ${draftTasks
                          .map(
                            (t, idx) =>
                              `<span class="focus-draft-task-tag" data-testid="focus-draft-task-${idx}">
                                <span>${esc(t)}</span>
                                <button type="button" data-action="removefocustask" data-index="${idx}" aria-label="移除任务">×</button>
                              </span>`
                          )
                          .join('')}
                      </div>`
                    : `<p class="sub" style="margin:6px 0 0">可直接输入一项任务开始专注，也可点击「＋ 添加」列出本次多项待办。</p>`
                }
              </div>

              <div class="card focus-setup-roles-card" data-testid="focus-roles-card">
                <div class="row between" style="margin-bottom:8px">
                  <div>
                    <h3 style="margin:0">邀请谁一起专注</h3>
                    <span class="tiny muted">支持多选角色陪伴，也可不选独自专注</span>
                  </div>
                  <button type="button" class="btn small ghost ${
                    draftInvited.length === 0 ? 'active' : ''
                  }" data-action="focusclearroles" data-testid="focus-solo-btn">${
                    draftInvited.length === 0 ? `${uiIcon('check')} 当前独自专注` : '切换为独自专注'
                  }</button>
                </div>
                <div class="focus-invite-role-list" data-testid="focus-invite-role-list">
                  ${data.roles
                    .filter(roleItem=>!roleItem.activation)
                    .map((roleItem) => {
                      const isSelected = draftInvited.includes(roleItem.id);
                      const curRoutine = routine(roleItem, now());
                      return `<button type="button" class="focus-role-select-card ${
                        isSelected ? 'is-selected' : ''
                      }" data-action="focustogglerole" data-role-id="${esc(
                        roleItem.id
                      )}" data-testid="focus-invite-role-${esc(roleItem.id)}">
                        ${avatarTag(roleItem, 'avatar sm')}
                        <div class="grow" style="text-align:left">
                          <div class="row between">
                            <b>${esc(roleItem.name)}</b>
                            <span class="focus-role-check">${
                              isSelected ? `${uiIcon('check')} 已邀请` : '点击邀请'
                            }</span>
                          </div>
                          <div class="tiny muted">${esc(roleItem.job)} · ${esc(
                        curRoutine.doing
                      )}</div>
                        </div>
                      </button>`;
                    })
                    .join('')}
                </div>
              </div>

              <button type="button" class="btn full focus-start-main-btn" data-action="startfocus" data-testid="start-focus-btn">开始专注 · ${work} 分钟</button>`
        }

        <div class="card focus-history-card" data-testid="focus-history-section">
          <div class="row between" style="margin-bottom:8px">
            <div>
              <h3 style="margin:0">我的计时记录</h3>
              <span class="tiny muted">按日期归档全部已完成与提前结束记录 · 点击查看完整报告</span>
            </div>
            ${
              selectedDateKey !== todayKey
                ? `<button type="button" class="btn small ghost" data-action="focushistorydate" data-date="${esc(
                    todayKey
                  )}" data-testid="focus-date-today">回到今天</button>`
                : ''
            }
          </div>

          <div class="focus-date-bar">
            <button type="button" class="btn small secondary" data-action="focushistorydate" data-date="${esc(
              shiftDateKey(selectedDateKey, -1)
            )}" data-testid="focus-date-prev">‹ 前一天</button>
            <input type="date" id="focus-history-date-input" class="field focus-date-input" value="${esc(
              selectedDateKey
            )}" data-testid="focus-date-input" aria-label="选择计时记录日期">
            <button type="button" class="btn small secondary" data-action="focushistorydate" data-date="${esc(
              shiftDateKey(selectedDateKey, 1)
            )}" data-testid="focus-date-next">后一天 ›</button>
          </div>

          <div class="focus-day-summary" data-testid="focus-day-summary">
            <span>${esc(selectedDateKey)} · 共 <b>${
              dayRecords.length
            }</b> 次专注记录</span>
            <span>累计有效时长 <b>${esc(
              formatDurationMinutesAndSeconds(dayTotalElapsedMs)
            )}</b></span>
          </div>

          <div class="focus-history-list" data-testid="focus-history-list">
            ${
              dayRecords.length > 0
                ? dayRecords
                    .map((rec) => {
                      const isDone = rec.completionStatus !== 'ended_early'&&rec.completionStatus!=='failed';
                      const tLabel = formatFocusTaskSummary(rec.tasks);
                      const durLabel = formatDurationMinutesAndSeconds(
                        typeof rec.actualElapsedMs === 'number'
                          ? rec.actualElapsedMs
                          : (rec.minutes || 0) * 60000
                      );
                      const pNames = (rec.participantRoleIds || [])
                        .map((rid) => data.roles.find((r) => r.id === rid)?.name)
                        .filter(Boolean)
                        .join('、');
                      return `<button type="button" class="focus-history-item" data-action="openfocusrecord" data-session-id="${esc(
                        rec.id
                      )}" data-testid="focus-record-item-${esc(rec.id)}">
                        <div class="row between" style="width:100%;margin-bottom:4px">
                          <b class="focus-history-task">${esc(tLabel)}</b>
                          <span class="focus-status-badge ${
                            isDone ? 'is-completed' : 'is-early'
                          }">${isDone ? '已完成' : '提前结束'}</span>
                        </div>
                        <div class="row between tiny muted" style="width:100%">
                          <span>有效专注 ${esc(durLabel)}（计划 ${esc(
                        rec.plannedMinutes || rec.minutes
                      )} 分钟） · ${
                        pNames ? `与 ${esc(pNames)} 共同专注` : '独自专注'
                      }</span>
                          <span>${hm(rec.startedAt)}–${hm(rec.finishedAt)} ›</span>
                        </div>
                      </button>`;
                    })
                    .join('')
                : `<div class="sub" style="padding:12px 0;text-align:center" data-testid="focus-history-empty">该日期（${esc(
                    selectedDateKey
                  )}）暂无专注计时记录。</div>`
            }
          </div>
        </div>
      </div>
      ${renderFocusSettlementModal()}`
    );
  }

  function screenDrama(): string {
    const r = role()!;
    return shell(
      `${header(
        '戏剧',
        'home'
      )}<div class="viewport"><div class="h2">排演另一个世界。</div><p class="sub">你负责设置世界与角色；戏剧中的故事与日常现实分开保存。退出后，${esc(
        r.name
      )}能记得「我们演过这出戏」，并和你讨论它。</p><div class="card"><h3>开始一出新戏</h3><form id="play-start"><div class="fieldrow"><label>剧本名称</label><input name="title" class="field" placeholder="无题之夜" value="另一座城的来信"></div><div class="fieldrow"><label>世界观 / 开场</label><textarea name="world" class="field" required placeholder="故事发生在哪里，有什么规则？">一座常年下雨的城市。两个人在最后一班列车上偶遇。</textarea></div><div class="fieldrow"><label>我的角色设定</label><textarea name="user" class="field" required>正在寻找一封遗失的信的人</textarea></div><div class="fieldrow"><label>${esc(
        r.name
      )}的戏内角色设定</label><textarea name="char" class="field" required>知道这座城市很多秘密，却不愿轻易开口的人</textarea></div><button class="btn full" ${
        r.play ? 'disabled title="请先结束或继续当前戏剧"' : ''
      }>开幕 · 进入文字小说</button></form></div>${
        r.play
          ? `<button class="btn full secondary" data-action="${
              r.play.paused ? 'intermission' : 'resume'
            }">${uiIcon('undo')} ${
              r.play.paused
                ? '继续幕间讨论'
                : '继续未落幕的《' + esc(r.play.title) + '》'
            }</button>`
          : ''
      }<div class="section">已存档的戏剧 · ${r.plays.length} 场</div>${
        r.plays
          .slice()
          .reverse()
          .map(
            (p) =>
              `<div class="card"><div class="row between"><div><b>${esc(
                p.title
              )}</b><p>${dateStr(
                p.endedAt || p.startedAt
              )}</p></div><button class="btn small secondary" data-action="viewplay" data-id="${esc(
                p.id
              )}">查看</button></div></div>`
          )
          .join('') || '<div class="sub">尚未有剧本存档。</div>'
      }</div>`
    );
  }

  function screenNovel(): string {
    const r = role()!;
    const isPlay=novelViewKind==='play';
    const p=isPlay?r.play:r.scene;
    const scope: RevisionScope = isPlay ? 'play' : 'scene';
    if (!p) {
      view = 'home';
      return screenHome();
    }
    const title = isPlay ? (p as PlayData).title : `与${r.name}的见面`;
    if(isPlay&&(p as PlayData).paused){view='intermission';return screenIntermission();}
    const activeMessages = isPlay?getActiveMessages(p.messages):encounterHistory(r,p.messages);
    const revCount = ensureRevisionsList(r).filter(
      (x) => x.scope === scope
    ).length;

    return shell(
      `<div class="theatre-layout"><section class="theatre-main" aria-label="${isPlay?'戏中戏正式内容':'面对面'}"><div class="top"><button class="back-btn" data-action="view" data-view="home" aria-label="离开但保留进度">‹</button><div class="grow"><h1>${esc(
        isPlay ? '戏剧 · ' + title : '面对面'
      )}</h1><div class="small">${
        isPlay ? '戏内时间与现实隔离' : '时间按现实流速 · ' + hm(now())
      }</div></div>
      <button type="button" class="btn small secondary" data-action="togglerevisions">修订${
        revCount ? `(${revCount})` : ''
      }</button>
      ${
        isPlay
          ? `<button class="btn small secondary intermission-open" data-action="intermission">幕间讨论</button>`
          : ''
      }<button class="btn small secondary" data-action="endnovel">${
        isPlay ? '落幕' : '结束见面'
      }</button></div>
      ${renderRevisionsDrawer(r, scope)}
      ${!isPlay&&r.scene&&needsFirstOpening(r.scene,now())?`<button type="button" class="btn small secondary" data-action="generate-first-meeting" data-scene-id="${esc(r.scene.id)}" ${busy?'disabled':''}>${r.scene.novelAttempt?'重试初见开场':'生成初见开场'}</button>`:''}
      <div class="novel" id="scroll-area"><div class="chapter">${
        isPlay ? 'theatre / act one' : 'a moment together'
      }</div><h2 class="scene-title">${esc(title)}</h2>${!isPlay?`<div class="row between"><span data-scene-location>地点：${esc(r.scene!.locationEvidence?scenePlaceAt(r,r.scene!,now()):r.scene!.where)}</span><details><summary>场景选项</summary><button type="button" class="btn small secondary" data-action="edit-meeting-place" data-role-id="${esc(r.id)}" data-scene-id="${esc(p.id)}">备用地点纠错</button></details></div>`:''}${activeMessages
        .map((m) => {
          const isEditingThis =
            editingMessageId === m.id && editingMessageScope === scope;
          return `<div class="passage ${
            m.speaker === 'me'
              ? 'mine'
              : m.speaker === 'char'
              ? 'theirs'
              : 'note'
          }" data-msg-id="${esc(m.id)}"><span class="speaker">${
            m.speaker === 'me' ? '你' : m.speaker === 'char' ? esc(r.name) : '场景'
          }${m.editedAt ? ' · 已编辑' : ''}</span>${quoteBubbleHtml(m, r)}<div class="novel-body">${novelMessageHtml(m,r.id,p.id,isPlay?'theatre':'meeting')}</div>
          ${
            m.speaker !== 'note'
              ? isEditingThis
                ? `<form id="inline-edit-form" class="inline-edit-form" data-scope="${scope}" data-id="${esc(
                    m.id
                  )}">
                    <textarea name="editText" required>${esc(
                      editingMessageDraft
                    )}</textarea>
                    <div class="inline-edit-actions">
                      <button type="button" class="btn small secondary" data-action="canceleditmsg">取消</button>
                      <button type="submit" class="btn small">保存修改</button>
                    </div>
                  </form>`
                : `<div class="message-meta-row">
                    <span class="msg-actions">
                      <button type="button" class="msg-action-btn" data-action="quotemsg" data-scope="${scope}" data-id="${esc(
                    m.id
                  )}">引用</button>
                      <button type="button" class="msg-action-btn" data-action="starteditmsg" data-scope="${scope}" data-id="${esc(
                    m.id
                  )}">编辑</button>
                      ${
                        m.speaker === 'char'
                          ? `<button type="button" class="msg-action-btn" data-action="regenmsg" data-scope="${scope}" data-id="${esc(
                              m.id
                            )}" ${busy ? 'disabled' : ''}>重抽</button>`
                          : ''
                      }
                      <button type="button" class="msg-action-btn" data-action="retractmsg" data-scope="${scope}" data-id="${esc(
                    m.id
                  )}">撤回</button>
                    </span>
                  </div>`
              : ''
          }
          </div>`;
        })
        .join('')}</div>
      ${
        quotingMessage
          ? `<div class="compose-quote-bar">
              <div class="quote-preview">正在引用 ${esc(
                quotingMessage.speaker === 'me' ? '你' : r.name
              )}：「${esc(quotingMessage.text)}」</div>
              <button type="button" data-action="cancelquote">取消引用</button>
            </div>`
          : ''
      }
      ${novelStatusHtml(r,p)}
      <form class="compose" id="novel-form" data-role-id="${esc(r.id)}" data-stage-id="${esc(p.id)}" data-scene-id="${isPlay?'':esc(p.id)}"><textarea id="novel-input" data-scoped-draft placeholder="写下你说的话或行动..." rows="1"></textarea><button type="submit" class="btn" data-novel-control aria-label="发送描写">${uiIcon('send')}</button></form></section></div>`,
      false
    );
  }

  function ensureIntermission(p: PlayData): PlayData {
    if (!Array.isArray(p.intermissionMessages)) p.intermissionMessages = [];
    if (!Array.isArray(p.revisions)) p.revisions = [];
    return p;
  }

  function screenIntermission():string {
    const r=role(),p=r?.play;
    if(!r||!p?.paused){view='home';return screenHome();}
    const messages=getActiveMessages(p.intermissionMessages);
    const pending=intermissionOperations.has(p),queue=p.intermissionQueue;
    const retry=backstageRetry(p,messages);
    const lastTurns=getActiveMessages(p.messages).filter(m=>m.speaker!=='note');
    return shell(`<section class="intermission-conversation" data-testid="intermission-panel"><header class="top intermission-top">
 <button type="button" class="back-btn" data-action="view" data-view="home" aria-label="返回桌面">‹</button>
 <div class="grow"><h1>${esc(r.name)}</h1><small>幕间 · ${esc(p.title)}</small></div>
 <button type="button" class="btn small secondary" data-action="resumeplay">回到演出</button></header>
 <div class="intermission-history" id="intermission-scroll" data-stage-id="${esc(p.id)}" aria-live="polite">${messages.map(m=>{
   const actions=['quotemsg','starteditmsg','retractmsg'].map((action,i)=>`<button type="button" class="msg-action-btn" data-action="${action}" data-scope="intermission" data-id="${esc(m.id)}">${['引用','编辑','撤回'][i]}</button>`).join('');
   const editing=editingMessageScope==='intermission'&&editingMessageId===m.id;
   return `<div class="offstage-message ${m.speaker==='me'?'offstage-me':'offstage-actor'}" data-msg-id="${esc(m.id)}">${m.speaker==='note'?'<small>演出修订</small>':''}<div class="offstage-bubble">${quoteBubbleHtml(m,r)}${esc(m.text)}</div>${m.speaker==='note'?'':editing?`<form id="inline-edit-form" class="inline-edit-form" data-scope="intermission" data-id="${esc(m.id)}"><textarea name="editText" required>${esc(editingMessageDraft)}</textarea><div class="inline-edit-actions"><button type="button" class="btn small secondary" data-action="canceleditmsg">取消</button><button type="submit" class="btn small">保存修改</button></div></form>`:`<div class="message-meta-row"><time>${hm(m.at)}${m.editedAt?' · 已编辑':''}</time>${actions}</div>`}</div>`;
 }).join('')||'<p class="intermission-empty">演出暂停了。想聊些什么？</p>'}</div>
 ${pending?'<p class="intermission-status" role="status">正在等待幕间回复…</p>':retry||queue?.blocked?`<div class="intermission-status" role="status">${queue?.blocked?'幕间消息未派发。':'上次幕间请求结果未确认，可能已计费。'} <button type="button" class="btn small secondary" data-action="retry-intermission">重新调用</button></div>`:Array.isArray(queue?.ids)&&queue.ids.length?'<p class="intermission-status" role="status">等待合批…</p>':''}
 ${intermissionRecovery.has(p)?'<button type="button" class="btn small secondary" data-action="copy-intermission-reply">查看可复制的未保存幕间回复</button>':''}
 <details class="intermission-tools"><summary>剧本调整与回退 <span>⌄</span></summary><form id="intermission-settings-form"><label>戏剧世界与规则</label><textarea name="world" class="field">${esc(
   p.world || ''
 )}</textarea><label>我的戏内角色</label><textarea name="user" class="field">${esc(
        p.user || ''
      )}</textarea><label>${esc(
        r.name
      )}的戏内角色</label><textarea name="char" class="field">${esc(
        p.char || ''
      )}</textarea><button class="btn small full">保存修改后的演出设定</button></form><button class="btn secondary full" data-action="rollbackplay" ${
        lastTurns.length ? '' : 'disabled'
      }>回退刚才一轮戏内互动</button><button class="btn secondary full" data-action="endnovel">落幕</button><p class="sub">仅回退戏内已演的最后一轮；旧版本留在幕间修订档案，戏内正式剧情不再引用它。演员仍可能记得你们试过另一种演法。</p></details>

 ${quotingMessage?`<div class="compose-quote-bar"><div class="quote-preview">正在引用：「${esc(quotingMessage.text)}」</div><button type="button" data-action="cancelquote">取消引用</button></div>`:''}
 <form class="compose intermission-compose" id="intermission-form"><textarea id="intermission-input" data-scoped-draft placeholder="发送消息" aria-label="输入幕间消息" rows="1" required></textarea><button class="send-btn" type="submit" aria-label="发送幕间消息">${uiIcon('send')}</button></form></section>`,false);
  }

  function submitIntermission(draft:DraftBinding,text:string):void {
    const p=ensureIntermission(draft.owner.play!),previous=p.intermissionQueue;
    const at=now(),message:ChatMessage={id:uid(),speaker:'me',text:text.trim(),at,status:'active',quote:quotingMessage};
    p.intermissionMessages!.push(message);
    p.intermissionQueue={ids:[...(Array.isArray(previous?.ids)?previous.ids:[]),message.id],dueAt:at+intermissionQuietMs};
    if(!save()){p.intermissionMessages!.pop();p.intermissionQueue=previous;return;}
    quotingMessage=null;
    clearSubmittedDraft(draft);
    render(false);
    const area=$('#intermission-scroll');if(area)area.scrollTop=area.scrollHeight;
    $<HTMLTextAreaElement>('#intermission-input')?.focus({preventScroll:true});
  }

  function backstageRetry(p:PlayData,messages:ChatMessage[]) {
    const attempts=Object.entries(p.intermissionAttempts||{});
    return attempts.reverse().find(([key,attempt])=>attempt?.status==='unknown'&&
      !(Array.isArray(p.intermissionQueue?.ids)?p.intermissionQueue.ids:[]).includes(attempt.triggerId||key)&&
      !attempts.some(([other,receipt])=>receipt?.status==='archived'&&(receipt.triggerId||other)===(attempt.triggerId||key)&&receipt.revision===attempt.revision)&&
      (Array.isArray(attempt.sources)?attempt.sources:[{id:attempt.triggerId||key,revision:attempt.revision}]).every(source=>messages.some(m=>m.id===source?.id&&m.speaker==='me'&&(m.revisionCount||0)===source.revision)));
  }

  function reviseBackstageQueue(p:PlayData,id:string):void {
    const queue=p.intermissionQueue;
    if(!Array.isArray(queue?.ids)||!queue.ids.includes(id))return;
    const ids=queue.ids.filter(id=>getActiveMessages(p.intermissionMessages).some(m=>m.id===id&&m.speaker==='me'));
    p.intermissionQueue=ids.length?{ids,dueAt:now()+intermissionQuietMs}:undefined;
  }

  async function requestIntermissionReply(manual:boolean):Promise<void> {
    const world=data,r=role(),p=r?.play,epoch=modelPageEpoch;
    if(!r||roleFrozen(r)||!p?.paused||p.endedAt||view!=='intermission'||busy||modelPageHidden||intermissionOperations.has(p))return;
    const messages=stageMessagesAt(p.intermissionMessages,now());
    const queue=p.intermissionQueue;
    const retry=manual&&!queue?.blocked&&backstageRetry(p,messages);
    const queued=!(manual&&retry);
    if(queued&&(!Array.isArray(queue?.ids)||!queue.ids.length||(!manual&&(queue.blocked||queue.dueAt>now()))))return;
    const ids=queued?queue!.ids:retry?(Array.isArray(retry[1].sources)?retry[1].sources.map(m=>m.id):[retry[1].triggerId||retry[0]]):[];
    const sources=messages.filter(m=>m.speaker==='me'&&ids.includes(m.id));
    const latest=sources.at(-1);
    if(!latest||sources.length!==ids.length)return;
    const block=()=>{
      if(queued&&p.intermissionQueue===queue){p.intermissionQueue={...queue!,blocked:true};save();}
    };
    if(!checkWriteAccess())return;
    if(!token.trim()||!canUseRealModel(data.settings)){block();if(manual)notify('请先在终端连接 API；当前发言已保存在本地。');render(false);return;}
    if(retry&&!window.confirm('上次幕间请求可能已被服务商处理。再次生成可能再次计费，确定继续？'))return;
    const operation=new AbortController(),connection=apiConnectionVersion;
    const prefix=new Set(messages.map(m=>m.id));
    const contextMessages=()=>stageMessagesAt(p.intermissionMessages,now()).filter(m=>prefix.has(m.id));
    const context=()=>JSON.stringify([p.title,p.world,p.user,p.char,p.messages,p.revisions,contextMessages()]);
    const basis=context(),visible=()=>data===world&&role()===r&&r.play===p&&view==='intermission';
    const owns=()=>data===world&&epoch===modelPageEpoch&&world.roles.includes(r)&&r.play===p&&p.paused===true&&!p.endedAt&&intermissionOperations.get(p)===operation&&!operation.signal.aborted;
    const current=()=>owns()&&context()===basis&&sources.every(m=>messageStillValid(contextMessages(),m));
    intermissionOperations.set(p,operation);
    render(false);
    let sent=false;
    let claimed:PlayData['intermissionAttempts'];
    const oldAttempts=p.intermissionAttempts;
    try {
      const valid=()=>current()&&visible()&&!document.hidden&&apiConnectionVersion===connection&&saveSession.current()&&(!queued||p.intermissionQueue===queue);
      let compileSource:(()=>ConversationCompilation)|undefined;
      const prompt=await compileRequest(r,'intermission',options=>{
        const snapshot={...options,isFocused:isFocused(r),nowTs:now(),currentInputs:sources};
        // Navigation changes attendance, not the sources of an already dispatched backstage turn.
        const sceneAttendance=r.scene?.attendance?structuredClone(r.scene.attendance):undefined,playAttendance=p.attendance?structuredClone(p.attendance):undefined;
        compileSource=()=>compileNativeConversation(world,{...r,scene:r.scene?{...r.scene,attendance:sceneAttendance}:null,play:{...p,attendance:playAttendance,intermissionMessages:contextMessages()}},'intermission',sources.map(m=>m.text).join('\n'),snapshot);
        return compileSource();
      },valid,{signal:operation.signal});
      if(!valid())throw Error('幕间任务或连接已变化');
      const attempt={id:uid(),triggerId:latest.id,revision:latest.revisionCount||0,status:'unknown' as const,sources:sources.map(m=>({id:m.id,revision:m.revisionCount||0}))};
      p.intermissionAttempts={...oldAttempts,[attempt.id]:attempt};
      if(queued)p.intermissionQueue=undefined;
      if(!save()){p.intermissionAttempts=oldAttempts;if(queued)p.intermissionQueue={...queue!,blocked:true};throw Error('幕间领取未确认');}
      claimed=p.intermissionAttempts;
      const body=await readModelBeforeDeadline(async signal=>{
        const response=requestSceneCompletion(prompt,'intermission',{},signal,{roleId:r.id,onDispatch:()=>{sent=true;}});
        return readObservedChatBody(await response);
      },operation.signal);
      const reply=parseChatResponse(body);
      if(!current()||p.intermissionAttempts?.[attempt.id]!==attempt)return;
      if(!compileSource||JSON.stringify(requestMessages(compileSource()))!==JSON.stringify(prompt))return;
      if(!saveSession.current()){
        intermissionRecovery.set(p,{sourceId:latest.id,text:reply});
        if(visible())notify('幕间正文已返回，存档已变化。可以复制这次回复。');
        return;
      }
      const count=p.intermissionMessages!.length;
      p.intermissionAttempts[attempt.id]={...attempt,status:'archived'};
      for(const text of splitChatBubbles(reply,r))p.intermissionMessages!.push({id:uid(),speaker:'char',text,at:now(),status:'active',replyTo:latest.id,replySourceIds:ids,replyTurnId:attempt.id});
      if(!saveLogged('intermission','已保存戏外幕间回复',{source:p.id,roleId:r.id})){
        p.intermissionMessages!.length=count;
        p.intermissionAttempts[attempt.id]=attempt;
        intermissionRecovery.set(p,{sourceId:latest.id,text:reply});
        if(visible())notify('幕间正文已返回，保存未确认。可以复制这次回复。');
      }else if(intermissionRecovery.get(p)?.sourceId===latest.id)intermissionRecovery.delete(p);
    }catch(error){
      if(!sent&&claimed&&owns()&&p.intermissionAttempts===claimed&&saveSession.current()){
        p.intermissionAttempts=oldAttempts;
        if(queued)p.intermissionQueue={...queue!,blocked:true};
        if(!save()){p.intermissionAttempts=claimed;if(queued)p.intermissionQueue=undefined;}
      }else if(!sent&&!claimed&&visible()&&!document.hidden&&current()&&saveSession.current())block();
      if(visible()&&epoch===modelPageEpoch){
        const reason=error instanceof Error&&error.name==='TimeoutError'?'幕间请求超时。':'幕间请求未完成。';
        notify(reason+(sent?'结果未确认，可能已计费。':'本次请求未发送。')+'你的发言已保留。');
      }
    }finally{
      if(intermissionOperations.get(p)===operation){
        intermissionOperations.delete(p);
        if(visible())render(false);
      }
    }
  }

  function rollBackPlay(): void {
    const r = role();
    const p = r?.play;
    if (!r || !p || !p.paused || busy) return;
    ensureIntermission(p);
    const lastMe = p.messages
      .map((m, i) => (m.speaker === 'me' && m.status !== 'retracted' ? i : -1))
      .filter((x) => x >= 0)
      .at(-1);
    if (lastMe == null) {
      notify('还没有可回退的戏内回合');
      return;
    }
    const previous={...p,messages:p.messages.slice(),revisions:p.revisions?.slice(),intermissionMessages:p.intermissionMessages?.slice()};
    const events=r.events;
    const rejected = p.messages.splice(lastMe);
    const entryIds = new Set(rejected.map((m) => m.id));
    r.events = r.events.filter(
      (e) =>
        !(
          e.kind === 'drama' &&
          e.source === p.id &&
          e.at >= rejected[0].at &&
          (entryIds.has(e.messageId || '') || /你在戏里说过|的回复/.test(e.title))
        )
    );
    p.revisions!.push({
      id: uid(),
      at: now(),
      kind: 'rollback',
      messages: rejected,
    });
    p.intermissionMessages!.push({
      id: uid(),
      speaker: 'note',
      text: `已回退一轮演出（${rejected.length} 条戏内消息），旧版本保存在修订记录。`,
      at: now(),
      status: 'active',
    });
    if(!saveLogged('intermission', `回退一轮戏内互动：${entryIds.size} 条消息`, {
      source: p.id,
    })){
      restoreFields(p,previous);
      r.events=events;
      return;
    }
    render();
    notify('戏内回合已回退，幕间保留修订记录');
  }

  function freezeSettings(r:RoleData):string{
    const plan=r.freeze?.schedule;
    return '<section class="card" aria-labelledby="role-freeze-heading"><h3 id="role-freeze-heading">角色冻结</h3><p class="sub">仅影响当前角色。历史保留；冻结时停止聊天和生活推进。</p>'+
      (roleFrozen(r)?'<button class="btn full" data-action="freeze-resume">解除冻结</button>':
       (plan?'<p>已预约 '+esc(new Date(plan.at).toLocaleString())+'</p><button class="btn small secondary" data-action="freeze-cancel">取消预约</button>':'')+
       '<button class="btn small secondary" data-action="freeze-now">立即冻结</button><form id="role-freeze-form"><label>预约冻结时间<input class="field" type="datetime-local" name="start" required step="60"></label><label class="status-farewell"><input type="checkbox" name="farewell" checked>离开前允许主动告别</label><button type="submit" class="btn small">保存预约</button></form>')+'</section>';
  }
  function remoteSettings(r:RoleData):string{
    const latest=r.remote?.events.at(-1);
    return '<section class="card" aria-labelledby="remote-mode-heading"><h3 id="remote-mode-heading">不见面模式</h3><p class="sub">仅限制实际见面；聊天、通话与角色生活继续。原因由角色自行决定。</p><button class="btn small secondary" data-action="remote-toggle" aria-pressed="'+remoteOnly(r)+'">'+(remoteOnly(r)?'关闭仅限线上互动':'开启仅限线上互动')+'</button>'+
    (latest?.status==='pending'?'<p class="sub">等待角色生活事件生成（需连接 API）</p>':latest?.status==='attempted'?'<p class="sub">生活事件尚未确认。</p><button class="btn small secondary" data-action="remote-retry">重新尝试生成</button>':'')+'</section>';
  }
  function screenRoleStatus():string {
    const r=role()!,frozen=roleFrozen(r),remote=remoteOnly(r);
    const mode=frozen?'已冻结':remote?'仅限线上互动':'正常互动';
    return shell(`${header('状态','home')}<div class="viewport role-status-view"><section class="card role-status-summary" aria-label="当前角色状态">
      ${avatarTag(r,'avatar large')}<div><p class="label">当前角色</p><h2>${esc(r.name)}</h2><p class="role-status-indicator" data-role-status data-mode="${frozen?'frozen':remote?'remote':'normal'}">当前：${mode}</p></div></section>
      ${remoteSettings(r)}${freezeSettings(r)}</div>`);
  }
  let archiveDetail='',archiveSearch='',archiveLimit=20;
  let archiveOwner:RoleData|undefined,archiveEdit:MemoryCard|undefined,archiveDraft:ManualMemoryCard|undefined,archiveImportPairs:HistoryPair[]=[],archiveImportChoice=-1,archiveImportStatus='',archiveImportVersion=0;
  let archiveWorking:RoleData|undefined,archiveNextCheck=0;
  function archiveDraftOwner(r:RoleData){
    if(archiveOwner!==r){archiveOwner=r;archiveDetail='';archiveSearch='';archiveLimit=20;archiveEdit=undefined;archiveDraft=undefined;archiveImportPairs=[];archiveImportChoice=-1;archiveImportStatus='';archiveImportVersion++;}
  }
  function captureArchiveDraft(){
    if(archiveOwner!==role()||!archiveDraft)return;
    const form=document.getElementById('archive-card-form') as HTMLFormElement|null;
    if(!form||form.dataset.cardId!==archiveDraft.id)return;
    const fd=new FormData(form);
    archiveDraft={id:archiveDraft.id,title:String(fd.get('title')||''),keywords:String(fd.get('keywords')||'').split(/[、,，\n]/).map(k=>k.trim()).filter(Boolean),summary:String(fd.get('summary')||''),original:String(fd.get('original')||'')};
  }
  function archiveStatus(r:RoleData,g:ArchiveGroup){
    const parts=archiveRecord(r,g)?.parts||[],count=archiveChunks(g).length,done=parts.filter(p=>p?.state==='ready').length;
    return done===count?'已归档':parts.some(p=>p?.state==='failed'||p?.state==='attempted')?'整理未完成 · 可重试':done?'待继续整理 '+done+'/'+count:'待整理';
  }
  function screenRoleArchive():string {
    const r=role()!;archiveDraftOwner(r);
    const working=archiveWorking===r,cards=memoryCards(r,now()),selected=cards.find(c=>c.id===archiveDetail);
    let body='';
    if(archiveDraft){
      const d=archiveDraft;
      body=`<button class="btn small ghost" data-action="archive-back">返回记忆列表</button><form id="archive-card-form" data-card-id="${esc(d.id)}" class="card"><h3>${archiveEdit?'编辑记忆':'新建记忆'}</h3><label>记忆名称<input class="field" name="title" required maxlength="120" value="${esc(d.title)}"></label><label>记忆涉及关键词<input class="field" name="keywords" placeholder="用逗号分隔" value="${esc(d.keywords.join('、'))}"></label><label>记忆内容小结<textarea class="field" name="summary" rows="5" maxlength="500" placeholder="约 100–300 词；简短记忆无需凑字数">${esc(d.summary)}</textarea></label><label>记忆原文<textarea class="field long-field" name="original" required rows="10" maxlength="36000">${esc(d.original)}</textarea></label><button class="btn full" type="submit">保存记忆</button></form>`;
    }else if(selected){
      const g=selected.group,record=g?archiveRecord(r,g):undefined;
      const linked=selected.creator&&(r.priorRelationship||'').includes(NINE_CREATOR_HISTORY);
      body=`<button class="btn small ghost" data-action="archive-back">返回记忆列表</button><section class="card memory-card-detail"><p class="label">记忆名称</p><h3>${esc(selected.title)}</h3><p class="label">记忆涉及关键词</p><p style="overflow-wrap:anywhere">${esc(selected.keywords.join(' · ')||'暂无关键词')}</p><p class="label">记忆内容小结</p><p class="memory-summary" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(selected.summary||'尚未整理')}</p>${selected.note?`<p class="sub">${esc(selected.note)}</p>`:''}
      ${g?`<p class="sub">${esc(dt(g.messages[0].at))} 至 ${esc(dt(g.messages.at(-1)!.at))} · ${archiveStatus(r,g)}</p>${record?.parts.flatMap(p=>p?.error?[p.error]:[]).map(error=>`<p role="alert" class="sub">${esc(error)}</p>`).join('')||''}${nextArchivePart(r,g,true)>=0?`<button class="btn full secondary" data-action="archive-generate" data-id="${esc(g.id)}" ${working?'disabled':''}>${working?'正在整理…':record?'继续 / 重试整理':'整理这组情节'}</button>`:''}`:''}
      <p class="label">记忆原文：</p><div class="memory-original" style="white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7">${esc(selected.original)}</div>
      ${selected.creator?`<button class="btn full secondary" data-action="archive-nine-creator">${linked?'取消当前档案的创作者身份绑定':'确认当前档案是创作者本人'}</button>`:''}
      ${selected.kind==='manual'||selected.kind==='legacy'?`<div class="row"><button class="btn small secondary" data-action="archive-edit" data-id="${esc(selected.id)}">编辑</button><button class="btn small ghost" data-action="archive-delete" data-id="${esc(selected.id)}">删除</button></div>`:''}
      ${selected.importId?`<button class="btn small ghost" data-action="archive-import-delete" data-id="${esc(selected.importId)}">删除此导入</button>`:''}</section>`;
    }else{
      const rows=cards.filter(c=>!archiveSearch||[c.title,c.summary,...c.keywords,c.original].join(' ').includes(archiveSearch)||recallRelevance([c.title,c.summary,...c.keywords,c.original].join(' '),archiveSearch)>0);
      body=`<div class="row"><button class="btn small" data-action="archive-new">＋ 新建记忆</button><label class="btn small secondary avatar-upload-label">导入 JSON<input id="archive-import-file" type="file" accept=".json,application/json" hidden></label></div>
      ${archiveImportStatus?`<p class="sub" role="status">${esc(archiveImportStatus)}</p>`:''}
      ${archiveImportPairs.length?`<section class="card"><select id="archive-import-choice" class="field" aria-label="选择历史对话"><option value="-1">请选择要导入的那组对话</option>${archiveImportPairs.map((p,i)=>`<option value="${i}" ${archiveImportChoice===i?'selected':''}>${esc(p.label)}（${p.lines.length} 条）</option>`).join('')}</select><button type="button" class="btn full secondary" data-action="archive-import-run" ${working?'disabled':''}>${working?'正在整理…':'整理并加入正式记忆'}</button></section>`:''}
      <form id="archive-search-form" class="row"><input class="field" style="min-width:0;flex:1" name="query" type="search" placeholder="搜索记忆关键词或原文" value="${esc(archiveSearch)}" maxlength="160"><button class="btn small" style="flex-shrink:0;white-space:nowrap" type="submit">搜索</button></form><p class="sub">线上间隔超过三小时、实际转场或见面结束后归档。${working?' 正在整理记忆…':''}</p>
      ${rows.length?rows.slice(0,archiveLimit).map(c=>`<section class="card"><h3>${esc(c.title)}</h3>${c.keywords.length?`<p class="sub" style="overflow-wrap:anywhere">${esc(c.keywords.join(' · '))}</p>`:''}${c.group?`<p class="sub">${esc(dt(c.group.messages[0].at))} · ${archiveStatus(r,c.group)}</p>`:''}<button class="btn small secondary" data-action="archive-open" data-id="${esc(c.id)}">查看记忆</button></section>`).join(''):'<div class="card"><p class="sub">没有匹配的记忆。</p></div>'}
      ${rows.length>archiveLimit?'<button class="btn full secondary" data-action="archive-more">加载更多</button>':''}`;
    }
    return shell(`${header('记忆档案','roleinfo')}<div class="viewport"><p class="sub">${esc(r.name)} · 当前档案</p>${body}</div>`,false);
  }
  function removeMemoryCard(r:RoleData,c:MemoryCard){
    if(c.kind==='manual')r.memoryCards=(r.memoryCards||[]).filter(x=>'manual:'+x.id!==c.id);
    else if(c.legacy==='biography')r.priorBiography='';
    else if(c.legacy==='shared')r.priorRelationship=hasNineHistory(r)&&(r.priorRelationship||'').includes(NINE_CREATOR_HISTORY)?NINE_CREATOR_HISTORY:'';
    else if(c.legacy==='important')r.authoredMemories=(r.authoredMemories||[]).filter((_,i)=>i!==c.legacyIndex);
  }
  function handleArchiveForm(f:HTMLFormElement,fd:FormData){
    const r=role();if(!r)return;captureArchiveDraft();
    if(f.id==='archive-search-form'){archiveSearch=String(fd.get('query')||'').trim().slice(0,160);archiveLimit=20;render(false);return;}
    if(!archiveDraft||!checkWriteAccess())return;
    const d={...archiveDraft,title:archiveDraft.title.trim(),keywords:[...new Set(archiveDraft.keywords)],summary:archiveDraft.summary.trim()||archiveDraft.original.trim().slice(0,300)};
    const before={...r};
    if(archiveEdit)removeMemoryCard(r,archiveEdit);
    const next=[...(r.memoryCards||[]),d];
    try{validateMemoryCards(next);}catch(e){restoreFields(r,before);return notify((e as Error).message);}
    r.memoryCards=next;
    if(!save()){restoreFields(r,before);return;}
    archiveDetail='manual:'+d.id;archiveDraft=undefined;archiveEdit=undefined;notify('正式记忆已保存');render(false);
  }
  async function readArchiveFile(el:HTMLInputElement){
    const r=role(),file=el.files?.[0];if(!r||!file)return;captureArchiveDraft();
    const world=data,version=++archiveImportVersion;
    try{
      if(file.size>HISTORY_FILE_LIMIT)throw Error('文件过大，请选择文字 JSON。');
      const raw=await file.text();if(data!==world||role()!==r||view!=='rolearchive'||archiveImportVersion!==version)return;
      const doc=readPriorDocument(raw);
      if(doc){
        if(!checkWriteAccess()||!window.confirm('将文件中的原文作为新记忆加入当前角色？不会覆盖已有记忆。'))return;
        const cards=[doc.biography,doc.shared].filter(Boolean).map(original=>({id:uid(),title:'导入记忆',keywords:[],summary:original.slice(0,300),original}));
        const prior=r.memoryCards,next=[...(prior||[]),...cards];validateMemoryCards(next);r.memoryCards=next;
        if(!save()){r.memoryCards=prior;return;}
        archiveImportStatus='已加入正式记忆。';archiveImportPairs=[];archiveImportChoice=-1;
      }else{archiveImportPairs=readHistoryImport(raw);archiveImportChoice=archiveImportPairs.length===1?0:-1;archiveImportStatus='请选择明确对应的对话。';}
    }catch(e){archiveImportPairs=[];archiveImportChoice=-1;archiveImportStatus=(e as Error).message;}
    if(view==='rolearchive'&&role()===r&&archiveImportVersion===version)render(false);
  }
  function handleArchiveAction(r:RoleData,act:string,b:HTMLElement){
    captureArchiveDraft();
    if(act==='archive-open'){archiveDetail=b.dataset.id||'';render();return;}
    if(act==='archive-back'){if(archiveDraft&&!window.confirm('放弃尚未保存的记忆编辑？'))return;archiveDetail='';archiveDraft=undefined;archiveEdit=undefined;render();return;}
    if(act==='archive-more'){archiveLimit+=20;render(false);return;}
    if(act==='archive-new'||act==='archive-edit'){
      archiveEdit=act==='archive-edit'?memoryCards(r,now()).find(c=>c.id===b.dataset.id&&(c.kind==='manual'||c.kind==='legacy')):undefined;
      if(act==='archive-edit'&&!archiveEdit)return;
      archiveDraft=archiveEdit?{id:archiveEdit.kind==='manual'?archiveEdit.id.slice(7):uid(),title:archiveEdit.title,keywords:archiveEdit.keywords,summary:archiveEdit.summary,original:archiveEdit.original}:{id:uid(),title:'',keywords:[],summary:'',original:''};render(false);return;
    }
    if(act==='archive-delete'){
      const c=memoryCards(r,now()).find(c=>c.id===b.dataset.id&&(c.kind==='manual'||c.kind==='legacy'));
      if(!c||!checkWriteAccess()||!window.confirm('删除这条记忆？'))return;
      const before={...r};removeMemoryCard(r,c);if(!save())restoreFields(r,before);else{archiveDetail='';render(false);}return;
    }
    if(act==='archive-nine-creator'){
      if(!hasNineHistory(r)||!checkWriteAccess())return;
      const old=r.priorRelationship,linked=(old||'').includes(NINE_CREATOR_HISTORY);
      if(!window.confirm(linked?'取消当前档案的创作者身份绑定？奈恩仍记得见过创作者。':'确认当前档案就是奈恩的创作者本人？仅影响当前档案。'))return;
      const next=linked?(old||'').replace(NINE_CREATOR_HISTORY,'').trim():[old,NINE_CREATOR_HISTORY].filter(Boolean).join('\n');
      if(next.length>PRIOR_LIMIT)return notify('超过存档长度上限，原内容未修改。');
      r.priorRelationship=next;if(!save())r.priorRelationship=old;else render(false);return;
    }
    if(act==='archive-import-delete'){if(!checkWriteAccess()||!window.confirm('删除这次导入的前史及索引？原聊天文件不受影响。'))return;const before=r.priorImports;r.priorImports=(before||[]).filter(x=>x.id!==b.dataset.id);if(!save())r.priorImports=before;else{archiveDetail='';render(false);}return;}
    if(act==='archive-import-run'){void importArchiveHistory(r);return;}
    if(act==='archive-generate'){
      const group=closedArchiveGroups(r,now()).find(x=>x.id===b.dataset.id);if(!group)return;
      const remaining=archiveChunks(group).filter((_,i)=>archiveRecord(r,group)?.parts[i]?.state!=='ready').length;
      if(remaining&&window.confirm('整理剩余 '+remaining+' 段原文，将调用当前 API。失败不会自动重试，原文保留。继续吗？'))void runEpisodeArchive(r,group,true);
    }
  }
  function archiveModelAvailable(){return !archiveWorking&&!activeModelReads.size&&!data.roles.some(r=>roleActivations.has(r))&&!busy&&!lifeBusy&&!diaryQueueBusy&&!proactiveBusy&&!activeChatRequests.size&&!document.hidden&&!modelPageHidden&&saveSession.current()&&lifeApiReady();}
  async function archiveRequest(r:RoleData,messages:{role:string;content:string}[],valid:()=>boolean,task:'role-history'|'episode-archive'='role-history',taskId?:string){
    const settings={...data.settings},credential=token;
    return readModelBeforeDeadline(async signal=>{
      if(!valid())throw Error('角色、存档或 API 设置已变化，未发送。');
      const response=await postModel(task,settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:{model:settings.model,messages,stream:false,temperature:0.1,...completionLimit(settings,task)}},undefined,{role:r,taskId});
      return parseChatResponse(await readObservedChatBody(response));
    });
  }
  async function importArchiveHistory(r:RoleData){
    const pair=archiveImportPairs[archiveImportChoice];if(!pair)return notify('请选择要导入的对话。');
    if(!archiveModelAvailable())return notify('请连接 API、等当前任务完成，并确认存档可写。');
    let lines;try{lines=historySourceLines('',pair.lines);}catch(e){return notify((e as Error).message);}
    if(!window.confirm('将向当前 API 提交选中的 '+lines.length+' 条历史记录，整理为正式记忆。确定继续？'))return;
    const world=data,connection=apiConnectionVersion,credential=token,version=archiveImportVersion;
    const valid=()=>data===world&&world.roles.includes(r)&&apiConnectionVersion===connection&&token===credential&&saveSession.current();
    archiveWorking=r;archiveImportStatus='正在整理，失败时不会写入新记忆。';render(false);
    try{
      const raw=await archiveRequest(r,historyIndexMessages(r,lines),valid);if(!valid())throw Error('存档或 API 已变化，未采用结果。');
      const index=indexHistory(raw,lines),before=r.priorImports;
      r.priorImports=[...(before||[]),{id:uid(),label:pair.label,lines,index}];
      if(!save()){r.priorImports=before;throw Error('整理结果未确认保存；重试可能再次计费。');}
      if(archiveOwner===r&&archiveImportVersion===version){archiveImportPairs=[];archiveImportChoice=-1;archiveImportStatus='已加入正式记忆。';}
    }catch(e){if(archiveOwner===r&&archiveImportVersion===version)archiveImportStatus='整理失败：'+(e as Error).message;}
    finally{archiveWorking=undefined;if(view==='rolearchive'&&role()===r){captureArchiveDraft();render(false);}}
  }
  async function runEpisodeArchive(r:RoleData,initial:ArchiveGroup,manual=false){
    if(!archiveModelAvailable()||r.activation||roleFrozen(r)||novelTasks.has(r.id)||livePhone?.owner===r){if(manual)notify('请连接 API，确认角色未冻结且其他任务已完成。');return;}
    const world=data,connection=apiConnectionVersion,credential=token;
    const valid=()=>data===world&&world.roles.includes(r)&&apiConnectionVersion===connection&&token===credential&&saveSession.current()&&!roleFrozen(r)&&closedArchiveGroups(r,now()).some(g=>g.id===initial.id&&g.fingerprint===initial.fingerprint);
    archiveWorking=r;
    const update=(next:EpisodeArchive)=>{const before=r.episodeArchives;r.episodeArchives=[...(before||[]).filter(x=>x.id!==next.id),next];if(!save()){r.episodeArchives=before;return false;}return true;};
    try{
      const chunks=archiveChunks(initial);
      do{
        const i=nextArchivePart(r,initial,manual);if(i<0||!valid())break;
        const parts=[...(archiveRecord(r,initial)?.parts||[])];while(parts.length<chunks.length)parts.push(null);
        parts[i]={state:'attempted'};const attempt={id:initial.id,fingerprint:initial.fingerprint,parts};
        if(!update(attempt))break;
        try{
          const raw=await archiveRequest(r,archiveMessages(r,initial,chunks[i]),valid,'episode-archive',initial.id);
          if(!valid())throw Error('原文、角色或 API 已改变，未采用小结。');
          const result=parseArchivePart(raw,chunks[i]),next=[...parts];next[i]={state:'ready',result};
          if(!update({...attempt,parts:next}))throw Error('小结未确认保存，重试可能再次计费。');
        }catch(error){
          if(data===world&&world.roles.includes(r)&&saveSession.current()){
            const next=[...parts];next[i]={state:'failed',error:((error as Error).message||'整理失败').slice(0,500)};update({...attempt,parts:next});
            notify('情节归档失败，原文保留，可在记忆档案重试。');
          }
          break;
        }
      }while(manual&&valid());
    }finally{archiveWorking=undefined;if(view==='rolearchive'&&role()===r)render(false);}
  }
  function pumpEpisodeArchives(){
    const time=now();if(time<archiveNextCheck)return;archiveNextCheck=time+60000;
    if(!saveSession.current()||modelPageHidden)return;
    // Set the upgrade watermark before any request; pre-upgrade closed history stays manual.
    const newRoles=data.roles.filter(r=>r.archiveEnabledAt===undefined);
    if(newRoles.length){newRoles.forEach(r=>r.archiveEnabledAt=time);if(!save()){newRoles.forEach(r=>delete r.archiveEnabledAt);return;}}
    if(!archiveModelAvailable()||activeFocus()||novelTasks.has(data.selected||''))return;
    for(const r of data.roles){
      if(r.activation||roleFrozen(r)||r.chatTiming?.pending.length||r.chatTiming?.inFlight||novelTasks.has(r.id)||livePhone?.owner===r)continue;
      const group=autoArchiveGroup(r,time,r.archiveEnabledAt??time);
      if(group){void runEpisodeArchive(r,group);break;}
    }
  }
  function screenRoleInfo(): string {
    const r = role()!;
    return shell(
      `${header(
        '角色资料',
        'home'
      )}<div class="viewport"><div class="row" style="margin:10px 0 25px">${avatarTag(
        r,
        'avatar large'
      )}<div><div class="h2">${esc(r.name)}</div><div class="sub">${esc(
        r.job
      )} · ${esc(
        r.place
      )}</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:9px"><button class="btn small secondary" data-action="editrole" data-id="${esc(
        r.id
      )}">编辑角色 / 头像 / 删除</button><button class="btn small ghost" type="button" data-action="editroleframe" data-id="${esc(
        r.id
      )}" data-testid="profile-goto-frame-gallery">更换头像框</button></div></div></div><button class="btn full secondary" style="margin-bottom:16px" data-action="view" data-view="rolearchive">记忆档案</button><form id="profile-form"><div class="fieldrow"><label>角色身份 / 原作设定</label><textarea class="field" name="profile">${esc(
        r.profile
      )}</textarea></div><div class="fieldrow"><label>性格与语言风格</label><textarea class="field" name="traits">${esc(
        r.traits
      )}</textarea></div><div class="fieldrow"><label>当前关系描述</label><textarea class="field" name="relationship">${esc(
        r.relationship
      )}</textarea></div><div class="card"><div class="row" style="margin-bottom:8px">${userAvatarTag(
        data.user,
        'avatar sm'
      )}<h3 style="margin:0">在 ${esc(
        r.name
      )} 面前的我</h3></div><p class="sub">通用资料与个人头像来自「我的资料」，这里可以覆盖称呼，并增加只有该角色知道的背景。其他角色不会自动获得这段补充。</p><div class="fieldrow"><label>只对这个角色使用的称呼（留空则用全局名字）</label><input class="field" name="userAlias" value="${esc(
        r.userAlias || ''
      )}" placeholder="该角色怎么称呼我"></div><div class="fieldrow"><label>只对这个角色生效的个人设定</label><textarea class="field" name="notes">${esc(
        r.notes || ''
      )}</textarea></div><button class="btn small secondary" type="button" data-action="view" data-view="userprofile">修改全局「我的资料」、头像与头像框</button></div><button class="btn full">保存人设与专属身份</button></form></div>`
    );
  }

  function screenPlayDetail(): string {
    const r = role()!;
    const p = r.plays.find((x) => x.id === detailId);
    if (!p) {
      view = 'drama';
      return screenDrama();
    }
    return shell(
      `${header('戏剧档案', 'drama')}<div class="viewport"><div class="h2">${esc(
        p.title
      )}</div>${curtainStatus(p)}<div class="card"><p>世界：${esc(p.world)}</p><p>我的人设：${esc(
        p.user
      )}</p><p>${esc(r.name)}的人设：${esc(p.char)}</p></div>${getActiveMessages(
        p.messages
      )
        .map(
          (m) =>
            `<div class="entry"><time>${
              m.speaker === 'me' ? '你' : m.speaker === 'char' ? esc(r.name) : '场景'
            }</time><div>${novelMessageHtml(m,r.id,p.id,'theatre')}</div></div>`
        )
        .join('')}${stageMessagesAt(p.intermissionMessages,p.endedAt??now()).length?`<h3>幕间讨论</h3>${stageMessagesAt(p.intermissionMessages,p.endedAt??now()).map(m=>`<div class="entry"><time>${m.speaker==='me'?'你':m.speaker==='char'?esc(r.name):'演出修订'} · ${hm(m.at)}</time><div class="offstage-bubble">${esc(m.text)}</div></div>`).join('')}`:''}</div>`
    );
  }

  function screenMeetingDetail():string {
    const r=role()!,scene=(r.meetings||[]).find(p=>p.id===detailId&&p.endedAt!==undefined);
    return shell(`${header('见面档案','chat')}${scene?meetingRecordHtml(r,scene):'<div class="viewport"><p class="sub">未找到本角色的已结束见面记录。</p></div>'}`,false);
  }

  const diagnosticLogRows=()=>[...(data.logs||[]),...modelDiagnostics.rows()];
  function systemLogsHtml():string {
    const rows=modelDiagnostics.rows();
    if(systemLogLayout==='detail'&&!rows.some(row=>row.id===systemLogDetail))systemLogDetail=rows.at(-1)?.id||'';
    return renderModelLogs({rows,events:data.logs||[],at:now(),date:systemLogDate,mode:systemLogMode,layout:systemLogLayout,selected:systemLogDetail,enabled:modelDiagnostics.enabled(),storage:modelDiagnostics.state()});
  }
  function refreshSystemLogs(force=false):void {
    const root=$('#system-log-root');if(!root)return;
    const key=JSON.stringify([modelDiagnostics.revision(),systemLogDate,systemLogMode,systemLogLayout,systemLogDetail,toLocalDateKey(now()),data.logs?.length,data.logs?.at(-1)?.id]);
    if(!force&&root.dataset.logKey===key)return;
    // Keep expandable details open while a background request updates the list.
    const opened=new Set([...root.querySelectorAll<HTMLDetailsElement>('details[open]')].map(el=>el.dataset.logId||el.querySelector('summary')?.textContent));
    root.innerHTML=systemLogsHtml();root.dataset.logKey=key;
    root.querySelectorAll<HTMLDetailsElement>('details').forEach(el=>{if(opened.has(el.dataset.logId||el.querySelector('summary')?.textContent))el.open=true;});
  }
  function screenTerminal(): string {
    const cards = phoneSettingsCards();
    return shell(`${header('终端','home')}<div class="viewport terminal-page"><details class="card terminal-settings" open><summary><span>01｜API 与模型</span>${uiIcon('down')}</summary><div id="terminal-api-root"></div></details><details class="card terminal-settings" data-style-panel><summary><span>02｜外观与主题</span>${uiIcon('down')}</summary><div data-style-body="appearance"></div></details><details class="card terminal-settings" data-style-panel><summary><span>03｜聊天气泡自定义</span>${uiIcon('down')}</summary><div data-style-body="bubbles"></div></details><details class="card terminal-other-settings terminal-settings"><summary><span>04｜其他手机设置</span>${uiIcon('down')}</summary><div class="card"><h3>角色主动联系</h3><p>独立于热聊开关，夜间 23:00–08:00 及忙碌时不主动联系。</p><div class="row">${(['off','daily','active'] as const).map(mode=>`<button type="button" class="btn small ${proactiveMode(data.settings.proactiveMode)===mode?'':'secondary'}" data-action="proactive-mode" data-mode="${mode}">${mode==='off'?'关闭':mode==='daily'?'日常联系':'较频繁联系'}</button>`).join('')}</div></div>${cards.frames}${cards.backup}</details><details class="card terminal-settings terminal-log-settings"><summary><span>05｜生成日志</span>${uiIcon('down')}</summary>${cards.logs}</details></div>`);
  }
  function screenPresets(): string {
    return shell(`${header('预设','home')}<div class="viewport">
      <div class="tabs" role="group" aria-label="文字预设类别">
        <button type="button" data-writing-preset-tab="chat" aria-controls="phone-preset-root">线上聊天</button>
        <button type="button" data-writing-preset-tab="novel" aria-controls="native-preset-root">小说</button>
      </div>
      <div id="phone-preset-root" hidden></div><div id="native-preset-root" hidden></div>
    </div>`);
  }
  function phoneSettingsCards() {
    const r=role()!;
    return { logs: `<div class="card" id="system-log-root">${systemLogsHtml()}</div>`,
      frames: renderTerminalFrameAssetManagerCard(),
      backup: `<div class="card"><h3>数据与跨环境迁移</h3><p>各角色互相隔离。支持导出 / 导入本地 JSON 备份（包含全部身份、角色、修订档案、日记分享状态与 IndexedDB 媒体附件，不包含 API Key）。</p><div class="row" style="margin-top:11px;flex-wrap:wrap"><button class="btn small secondary" data-action="export">导出备份</button><label class="btn small ghost" style="cursor:pointer">导入备份<input id="backup-file" type="file" accept=".json" hidden></label></div></div><p class="tiny muted">当前角色：${esc(
        r.name
      )} · v1 Phase 1</p>` };
  }

  function applyTheme(): void {
    const root = document.documentElement;
    const key=appearanceTheme(data.theme);
    if (root.dataset) root.dataset.theme = key;
    setUiIconTheme(data.iconTheme,document);
    const scheme=key==='night'?'dark':'light';
    root.style.colorScheme=scheme;
    let schemeMeta=document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if(!schemeMeta){schemeMeta=document.createElement('meta');schemeMeta.name='color-scheme';document.head.append(schemeMeta);}
    schemeMeta.content=scheme;
    let themeColor=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if(!themeColor){themeColor=document.createElement('meta');themeColor.name='theme-color';document.head.append(themeColor);}
    themeColor.content=getComputedStyle(root).getPropertyValue('--bg').trim();
    root.style.fontFamily=appearanceFontFamily(data);
    void hydrateAppearanceFont(data).catch(()=>{});
  }

  function applyTerminalAppearance(): void {
    applyTheme();
    installBubbleCSS();
    const phone=$('.phone'),wallpaper=$('.wallpaper');
    if (phone) {
      for (const name of [...phone.classList]) if (name.startsWith('theme-')) phone.classList.remove(name);
      phone.classList.add(`theme-${appearanceTheme(data.theme)}`);
    }
    if (!wallpaper) return;
    const mediaId=data.wallpaperMediaId||'';
    if ((wallpaper.querySelector<HTMLElement>('.wallpaper-image')?.dataset.mediaId||'')===mediaId) return;
    wallpaper.replaceChildren();
    wallpaper.classList.toggle('has-custom-wallpaper',Boolean(mediaId));
    if (mediaId) {
      const image=document.createElement('img');
      image.className='wallpaper-image';
      image.dataset.mediaId=mediaId;
      image.alt='';
      wallpaper.append(image);
      void hydrateMedia(wallpaper);
    }
    clearMediaURLs();
  }

  function clearMediaURLs(): void {
    const active=new Set([...avatarLoadingIds,data.user.avatarMediaId,role()?.avatarMediaId,data.user.frameMediaId,role()?.frameMediaId].filter((id):id is string=>Boolean(id)));
    document.querySelectorAll<HTMLElement>('[data-media-id]').forEach(el=>{active.add(el.dataset.mediaId!);if(el.dataset.hydratedKey)active.add(el.dataset.hydratedKey);});
    mediaSources.prune(active);
    const previewSources=new Set([draftUserAvatarPreviewUrl,draftRoleAvatarPreviewUrl,...[...document.querySelectorAll<HTMLImageElement>('.avatar-img[src]')].map(img=>img.src)]);
    for(const [url,pending]of avatarPreviewURLs)if(!pending&&!previewSources.has(url)){URL.revokeObjectURL(url);avatarPreviewURLs.delete(url);}
  }

  async function hydrateMedia(rootEl: ParentNode = document): Promise<void> {
    clearMediaURLs();
    // Attach graceful fallback handlers for remote preset avatar frames & thumbnails
    rootEl
      .querySelectorAll<HTMLImageElement>('.avatar-frame[src], .frame-thumb-img[src]')
      .forEach((imgEl) => {
        if (imgEl.dataset.fallbackBound === '1') return;
        imgEl.dataset.fallbackBound = '1';
        imgEl.addEventListener('error', () => {
          imgEl.classList.add('frame-img-error');
          const cell = imgEl.closest('.frame-cell');
          if (cell) {
            cell.classList.add('frame-remote-error');
          }
        });
      });

    const all = [
      ...rootEl.querySelectorAll<HTMLImageElement | HTMLAudioElement>(
        '[data-media-id]'
      ),
    ];
    for (const item of all) {
      const key = item.dataset.mediaId;
      if (!key) continue;
      const keepChatLayout=chatHistory.mediaGuard(item.closest<HTMLElement>('.chat-conversation'));
      if(item instanceof HTMLImageElement&&!item.complete)item.onload=keepChatLayout;
      if (item.dataset.hydratedKey === key && item.getAttribute('src')) continue;
      const isAvatarImg = item.classList.contains('avatar-img');
      const isFrameImg =
        item.classList.contains('avatar-frame') ||
        item.classList.contains('frame-thumb-img');
      try {
        const url = await (isAvatarImg ? mediaSources.getDecoded(key) : mediaSources.get(key));
        if (!item.isConnected || item.dataset.mediaId !== key) continue;
        if (item.dataset.hydratedKey===key && item.getAttribute('src')===url) continue;
        if (!url) {
          if(isAvatarImg&&item instanceof HTMLImageElement&&item.naturalWidth>0)continue;
          if (isAvatarImg) {
            const box = item.closest('.has-avatar-img');
            box?.classList.remove('has-avatar-img', 'avatar-loaded');
            item.remove();
          } else if (isFrameImg) {
            item.remove();
          } else {
            item.replaceWith(document.createTextNode('附件未找到（请检查备份）'));
            keepChatLayout();
          }
          continue;
        }
        item.dataset.hydratedKey = key;
        if(item instanceof HTMLImageElement)item.onload=keepChatLayout;
        if(item.getAttribute('src')!==url)item.src = url;
        if (isAvatarImg) {
          item.closest('.has-avatar-img')?.classList.add('avatar-loaded');
        }
      } catch {
        if (item.isConnected && item.dataset.mediaId === key) {
          if(isAvatarImg&&item instanceof HTMLImageElement&&item.naturalWidth>0)continue;
          if (isAvatarImg) {
            const box = item.closest('.has-avatar-img');
            box?.classList.remove('has-avatar-img', 'avatar-loaded');
            item.remove();
          } else if (isFrameImg) {
            item.remove();
          } else {
            item.replaceWith(document.createTextNode('媒体存储不可用'));
            keepChatLayout();
          }
        }
      }
    }
    clearMediaURLs();
  }

  /**
   * Surgical DOM patch when a background timer tick needs to update dynamic regions
   * while the user is actively typing, composing with IME, or has a drawer/panel open.
   */
  function patchDynamicRegionsOnTick(): void {
    document
      .querySelectorAll<HTMLElement>('.homescreen-time')
      .forEach((el) => {
        el.textContent = hm(Date.now());
      });
    const r = role();
    if (!r) return;
    if (view === 'chat') {
      const offline=$<HTMLButtonElement>('[data-action=offline-round]');
      if(offline){
        offline.disabled=!canChooseChatScene(r.chatTiming,now())||ongoing(r);
        offline.setAttribute('aria-pressed',String(!!(chatSceneEntry(r.chatTiming)||r.chatTiming?.inFlight?.entry)));
      }
      const feedback = document.querySelector<HTMLElement>('[data-chat-feedback]');
      if(feedback){feedback.hidden=!r.chatTiming?.blocked;feedback.innerHTML=renderChatFeedback(r);}
      if (!editingMessageId) {
        const sc = document.querySelector<HTMLElement>('#scroll-area');
        if (sc && sc.dataset.roleId===r.id) {
          const anchor=chatHistory.begin();
          renderWithAvatars(sc,renderChatMessagesHtml(r),true);
          chatHistory.finish(anchor);
          clearMediaURLs();
          hydrateMedia();
        }
      }
    } else if (view === 'focus') {
      renderFocusTick();
      const f = activeFocus();
      const momentsEl = document.querySelector<HTMLElement>('#focus-moments');
      if (f && momentsEl) {
        momentsEl.innerHTML = renderFocusMomentsHtml(f);
      }
    } else if (view === 'home') {
      const cap = document.querySelector<HTMLElement>('.widget-caption');
      if (cap) {
        const pending = pendingFor(r);
        const a = activity(r, now());
        cap.textContent = pending ? `${pending} 条消息等待回复` : a.doing;
        const state=document.querySelector<HTMLElement>('.widget-person small');if(state)state.textContent=a.label+(a.where?' · '+a.where:'');
      }
    }
  }

  function draftNamespace(world:AppData):string {
    const id=world.draftWorldId;
    return typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)?`elsewhere-draft-v1:${id}:`:'';
  }

  function draftScope(owner:RoleData,mode:DraftMode,stage:SceneData|PlayData|null):string {
    return JSON.stringify([owner.id,mode,stage?.id??null]);
  }

  function readDraft({world,owner,mode,stage}:DraftBinding):string {
    const scope=draftScope(owner,mode,stage),namespace=draftNamespace(world);
    let value=draftMemory.get(scope);
    if(value===undefined&&namespace){
      try{value=sessionStorage.getItem(namespace+scope)??undefined;}catch{/* Keep drafts in this document. */}
    }
    return value??(mode==='scene'?(stage as SceneData).draft??'':'');
  }

  function storeDraft(scope:string,value:string):void {
    draftMemory.set(scope,value);
    const namespace=draftNamespace(data);
    if(namespace){
      try{sessionStorage.setItem(namespace+scope,value);}catch{/* Keep drafts in this document. */}
    }
  }

  function clearDrafts(matches:(scope:string)=>boolean):void {
    for(const scope of draftMemory.keys())if(matches(scope))draftMemory.delete(scope);
    const namespace=draftNamespace(data);
    if(!namespace)return;
    try{
      for(const key of Object.keys(sessionStorage)){
        if(key.startsWith(namespace)&&matches(key.slice(namespace.length)))sessionStorage.removeItem(key);
      }
    }catch{/* Tab storage is optional. */}
  }

  function clearRoleDrafts(r:RoleData):void {
    const prefix=JSON.stringify([r.id]).slice(0,-1)+',';
    clearDrafts(scope=>scope.startsWith(prefix));
  }

  function clearSubmittedDraft(draft:DraftBinding):void {
    draft.input.value='';
    const scope=draftScope(draft.owner,draft.mode,draft.stage);
    clearDrafts(key=>key===scope);
    // A failed tab-storage removal must not restore sent text in this document.
    draftMemory.set(scope,'');
  }

  function draftIsMounted(draft:DraftBinding):boolean {
    const {world,owner,mode,stage,form,input}=draft;
    return world===data&&data.roles.includes(owner)&&appRoot.contains(form)&&form.contains(input)&&
      (mode==='chat'||(mode==='scene'?owner.scene:owner.play)===stage);
  }

  function captureDrafts(target?:EventTarget|null):void {
    for(const draft of mountedDrafts){
      if(draftIsMounted(draft)&&(target===draft.input||target===undefined&&draft.input.value!==readDraft(draft))){
        storeDraft(draftScope(draft.owner,draft.mode,draft.stage),draft.input.value);
      }
    }
  }

  function bindDrafts():void {
    mountedDrafts=[];
    const owner=role();
    if(!owner)return;
    const bind=(id:string,mode:DraftMode,stage:SceneData|PlayData|null)=>{
      const input=$<HTMLTextAreaElement>(id),form=input?.form;
      if(!input||!form)return;
      const draft={world:data,owner,mode,stage,form,input};
      input.value=readDraft(draft);
      mountedDrafts.push(draft);
    };
    if(view==='chat')bind('#message-input','chat',null);
    if((view==='novel'||view==='intermission')&&novelViewKind==='play'&&owner.play){
      bind('#novel-input','play',owner.play);
      bind('#intermission-input','intermission',owner.play);
    }
    if(view==='novel'&&novelViewKind==='scene'&&owner.scene)bind('#novel-input','scene',owner.scene);
  }

  function currentDraft(form:HTMLFormElement):DraftBinding|undefined {
    const draft=mountedDrafts.find(d=>d.form===form);
    if(!draft||!draftIsMounted(draft)||draft.owner!==role())return;
    if(draft.stage?.endedAt!==undefined)return;
    const {owner,mode}=draft;
    if(mode==='chat'&&view==='chat')return draft;
    if(mode==='intermission'&&view==='intermission'&&owner.play?.paused)return draft;
    if(view!=='novel'||mode!==novelViewKind)return;
    if(mode==='play'&&!owner.play?.paused)return draft;
    if(mode==='scene'&&(!owner.scene?.opening||owner.scene.opening.status==='archived'))return draft;
  }

  function archiveScene(r:RoleData):SceneData|null {
    const scene=r.scene;
    if(!scene)return null;
    const previous=scene.draft;
    const archived=archiveMeeting(r,now(),()=>{
      delete scene.draft;
      if(save())return true;
      if(previous!==undefined)scene.draft=previous;
      return false;
    });
    if(archived){
      // The actual meeting was durably archived before any new AI request.
      requestMonitor(r);
      const scope=draftScope(r,'scene',scene);
      clearDrafts(key=>key===scope);
    }
    return archived;
  }

  function render(scroll = true): void {
    if(view==='rolearchive')captureArchiveDraft();
    captureDrafts();
    if(view==='home' && homeTasks.isOpen()){homeTasks.refresh();return;}
    if (editingMessageId && $('#inline-edit-form textarea')) {
      editingMessageDraft = (
        $('#inline-edit-form textarea') as HTMLTextAreaElement
      ).value;
    }

    const backstageArea=$('#intermission-scroll');
    const oldBackstage=backstageArea&&{stageId:backstageArea.dataset.stageId,top:backstageArea.scrollTop,following:backstageArea.scrollHeight-backstageArea.clientHeight-backstageArea.scrollTop<=36};
    const oldToolPages = document.querySelector<HTMLElement>('.chat-tool-pages');
    const oldToolPage = chatPanel==='more' && oldToolPages?.clientWidth
      ? Math.round(oldToolPages.scrollLeft/oldToolPages.clientWidth) : 0;
    const uiSnap = captureUIState(document);

    ensureFocusData();
    completeFocusIfDue();
    applyTheme();
    const app = $('#app');
    if (!app) return;
    installBubbleCSS();
    if (
      !data.selected &&
      !['roleform', 'userprofile', 'deleterole'].includes(view)
    ) {
      view = 'landing';
    }
    if(livePhone&&(view!=='chat'||role()!==livePhone.owner||data!==livePhone.world))endPhoneCall(livePhone,'interrupted','当前手机已变化',false);
    if(voiceOperation&&(view!=='chat'||role()!==voiceOperation.owner||!voiceOwnerCurrent(voiceOperation)))leaveVoicePanel();
    const chatAnchor=chatHistory.begin();
    const markup =
      view === 'landing'
        ? screenLanding()
        : view === 'roleform'
        ? screenRoleForm()
        : view === 'userprofile'
        ? screenUserProfile()
        : view === 'deleterole'
        ? screenDeleteRole()
        : view === 'roleactivation'
        ? screenRoleActivation()
        : view === 'home'
        ? screenHome()
        : view === 'worldtools'
        ? screenWorldTools()
        : view === 'chat'
        ? screenChat()
        : view === 'diary'
        ? screenDiary()
        : view === 'focus'
        ? screenFocus()
        : view === 'monitor'
        ? screenMonitor()
        : view === 'status'
        ? screenRoleStatus()
        : view === 'drama'
        ? screenDrama()
        : view === 'novel'
        ? screenNovel()
        : view === 'intermission'
        ? screenIntermission()
        : view === 'roleinfo'
        ? screenRoleInfo()
        : view === 'rolearchive'
        ? screenRoleArchive()
        : view === 'meetingdetail'
        ? screenMeetingDetail()
        : view === 'playdetail'
        ? screenPlayDetail()
        : view === 'presets'
        ? screenPresets()
        : view === 'terminal'
        ? screenTerminal()
        : screenHome();

    const sameView = view === lastRenderedView;
    lastRenderedView = view;

    nativePresetManager.detach();
    terminalApi.detach();
    terminalAppearance.detach();
    homePager.detach();
    renderWithAvatars(app,markup,Boolean(chatAnchor));
    bindDrafts();
    refreshSaveAccess();
    clearMediaURLs();
    if(view==='terminal'){terminalApi.mount(document.getElementById('terminal-api-root'));terminalAppearance.mount(document.querySelector('.terminal-page'));}
    const phonePresetRoot=app.querySelector<HTMLElement>('#phone-preset-root');
    if(view==='presets'){
      const novelRoot=app.querySelector<HTMLElement>('#native-preset-root');
      const tabs=app.querySelectorAll<HTMLButtonElement>('[data-writing-preset-tab]');
      nativePresetManager.mount(novelRoot);
      let phoneMounted=false;
      const showWritingPresetTab=()=>{
        if(writingPresetTab==='chat'&&phonePresetRoot&&!phoneMounted){
          phoneMounted=true;
          mountPhoneTextPresetEditor(phonePresetRoot,()=>data.phoneTextPreset,next=>{
            if(!checkWriteAccess())return false;
            const old=data.phoneTextPreset;
            if(next)data.phoneTextPreset=next;else delete data.phoneTextPreset;
            if(save())return true;
            if(old)data.phoneTextPreset=old;else delete data.phoneTextPreset;
            return false;
          });
        }
        if(phonePresetRoot)phonePresetRoot.hidden=writingPresetTab!=='chat';
        if(novelRoot)novelRoot.hidden=writingPresetTab!=='novel';
        for(const tab of tabs){
          const active=tab.dataset.writingPresetTab===writingPresetTab;
          tab.classList.toggle('active',active);
          tab.setAttribute('aria-pressed',String(active));
        }
      };
      for(const tab of tabs)tab.addEventListener('click',()=>{
        writingPresetTab=tab.dataset.writingPresetTab==='chat'?'chat':'novel';
        showWritingPresetTab();
        app.querySelector<HTMLElement>('.viewport')?.scrollTo({top:0});
      });
      showWritingPresetTab();
    }
    const launcher=view==='home'?app.querySelector<HTMLElement>('.home-view'):null;
    if(launcher)homePager.mount(launcher);
    restoreUIState(uiSnap, !scroll, document, sameView);
    const toolPages = app.querySelector<HTMLElement>('.chat-tool-pages');
    if(toolPages){
      const dots=Array.from(app.querySelectorAll<HTMLButtonElement>('[data-chat-tool-page]'));
      const panels=Array.from(toolPages.querySelectorAll<HTMLElement>('.chat-tool-grid'));
      const reflect=()=>{
        if(!toolPages.clientWidth)return;
        const current=Math.max(0,Math.min(panels.length-1,Math.round(toolPages.scrollLeft/toolPages.clientWidth)));
        dots.forEach((dot,i)=>dot.setAttribute('aria-current',i===current?'page':'false'));
        panels.forEach((panel,i)=>{panel.inert=i!==current;panel.setAttribute('aria-hidden',String(i!==current));});
      };
      const select=(index:number)=>{
        toolPages.scrollLeft=Math.max(0,Math.min(panels.length-1,index))*toolPages.clientWidth;
        reflect();
      };
      select(oldToolPage);
      toolPages.addEventListener('scroll',reflect,{passive:true});
      dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i)));
      toolPages.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
        event.preventDefault();
        select(Math.round(toolPages.scrollLeft/toolPages.clientWidth)+(event.key==='ArrowRight'?1:-1));
      });
    }
    if(view==='userprofile')app.querySelectorAll<HTMLSelectElement>('[data-player-identity-kind]').forEach(syncPlayerFormFields);
    doodleMotion.mount(normalizeIconTheme(data.iconTheme)==='doodle-motion'?launcher:null,!sameView);
    refreshNovelControls();
    if(view==='chat')chatHistory.finish(chatAnchor);
    if(view==='intermission'){
      const area=$('#intermission-scroll');
      if(area)area.scrollTop=!scroll&&oldBackstage&&oldBackstage.stageId===area.dataset.stageId&&!oldBackstage.following?oldBackstage.top:area.scrollHeight;
    }
    hydrateMedia();
    if (pendingScrollAnchorSelector) {
      const anchor = document.querySelector<HTMLElement>(pendingScrollAnchorSelector);
      const vp = document.querySelector<HTMLElement>('.viewport');
      if (anchor && vp) {
        vp.scrollTop = Math.max(0, anchor.offsetTop - 16);
      }
      pendingScrollAnchorSelector = '';
    } else if (scroll&&view!=='chat') {
      const sc = $('#scroll-area');
      if (sc) sc.scrollTop = sc.scrollHeight;
    }
  }

  let leavingPresets=false;
  window.addEventListener('beforeunload',(event)=>{captureDrafts();if(nativePresetManager.hasUnsaved()){event.preventDefault();event.returnValue='';}});
  function go(v: string,kind?:NovelKind,persist=true,settlingScene=false): void {
    const freezeOwner=role();if(freezeOwner&&roleFrozen(freezeOwner)&&['novel','intermission','drama'].includes(v)){notify('角色休眠中，请先解除冻结');return;}
    if(view==='rolearchive'&&v!=='rolearchive')captureArchiveDraft();
    if(v==='rolearchive'&&view!==v){archiveDetail='';archiveSearch='';archiveLimit=20;archiveEdit=undefined;archiveDraft=undefined;}
    const previousStage=(view==='novel'||view==='intermission')?(novelViewKind==='play'?role()?.play:role()?.scene):undefined;
    if(kind)novelViewKind=kind;
    if(v==='intermission')novelViewKind='play';
    captureDrafts();
    if(v!=='home')homeTasks.close();
    if(v==='landing'&&data.selected&&novelTasks.cancel(data.selected))busy=false;
    const preserveStage=(view==='novel'&&v==='intermission')||(view==='intermission'&&v==='novel');
    if(['memories','profile'].includes(v))v='home';
    if(view==='presets'&&v!==view){
      if(leavingPresets)return;
      leavingPresets=true;void nativePresetManager.beforeLeave().then(ok=>{if(ok){view='home';go(v);}}).finally(()=>{leavingPresets=false;});return;
    }
    if(!settlingScene&&saveSession.hasWriter())completeFocusIfDue();
    if(activeFocus()?.studyRoom&&v!=='focus'){
      checkStudyDeparture();view='focus';render(false);notify('自习室已暂停，请继续或结束本轮。');return;
    }
    if (activeFocus()?.phase === 'work' && v !== 'focus' && v !== 'novel') {
      setChatPanel('');
      view = 'focus';
      render();
      notify('专注期间已锁定，先结束本轮才能切换手机');
      return;
    }
    if(role()?.activation&&!['landing','roleactivation','roleform','userprofile','deleterole','terminal','worldtools','presets','focus'].includes(v))v='roleactivation';
    if (v !== view) {
      editingMessageId = null;
      editingMessageDraft = '';
      quotingMessage = null;
      showRevisionsDrawer = false;
      if (view === 'userprofile' && v !== 'userprofile') {
        resetUserAvatarDraft();
      }
      if (view === 'roleform' && v !== 'roleform' && v !== 'deleterole') {
        resetRoleAvatarDraft();
      }
      if (view === 'roleinfo' && v !== 'roleinfo') {
        resetStagedTerminalFrame();
      }
    }
    if (!role() && !['roleform', 'userprofile', 'deleterole'].includes(v)) {
      v = 'landing';
    }
    if(v!=='chat')setChatPanel('');
    if (
      !settlingScene && role() && saveSession.current() &&
      !['landing', 'roleform', 'userprofile', 'deleterole','worldtools'].includes(v)
    ) {
      simulate(role()!);
      deliverPending(role());
    }
    const owner=role(),stage=(v==='novel'||v==='intermission')&&owner?(novelViewKind==='play'?owner.play:owner.scene):undefined;
    const attendanceBefore=new Map<SceneData|PlayData,SceneData['attendance']>();
    if(persist&&saveSession.current())for(const candidate of new Set([previousStage,stage]))if(candidate&&!candidate.endedAt){
      const before=candidate.attendance?structuredClone(candidate.attendance):undefined;
      if(updateStageAttendance(candidate,candidate===stage,now()))attendanceBefore.set(candidate,before);
    }
    view = v;
    if(persist&&saveSession.hasWriter()&&!save())for(const [candidate,before]of attendanceBefore)candidate.attendance=before;
    render(!preserveStage);
    if(!settlingScene&&role())resumeLocalSceneReplies(role()!);
    const diaryOwner=role();
    if(v==='diary'&&diaryOwner)void inspectDiaryRecovery(diaryOwner);
    if(v==='monitor'&&diaryOwner&&monitorDateKey===roleDate(now()))pumpRoleLife();
  }

  async function requestSceneCompletion(messages:{role:string;content:string}[],kind:'scene'|'play'|'intermission',sampling:Record<string,number>={},signal?:AbortSignal,owner?:{roleId:string;onDispatch:()=>void;taskId?:string}):Promise<Response> {
    const settings={...data.settings},requestToken=token,url=settings.endpoint.trim().replace(/\/+$/,'');
    if(!/^https?:\/\//.test(url)||!settings.model.trim()||!requestToken.trim())throw new Error('请先在终端连接 API、选择模型并保存 Key；原消息保留');
    syslog('api',`请求 ${kind}`,{messages:messages.length,...(owner?{roleId:owner.roleId}:{})});
    return postModel(kind,url+'/chat/completions',{method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+requestToken},body:{model:settings.model,messages,stream:false,temperature:+settings.temperature,...sampling,...completionLimit(settings,kind)}},owner?.onDispatch,{role:data.roles.find(r=>r.id===owner?.roleId),taskId:owner?.taskId,presetTrace:owner?promptTraces.get(owner.roleId):undefined});
  }

  async function generateNovelReply(r:RoleData,kind:NovelKind,input:string,regenerateId?:string,opening?:{scene:SceneData;batch?:ChatBatch}):Promise<void> {
    if(roleFrozen(r))throw Error('角色休眠中，请先解除冻结');
    const world=data,connection=apiConnectionVersion,credential=token,batch=opening?.batch,scene=opening?.scene;
    const before=batch?sceneStateKey(r):null;
    const draft=batch?{...r,scene:scene!,events:r.events.slice()}:r;
    if(batch)entry(draft,'scene','你选择进入面对面',`地点：${scene!.where}`,scene!.startedAt,{source:scene!.id,knownBy:['user',r.id]});
    const epoch=modelPageEpoch;
    let attached=!batch,dispatched=false;
    let openingClaim:SceneData['opening'];
    const task=novelTasks.begin(draft,kind),userRevision=JSON.stringify([data.user,data.sharedTasks]);
    const progress:NovelProgress={id:task.id,phase:'preparing',state:'not-sent',startedAt:now()};
    progress.retryValid=()=>data===world&&world.roles.includes(r)&&userRevision===JSON.stringify([world.user,world.sharedTasks])&&novelSourceKey(r,kind)===task.revision;
    novelProgress.set(task.stage,progress);
    refreshNovelControls();
    let claim:SceneData['novelAttempt'];
    let terminal=false;
    const update=(phase:NovelPhase)=>{
      if(terminal||novelProgress.get(task.stage)!==progress||data!==world)return;
      if(phase==='failed'||phase==='archived')terminal=true;
      progress.phase=phase;progress.elapsedMs=now()-progress.startedAt;
      syslog('novel-lifecycle','小说阶段更新',{roleId:null,ownerIndex:world.roles.indexOf(r),mode:kind,phase,elapsedMs:progress.elapsedMs,state:progress.state,...(progress.httpStatus?{httpStatus:progress.httpStatus}:{}),...(progress.finishReason?{finishReason:progress.finishReason}:{})});
      if(view==='novel'&&role()===r&&(r.scene===task.stage||r.play===task.stage))refreshNovelControls();
    };
    const valid=()=>!roleFrozen(r)&&epoch===modelPageEpoch&&!modelPageHidden&&data===world&&world.roles.includes(r)&&userRevision===JSON.stringify([world.user,world.sharedTasks])
      && (attached?novelTasks.valid(task,r,data.selected):view==='chat'&&!document.hidden&&chatBatchValid(r,batch!)&&sceneStateKey(r)===before&&novelTasks.valid(task,draft,data.selected))
      && (!opening||epoch===modelPageEpoch&&!modelPageHidden&&(dispatched||(saveSession.current()&&connection===apiConnectionVersion&&credential===token&&!!credential.trim()&&canUseRealModel(world.settings))))
      && (!scene||openingSourcesValid(attached?r:draft,scene));
    try{
      const regeneration=regenerateId?prepareNovelRegeneration(r,kind,regenerateId):undefined;
      if(regenerateId&&!regeneration)throw new Error('原回复不可重抽，记录已保留');
      const source=regeneration?.role||draft,at=regeneration?.targetAt??now(),selected:{value?:RequestPromptOptions;compiled?:ConversationCompilation}={};
      const messages=await compileRequest(r,kind,options=>{
        selected.value=options;
        const result=compileNovelConversation(data,source,kind,input,{...options,nowTs:at,historicalNovel:!!regeneration});
        selected.compiled=result;return result;
      },valid,{signal:task.controller.signal,stage:update});
      const options=selected.value;if(!options?.profile||!valid())throw new Error('场景来源已变化，未发送');
      update('checking');
      let prepared:Awaited<ReturnType<typeof prepareSceneReply>>|undefined;
      if(kind==='scene'&&!regenerateId&&!source.play&&selected.compiled&&!(source.scene&&needsFirstOpening(source.scene,at))){const context=buildNativeContext(data,source,'scene',input,{nowTs:at});prepared=await readModelBeforeDeadline(()=>prepareSceneReply(source,data.user,createSceneObservation(source,context,buildNativeContext(data,source,'chat','',{nowTs:at}),identityContext(data,source)),selected.compiled!,{requestId:task.id,now:at}),task.controller.signal,false,30_000);}
      if(!valid())throw new Error('场景来源已变化，未发送');
      if(prepared)includeScenePromptTrace(r);
      if(batch&&scene){
        const timing=structuredClone(r.chatTiming),events=r.events,previous=r.scene;
        if(!completeChatBatch(r,batch))throw Error('本轮已经变化，未创建见面');
        r.scene=scene;r.events=structuredClone(draft.events);
        advanceTimeline(r,scene.startedAt,false,timelineFocusSpans(r,scene.startedAt));
        traceStorage('scene-save-started');
        if(!save()){r.scene=previous;r.events=events;r.chatTiming=timing;throw Error(saveError());}
        attached=true;
        traceStorage('scene-save-confirmed',{hasScene:true,result:'entered'});
        go('novel','scene',false,true);
      }
      if(!valid()||connection!==apiConnectionVersion||credential!==token||!saveSession.current())throw Error('请求前连接或写权已变化');
      const timeoutMs=scene?.opening?90_000:novelRequestTimeout(options.profile);
      const priorAttempt=task.stage.novelAttempt,priorOpening=scene?.opening;
      claim={id:task.id,at:now(),inputId:regeneration?.sourceId||getActiveMessages(task.stage.messages).filter(m=>m.speaker==='me').at(-1)?.id,...(regenerateId?{regenerateId}:{}),state:'unknown',presetId:options.presetId,timeoutMs};
      task.stage.novelAttempt=claim;
      if(scene?.opening){openingClaim={...scene.opening,status:'unknown'};scene.opening=openingClaim;}
      if(!save()){task.stage.novelAttempt=priorAttempt;if(scene&&priorOpening)scene.opening=priorOpening;claim=undefined;throw Error(saveError());}
      const wire=kind==='scene'?withTimeline(prepared?.messages||messages,sceneMonitorInstruction(r.id,task.stage.id,task.id)):prepared?.messages||messages;
      const body=await readModelBeforeDeadline(async signal=>{
        if(!valid()||connection!==apiConnectionVersion||credential!==token)throw Error('连接或场景已变化，未派发');
        const response=await requestSceneCompletion(wire,kind,{},signal,{roleId:r.id,taskId:task.id,onDispatch:()=>{dispatched=true;progress.state='unknown';update('requesting');}});
        if(signal.aborted)throw signal.reason;
        progress.httpStatus=response.status;update('reading');
        if(!response.ok){progress.code='provider';throw Error('服务商 HTTP 错误');}
        try{const body=await modelDiagnostics.json(response);if(signal.aborted)throw signal.reason;return body;}catch(error){if(signal.aborted)throw error;progress.code='format';throw Error('响应不是有效 JSON');}
      },task.controller.signal,false,timeoutMs);
      progress.state='returned';update('parsing');
      const choice=body&&typeof body==='object'&&Array.isArray(body.choices)?body.choices[0]:undefined;
      const reason=String(choice?.finish_reason||'');progress.finishReason=['stop','STOP','length','content_filter','SAFETY'].includes(reason)?reason:'other';
      let returnedText:string;
      try{returnedText=parseChatResponse(body);}catch(error){
        const blocked=!!choice?.message?.refusal||!!body?.error||['content_filter','safety'].includes(reason.toLowerCase());
        progress.code=blocked?'provider':'format';
        if(!blocked&&typeof choice?.message?.content==='string')progress.text=safeNovelText(choice.message.content);
        throw error;
      }
      const result=parseNovelResponse(returnedText);
      progress.text=result.text;progress.warning=result.warnings.length>0;
      if(!valid()||openingClaim&&scene?.opening!==openingClaim){
        throw new Error('场景或消息已变化，迟到回复未写入');
      }
      const lastInput=(kind==='scene'?encounterHistory(r,task.stage.messages):getActiveMessages(task.stage.messages)).filter(m=>m.speaker==='me').at(-1);
      const item:ChatMessage={id:uid(),speaker:'char',text:result.text,at:regeneration?regeneration.targetAt:now(),status:'active',replyTo:regeneration?regeneration.sourceId:lastInput?.id,kind};
      if(kind==='scene'&&result.sceneEvent)item.sceneMonitor=sceneMonitorSnapshot(r.id,task.stage.id,task.id,item,result.sceneEvent);
      if(prepared&&result.sceneEvent){
        try{if(JSON.parse(result.sceneEvent)?.event)item.sceneReply={...prepared.ticket,payload:result.sceneEvent};}catch{/* invalid optional metadata never blocks prose */}
      }
      update('saving');
      commitNovelReply(r,task,item,()=>{
        if(scene?.opening)scene.opening.status='archived';
        task.stage.novelAttempt={...claim!,state:'archived',...(progress.warning?{warning:true}:{}),...(progress.httpStatus?{httpStatus:progress.httpStatus}:{}),...(progress.finishReason?{finishReason:progress.finishReason}:{})};
        if(save())return true;
        task.stage.novelAttempt=claim;
        if(scene?.opening)scene.opening.status='unknown';
        return false;
      },regeneration||undefined,now());
      progress.state='archived';progress.text=undefined;update('archived');
      if(item.sceneReply)void applySavedSceneReply(r,item);
      syslog('api',`小说回复已保存 ${kind}`,{presetId:options.presetId});
      if(regenerateId)notify('已重新生成；原版本及修订记录保留');
    }catch(error){
      if(progress.state==='archived')return;
      const phase=progress.phase;
      if(phase==='preparing'&&error instanceof PresetPreparationError)progress.presetIssue=error.issue;
      else if(phase==='preparing'&&error instanceof Error&&error.name==='TimeoutError')progress.presetIssue='storage-timeout';
      if(error instanceof NovelOutputError)progress.text=error.safeText;
      progress.state=dispatched?(progress.state==='returned'?'returned':'unknown'):'not-sent';
      progress.code=progress.code||(error instanceof Error&&error.name==='TimeoutError'?'timeout':error instanceof Error&&error.name==='AbortError'?'cancelled':error instanceof ConversationCompileError?'compile':phase==='saving'?'save':phase==='preparing'?'preset':phase==='parsing'?'format':!valid()?'stale':'connection');
      progress.offerError=progress.code!=='cancelled'&&view==='novel'&&role()===r;
      update('failed');
      if(novelProgress.get(task.stage)===progress&&data===world&&world.roles.includes(r)&&(r.scene===task.stage||r.play===task.stage)&&(!claim||task.stage.novelAttempt===claim)&&saveSession.current()&&(claim||!task.stage.novelAttempt||['not-sent','archived'].includes(task.stage.novelAttempt.state))){
        const previous=task.stage.novelAttempt;
        task.stage.novelAttempt={...(claim||{id:task.id,at:now(),timeoutMs:0,inputId:getActiveMessages(task.stage.messages).filter(m=>m.speaker==='me').at(-1)?.id}),state:progress.state,code:progress.code,...(progress.presetIssue?{presetIssue:progress.presetIssue}:{}),...(progress.httpStatus?{httpStatus:progress.httpStatus}:{}),...(progress.finishReason?{finishReason:progress.finishReason}:{})};
        if(!save())task.stage.novelAttempt=previous;
        else if(!dispatched&&scene?.opening&&scene.opening===openingClaim){scene.opening={...scene.opening,status:'unsent'};if(!save())scene.opening=openingClaim;}
      }
      throw new Error(progress.state==='not-sent'?'小说请求未发送，可从生成详情查看恢复操作。':'小说结果未确认，可能已计费；不会自动重发。可从生成详情查看恢复操作。');
    }finally{novelTasks.finish(task);}
  }

  function openingSourcesValid(r:RoleData,scene:SceneData):boolean {
    const originals=scene.messages.filter(m=>m.sourceMessageId);
    const effective=encounterHistory(r,scene.messages,now());
    return originals.length>0&&originals.every(m=>m.speaker==='me'&&effective.some(e=>e.id===m.id));
  }

  async function runMeetingOpening(r:RoleData,scene:SceneData,batch?:ChatBatch):Promise<void> {
    const world=data;
    busy=true;
    try{
      await generateNovelReply(r,'scene',encounterHistory({...r,scene},scene.messages,now()).filter(m=>m.sourceMessageId).at(-1)?.text||'',undefined,{scene,batch});
    }catch(error){
      if(data===world&&world.roles.includes(r)){
        const reason=error instanceof Error&&error.name!=='AbortError'?error.message:'请求已中断';
        if(batch&&r.chatTiming?.inFlight?.id===batch.id){failChatBatch(r,batch,'线下请求尚未发送。'+reason);save();}
        if(role()===r)notify(reason+(scene.opening?.status==='unknown'?'。请求结果未确认，可能已计费。':'。本次请求尚未发送。'));
      }
    }finally{
      if(data===world&&role()===r){
        busy=novelTasks.has(r.id);
        if(view==='chat'||view==='novel')render(false);
      }
    }
  }

  function runMeetingRound(r:RoleData,batch:ChatBatch):void {
    if(remoteOnly(r)){failChatBatch(r,batch,'当前仅限线上互动');save();return;}
    const at=now(),scene=createEncounter(r,null,at,uid());
    const eligible=phoneMessagesAt(r,at);
    if(!scene||!batch.entry||!batch.sources.every(source=>eligible.some(m=>m.id===source.id))){
      failChatBatch(r,batch,'当前消息来源无法确认，未发送线下请求。');save();return;
    }
    scene.messages[0].text=`${scene.where}。你选择转入线下，延续原话中的行动。`;
    scene.messages.push(...batch.sources.map(m=>({...m,id:`${scene.id}:phone:${m.id}`,sourceMessageId:m.id,kind:'scene' as const})));
    scene.opening={roundId:batch.roundId||batch.id,entry:batch.entry,status:'unsent'};
    void runMeetingOpening(r,scene,batch);
  }

  function screenRoleActivation():string {
    const r=role(),setup=r?.activation;
    if(!r||!setup)return screenLanding();
    const working=roleActivations.has(r);
    const failed=!working&&setup.state!=='waiting';
    const error=setup.error||(failed?'上一次整理未确认完成，尚未生成开场。':'');
    return shell(`${header('角色开场准备','landing')}<div class="viewport"><div class="card role-preparing">
      <h2>${esc(r.name)}</h2><p class="sub" role="status">${working?'正在整理角色历史，整理好后才会开场。':failed?'历史未整理完成，开场已暂停。':'准备开始初次互动。'}</p>
      ${error?`<p class="sub" role="alert">${esc(error)}</p>`:''}
      ${working?'':`<button class="btn full" data-action="role-activate">${failed?'重试整理':'继续开场准备'}</button>
      ${setup.lines.length&&(!token.trim()||!canUseRealModel(data.settings))?'<button class="btn full secondary" data-action="view" data-view="terminal">打开终端设置 API</button>':''}`}
    </div></div>`,false);
  }

  function enterCreatedOpening(r:RoleData,setup:RoleActivation):boolean {
    if(role()!==r||view!=='roleactivation')return false;
    const before={...r},at=now();
    // New arrays allow a failed save to restore the complete previous state.
    r.chats=[...r.chats];r.events=[...r.events];
    delete r.activation;
    r.lifeAt=at;
    if(setup.route==='face'){
      applyNewRelationship(r,{kind:'first',author:setup.opening.trim()?'user':'ai',opening:setup.opening},at,uid());
    }else{
      initNewRoleFirstMessageState(r,undefined,at);
      if(setup.opening.trim()){
        applyGeneratedFirstMessage(r,[setup.opening],at,()=>({text:setup.opening}));
      }
    }
    if(!save()){restoreFields(r,before);notify('无法保存开场准备结果，请检查本地存档权限后重试。');return false;}
    if(setup.route==='face'){
      go('novel','scene',false,true);
      if(!setup.opening.trim())void generateFirstMeeting(r);
    }else{
      go('chat',undefined,false,true);
      if(!setup.opening.trim()&&token.trim()&&canUseRealModel(data.settings))void generateRoleFirstMessage(r);
    }
    return true;
  }

  async function activateCreatedRole(r:RoleData):Promise<void>{
    const setup=r.activation,world=data;
    if(!setup||role()!==r||view!=='roleactivation'||!checkWriteAccess()||roleActivations.has(r))return;
    if(!setup.lines.length){enterCreatedOpening(r,setup);return;}
    const settings={...world.settings},credential=token,connection=apiConnectionVersion;
    if(!credential.trim()||!canUseRealModel(settings)){
      const blocked:RoleActivation={...setup,state:'failed',error:'尚未连接 API。设置好后再点「重试整理」。'};
      r.activation=blocked;if(!save())r.activation=setup;render(false);return;
    }
    const attempt:RoleActivation={...setup,state:'indexing',error:undefined};
    r.activation=attempt;
    if(!save()){r.activation=setup;return;}
    roleActivations.add(r);
    render(false);
    const owned=()=>data===world&&world.roles.includes(r)&&r.activation===attempt;
    const valid=()=>owned()&&apiConnectionVersion===connection&&credential===token&&saveSession.current();
    try{
      const messages=historyIndexMessages(r,setup.lines);
      const raw=await readModelBeforeDeadline(async signal=>{
        if(!valid())throw Error('角色或 API 设置已经改变。');
        const response=await postModel('role-history',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{
          method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},
          body:{model:settings.model,messages,stream:false,temperature:0.1,...completionLimit(settings,'role-history')},
        },undefined,{role:r});
        return parseChatResponse(await readObservedChatBody(response));
      });
      if(!valid())throw Error('角色或 API 设置已改变，未采用上次结果。');
      const history=indexHistory(raw,setup.lines),previous=r.importedHistory,previousOriginals=r.creationHistoryOriginals;
      const prepared:RoleActivation={...setup,state:'waiting',lines:[],error:undefined};
      r.importedHistory=history;r.creationHistoryOriginals=setup.lines;r.activation=prepared;
      if(!save()){r.importedHistory=previous;r.creationHistoryOriginals=previousOriginals;r.activation=attempt;throw Error('整理完成，但未能确认保存。');}
      if(role()===r&&view==='roleactivation')enterCreatedOpening(r,prepared);
    }catch(error){
      if(owned()){
        const detail=error instanceof Error?error.message:'历史整理失败。';
        const failed:RoleActivation={...setup,state:'failed',error:detail.slice(0,500)};
        r.activation=failed;if(!save())r.activation=attempt;
      }
    }finally{
      roleActivations.delete(r);
      if(data===world&&role()===r&&view==='roleactivation')render(false);
    }
  }

  async function generateFirstMeeting(r:RoleData,manual=false):Promise<void> {
    const scene=r.scene,world=data;
    if(!scene||!needsFirstOpening(scene,now())||role()!==r||view!=='novel'||novelViewKind!=='scene'||busy||novelTasks.has(r.id)||!checkWriteAccess())return;
    if(!token.trim()||!canUseRealModel(data.settings)){
      if(manual)notify('请先在终端连接 API，初见场景已保存。');
      return;
    }
    if(manual&&!confirmNovelRetry(scene))return;
    if(data!==world||r.scene!==scene||!saveSession.current()||!needsFirstOpening(scene,now()))return;
    busy=true;render(false);
    try{await generateNovelReply(r,'scene','');}
    catch(error){if(data===world&&role()===r)notify(error instanceof Error?error.message:'初见开场未生成');}
    finally{if(data===world){busy=novelTasks.has(data.selected||'');if(view==='novel'&&role()===r&&r.scene===scene)render(false);}}
  }

  async function generateRoleFirstMessage(r: RoleData): Promise<void> {
    if(roleFrozen(r))return notify('角色休眠中，请先解除冻结');
    if (!token.trim()||r.chatTiming?.pending.length||r.chatTiming?.inFlight){notify('请先连接 API，或等待当前聊天批次完成。');return;}
    if (busy||activeChatRequests.has(r.id)||getActiveMessages(r.chats).some(m=>m.speaker==='char')) return;
    if (!canUseRealModel(data.settings)) {
      r.firstMessageState = {
        status: 'awaiting_api',
        updatedAt: now(),
      };
      save();
      render();
      notify('请先在「终端」将模式切换为自定义 API 并填写模型 ID');
      return;
    }
    busy = true;
    const controller=new AbortController(),revision=chatRevisionKey(r),scene=r.scene,play=r.play;
    activeChatRequests.set(r.id,controller);
    r.firstMessageState = {
      status: 'generating',
      updatedAt: now(),
    };
    save();
    render();
    try {
      const prompt=await compileRequest(r,'chat',options=>compileOpeningPrompt(data,r,now(),options),()=>data.roles.includes(r)&&chatRevisionKey(r)===revision&&r.scene===scene&&r.play===play);
      const personal=preparePersonalReply(r,prompt,now(),makeUid('opening-private'));
      const raw=splitPersonalReply(await requestPhoneReply(r,personal.messages,controller.signal,'first-message')),rawText=raw.text;
      if(!data.roles.includes(r)||chatRevisionKey(r)!==revision||r.scene!==scene||r.play!==play)throw new Error('聊天状态已变化，首条消息未写入');
      const bubbles = splitPhoneBubbles(rawText,r);
      if(!bubbles.length)throw new Error('模型未返回有效的手机消息');
      const chatsBefore=r.chats.length,eventsBefore=r.events.length,firstBefore=r.firstMessageState,privateBefore=r.personalThreads;
      const created=applyGeneratedFirstMessage(r,bubbles.map(row=>row.original),now(),(_original,index)=>bilingualFields(data,bubbles[index]));
      if(raw.payload)applyPersonalReply(r,personal.ticket,raw.payload,now(),created);
      if(!save()){r.chats.length=chatsBefore;r.events.length=eventsBefore;r.firstMessageState=firstBefore;r.personalThreads=privateBefore;offerUnstoredReply(bilingualRecovery(bubbles));throw new Error('首条消息已返回，保存未确认；重新发送可能再次计费');}
      syslog('role', `${r.name} 已生成首条开场消息`);
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      r.firstMessageState = {
        status: 'failed',
        error: errMsg,
        updatedAt: now(),
      };
      syslog('error', `首条消息生成失败：${errMsg}`);
      notify('首条消息生成失败：' + errMsg);
      save();
    } finally {
      if(activeChatRequests.get(r.id)===controller){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}
      busy = false;
      render();
    }
  }

  function safeRenderWhenNotTyping(): void {
    const activeEl = document.activeElement as HTMLElement | null;
    const intermissionTools = document.querySelector<HTMLDetailsElement>(
      'details.intermission-tools'
    );
    const deferFullRender = shouldDeferFullRenderOnTick({
      isComposing,
      activeTagName: activeEl?.tagName || '',
      activeElementId: activeEl?.id || '',
      chatPanelOpen: Boolean(chatPanel),
      editingMessageId,
      intermissionToolsOpen: Boolean(intermissionTools?.open),
    });
    if (!deferFullRender) {
      render(false);
    }
  }

  async function generateCharacterDiaryForDate(
    r:RoleData,dateKey:string,action:'auto'|'recover'|'replace'|'inspect'|'view'|'save'='auto'
  ):Promise<boolean> {
    const manualTrigger=action==='recover'||action==='replace'||action==='save';
    const onlyLocal=action==='view'||action==='save'||action==='inspect';
    const world=data,epoch=modelPageEpoch;
    const owned=()=>data===world&&world.roles.includes(r)&&world.roles.filter(item=>item.id===r.id).length===1;
    const revision=freezeRevision(r);
    const valid=()=>owned()&&freezeRequestCurrent(r,revision)&&!modelPageHidden&&saveSession.current()&&!hasCharacterDiaryForDate(r,dateKey);
    if(roleFrozen(r)||freezeDiaryDate(r,dateKey,activeWorldZone()))return false;
    if(!owned()||(!saveSession.current()&&action!=='view')){if(manualTrigger)notify('请求尚未发送。'+saveError());return false;}
    const zone=activeWorldZone(),today=roleDate(now()),isToday=dateKey===today;
    let bounds:ReturnType<typeof getLocalDayBounds>;
    try{bounds=getLocalDayBounds(dateKey,zone);}catch{return false;}
    if(worldDate(bounds.startMs,zone)!==dateKey||dateKey>today||(!onlyLocal&&(isToday||!diaryDateEligible(r,dateKey,now(),zone))))return false;
    if(hasCharacterDiaryForDate(r,dateKey)){if(manualTrigger)notify('这一天已有归档日记，原文保留。');return true;}
    syncRoleDiaryTasks(r,world.settings,now(),{zone});
    let task=r.diaryTasks?.find(item=>item.dateKey===dateKey&&item.roleId===r.id);
    if(!task)return false;
    const through=task.cutoffAt??Infinity;
    const status=(state:DiaryTaskStatus,message?:string)=>{
      if(!valid()||!r.diaryTasks?.includes(task))return false;
      if(task.status===state&&task.lastError===message)return true;
      const previous={...task};
      task.status=state;task.lastError=message;task.updatedAt=now();
      if(save())return true;
      restoreFields(task,previous);return false;
    };
    const reason={
      'source-invalid':'生成时使用的来源已失效或归属不符。正文可以查看和复制，暂时不能归档。',
      'source-check-unavailable':'暂时无法复核原始来源。已保留正文，可以稍后重新核对。',
      'life-reference-invalid':'正文依赖未能确认的生活记录。请查看或复制全文，暂不归档。',
      'archive-save-failed':'正文已保留，主档未能确认保存。可以稍后保存已有结果。',
      'receipt-save-failed':'本机未能确认保存正文收据。请先复制全文，刷新后可能无法恢复。',
      'duplicate-archive':'这一天已有正式归档。下方正文可复制，现有归档保留。',
    };
    const diagnose=(code:string)=>{if(owned())syslog('diary',code,{roleId:r.id,dateKey});};
    const show=(text:string,detail:string,localSave=false)=>{
      if(owned()&&role()===r)offerDiaryResult(text,detail,localSave&&saveSession.current()?()=>void triggerDiaryTaskForRole(r,dateKey,'save'):undefined);
    };
    const contextStamp=()=>JSON.stringify([r.chats.length,r.events.length,r.scene?.id,r.play?.id,r.personalThreads?.length]);
    let wireResult:string|undefined,readySaved=false;
    try{
      if(typeof world.diaryWorldId!=='string'||!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(world.diaryWorldId)){
        if(onlyLocal)return false;
        if(!token.trim()||!canUseRealModel(world.settings)){if(manualTrigger)notify('请先在终端配置 API。');return false;}
        const previous=world.diaryWorldId;
        world.diaryWorldId=crypto.randomUUID();
        if(!save()){world.diaryWorldId=previous;return false;}
      }
      const worldId=world.diaryWorldId,key=diaryRequestKey(worldId,r.id,dateKey);
      let receipt=await readDiaryReceipt(key);
      if(!owned()||!valid()&&action!=='view')return false;
      const recovering=receipt?.state==='ready'&&action!=='replace';
      if(action==='view'&&!recovering){
        const retained=unsavedDiaryBodies.get(r)?.get(dateKey);
        if(retained){show(retained,reason['receipt-save-failed']);return false;}
      }
      if(!recovering&&(onlyLocal||action==='recover'&&['ready','stale'].includes(task.status))){
        if(action!=='inspect')notify('未找到可恢复的正文，本次未发送请求。');
        return false;
      }
      if(action==='inspect'&&task.requestAttempt!==receipt?.attempt)return false;
      // Old archives can contain a generating marker without a receipt. Treat it as possibly billed.
      const legacyRisk=!receipt&&(task.attempts>0||!!task.requestAttempt||task.status==='uncertain');
      if(action==='auto'&&!recovering&&(receipt||legacyRisk)){
        if(receipt?.state==='claimed'&&!receipt.priorDispatch)return status('claimed','已确认尚未发送，可以手动重新领取。');
        return status('uncertain','此前请求可能已经计费，自动补写不会重复发送。');
      }
      const feeRisk=legacyRisk||!!receipt&&(receipt.state!=='claimed'||!!receipt.priorDispatch);
      if(!recovering){
        if(!token.trim()||!canUseRealModel(world.settings)){
          if(manualTrigger)notify('请先在终端配置 API。');
          return false;
        }
        if(feeRisk&&!window.confirm('此日期的日记此前可能已经计费。再次生成可能产生第二次费用。'+
          (receipt?.state==='ready'?'这会替换目前保留的未归档正文。':'')+'确定继续？'))return false;
        const originalContext=contextStamp();
        const {messages,personal,evidence}=buildCharacterDiaryPrompt(r,world.user,dateKey,'',through,zone);
        const claim:DiaryReceipt={attempt:crypto.randomUUID(),state:'claimed',priorDispatch:feeRisk};
        const capture:DiaryReceiptEvidence={...evidence,scope:{worldId,roleId:r.id,dateKey,zone,attempt:claim.attempt}};
        const sourceHash=await diarySourceHash(JSON.stringify(capture));
        const sourcesMatch=()=>diaryEvidenceValid(r,evidence,now(),world.user);
        if(!valid()||epoch!==modelPageEpoch||!sourcesMatch())return false;
        await replaceDiaryReceipt(key,receipt,claim);
        if(!valid()||!sourcesMatch())return false;
        const previous={...task};
        task.status='claimed';task.attempts=(Number.isSafeInteger(task.attempts)?task.attempts:0)+1;
        task.requestAttempt=claim.attempt;task.lastError=undefined;task.updatedAt=now();
        if(!save()){restoreFields(task,previous);return false;}
        if(!token.trim()||!canUseRealModel(world.settings))return false;
        const settings=world.settings,credential=token;
        const sent:DiaryReceipt={...claim,state:'sent'};
        await replaceDiaryReceipt(key,claim,sent);
        // Between this marker and fetch, a crash is still treated as potentially billed.
        if(!valid()||epoch!==modelPageEpoch||world.settings!==settings||token!==credential||!sourcesMatch()){
          await replaceDiaryReceipt(key,sent,claim);
          return false;
        }
        const timeline=prepareTimeline(world,r,now(),personal.id,'diary',dateKey,through,false);
        let text:string,payload:string|undefined,completionReason:unknown;
        task.status='generating';
        diagnose('dispatched');
        try{
          const pending=readModelBeforeDeadline(async signal=>readObservedChatBody(await postModel('diary',settings.endpoint.trim().replace(/\/+$/,'')+'/chat/completions',{
            method:'POST',signal,
            headers:{'Content-Type':'application/json',...(credential?{Authorization:'Bearer '+credential}:{})},
            body:{model:settings.model,messages:withTimeline(messages,timeline?.instruction),temperature:+settings.temperature||0.8,...(timeline?.limit||completionLimit(settings,'diary'))},
          },undefined,{role:r,taskId:personal.id})),undefined,true);
          safeRenderWhenNotTyping();
          const body=await pending;
          completionReason=(body as {choices?:{finish_reason?:unknown}[]} | null)?.choices?.[0]?.finish_reason;
          const result=splitPersonalReply(parseChatResponse(body,true));
          text=cleanGeneratedDiaryText(result.text);payload=result.payload;
          if(!text)throw Error('empty diary');
        }catch(error){
          const truncated=completionReason==='length'||completionReason==='MAX_TOKENS';
          diagnose(truncated?'body-truncated':error instanceof Error&&error.name==='TimeoutError'?'request-timeout':'api-failed');
          if(!(modelPageHidden&&error instanceof Error&&error.name==='AbortError')){
            await replaceDiaryReceipt(key,sent,{...sent,state:'failed'});
          }
          const message=(truncated?'模型输出已截断，未取得完整正文。':'未取得完整日记正文。')+'请求可能已计费，再次生成需手动确认。';
          if(!status('uncertain',message)&&owned()&&r.diaryTasks?.includes(task)&&task.requestAttempt===sent.attempt&&task.status==='generating'){
            task.status='uncertain';task.lastError=message;
          }
          if(manualTrigger&&owned())notify(message);
          return false;
        }
        wireResult=text;
        receipt={...sent,state:'ready',result:{text,payload,sourceHash,requestId:personal.id,evidence:capture,contextStamp:originalContext,
          ...(payload?{personalHash:diaryFingerprint({...personal,id:''})}:{}),...(timeline?{timeline:timeline.ticket}:{})}};
        await replaceDiaryReceipt(key,sent,receipt);
        readySaved=true;
        unsavedDiaryBodies.get(r)?.delete(dateKey);
      }
      if(!receipt?.result)return false;
      const result=receipt.result;
      readySaved=true;
      const evidence=result.evidence;
      let personal:ReturnType<typeof buildCharacterDiaryPrompt>['personal']|undefined;
      let failure:keyof typeof reason|undefined;
      try{
        if(evidence){
          const scope=evidence.scope;
          const hash=await diarySourceHash(JSON.stringify(evidence));
          if(!scope||scope.worldId!==worldId||scope.roleId!==r.id||scope.dateKey!==dateKey||scope.zone!==zone||
            scope.attempt!==receipt.attempt||task.requestAttempt!==receipt.attempt||hash!==result.sourceHash||
            world.diaryWorldId!==worldId||activeWorldZone()!==zone||
            evidence.cutoff!==Math.min(bounds.endMs,through)||!diaryEvidenceValid(r,evidence,now(),world.user)){
            failure='source-invalid';
          }
        }else{
          // Legacy receipts lack a manifest. Require their original exact snapshot before upgrading evidence.
          const legacy=buildCharacterDiaryPrompt(r,world.user,dateKey,'',through,zone,true);
          const memoryAt=Math.min(now(),legacy.facts.endMs);
          const legacySnapshot=()=>JSON.stringify([world.user,collectDailyDiaryFacts(r,dateKey,true,through,zone),roleMemoryText(r,memoryAt,'',{since:bounds.startMs,includePrivate:false})]);
          const snapshot=legacySnapshot();
          const hash=await diarySourceHash(JSON.stringify([snapshot,{...legacy.personal,id:''}]));
          if(hash!==result.sourceHash||snapshot!==legacySnapshot()||!personalTicketValid(r,legacy.personal)||
            !!task.requestAttempt&&task.requestAttempt!==receipt.attempt)failure='source-invalid';
          personal={...legacy.personal,id:result.requestId};
        }
      }catch{failure='source-check-unavailable';}
      if(failure||!valid()||!r.diaryTasks?.includes(task)){
        const code=hasCharacterDiaryForDate(r,dateKey)?'duplicate-archive':failure||'archive-save-failed';
        diagnose(code);
        if(!status(code==='source-invalid'?'stale':'ready',reason[code])&&wireResult&&owned()&&r.diaryTasks?.includes(task)&&
          task.requestAttempt===receipt.attempt&&task.status==='generating'){
          task.status=code==='source-invalid'?'stale':'ready';task.lastError=reason[code];
        }
        if(manualTrigger||wireResult||action==='view')show(result.text,reason[code],code==='source-check-unavailable'||code==='archive-save-failed');
        return false;
      }
      const aux=timelinePayload(result.payload),cutoff=Math.min(bounds.endMs,through);
      const staged={...r,events:r.events.slice()};
      let life={accepted:new Map<string,EventRecord>(),rejected:0};
      let lifeMalformed=false;
      try{
        // An existing, already-paid legacy diary may still be recovered; new diary requests have no timeline ticket.
        if(result.timeline?.life&&result.timeline.zone===zone&&data.settings.autonomousLife!==false&&!monitorTaskFor(data,r,now(),[]))life=applyTimeline(staged,result.timeline,aux,now(),timelineFocusSpans(r,now()));
      }catch{
        lifeMalformed=true;
        staged.events=r.events.slice();
      }
      const generated:EventRecord[]=[];
      const text=resolveDiaryLife(result.text,life,cutoff,!lifeMalformed&&Array.isArray(aux?.life)&&aux.life.length>0,generated);
      const reader=generated.length?diarySourceReader(staged,cutoff,now()):undefined;
      const generatedRefs=generated.map(event=>reader?.read('event',event.id));
      if(!text||generatedRefs.some(ref=>!ref)){
        diagnose('life-reference-invalid');
        status('stale',reason['life-reference-invalid']);
        if(manualTrigger||wireResult||action==='view')show(result.text,reason['life-reference-invalid']);
        return false;
      }
      if(action==='view'||recovering&&!manualTrigger){
        status('ready','正文已生成，可以直接保存已有结果。');
        if(action==='view')show(result.text,'原始来源已复核。可以保存此正文；查看、复制和保存均不重新调用 API。',true);
        return false;
      }
      if(result.contextStamp!==undefined&&result.contextStamp!==contextStamp())diagnose('unrelated-context-changed');
      if(life.rejected||aux&&Object.hasOwn(aux,'life')&&!life.accepted.size)diagnose('optional-life-discarded');
      if(result.payload&&result.personalHash){
        try{
          const current=buildCharacterDiaryPrompt(r,world.user,dateKey,'',through,zone).personal;
          if(diaryFingerprint({...current,id:''})===result.personalHash)personal={...current,id:result.requestId};
        }catch{/* The optional update cannot prevent a complete diary from being saved. */}
      }
      const before={diaries:structuredClone(r.diaries),diaryTasks:structuredClone(r.diaryTasks),diaryDay:r.diaryDay,personalThreads:r.personalThreads,events:r.events};
      let saved=false;
      try{
        r.events=staged.events;
        const archiveEvidence=evidence&&{version:evidence.version,cutoff,sources:[...evidence.sources,...generatedRefs.filter(ref=>ref!==undefined)]};
        const applied=applyGeneratedCharacterDiary(r,dateKey,text,now(),through,zone,archiveEvidence);
        if(!applied.ok){
          r.events=before.events;diagnose('duplicate-archive');return false;
        }
        if(!evidence&&personal&&applied.diary)applied.diary.continuitySources=personal.sources;
        if(result.payload&&applied.diary&&aux&&Object.hasOwn(aux,'updates')){
          let updated=false;
          try{updated=!!personal&&personal.id===result.requestId&&applyPersonalReply(r,personal,result.payload,cutoff,[applied.diary]);}
          catch{r.personalThreads=before.personalThreads;}
          if(!updated)diagnose('optional-private-discarded');
        }
        if(!saveLogged('diary','archived',{roleId:r.id,dateKey,diaryId:applied.diary?.id,wordCount:applied.diary?.wordCount})){
          Object.assign(r,before);
          diagnose('archive-save-failed');
          const pending=r.diaryTasks?.find(item=>item.dateKey===dateKey);
          if(pending){pending.status='ready';pending.lastError=reason['archive-save-failed'];}
          show(result.text,reason['archive-save-failed'],true);
          return false;
        }
        saved=true;
      }catch{
        Object.assign(r,before);
        diagnose('archive-save-failed');
        status('ready',reason['archive-save-failed']);
        show(result.text,reason['archive-save-failed'],true);
      }
      if(!saved)return false;
      if(manualTrigger&&owned())notify(`已生成并归档 ${r.name} 在 ${dateKey} 的私人日记`);
      wireResult=undefined;
      try{await replaceDiaryReceipt(key,receipt,{attempt:receipt.attempt,state:'archived'});}
      catch{diagnose('receipt-finalize-failed');}
      return true;
    }catch{
      if(wireResult){
        const code=readySaved?'source-check-unavailable':'receipt-save-failed';
        diagnose(code);
        if(readySaved)status('ready',reason[code]);
        else{
          const retained=unsavedDiaryBodies.get(r)||new Map<string,string>();
          retained.set(dateKey,wireResult);
          unsavedDiaryBodies.set(r,retained);
          status('uncertain',reason[code]);
        }
        show(wireResult,reason[code],readySaved);
      }else if(owned()){
        const retained=action==='view'?unsavedDiaryBodies.get(r)?.get(dateKey):undefined;
        if(retained){show(retained,reason['receipt-save-failed']);return false;}
        diagnose('receipt-unavailable');
        if(task.status==='generating'){task.status='uncertain';task.lastError='结果未能确认。请核对费用及本地状态。';}
        if(action!=='inspect')notify('日记任务记录无法确认，本次未重新发送。');
      }
      return false;
    }
  }

  async function inspectDiaryRecovery(r:RoleData,onlyUncertain=false):Promise<boolean> {
    const world=data;
    let changed=false;
    for(const task of r.diaryTasks||[]){
      if(!saveSession.current()||data!==world||!world.roles.includes(r))break;
      if(task.requestAttempt&&(task.status==='uncertain'||!onlyUncertain&&['claimed','generating','ready'].includes(task.status))){
        const {status,lastError}=task;
        await generateCharacterDiaryForDate(r,task.dateKey,'inspect');
        changed ||= task.status!==status||task.lastError!==lastError;
      }
    }
    if(changed&&view==='diary'&&role()===r)safeRenderWhenNotTyping();
    return changed;
  }

  async function processDiaryQueue(): Promise<void> {
    if(diaryQueueBusy||lifeBusy||modelPageHidden||!saveSession.current())return;
    const epoch=modelPageEpoch;
    for (const roleItem of data.roles) {
      if(!roleItem.activation)syncRoleDiaryTasks(roleItem, data.settings, now(),{zone:activeWorldZone()});
    }
    if (!token.trim()||!canUseRealModel(data.settings)) {
      save();
      return;
    }
    diaryQueueBusy = true;
    try {
      // A saved IDB result can outlive a failed main-store status update.
      for(const r of data.roles){
        if(r.diaryTasks?.some(t=>t.status==='uncertain'&&t.requestAttempt)&&await inspectDiaryRecovery(r,true))return;
      }
      let guard = 0;
      while (guard < 25) {
        guard++;
        if(epoch!==modelPageEpoch||!canUseRealModel(data.settings)||!saveSession.current())break;
        const orderedRoles = [
          ...(role() ? [role()!] : []),
          ...data.roles.filter((x) => x.id !== role()?.id),
        ];
        const candidates=orderedRoles.filter(r=>!r.activation&&!roleFrozen(r)).flatMap(r=>(r.diaryTasks||[])
          .filter(t=>diaryDateEligible(r,t.dateKey,now(),activeWorldZone())&&(t.status==='pending'||t.status==='ready'||t.status==='claimed'&&!t.lastError)&&!hasCharacterDiaryForDate(r,t.dateKey))
          .map(task=>({r,task})));
        // Check unresolved writes before dispatching a different date or role.
        const next=candidates.find(({task})=>task.status!=='pending')||candidates[0];
        if(!next||!await generateCharacterDiaryForDate(next.r,next.task.dateKey))break;
      }
    } finally {
      diaryQueueBusy = false;
      safeRenderWhenNotTyping();
    }
  }

  async function triggerDiaryTaskForRole(
    r: RoleData,
    dateKey:string,action:'recover'|'replace'|'view'|'save'='recover'
  ): Promise<void> {
    if (diaryQueueBusy) {
      notify('日记队列正在生成中，请稍候');
      return;
    }
    diaryQueueBusy = true;
    try {
      await generateCharacterDiaryForDate(r,dateKey,action);
    } finally {
      diaryQueueBusy = false;
      safeRenderWhenNotTyping();
    }
  }

  function demoReply(
    r: RoleData,
    kind: 'chat' | 'scene' | 'play',
    input: string
  ): string {
    const a = activity(r, now());
    if (kind === 'play') {
      return `车窗外的雨声渐渐密了。${r.name}看了你一眼，像是在衡量该不该回答。\n\n“${
        input.includes('信')
          ? '那封信也许没有你想的那么简单。'
          : '如果你真的想知道，我可以告诉你一部分。'
      }”`;
    }
    if (kind === 'scene') {
      return `${r.name}放下手里的东西，认真听完你的话。\n\n“${
        input.includes('今天')
          ? '今天确实发生了不少事。'
          : '你这么说，我倒是想起了刚才路上碰到的一件小事。'
      }”\n\n窗外有人经过，谈话却没有急着结束。`;
    }
    const activeChats = getActiveMessages(r.chats);
    const recent = activeChats.filter((m) => m.speaker === 'me').length;
    const low = input.toLowerCase();
    const isLaconic = /话少|寡言|惜字如金|简短|冷淡/.test(
      `${r.traits || ''} ${r.profile || ''}`
    );
    if (isLaconic) {
      if (/见面|一起|咖啡|出来/.test(low)) {
        return `可以。等到了告诉我。`;
      }
      if (/工作|忙|做什么|在哪/.test(low)) {
        return `在${a.where}，${a.doing}。`;
      }
      return [
        `嗯，我看到了。`,
        `我明白你的意思。\n等忙完手头的事再细说。`,
        `不一定，得看具体情况。`,
      ][recent % 3];
    }
    if (/见面|一起|咖啡|出来/.test(low)) {
      return r.demoSample
        ? '咖啡馆？可别又打算用一枚骰子替我决定人生，妈咪。\n说说看，这次你想约哪一家？'
        : `可以啊，我大概${
            new Date(now()).getHours() < 18 ? '傍晚' : '明天'
          }有空。\n等你到了跟我说一声。`;
    }
    if (/记得|上次|之前|忘|日记/.test(low)) {
      const hits = retrieve(r, input, 3).filter((x) => x.kind !== 'life');
      return hits.length
        ? `我记得一点——${hits.at(-1)!.title}：${hits
            .at(-1)!
            .detail.slice(0, 60)}。\n不过我们当时对这事的理解可能不太一样，你怎么突然提起这个？`
        : '我现在翻不到对应的记录，不想随便编一个糊弄你。\n你再提醒我一点细节？';
    }
    if (/工作|忙|做什么|在哪/.test(low)) {
      return `我现在在${a.where}，${a.doing}。\n倒也不是不能回消息，只是手头正好有一点事，你直说就行。`;
    }
    if (/戏剧|剧本|演戏/.test(low)) {
      return '你又想到什么新剧本了？\n我愿意陪你演，不过如果你给我安排一个太离谱的人设，我可是会在幕间吐槽的。';
    }
    return [
      `刚刚想了一下你说的“${input.slice(0, 14)}${
        input.length > 14 ? '…' : ''
      }”。\n我好像能理解你的意思，不过我也有另一种想法。`,
      `嗯，这个我得稍微想一想。\n对了，我现在还在${a.where}，刚才旁边有件小事让我分了下神。\n你那边今天忙不忙？`,
      `你说到这个，我突然想起今天路上碰到的事。\n手机上两句说不清，我们下次见面可以慢慢聊。`,
      `也不一定吧？我觉得得看当时具体发生了什么。`,
    ][recent % 4];
  }

  function mediaNote(item: Partial<ChatMessage>): string {
    if (item.kind === 'sticker') {
      return item.caption
        ? `[发送表情包：${item.caption}]`
        : `[发送表情包：${legacyStickerNames[item.sticker || ''] || '贴纸'}]`;
    }
    if (item.kind === 'packet') {
      return `[发送虚拟红包：¥${Number(item.amount).toFixed(2)}；祝福语：${
        item.wish
      }。这是故事中的虚拟互动，不是真实货币。]`;
    }
    if (item.kind === 'photo') {
      return `[发送照片${
        item.caption
          ? '，用户的文字说明：' + item.caption
          : '。当前模型无法识别图片画面，不应假装看到了'
      }]`;
    }
    if (item.kind === 'voice') {
      return `[发送语音消息${item.seconds ? '，' + item.seconds + '秒' : ''}${
        item.caption
          ? '，用户提供的文字内容：' + item.caption
          : '。当前模型无法识别语音，不应假装听懂了'
      }]`;
    }
    return item.text || '';
  }

  function sendRichMessage(partial:Partial<ChatMessage>,r=role(),updateComposer=true):boolean {
    if(!r||!data.roles.includes(r))return false;
    const item:ChatMessage={...partial,id:uid(),at:now(),speaker:'me',text:mediaNote(partial),status:'active',quote:partial.quote===undefined?(role()?.id===r.id?quotingMessage:null):partial.quote};
    if(!acceptPhoneMessage(r,item,updateComposer))return false;
    if(view==='chat'&&role()===r){
      if(updateComposer){setChatPanel('');render(false);}
      else patchDynamicRegionsOnTick();
    }
    return true;
  }

  async function createSharedStickerPack(button:HTMLElement):Promise<void>{
    if(stickerPackBusy||view!=='chat'||chatPanel!=='sticker'||selectedStickerPack!=='create'||!saveSession.current())return;
    const world=data,owner=role(),name=($('#sticker-pack-name') as HTMLInputElement|null)?.value.trim()||'';
    const files=Array.from(($('#sticker-pack-files') as HTMLInputElement|null)?.files||[]);
    if(!owner||!name||!files.length||files.length>24)return notify('请填写系列名称并选择 1–24 张图片');
    if(files.some(f=>!['image/png','image/jpeg','image/gif','image/webp'].includes(f.type)||!f.size||f.size>8*1024*1024))return notify('图片格式无效或超过 8MB');
    const items=files.map((file,i)=>({id:makeUid('sticker'),mediaId:uid(),caption:(document.querySelector<HTMLInputElement>('[data-sticker-label="'+i+'"]')?.value.trim()||file.name.replace(/\.[^.]+$/,'')||'表情').slice(0,80)}));
    const pack={id:makeUid('sticker-pack'),name:name.slice(0,80),items};
    stickerPackBusy=true;(button as HTMLButtonElement).disabled=true;
    try{
      validateStickerPacks([...(world.stickerPacks||[]),pack]);
      await mediaAddMany(items.map((item,i)=>({id:item.mediaId,blob:files[i]})));
      if(data!==world||!saveSession.current())throw Error('世界存档已变化，未创建表情包');
      const prior=world.stickerPacks;world.stickerPacks=[...(prior||[]),pack];
      if(!save(world)){world.stickerPacks=prior;throw Error('共享表情包库保存未确认');}
      selectedStickerPack=pack.id;if(view==='chat'&&chatPanel==='sticker')render(false);notify('表情包系列已保存，所有角色可用');
    }catch(error){notify('创建失败：'+(error instanceof Error?error.message:String(error)));}
    finally{stickerPackBusy=false;if(button.isConnected)(button as HTMLButtonElement).disabled=false;}
  }

  let photoPreparing=false;
  function photoOwnerValid(world:AppData,r:RoleData):boolean{return !roleFrozen(r)&&data===world&&data.roles.includes(r)&&role()===r&&view==='chat'&&!livePhone&&!document.hidden&&saveSession.current();}
  function photoDialog(title:string):HTMLDialogElement{
    const dialog=document.createElement('dialog');dialog.className='phone-call-dialog photo-dialog';dialog.setAttribute('aria-label',title);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);return dialog;
  }
  function openVirtualPhoto(r:RoleData):void{
    const world=data,quote=quotingMessage,dialog=photoDialog('虚拟拍照');
    dialog.innerHTML='<header><small>A PHOTO, IN WORDS</small><h2>拍照</h2><p>你的镜头拍到了什么？只发送描写，不发送占位图。</p></header><img class="virtual-photo-preview" src="'+esc(photoUserAsset)+'" alt="照片占位图"><textarea class="caption-field" data-photo-description maxlength="2000" rows="5" placeholder="描述镜头内可见的画面"></textarea><footer><button type="button" class="btn secondary" data-photo-cancel>取消</button><button type="button" class="btn primary" data-photo-send>发送照片</button></footer>';
    dialog.addEventListener('click',e=>{const target=e.target as Element;if(target.closest('[data-photo-cancel]'))dialog.close();if(!target.closest('[data-photo-send]'))return;
      if(!photoOwnerValid(world,r))return notify('当前会话已改变，未发送照片');
      try{const fields=virtualPhotoFields('me',dialog.querySelector<HTMLTextAreaElement>('[data-photo-description]')?.value||'');
        const item:ChatMessage={...fields,id:uid(),speaker:'me',at:now(),status:'active',quote};
        if(acceptPhoneMessages(r,[item],quotingMessage===quote)){dialog.close();setChatPanel('');render(false);}
      }catch(error){notify(error instanceof Error?error.message:'照片描写无效');}
    });dialog.showModal();
  }
  function openLocationComposer(r:RoleData):void{
    const world=data,quote=quotingMessage;
    if(!photoOwnerValid(world,r))return;
    const dialog=photoDialog('发送模拟定位');dialog.classList.add('phone-location-dialog');
    dialog.innerHTML=`<form data-chat-location-form><header><h2>发送模拟定位</h2><p>分享故事里的地点，不读取真实位置。</p></header>${phoneLocationMap()}<label class="terminal-label">地点名称<input class="field" name="place" maxlength="200" required placeholder="例如：学校图书馆" autofocus></label><p data-location-feedback role="status"></p><footer><button type="button" class="btn secondary" data-location-close>取消</button><button type="submit" class="btn primary">发送定位</button></footer></form>`;
    const form=dialog.querySelector<HTMLFormElement>('form')!;
    dialog.querySelector('[data-location-close]')?.addEventListener('click',()=>dialog.close());
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const feedback=form.querySelector('[data-location-feedback]')!;
      if(!photoOwnerValid(world,r)){feedback.textContent='当前会话已改变，未发送定位。';return;}
      const text=formatChatLocation(String(new FormData(form).get('place')||''));
      if(!text){feedback.textContent='请输入 1–200 字的地点名称，不含消息分隔符。';return;}
      if(sendRichMessage({kind:'chat',text,quote},r,quotingMessage===quote))dialog.close();
      else feedback.textContent='定位未保存。请保留地点名称，检查存档后再试。';
    });dialog.showModal();
  }

  function openChatLocation(r:RoleData,id:string):void{
    if(view!=='chat'||role()!==r)return;
    const world=data,m=getActiveMessages(r.chats).find(m=>m.id===id),name=m&&phoneLocationLabel(m);
    if(!m||!name)return;
    const dialog=photoDialog('模拟定位详情');dialog.classList.add('phone-location-dialog');
    dialog.innerHTML=`<header><h2>${esc(name)}</h2>${m.translationZh?`<p lang="zh-Hans">${esc(m.translationZh)}</p>`:''}<p>模拟定位 · 地图仅为示意，不是 GPS 或导航。</p></header>${phoneLocationMap()}<footer><button type="button" class="btn secondary" data-location-close>关闭</button><button type="button" class="btn secondary" data-location-actions>消息操作</button></footer>`;
    dialog.querySelector('[data-location-close]')?.addEventListener('click',()=>dialog.close());
    dialog.querySelector('[data-location-actions]')?.addEventListener('click',()=>{
      dialog.close();if(data===world&&role()===r&&view==='chat')openBubbleActionSheet(r,id);
    });dialog.showModal();
  }

  async function prepareGalleryPhotos(files:File[]):Promise<void>{
    const r=role(),world=data,quote=quotingMessage;if(!r||!files.length||photoPreparing)return;
    if(files.length>12)return notify('一次最多选择 12 张照片');
    if(!token.trim()||!canUseRealModel(data.settings))return notify('请先连接支持图片输入的聊天模型');
    photoPreparing=true;
    const connection=apiConnectionVersion;
    try{
      const items:Awaited<ReturnType<typeof compressGalleryFile>>[]=[];
      for(const file of files)items.push(await compressGalleryFile(file));
      if(!photoOwnerValid(world,r)||chatPanel!=='photo'||connection!==apiConnectionVersion)return notify('当前会话已改变，未发送照片');
      const dialog=photoDialog('照片预览');let sending=false;
      const refresh=()=>{dialog.innerHTML='<header><small>PHOTO PREVIEW</small><h2>发送 '+items.length+' 张照片</h2><p>照片在本地保存，发送后当前聊天 API 会收到图片。请确认模型支持视觉输入。</p></header><div class="gallery-photo-grid">'+items.map((item,i)=>'<div><img src="'+esc(item.preview)+'" alt="照片预览"><button type="button" class="minor-btn" data-photo-remove="'+i+'">移除</button></div>').join('')+'</div><footer><button type="button" class="btn secondary" data-photo-cancel>取消</button><button type="button" class="btn primary" data-photo-send>发送</button></footer>';};
      refresh();
      dialog.addEventListener('cancel',e=>{if(sending)e.preventDefault();});
      dialog.addEventListener('click',async e=>{
        const target=e.target as Element;if(sending)return;
        if(target.closest('[data-photo-cancel]')){dialog.close();return;}
        const remove=target.closest<HTMLElement>('[data-photo-remove]');if(remove){items.splice(Number(remove.dataset.photoRemove),1);if(items.length)refresh();else dialog.close();return;}
        if(!target.closest('[data-photo-send]'))return;
        const valid=()=>dialog.isConnected&&photoOwnerValid(world,r)&&connection===apiConnectionVersion&&canUseRealModel(world.settings)&&Boolean(token.trim());
        if(!valid())return notify('当前会话或 API 已改变，未发送照片');
        sending=true;dialog.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{
          const staged=items.map(item=>({id:uid(),blob:item.blob}));await mediaAddMany(staged);
          if(!valid())throw Error('当前会话已改变，未发送照片');
          const at=now(),messages:ChatMessage[]=staged.map((item,i)=>({id:uid(),speaker:'me',kind:'photo',photoKind:'gallery',mediaId:item.id,text:galleryPhotoText(),at:at+i,status:'active',quote:i===0?quote:null}));
          if(!acceptPhoneMessages(r,messages,quotingMessage===quote))throw Error('照片消息保存未确认');
          dialog.close();setChatPanel('');render(false);
        }catch(error){notify(error instanceof Error?error.message:'发送照片失败');}
        finally{sending=false;dialog.querySelectorAll('button').forEach(b=>b.disabled=false);}
      });dialog.showModal();
    }catch(error){notify(error instanceof Error?error.message:'照片读取失败');}
    finally{photoPreparing=false;}
  }
  async function openChatPhoto(r:RoleData,id:string):Promise<void>{
    const world=data,m=getActiveMessages(r.chats).find(m=>m.id===id&&m.kind==='photo');if(!m)return;
    const title=m.speaker==='me'?'你发送的照片':'对方发送的照片';
    let url='';try{
      if(m.mediaId){const blob=await mediaGet(m.mediaId);if(!blob)throw Error('本地照片不可用');if(!photoOwnerValid(world,r)||!getActiveMessages(r.chats).includes(m))return;url=URL.createObjectURL(blob);}
      const dialog=photoDialog(title);
      dialog.innerHTML='<header><h2>'+title+'</h2></header>'+(url?'<img class="full-chat-photo" src="'+esc(url)+'" alt="真实照片">':'<div class="photo-description-paper">'+esc(m.photoDescription||m.caption||'没有保存照片描写')+'</div>')+'<footer><button type="button" class="btn secondary" data-photo-close>关闭</button><button type="button" class="btn secondary" data-photo-actions>消息操作</button></footer>';
      if(url)dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});dialog.addEventListener('click',e=>{const target=e.target as Element;if(target.closest('[data-photo-close]'))dialog.close();if(target.closest('[data-photo-actions]')){dialog.close();if(photoOwnerValid(world,r))openBubbleActionSheet(r,m.id);}});dialog.showModal();
    }catch(error){if(url)URL.revokeObjectURL(url);notify(error instanceof Error?error.message:'无法读取照片');}
  }

  async function sendFileAttachment(
    file: File | undefined,
    kind: 'photo' | 'sticker' | 'voice',
    caption = ''
  ): Promise<void> {
    const owner=role(),quote=quotingMessage,composerOperation=voiceOperation;
    if (!file||!owner) return;
    const allowed =
      kind === 'voice'
        ? file.type.startsWith('audio/')
        : ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(
            file.type
          );
    if (!allowed) {
      notify('不支持此文件格式');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      notify('附件不能超过 8MB');
      return;
    }
    const id = uid();
    try {
      await mediaPut(id, file);
      sendRichMessage({
        kind,
        mediaId: id,
        caption: caption.trim().slice(0, 800),
        seconds: 0,quote,
      },owner,voiceOperation===composerOperation);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      notify('文件保存失败：' + msg);
    }
  }

  function voiceOwnerCurrent(op:VoiceOperation):boolean {
    return !roleFrozen(op.owner)&&data===op.world&&data.roles.includes(op.owner);
  }

  function releaseVoiceStream(op:VoiceOperation):void {
    const stream=op.stream;
    op.stream=undefined;
    stream?.getTracks().forEach(track=>track.stop());
  }

  function clearVoiceOperation(op:VoiceOperation):void {
    op.phase='done';
    clearTimeout(op.stopTimer);
    voiceFinishing.delete(op);
    if(voiceOperation===op)voiceOperation=null;
    if(op.recorder){op.recorder.ondataavailable=null;op.recorder.onstop=null;op.recorder.onerror=null;}
    op.recorder=undefined;
  }

  function cancelVoiceOperation(op:VoiceOperation):void {
    const recorder=op.recorder;
    clearVoiceOperation(op);
    try{if(recorder&&recorder.state!=='inactive')recorder.stop();}
    catch{/* The device still needs to be released if stop fails. */}
    finally{releaseVoiceStream(op);}
  }

  function leaveVoicePanel():void {
    const op=voiceOperation;
    voiceOperation=null;
    if(op&&(op.phase==='waiting'||op.phase==='recording'))cancelVoiceOperation(op);
  }

  function setChatPanel(next:string):void {
    if(next!=='voice')leaveVoicePanel();
    chatPanel=next;
  }

  function voicePanelCurrent(op:VoiceOperation):boolean {
    return voiceOwnerCurrent(op)&&!voicePageHidden&&!document.hidden&&role()===op.owner&&view==='chat'&&chatPanel==='voice';
  }

  function renderVoiceResult(op:VoiceOperation):void {
    if(voicePanelCurrent(op)&&(!voiceOperation||voiceOperation===op))render(false);
  }

  function retainVoice(op:VoiceOperation,blob:Blob|null):void {
    if(!voiceOwnerCurrent(op)||op.recoveryOffered)return;
    const recovery=voiceRecoveries.get(op.owner)||new Map<number,{world:AppData;blob:Blob|null}>();
    recovery.set(op.id,{world:op.world,blob});
    voiceRecoveries.set(op.owner,recovery);
    if(blob)op.recoveryOffered=true;
  }

  function suspendVoiceOperations(retainEnding:boolean):void {
    leaveVoicePanel();
    for(const [op,blob] of voiceFinishing){
      op.recoveryOnly=true;
      releaseVoiceStream(op);
      if(retainEnding)retainVoice(op,blob);
    }
  }

  async function persistRecording(op:VoiceOperation,blob:Blob):Promise<void> {
    const canWrite=()=>!op.recoveryOnly&&!voicePageHidden&&voiceOwnerCurrent(op)&&saveSession.current();
    let sent=false,updateComposer=false;
    try{
      if(!canWrite())return;
      const mediaId=uid();
      await mediaPut(mediaId,blob);
      if(!canWrite())return;
      updateComposer=voiceOperation===op&&voicePanelCurrent(op)&&quotingMessage===op.quote;
      sent=sendRichMessage({kind:'voice',mediaId,seconds:op.seconds,caption:op.caption,quote:op.quote},op.owner,updateComposer);
    }catch{
      // The Blob remains available when media storage or the main save cannot be confirmed.
    }finally{
      if(!sent)retainVoice(op,blob);
      clearVoiceOperation(op);
      if(!sent||!updateComposer)renderVoiceResult(op);
    }
  }

  async function beginRecording():Promise<void> {
    const owner=role();
    if(!owner||voiceOperation||view!=='chat'||chatPanel!=='voice'||voicePageHidden||document.hidden)return;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){
      notify('浏览器不支持直接录音；请使用「选择音频文件」');return;
    }
    const op:VoiceOperation={id:++voiceSequence,world:data,owner,phase:'waiting',recoveryOnly:false,startedAt:0,seconds:0,caption:'',quote:null};
    voiceOperation=op;
    render(false);
    try{
      op.stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(voiceOperation!==op||!voicePanelCurrent(op)){cancelVoiceOperation(op);return;}
      const type=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(t=>MediaRecorder.isTypeSupported(t));
      const recorder=op.recorder=new MediaRecorder(op.stream,type?{mimeType:type}:{});
      const chunks:Blob[]=[];
      let size=0;
      const fail=(message:string)=>{
        const visible=voiceOperation===op&&voicePanelCurrent(op);
        cancelVoiceOperation(op);
        if(visible){render(false);notify(message);}
      };
      recorder.ondataavailable=event=>{
        if(op.phase!=='recording'&&op.phase!=='finishing'||!event.data?.size)return;
        size+=event.data.size;
        if(size>voiceLimit){fail('语音超过 8MB，未发送');return;}
        chunks.push(event.data);
      };
      recorder.onerror=()=>fail('录音过程中发生错误，未发送');
      recorder.onstop=()=>{
        if(op.phase!=='finishing'){fail('录音已中断，未发送');return;}
        clearTimeout(op.stopTimer);
        releaseVoiceStream(op);
        if(!size){
          voiceRecoveries.get(op.owner)?.delete(op.id);
          fail('录音为空，未发送');return;
        }
        op.phase='saving';
        recorder.onstop=null;recorder.ondataavailable=null;recorder.onerror=null;
        const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type||'audio/webm'});
        voiceFinishing.set(op,blob);
        void persistRecording(op,blob);
      };
      op.phase='recording';op.startedAt=now();
      recorder.start(300);
      render(false);
    }catch{
      const visible=voiceOperation===op&&voicePanelCurrent(op);
      cancelVoiceOperation(op);
      if(visible){render(false);notify('无法开始录音：请允许麦克风权限，或上传音频文件。');}
    }
  }

  function stopRecording(cancel=false):void {
    const op=voiceOperation;
    if(!op)return;
    if(cancel&&(op.phase==='waiting'||op.phase==='recording')){
      cancelVoiceOperation(op);render(false);return;
    }
    if(cancel||op.phase!=='recording'||!op.recorder||!voicePanelCurrent(op))return;
    op.phase='finishing';
    op.seconds=Math.max(0,Math.round((now()-op.startedAt)/1000));
    op.caption=($<HTMLInputElement>('#voice-caption')?.value||'').trim();
    op.quote=quotingMessage;
    voiceFinishing.set(op,null);
    op.stopTimer=setTimeout(()=>{
      op.recoveryOnly=true;
      releaseVoiceStream(op);
      voiceFinishing.delete(op);
      retainVoice(op,null);
      if(voiceOperation===op)voiceOperation=null;
      renderVoiceResult(op);
    },5000);
    try{op.recorder.stop();render(false);}
    catch{cancelVoiceOperation(op);render(false);notify('无法确认录音结尾，未发送。');}
  }

  async function submitText(draft:DraftBinding,text:string):Promise<void> {
    const {mode:kind,owner:r,stage:p}=draft;
    if(kind==='intermission')return;
    if(kind==='chat'){
      const item:ChatMessage={id:uid(),speaker:'me',text:text.trim(),at:now(),kind:'chat',status:'active',quote:quotingMessage||null};
      if(acceptPhoneMessage(r,item)){
        clearSubmittedDraft(draft);
        render(false);
      }
      return;
    }
    if(!p)return;
    const scene=kind==='scene'?p as SceneData:null,legacyDraft=scene?.draft;
    const events=r.events.length,at=now(),useKind=kind;
    const obj:ChatMessage={id:uid(),speaker:'me',text:text.trim(),at,kind,status:'active',quote:quotingMessage||null};
    busy=true;quotingMessage=null;
    p.messages.push(obj);
    entry(r,kind==='play'?'drama':'scene',kind==='play'?'你在戏里说过':'你在见面时说过',obj.text,at,{source:p.id,messageId:obj.id,speaker:'me',knownBy:['user',r.id]});
    if(scene)delete scene.draft;
    if(!saveLogged('chat',`${useKind} 用户消息已提交`,{source:obj.id})){
      p.messages.pop();r.events.length=events;quotingMessage=obj.quote||null;
      if(scene&&legacyDraft!==undefined)scene.draft=legacyDraft;
      busy=false;render(false);return;
    }
    clearSubmittedDraft(draft);
    render();
    if(awaitingNainOpening(r)&&!canUseRealModel(data.settings)){busy=false;render(false);notify('你的消息已保存；连接 API 后才能生成角色首条回复。');return;}
    const submittedStage=useKind==='scene'?r.scene:r.play;
    try {
      if(data.settings.mode==='api')await generateNovelReply(r,useKind,obj.text);
      else {
        const p=useKind==='play'?r.play:r.scene;if(!p)throw new Error('当前场景已关闭');
        const item:ChatMessage={id:uid(),speaker:'char',text:demoReply(r,useKind,obj.text),at:now(),replyTo:obj.id,status:'active'};
        p.messages.push(item);entry(r,useKind==='play'?'drama':'scene',`${r.name}的回复`,item.text,item.at,{source:p.id,messageId:item.id,speaker:'char',knownBy:['user',r.id]});save();
      }
      if(useKind==='scene'&&isFarewell(obj.text)&&role()===r&&r.scene===submittedStage)endNovel('scene',view==='novel'&&novelViewKind==='scene');
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      syslog('error', `生成失败：${msg}`);
      notify('生成失败：' + msg + '。你的输入已保存，可继续发送。');
    } finally {
      busy = novelTasks.has(data.selected||'');
      if(view==='novel'&&role()?.id===r.id)render();
      else if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
    }
  }

  async function regeneratePhoneReply(r:RoleData,id:string):Promise<void> {
    if(roleFrozen(r))return notify('角色休眠中，请先解除冻结');
    if(activeChatRequests.has(r.id)||r.chatTiming?.inFlight||r.chatTiming?.pending.length){notify('请等待当前消息批次回复完成后再重抽。');return;}
    if(!token.trim()||!canUseRealModel(data.settings)){notify('请先连接 API，原回复已保留。');return;}
    const regenerated:{plan:ReturnType<typeof buildPhoneRegeneration>}={plan:null};
    const controller=new AbortController(),revision=chatRevisionKey(r),scene=r.scene,play=r.play;
    activeChatRequests.set(r.id,controller);
    if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
    try{
      const promptMessages=await compileRequest(r,'chat',options=>{regenerated.plan=buildPhoneRegeneration(data,r,id,now(),options);if(!regenerated.plan)throw new Error('有效来源不完整，原记录已保留');return regenerated.plan.compilation;},()=>data.roles.includes(r)&&chatRevisionKey(r)===revision&&r.scene===scene&&r.play===play);
      const plan=regenerated.plan;if(!plan)throw new Error('有效来源不完整');
      const attempt=makeUid('thought');
      const timeline=prepareTimeline(data,r,now(),attempt,'thought');
      const response=splitTimelineReply(await readModelBeforeDeadline(signal=>requestPhoneReply(r,withTimeline(promptMessages,timeline?.instruction),signal,'chat',undefined,timeline?.extra,r.chats.filter(m=>plan.sourceIds.includes(m.id)),()=>chatRevisionKey(r)===revision&&r.scene===scene&&r.play===play),controller.signal));
      const text=response.text;
      if(!data.roles.includes(r)||chatRevisionKey(r)!==revision||r.scene!==scene||r.play!==play||!getActiveMessages(r.chats).some(m=>m.id===id))return;
      const bubbles=splitPhoneBubbles(text,r);
      if(!bubbles.length)throw new Error('回复中没有有效的手机消息');
      const before={chats:structuredClone(r.chats),events:structuredClone(r.events),messageRevisions:structuredClone(r.messageRevisions),pendingReplies:structuredClone(r.pendingReplies),firstMessageState:structuredClone(r.firstMessageState),memory:structuredClone(r.memory)};
      const sceneBefore=r.scene?structuredClone({where:r.scene.where,agreement:r.scene.agreement,locationEvidence:r.scene.locationEvidence}):null;
      const insertAt=Math.max(...plan.targetIds.map(target=>r.chats.findIndex(m=>m.id===target)))+1;
      const replay=prepareRegenerateReply(r,'chat',id,now(),plan.targetIds);
      if(!replay.ok)throw new Error(replay.reason||'回复范围已变化');
      const turnId=makeUid('turn'),messages=bubbles.map((bubble,i):ChatMessage=>({id:uid(),speaker:'char',...bilingualFields(data,bubble),at:plan.targetAt+i,status:'active',replyTurnId:turnId,replyTo:plan.sourceIds.at(-1),replySourceIds:plan.sourceIds}));
      if(timeline)attachThoughts(r,messages,response.aux,attempt);
      r.chats.splice(insertAt,0,...messages);
      for(const item of messages)eMemory(r,item.text,'char','chat',item.at,item.id);
      r.firstMessageState={status:'ready',updatedAt:now()};
      if(!save()){Object.assign(r,before);if(r.scene&&sceneBefore){r.scene.where=sceneBefore.where;if(sceneBefore.agreement)r.scene.agreement=sceneBefore.agreement;else delete r.scene.agreement;if(sceneBefore.locationEvidence)r.scene.locationEvidence=sceneBefore.locationEvidence;else delete r.scene.locationEvidence;}throw new Error('重抽回复未能保存，原回复已保留');}
    }catch(error){notify('重抽未完成：'+(error instanceof Error&&error.name!=='AbortError'?error.message:'来源已变化或请求已中断'));}
    finally{
      if(activeChatRequests.get(r.id)===controller){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}
      if(view==='chat'&&role()?.id===r.id)patchDynamicRegionsOnTick();
    }
  }

  async function regenerateMessageReply(
    scope: RevisionScope,
    charMessageId: string
  ): Promise<void> {
    const r = role();
    if (!r) return;
    if(scope==='chat'){
      await regeneratePhoneReply(r,charMessageId);return;
    }
    if(busy||scope==='intermission')return;
    if(data.settings.mode!=='api'){notify('请先连接 API；原回复已保留。');return;}
    const target=scope==='play'?r.play:r.scene;if(!target||!confirmNovelRetry(target))return;
    busy=true;render(false);
    try{await generateNovelReply(r,scope,'',charMessageId);}
    catch(error){notify('重抽未完成：'+(error instanceof Error?error.message:'连接异常'));}
    finally{busy=novelTasks.has(data.selected||'');if(view==='novel'&&role()===r)render(false);}
  }

  function editMeetingPlace(): void {
    const owner=role(),scene=owner?.scene;
    if(!owner||!scene||scene.endedAt!==undefined)return;
    const expectedWhere=scene.where,dialog=document.createElement('dialog');
    dialog.className='home-task-dialog';dialog.setAttribute('aria-labelledby','meeting-place-title');
    dialog.innerHTML=`<div class="home-task-dialog-head"><h2 id="meeting-place-title">修改见面地点</h2><button type="button" data-place-close aria-label="关闭">×</button></div><form><label>当前实际地点<input class="field" name="where" value="${esc(scene.where)}" maxlength="120" required autocomplete="off"></label><p class="sub">不改写已有对白、小说正文或原始约定。</p><p class="home-task-error" data-place-error role="alert"></p><div class="home-task-dialog-actions"><button type="button" class="btn secondary" data-place-close>取消</button><button class="btn" type="submit">保存地点</button></div></form>`;
    dialog.addEventListener('close',()=>dialog.remove());
    dialog.addEventListener('click',event=>{if((event.target as Element).closest('[data-place-close]'))dialog.close();});
    dialog.addEventListener('submit',event=>{
      event.preventDefault();const form=dialog.querySelector('form')!;if(!form.reportValidity())return;
      try{
        if(role()!==owner||!data.roles.includes(owner))throw new Error('当前角色已变化，未保存地点');
        const changed=updateEncounterLocation(owner,scene,expectedWhere,String(new FormData(form).get('where')||''),now(),save);
        if(changed&&novelTasks.cancel(owner.id,'scene'))busy=false;
        dialog.close();
        if(view==='novel'&&novelViewKind==='scene')render(false);
        notify(changed?'见面地点已保存':'地点未改变');
      }catch(error){dialog.querySelector<HTMLElement>('[data-place-error]')!.textContent=error instanceof Error?error.message:'保存失败，原地点已保留';}
    });
    document.body.append(dialog);dialog.showModal();dialog.querySelector<HTMLInputElement>('[name=where]')?.focus({preventScroll:true});
  }

  function meet(): void {
    const r = role();
    if (!r) return;
    if(remoteOnly(r))return notify('当前仅限线上互动');
    if (ongoing(r)) {
      go('novel',r.scene?'scene':'play');
      return;
    }
    if(!checkWriteAccess())return;
    if(activeChatRequests.has(r.id)||r.chatTiming?.inFlight||r.pendingReplies?.length||busy){
      notify('请等正在处理的回复完成后再见面。');return;
    }
    if(r.chatTiming?.pending.length){
      if(!token.trim()||!canUseRealModel(data.settings)){notify('请先在终端连接 API。本轮消息仍保留，未发送请求。');return;}
      const before=structuredClone(r.chatTiming);
      const batch=claimChatBatch(r,now(),true,true);
      if(!batch){notify('本轮已有未确认的回复，请先处理该轮再见面。');return;}
      if(!save()){r.chatTiming=before;return;}
      runMeetingRound(r,batch);
      return;
    }
    const scene=createEncounter(r,null,now(),uid());if(!scene)return;
    const eventsBefore=r.events;
    r.events=structuredClone(r.events);r.scene=scene;
    advanceTimeline(r,scene.startedAt,false,timelineFocusSpans(r,scene.startedAt));
    entry(r,'scene','你们开始见面',`地点：${scene.where}`,now(),{source:scene.id,knownBy:['user',r.id]});
    if(!save()){r.scene=null;r.events=eventsBefore;return;}
    go('novel','scene',false);
  }

  function curtainStatus(p:PlayData|undefined):string {
    if(!Array.isArray(p?.curtainReply?.attempts)||p.curtainReply.attempts.at(-1)?.status==='archived')return '';
    if(curtainOperations.has(p))return '<p class="intermission-status" role="status">已归档演出 · 正在处理落幕回复</p>';
    const attempt=p.curtainReply.attempts?.at(-1),recovered=curtainRecovery.has(p);
    return `<div class="intermission-status" data-curtain-status>《${esc(p.title)}》已归档。${recovered?'正文已返回，保存未确认。':attempt?'落幕回复结果未确认，可能已计费。':'落幕回复尚未发送。'}
 <button type="button" class="btn small secondary" data-action="retry-curtain" data-id="${esc(p.id)}">重新调用</button>${recovered?` <button type="button" class="btn small secondary" data-action="copy-curtain" data-id="${esc(p.id)}">查看可复制的回复</button>`:''}</div>`;
  }

  async function requestCurtainReply(r:RoleData,p:PlayData,manual:boolean):Promise<void> {
    const world=data,endedAt=p.endedAt,epoch=modelPageEpoch,connection=apiConnectionVersion,receipt=p.curtainReply;
    const attempts=receipt?.attempts;
    if(endedAt===undefined||!Array.isArray(attempts)||attempts.at(-1)?.status==='archived'||(!manual&&attempts.length)||
      !token.trim()||!canUseRealModel(world.settings)||modelPageHidden||activeChatRequests.has(r.id)||awaitingNainOpening(r)){
      if(manual)notify('目前无法发送落幕回复。请检查 API 或等待手机正在处理的请求。演出档案已保留。');
      return;
    }
    if(!checkWriteAccess())return;
    if(attempts.length&&!window.confirm('上次落幕请求可能已经计费，重新调用可能再次产生费用。确定继续？'))return;
    const operation=new AbortController();
    activeChatRequests.set(r.id,operation);
    curtainOperations.add(p);
    const visible=()=>data===world&&role()===r&&(view==='chat'||view==='playdetail'&&detailId===p.id);
    const current=()=>!roleFrozen(r)&&data===world&&epoch===modelPageEpoch&&world.roles.includes(r)&&r.plays.filter(play=>play.id===p.id).length===1&&
      r.plays.includes(p)&&p.endedAt===endedAt&&p.curtainReply===receipt&&activeChatRequests.get(r.id)===operation&&!operation.signal.aborted;
    if(visible())render(false);
    const at=now(),attempt={id:uid(),at,status:'unknown' as const};
    const source=()=>JSON.stringify([p.title,p.world,p.user,p.char,stageMessagesAt(p.messages,endedAt),stageMessagesAt(p.intermissionMessages,endedAt)]);
    const basis=source();
    const valid=()=>current()&&source()===basis&&apiConnectionVersion===connection&&saveSession.current();
    let sent=false,claimed=false;
    try{
      let compileSource:(()=>ConversationCompilation)|undefined;
      const prompt=await compileRequest(r,'chat',options=>{
        const snapshot={...options,nowTs:at,preferredPlayId:p.id,openingTask:`刚结束的演出：Play=${p.id}《${p.title}》。现在由你本人在手机上发出自然的戏外消息，内容由你和对方的关系、已演的内容与幕间讨论决定。你参与过表演，剧中的事属于虚构。只发聊天正文，不写舞台旁白或转场仪式。`};
        compileSource=()=>compileNativeConversation(world,r,'chat',p.title,snapshot);
        return compileSource();
      },valid,{signal:operation.signal});
      if(!valid())return;
      attempts.push(attempt);
      if(!save()){attempts.pop();return;}
      claimed=true;
      const reply=await readModelBeforeDeadline(signal=>requestPhoneReply(r,prompt,signal,'chat',()=>{sent=true;}),operation.signal);
      if(!current()||source()!==basis||attempts.at(-1)!==attempt||!compileSource||JSON.stringify(requestMessages(compileSource()))!==JSON.stringify(prompt))return;
      if(!saveSession.current()){curtainRecovery.set(p,reply);return;}
      const chats=r.chats.length,events=r.events.length;
      for(const row of splitPhoneBubbles(reply,r)){
        const id=uid(),replyAt=now(),fields=bilingualFields(data,row);
        r.chats.push({id,speaker:'char',...fields,at:replyAt,status:'active',replyTurnId:attempt.id,playSource:{playId:p.id,endedAt,attemptId:attempt.id}});
        eMemory(r,fields.text,'char','chat',replyAt,id);
      }
      attempts[attempts.length-1]={...attempt,status:'archived'};
      if(!save()){
        r.chats.length=chats;r.events.length=events;attempts[attempts.length-1]=attempt;
        curtainRecovery.set(p,reply);
      }else curtainRecovery.delete(p);
    }catch{
      if(!sent&&claimed&&current()&&saveSession.current()&&attempts.at(-1)===attempt){
        attempts.pop();if(!save())attempts.push(attempt);
      }
      if(visible())notify(sent?'演出已归档。落幕回复结果未确认，可能已计费。':'演出已归档。落幕回复未发送。');
    }finally{
      if(activeChatRequests.get(r.id)===operation){activeChatRequests.delete(r.id);chatTyping.delete(r.id);}
      curtainOperations.delete(p);
      if(visible())render(false);
    }
  }

  function endNovel(kind:NovelKind=novelViewKind,returnToChat=true): void {
    const r = role();
    if(r&&novelTasks.cancel(r.id))busy=false;
    if (!r) return;
    if (kind==='play'&&r.play) {
      const p = r.play,previous={endedAt:p.endedAt,curtainReply:p.curtainReply,intermissionQueue:p.intermissionQueue};
      const plays=r.plays.length,events=r.events.length;
      p.endedAt=now();
      p.curtainReply={attempts:[]};
      p.intermissionQueue=undefined;
      r.plays.push(p);
      entry(r,'drama',`一起演过《${p.title}》`,`参与过《${p.title}》的演出。表演内容属于虚构；本次演出及幕间发言保留于档案。`,p.endedAt,{source:p.id,knownBy:['user',r.id]});
      r.play=null;
      if(!save()){
        Object.assign(p,previous);r.play=p;r.plays.length=plays;r.events.length=events;
        return;
      }
      const performance=draftScope(r,'play',p),backstage=draftScope(r,'intermission',p);
      intermissionOperations.get(p)?.abort();
      intermissionRecovery.delete(p);
      clearDrafts(scope=>scope===performance||scope===backstage);
      go('chat',undefined,false);
      void requestCurtainReply(r,p,false);
      return;
    } else if (kind==='scene'&&r.scene) {
      try{archiveScene(r);}catch(error){notify(error instanceof Error?error.message:'见面未能归档，现场已保留');return;}
      if(returnToChat)go('chat');
      else if(view==='home')render(false);
      else if(view==='chat')patchDynamicRegionsOnTick();
      else refreshSystemLogs();
      return;
    }
    go('chat',undefined,false);
  }

  async function resetArchives():Promise<void> {
    if(portfolioSwitching||!portfolioCanSwitch(false)||!checkWriteAccess())return;
    const count=portfolioRows(data).length;
    if(!window.confirm(`清空全部存档 · 1 / 2\n\n将清空这个浏览器里的 ${count} 个 Elsewhere 档案，包括角色、聊天、记忆、日记和档案附件。重建后会有一份全新的初始档（含内置奈恩）。\n\n保留 API、预设和主题。不会影响已导出的备份或 Parallel。此操作无法撤销，需要备份请先取消，再点「导出备份」。`))return;
    if(window.prompt('清空全部存档 · 2 / 2\n请输入「清空存档」确认。')!=='清空存档')return;
    if(!checkWriteAccess())return;
    try{
      const next=resetSingleWorld(data);
      const raw=JSON.stringify(next);
      validateStoredWorld(JSON.parse(raw));
      if(!saveSession.writeAndSeal(raw)){notify(saveError());refreshSaveAccess();return;}
      portfolioSwitching=true;
      try{
        await modelDiagnostics.clear();
        await clearOldArchiveData(next);
        window.alert('已清空全部存档。API、预设和主题已保留。');
      }catch(error){window.alert(error instanceof Error?error.message:'档案已重建，但部分旧数据未能清理。');}
      window.location.reload();
    }catch{notify('清档未完成，请重新读取存档后再试。');}
  }

  async function exportData(): Promise<void> {
    if(exportingBackup||restoringBackup||portfolioSwitching)return;
    exportingBackup=true;
    try {
      notify(await downloadBackup(data,`elsewhere-backup-${new Date().toISOString().slice(0,10)}.json`));
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      notify('附件备份失败：' + msg);
    }finally{exportingBackup=false;}
  }

  async function importBackup(file:File|undefined):Promise<void> {
    if (!file||restoringBackup||exportingBackup||portfolioSwitching) return;
    restoringBackup=true;
    const previous=data,baseline=saveSession.raw,epoch=modelPageEpoch;
    const check=()=>{
      if(data!==previous||saveSession.raw!==baseline||epoch!==modelPageEpoch)throw Error('准备恢复期间世界已变化，未替换存档。');
      if(!saveSession.current())throw Error(saveError());
    };
    try {
      check();
      const backup=prepareBackup(await readBackupFile(file));
      check();
      if(!window.confirm('确认恢复备份？\n'+backupImpact(backup,baseline!==null))){
        notify('已取消恢复，原存档保留。');
        return;
      }
      check();
      const next=backup.world;
      await stageBackupMedia(next,backup.attachments);
      check();
      if(!save(next))throw Error(saveError());
      clearDrafts(()=>true);
      suspendVoiceOperations(false);
      modelPageEpoch++;
      for(const owner of previous.roles){
        if(novelTasks.cancel(owner.id))busy=false;
      }
      data=next;
      mediaSources.clear();
      document.querySelectorAll<HTMLElement>('[data-hydrated-key]').forEach(el=>delete el.dataset.hydratedKey);
      token=readDeviceApiKey(localStorage,data.settings.endpoint);
      terminalApi.reset();
      go('landing',undefined,false);
      notify('已导入备份及媒体附件');
    }catch(error){
      notify('备份导入失败：'+(error instanceof Error?error.message:'无法恢复这份备份。'));
    }finally{restoringBackup=false;}
  }

  const appRoot = $('#app')!;

  // Track IME composition to prevent clobbering Chinese/Japanese input candidates
  appRoot.addEventListener('compositionstart', () => {
    isComposing = true;
  });
  appRoot.addEventListener('compositionend', () => {
    isComposing = false;
  });

  appRoot.addEventListener('click', (e) => {
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.classList.contains('frame-modal-backdrop')) {
      if (targetEl.classList.contains('focus-settlement-backdrop')) {
        focusSettlementModalSessionId = null;
        render(false);
        return;
      }
      if (view === 'roleform') draftRoleFormValues = captureFormValues('role-form');
      if (view === 'userprofile') draftUserFormValues = captureFormValues('user-profile-form');
      closeFrameModalInPlace();
      return;
    }
    const openPortfolio=appRoot.querySelector<HTMLDetailsElement>('details.landing-portfolio[open]');
    if(openPortfolio&&!openPortfolio.contains(targetEl))openPortfolio.open=false;
    const b = targetEl?.closest<HTMLElement>('[data-action]');
    if (!b) return;
    const act = b.dataset.action;
    if(act==='switchportfolio'){
      const menu=b.closest<HTMLDetailsElement>('details.landing-portfolio[open]');
      if(view==='landing'&&menu&&b.dataset.id){
        menu.open=false;
        menu.querySelector<HTMLElement>('summary')?.focus();
        activatePortfolio(b.dataset.id);
      }
      return;
    }
    if(act==='generate-first-meeting'){
      const r=role();
      if(r&&r.scene&&b.dataset.sceneId===r.scene.id)void generateFirstMeeting(r,true);
      return;
    }

    let r = role();
    if(r&&act?.startsWith('archive-')&&view==='rolearchive'){handleArchiveAction(r,act,b);return;}
    if(r&&act==='remote-toggle'){toggleRemote(r);return;}
    if(r&&act==='remote-retry'){if(remoteBusy(r)||!checkWriteAccess())return notify('当前互动尚未结束');if(!window.confirm('旧请求可能已计费，确定重新生成生活事件？'))return;const before=structuredClone(r.remote);if(retryRemoteEvent(r)){if(!save())r.remote=before;else{render(false);void pumpRemoteEvents();}}return;}
    if(r&&act==='freeze-now'){if(window.confirm('立即冻结当前角色？已保存历史保留，待处理互动停止。'))commitRoleFreeze(r,now(),true);return;}
    if(r&&act==='freeze-resume'){if(roleFrozen(r)&&r.freeze?.frozenAt===undefined&&!commitRoleFreeze(r,r.freeze!.schedule!.at,true))return;const current=role();if(current)commitRoleFreeze(current,now(),false);return;}
    if(r&&act==='freeze-cancel'){const before=structuredClone(r.freeze);if(cancelFreezeSchedule(r,now())){if(!save())r.freeze=before;else render(false);}return;}
    if(r&&roleFrozen(r)&&['virtualphoto','openlocationcomposer','startphonecall','focuschat','chatpanel','meet','offline-round','recordtoggle','sendsimulatedvoice','sendsharedsticker'].includes(act||'')){notify('角色休眠中，请先解除冻结');return;}
    if(act==='virtualphoto'){if(r)openVirtualPhoto(r);return;}
    if(act==='viewphoto'){if(r)void openChatPhoto(r,b.dataset.id||'');return;}
    if(act==='startphonecall'){if(r)void startPhoneCall(r,b.dataset.panel==='videocall'?'video':'voice');return;}
    if(act==='openphonecallrecord'){if(r)openPhoneCallRecord(r,b.dataset.id||'');return;}
    if(act==='closebubbleactions'){closeBubbleActionSheet();return;}
    if(act==='openlocationcomposer'){if(r)openLocationComposer(r);return;}
    if(act==='openchatlocation'){if(r&&b.dataset.id)openChatLocation(r,b.dataset.id);return;}
    if(act==='openbubbleactions'){if(r&&b.dataset.id){const m=getActiveMessages(r.chats).find(m=>m.id===b.dataset.id);if(m?.kind==='photo')void openChatPhoto(r,m.id);else openBubbleActionSheet(r,b.dataset.id);}return;}
    if(b.closest('#chat-bubble-action-sheet'))closeBubbleActionSheet();
    if(act==='reloadworld'){
      if(window.confirm('重新读取会关闭当前页面的未保存草稿。请先复制需要保留的内容。现在重新读取？'))location.reload();
      return;
    }

    if(act==='exportnainbackup'){
      const key=b.dataset.backupKey;
      if(!key||view!=='landing'||exportingBackup||restoringBackup||portfolioSwitching||!nainBackupKeys().some(entry=>entry.key===key))return;
      exportingBackup=true;
      void(async()=>{try{
        const raw=localStorage.getItem(key);
        if(!raw){notify('未找到旧版奈恩恢复副本。');return;}
        const snapshot=JSON.parse(raw) as AppData;
        notify(await downloadBackup(snapshot,'Elsewhere_旧版奈恩恢复副本.json'));
      }catch{notify('恢复副本导出失败，原副本仍保留。');}finally{exportingBackup=false;}})();
      return;
    }
    if(act==='cancel-novel'){
      const p=r&&(novelViewKind==='play'?r.play:r.scene),progress=p&&novelProgress.get(p);
      if(view==='novel'&&r&&p&&progress&&b.dataset.roleId===r.id&&b.dataset.stageId===p.id&&b.dataset.attemptId===progress.id&&novelTasks.has(r.id,progress.id)&&novelControl(true,progress.phase).stop&&novelTasks.cancel(r.id)){
        busy=novelTasks.has(data.selected||'');refreshNovelControls();
      }return;
    }
    if(act==='novel-details'){
      const p=r&&(novelViewKind==='play'?r.play:r.scene);
      if(r&&p&&b.dataset.roleId===r.id&&b.dataset.stageId===p.id&&b.dataset.attemptId===novelAttemptId(p))openNovelFailure(r,p);return;
    }
    if(act==='retry-curtain'||act==='copy-curtain'){
      const p=r?.plays.find(p=>p.id===b.dataset.id);
      if(r&&p&&b.isConnected&&(view==='chat'||view==='playdetail'&&detailId===p.id)){
        if(act==='retry-curtain')void requestCurtainReply(r,p,true);
        else {const text=curtainRecovery.get(p);if(text)offerUnstoredReply(text);}
      }
      return;
    }
    if(act==='retry-intermission'){void requestIntermissionReply(true);return;}
    if(act==='copy-intermission-reply'){
      const p=r?.play,text=p&&intermissionRecovery.get(p)?.text;
      if(view==='intermission'&&p?.paused&&text)offerUnstoredReply(text);
      return;
    }
    if (act === 'chatpanel') {
      setChatPanel(chatPanel===b.dataset.panel?'':b.dataset.panel||'');
      render(false);
      return;
    }
    if (act === 'closepanel') {
      setChatPanel('');
      render(false);
      return;
    }
    if(act==='selectstickerpack'){if(stickerPackBusy)return;selectedStickerPack=b.dataset.id||'builtin-dogs';render(false);return;}
    if(act==='createstickerpack'){void createSharedStickerPack(b);return;}
    if(act==='sendsharedsticker'){
      const item=stickerById(data,b.dataset.id||'');
      if(item&&r)void sendRichMessage({kind:'sticker',sticker:item.id,mediaId:item.mediaId,caption:item.caption});
      return;
    }
    if(act==='sendsimulatedvoice'){
      if(!r||view!=='chat'||chatPanel!=='voice'||voiceOperation||!saveSession.current())return;
      const input=$<HTMLTextAreaElement>('#simulated-voice-text');
      const text=voiceProvider.format(input?.value||'');
      if(!text)return notify('请输入有效模拟语音内容（最多 2000 字，不含消息分隔标记）');
      sendRichMessage({kind:'chat',text},r);return;
    }
    if (act === 'recordtoggle') {
      if(voiceOperation?.phase==='recording')stopRecording();
      else if(!voiceOperation)void beginRecording();
      return;
    }
    if (act === 'recordcancel') {
      stopRecording(true);
      return;
    }
    if(act==='download-voice-recovery'||act==='discard-voice-recovery'){
      const recovery=r&&voiceRecoveries.get(r),id=Number(b.dataset.id),item=recovery?.get(id);
      if(view!=='chat'||chatPanel!=='voice'||item?.world!==data||!item.blob)return;
      if(act==='discard-voice-recovery'){recovery?.delete(id);render(false);return;}
      const url=URL.createObjectURL(item.blob),link=document.createElement('a');
      const ext=({'audio/mp4':'m4a','audio/webm':'webm','audio/ogg':'ogg','audio/wav':'wav'} as Record<string,string>)[item.blob.type.split(';')[0]]||'audio';
      link.href=url;link.download='Elsewhere-未确认语音.'+ext;link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);return;
    }
    if(act?.startsWith('world-')&&view==='worldtools'){
      const id=b.dataset.id||'';
      if(act==='world-tab'&&['rules','memories','story'].includes(b.dataset.worldTab||'')){
        worldTab=b.dataset.worldTab as WorldTab;worldEditing=undefined;render(false);return;
      }
      if(act==='world-edit'||act==='world-cancel-edit'){
        worldEditing=act==='world-edit'?id:undefined;render(false);
        document.getElementById('world-tool-title')?.focus();return;
      }
      if(act.startsWith('world-story-')){
        if(worldTab!=='story'||storyView().busy)return;
        if(act==='world-story-list')showStory({stage:'list'});
        else if(act==='world-story-new')showStory({stage:'create'});
        else if(act==='world-story-open'&&branches(data).some(s=>s.id===id))showStory({stage:'thread',id});
        else if(act==='world-story-delete'&&id===storyView().id&&checkWriteAccess()&&
          window.confirm('删除这篇平行世界和它的续写？主线记录不会改变。')){
          if(saveStoryBranches(data,branches(data).filter(s=>s.id!==id)))showStory({stage:'list'});
        }
        return;
      }
      if(act==='world-toggle'||act==='world-delete'){
        if(act==='world-delete'&&!window.confirm(worldTab==='rules'?'删除这条世界扰动？':'删除这条未注入的草稿？'))return;
        if(commitWorldTools({op:act==='world-toggle'?'toggle':'remove',kind:worldTab==='rules'?'rules':'templates',id})){
          if(worldEditing===id)worldEditing=undefined;
          render(false);
        }
        return;
      }
    }
    if (act === 'view') {
      go(b.dataset.view||'home',undefined,b.dataset.view!=='worldtools');
      return;
    }
    if (act === 'home') {
      if (role()) go('home');
      return;
    }
    if (act === 'enter') {
      captureDrafts();
      if (activeFocus()?.phase === 'work') { go('focus'); return; }
      if(data.selected&&novelTasks.cancel(data.selected))busy=false;
      data.selected = b.dataset.id || null;
      r = role();
      if(r?.activation){go('roleactivation');if(r.activation.state==='waiting')void activateCreatedRole(r);return;}
      go('home');
      return;
    }
    if (act === 'newrole') {
      formMode = 'new';
      editingRoleId = null;
      roleFormReturnView = 'landing';
      resetRoleAvatarDraft();
      go('roleform');
      return;
    }
    if(act==='role-activate'&&r?.activation&&view==='roleactivation'){
      void activateCreatedRole(r);return;
    }
    if((act==='role-wizard-tab'||act==='role-history-remove')&&view==='roleform'&&formMode==='new'){
      draftRoleFormValues=captureFormValues('role-form');
      if(act==='role-wizard-tab')roleWizardTab=Math.max(0,Math.min(2,Number(b.dataset.id)||0));
      else{roleHistoryPairs=[];roleHistoryChoice=-1;roleHistoryStatus='';roleHistoryLoading=false;roleHistoryVersion++;}
      render(false);return;
    }
    if (act === 'editrole') {
      const target = data.roles.find((x) => x.id === b.dataset.id);
      if (!target) return;
      formMode = 'edit';
      editingRoleId = target.id;
      data.selected = target.id;
      roleFormReturnView = view === 'landing' ? 'landing' : 'roleinfo';
      resetRoleAvatarDraft();
      draftRoleFrame = buildStagedFrameFromOwner(target);
      go('roleform');
      return;
    }
    if (act === 'editroleframe') {
      const target = data.roles.find((x) => x.id === (b.dataset.id || data.selected));
      if (!target) return;
      formMode = 'edit';
      editingRoleId = target.id;
      data.selected = target.id;
      roleFormReturnView = view === 'chat' ? 'chat' : view === 'landing' ? 'landing' : 'roleinfo';
      resetRoleAvatarDraft();
      draftRoleFrame = buildStagedFrameFromOwner(target);
      frameModalOwner = 'role';
      modalFrameDraft = { ...draftRoleFrame };
      frameModalAdjustOpen = false;
      go('roleform');
      return;
    }
    if (act === 'chatroleedit') {
      if (!r) return;
      formMode = 'edit';
      editingRoleId = r.id;
      roleFormReturnView = 'chat';
      resetRoleAvatarDraft();
      draftRoleFrame = buildStagedFrameFromOwner(r);
      go('roleform');
      return;
    }
    if(act==='chatvoice'){chatVoiceDialog.open();return;}
    if (act === 'cancelroleform') {
      resetRoleAvatarDraft();
      go(formMode === 'edit' ? roleFormReturnView : 'landing');
      return;
    }
    if (act === 'canceluserprofile') {
      resetUserAvatarDraft();
      go('landing');
      return;
    }
    if (act === 'askdelete') {
      deleteRoleId = b.dataset.id || null;
      go('deleterole');
      return;
    }
    if (act === 'canceldelete') {
      deleteRoleId = null;
      go('roleform');
      return;
    }
    if(act==='offline-round'){
      if(!r||view!=='chat'||ongoing(r)||!checkWriteAccess())return;
      const before=structuredClone(r.chatTiming);
      if(setChatScene(r,now())){
        if(!save())r.chatTiming=before;
        render(false);
      }else patchDynamicRegionsOnTick();
      return;
    }
    if(act==='retrychatbatch'){
      if(r&&checkWriteAccess()){
        const before=structuredClone(r.chatTiming);
        retryChatTiming(r);
        if(save()){render(false);pumpChatSchedules();}else r.chatTiming=before;
      }
      return;
    }
    if (act === 'focuschat') {
      if (r) requestChatFocus(r);
      return;
    }
    if (act === 'startfocus') {
      startCompanionFocus();
      return;
    }
    if (act === 'focusstepminutes') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      const delta = Number(b.dataset.delta) || 0;
      data.focus!.workMinutes = stepFocusMinutes(
        data.focus!.workMinutes || FOCUS_DEFAULT_MINUTES,
        delta
      );
      save();
      render(false);
      return;
    }
    if (act === 'focussetminutes') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      data.focus!.workMinutes = clampFocusMinutes(
        Number(b.dataset.minutes) || FOCUS_DEFAULT_MINUTES,
        false
      );
      save();
      render(false);
      return;
    }
    if (act === 'addfocustask') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      const rawText = (taskInputEl ? taskInputEl.value : focusTaskInputDraft).trim();
      if (!rawText) {
        notify('请先输入要添加的任务名称');
        return;
      }
      data.focus!.draftTasks = normalizeFocusTasks(data.focus!.draftTasks, rawText);
      focusTaskInputDraft = '';
      save();
      render(false);
      return;
    }
    if (act === 'removefocustask') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      const idx = Number(b.dataset.index);
      if (Array.isArray(data.focus!.draftTasks) && idx >= 0) {
        data.focus!.draftTasks.splice(idx, 1);
      }
      save();
      render(false);
      return;
    }
    if (act === 'focustogglerole') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      const roleId = b.dataset.roleId || '';
      if (!roleId) return;
      const current = new Set(data.focus!.draftInvitedRoleIds || []);
      if (current.has(roleId)) current.delete(roleId);
      else current.add(roleId);
      data.focus!.draftInvitedRoleIds = Array.from(current);
      save();
      render(false);
      return;
    }
    if (act === 'focusclearroles') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      data.focus!.draftInvitedRoleIds = [];
      save();
      render(false);
      return;
    }
    if(act==='studyjoin'){
      const f=activeFocus(),id=f?.studyRoom?.pending?.roleId,r=data.roles.find(r=>r.id===id);
      if(!f?.studyRoom||!checkWriteAccess())return;
      const before=structuredClone(f);if(r)studyAccept(f,r,Date.now(),b.dataset.accept==='yes');else delete f.studyRoom.pending;
      if(!save())restoreFields(f,before);render(false);return;
    }
    if (act === 'focusrefreshlog') {
      const f = activeFocus();
      if (!f || f.status !== 'running') return;
      if(f.studyRoom&&Date.now()<(f.nextLiveLogDueAt||0)){notify('实况按自习节奏自动更新。');return;}
      f.nextLiveLogDueAt = now() - 1;
      syncFocusMoments();
      render(false);
      return;
    }
    if (act === 'focushistorydate') {
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      const targetDate = b.dataset.date || toLocalDateKey(now());
      if (/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
        focusHistoryDateKey = targetDate;
      }
      render(false);
      return;
    }
    if (act === 'openfocusrecord') {
      const sid = b.dataset.sessionId || '';
      if (sid) {
        focusSettlementModalSessionId = sid;
        render(false);
      }
      return;
    }
    if (act === 'closesettlementmodal') {
      const rec=data.focus?.completed.find(r=>r.id===focusSettlementModalSessionId);
      focusSettlementModalSessionId = null;
      const r=role();
      if(rec?.departures!==undefined&&r&&rec.participantRoleIds?.includes(r.id)){go(r.scene&&!r.scene.endedAt?'novel':'chat',r.scene&&!r.scene.endedAt?'scene':undefined);return;}
      render(false);
      return;
    }
    if (act === 'retryfocussummary') {
      const sid = b.dataset.sessionId || focusSettlementModalSessionId || '';
      if (sid) {
        void requestAiFocusSummariesForSession(sid, true);
      }
      return;
    }
    if (act === 'focuspause') {
      if (activeFocus()?.status === 'running') pauseFocus();
      else resumeFocus();
      return;
    }
    if (act === 'focusstop') {
      stopFocus();
      return;
    }
    if (act === 'diarytab') {
      diaryTab = (b.dataset.tab as 'char' | 'me') || 'char';
      render();
      return;
    }
    if (act === 'sharediary') {
      if (!r || !b.dataset.id) return;
      const diary=r.diaries.find(d=>d.id===b.dataset.id&&d.speaker==='me');
      const previous=diary?structuredClone(diary):undefined,eventCount=r.events.length;
      const res = shareDiaryWithRole(r, b.dataset.id, now());
      if (!res.ok) {
        notify(res.reason || '分享失败');
        return;
      }
      if(!saveLogged('diary', `向 ${r.name} 主动分享了一篇个人日记`, {
        diaryId: b.dataset.id,
      })){
        if(diary&&previous)restoreFields(diary,previous);
        r.events.length=eventCount;
        return;
      }
      render(false);
      notify(`已将这篇日记分享给 ${r.name}`);
      return;
    }
    if(act==='diarymode'){
      const mode=b.dataset.mode;
      if(!r||diaryQueueBusy||(mode!=='active'&&mode!=='daily'&&mode!=='off'))return;
      const before={diaryMode:r.diaryMode,diaryModeSince:r.diaryModeSince};
      r.diaryMode=mode;r.diaryModeSince=roleDate(now());
      if(!save()){r.diaryMode=before.diaryMode;r.diaryModeSince=before.diaryModeSince;notify('日记设置未保存。');return;}
      render(false);return;
    }
    if (act === 'retrydiary'||act==='regeneratediary'||act==='viewdiaryresult') {
      const dateKey = b.dataset.date || '';
      if (!r || !dateKey) return;
      const status=r.diaryTasks?.find(t=>t.dateKey===dateKey)?.status;
      void triggerDiaryTaskForRole(r,dateKey,act==='regeneratediary'?'replace':act==='viewdiaryresult'||status==='stale'||unsavedDiaryBodies.get(r)?.has(dateKey)?'view':status==='ready'?'save':'recover');
      return;
    }
    if (act === 'genfirstmsg') {
      if (r) generateRoleFirstMessage(r);
      return;
    }
    if (act === 'togglerevisions') {
      if(view==='chat')return;
      showRevisionsDrawer = !showRevisionsDrawer;
      render(false);
      return;
    }
    if(act==='loadchatolder'){if(view==='chat')chatHistory.older();return;}
    if(act==='jumpchatquote'){
      const quote=r&&phoneMessagesAt(r,now()).find(m=>m.id===b.dataset.quoteMessage)?.quote;
      if(view!=='chat'||!r||b.dataset.quoteRole!==r.id||b.dataset.quoteWorld!==(data.draftWorldId||'')||!b.dataset.id||quote?.id!==b.dataset.id||!messageSourceIndex(r,now()).has(b.dataset.id)||!chatHistory.locate(b.dataset.id))notify('原消息当前无法定位，引用原文保留。');
      return;
    }
    if (act === 'quotemsg') {
      if (!r || !b.dataset.id) return;
      const scope = (b.dataset.scope as RevisionScope) || 'chat';
      if(scope==='intermission'&&(view!=='intermission'||!r.play?.paused))return;
      const list=getScopeMessages(r,scope);
      const msg = list.find(
        (m) => m.id === b.dataset.id && m.status !== 'retracted'
      );
      if (!msg) return;
      quotingMessage = buildQuoteMetadata(msg);
      render(false);
      const inputEl = $(
        scope === 'chat' ? '#message-input' : scope==='intermission'?'#intermission-input':'#novel-input'
      ) as HTMLTextAreaElement | null;
      inputEl?.focus();
      return;
    }
    if (act === 'cancelquote') {
      quotingMessage = null;
      render(false);
      return;
    }
    if (act === 'starteditmsg') {
      if (!r || !b.dataset.id) return;
      const scope = (b.dataset.scope as RevisionScope) || 'chat';
      if(scope==='intermission'&&(view!=='intermission'||!r.play?.paused))return;
      const list=getScopeMessages(r,scope);
      const msg = list.find(
        (m) => m.id === b.dataset.id && m.status !== 'retracted'
      );
      if (!msg) return;
      editingMessageId = msg.id;
      editingMessageScope = scope;
      editingMessageDraft = (scope==='chat'&&phoneLocationLabel(msg)) || (msg.photoKind==='virtual'?msg.photoDescription||'':msg.text);
      render(false);
      return;
    }
    if (act === 'canceleditmsg') {
      editingMessageId = null;
      editingMessageDraft = '';
      render(false);
      return;
    }
    if(act==='forgetchatmsg'){
      if(!r||!b.dataset.id||view!=='chat')return;
      if(!window.confirm('永久删除这条手机消息？将清除原文、直接关联的记忆与修订历史，操作无法撤销。其他已经生成的对话、历史诊断日志及独立见面档案不会自动改写，建议先备份。'))return;
      const previous=structuredClone(r);
      const res=forgetChatMessagePermanently(r,b.dataset.id,now());
      if(!res.ok){notify(res.reason||'永久删除失败');return;}
      revisePhoneSchedule(r,false,b.dataset.id,previous.pendingReplies);
      if(!save()){restoreFields(r,previous);notify('删除未能保存，原记录已恢复');return;}
      activeChatRequests.get(r.id)?.abort();chatTyping.delete(r.id);
      if(quotingMessage?.id===b.dataset.id)quotingMessage=null;
      if(editingMessageId===b.dataset.id){editingMessageId=null;editingMessageDraft='';}
      render(false);notify('消息已永久删除，并清理直接关联的记忆和引用');return;
    }
    if (act === 'retractmsg') {
      if (!r || !b.dataset.id) return;
      if((b.dataset.scope||'chat')==='chat'&&!getActiveMessages(r.chats).some(m=>m.id===b.dataset.id&&m.speaker==='me')){notify('只能撤回自己发送的消息');return;}
      const scope = (b.dataset.scope as RevisionScope) || 'chat';
      const previous=structuredClone(r);
      if(scope==='intermission'&&(view!=='intermission'||!r.play?.paused))return;
      const res = retractOwnChatMessage(r, scope, b.dataset.id, now());
      if (!res.ok) {
        notify(res.reason || '撤回失败');
        return;
      }
      if(scope==='chat')revisePhoneSchedule(r,false,b.dataset.id,previous.pendingReplies);
      if(scope==='intermission')reviseBackstageQueue(r.play!,b.dataset.id);
      if(!saveLogged('revision',`撤回 ${scope} 消息`,{targetMessageId:b.dataset.id,revisionId:res.revision?.id})){
        restoreFields(r,previous);
        return;
      }
      if(scope==='chat'){activeChatRequests.get(r.id)?.abort();chatTyping.delete(r.id);}
      if (quotingMessage?.id === b.dataset.id) quotingMessage = null;
      if (editingMessageId === b.dataset.id) editingMessageId = null;
      render(false);
      notify('消息已撤回，已从正式上下文与记忆中移除');
      return;
    }
    if (act === 'regenmsg') {
      if (!r || !b.dataset.id) return;
      const scope = (b.dataset.scope as RevisionScope) || 'chat';
      regenerateMessageReply(scope, b.dataset.id);
      return;
    }
    if (act === 'intermission') {
      if (!r?.play) {
        notify('只有正在进行的戏剧才有幕间');
        return;
      }
      ensureIntermission(r.play);
      const previous=r.play.paused;
      r.play.paused = true;
      if(!saveLogged('intermission','用户主动暂停演出',{source:r.play.id})){r.play.paused=previous;return;}
      if(novelTasks.cancel(r.id,'play'))busy=false;
      go('intermission',undefined,false);
      return;
    }
    if (act === 'resumeplay') {
      if (!r?.play) return;
      const previous=r.play.paused;
      r.play.paused = false;
      if(!saveLogged('intermission','返回戏内演出',{source:r.play.id})){r.play.paused=previous;return;}
      intermissionOperations.get(r.play)?.abort();
      go('novel','play',false);
      return;
    }
    if (act === 'rollbackplay') {
      rollBackPlay();
      return;
    }
    if(act==='openconversation'){
      if(r&&r.id===b.dataset.roleId){if(r.scene&&r.scene.endedAt===undefined)go('novel','scene');else go('chat');}return;
    }
    if(act==='edit-meeting-place'){
      if(r&&r.id===b.dataset.roleId&&r.scene?.id===b.dataset.sceneId)editMeetingPlace();return;
    }
    if(act==='reply-thought'){
      if(view!=='chat'||!r||b.dataset.roleId!==r.id||!b.isConnected)return;
      const message=phoneMessagesAt(r,now()).find(m=>m.id===b.dataset.id&&m.speaker==='char');
      if(!message)return;
      const thoughts=replyThoughtGroup(r,message,now()),dialog=document.createElement('dialog');
      dialog.className='preset-dialog reply-thought-dialog';dialog.setAttribute('aria-labelledby','reply-thought-title');
      dialog.innerHTML=`<form method="dialog" class="preset-dialog-body"><div class="row between"><h2 id="reply-thought-title">${esc(r.name)}的心声</h2><button class="btn small ghost" aria-label="关闭心声">关闭</button></div>
        <div class="reply-thought-list">${thoughts.length?thoughts.map(thought=>`<p class="reply-thought-item reply-thought-text">${esc(thought.text)}</p>`).join(''):'<p>这一轮回复没有保存心声。</p>'}</div></form>`;
      dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
      dialog.addEventListener('close',()=>{dialog.remove();if(b.isConnected)b.focus({preventScroll:true});},{once:true});
      document.body.append(dialog);dialog.showModal();
      return;
    }
    if(act==='monitor-detail'){
      if(view==='monitor'&&b.isConnected&&b.dataset.roleId===r?.id&&b.dataset.id)openMonitorDetail(b.dataset.id);return;
    }
    if(act==='viewmeeting'){
      if(view==='chat'&&b.isConnected&&b.dataset.roleId===r?.id&&r?.meetings?.some(p=>p.id===b.dataset.id&&p.endedAt!==undefined)){detailId=b.dataset.id!;go('meetingdetail');}return;
    }
    if(act==='logtoday'){systemLogDate=toLocalDateKey(now());refreshSystemLogs(true);return;}
    if(act==='refresh-model-logs'){void modelDiagnostics.reload().then(()=>refreshSystemLogs(true));return;}
    if(act==='toggle-model-logs'){modelDiagnostics.toggle();refreshSystemLogs(true);return;}
    if(act==='log-layout'){systemLogLayout=b.dataset.layout==='detail'?'detail':'usage';refreshSystemLogs(true);return;}
    if(act==='show-request-log'){systemLogLayout='detail';systemLogDetail=b.dataset.id||'';refreshSystemLogs(true);return;}
    if(act==='copy-request-log'){
      const row=modelDiagnostics.rows().find(item=>item.id===b.dataset.id);if(!row)return;
      const value=JSON.stringify(row,null,2);
      void (async()=>{try{await navigator.clipboard.writeText(value);notify('诊断日志 JSON 已复制');}
        catch{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([value],{type:'application/json'}));a.href=url;a.download='Elsewhere_Log_'+row.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);notify('剪贴板不可用，已下载诊断 JSON');}})();return;
    }
    if (act === 'resume') {
      if (ongoing(r)) go(r?.play?.paused?'intermission':'novel',r?.play?'play':'scene');
      return;
    }
    if (act === 'meet') {
      meet();
      return;
    }
    if (act === 'endnovel') {
      if (busy&&(!r||!novelTasks.has(r.id))) {
        notify('请先完成当前回复，再结束场景');
        return;
      }
      endNovel();
      return;
    }
    if (act === 'viewplay') {
      detailId = b.dataset.id || '';
      go('playdetail');
      return;
    }
    if (act === 'exportlogs') {
      const payload = JSON.stringify(diagnosticLogRows(), null, 2);
      const a = document.createElement('a');
      const url = URL.createObjectURL(
        new Blob([payload], { type: 'application/json' })
      );
      a.href = url;
      a.download = 'elsewhere-system-log.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return;
    }
    if (act === 'clearlogs') {
      const previous=data.logs;
      data.logs = [];
      if(!save()){data.logs=previous;return;}
      void modelDiagnostics.clear().then(ok=>{if(!ok)notify('部分日志未能从本机移除。');refreshSystemLogs(true);});
      refreshSystemLogs(true);
      return;
    }
    if (act === 'clearframe') {
      if (!r) return;
      const previous={frameId:r.frameId,frameData:r.frameData,frameMediaId:r.frameMediaId};
      r.frameId = 'none';
      r.frameData = '';
      r.frameMediaId = '';
      if(!save()){Object.assign(r,previous);return;}
      render(false);
      notify('已移除当前角色头像框');
      return;
    }
    if (act === 'monitordate') {
      const targetDate = b.dataset.date || '';
      monitorDateKey = resolveSafeMonitorDateKey(targetDate,now(),activeWorldZone());
      const parts = parseDateKeyParts(monitorDateKey);
      if (parts) {
        footprintCalYear = parts.year;
        footprintCalMonth = parts.month;
      }
      showFootprintCalendar = false;
      render(false);
      if(monitorDateKey===roleDate(now()))pumpRoleLife();
      return;
    }
    if (act === 'togglefootprintcal') {
      showFootprintCalendar = !showFootprintCalendar;
      if (showFootprintCalendar) {
        const parts = parseDateKeyParts(monitorDateKey);
        if (parts) {
          footprintCalYear = parts.year;
          footprintCalMonth = parts.month;
        }
      }
      render(false);
      return;
    }
    if (act === 'footprintcalmonth') {
      const delta = Number(b.dataset.delta) || 0;
      const d = new Date(footprintCalYear, footprintCalMonth - 1 + delta, 1);
      footprintCalYear = d.getFullYear();
      footprintCalMonth = d.getMonth() + 1;
      render(false);
      return;
    }
    if(act==='proactive-mode'){
      const mode=b.dataset.mode;if(mode!=='off'&&mode!=='daily'&&mode!=='active')return;
      const previous=data.settings.proactiveMode;data.settings.proactiveMode=mode;
      if(!save()){data.settings.proactiveMode=previous;return;}
      if(mode==='off')for(const r of data.roles)if(r.proactive?.attempts.some(t=>t.status==='attempted'))activeChatRequests.get(r.id)?.abort();
      render(false);return;
    }
    if(act==='retryautonomouslife'){
      if(r&&b.isConnected&&view==='monitor'&&monitorDateKey===roleDate(now())&&b.dataset.roleId===r.id){
        const retry=b.dataset.retry==='yes';
        pumpRoleLife(r.id,retry);
      }
      return;
    }
    if (act === 'openframemodal') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      openFrameModalInPlace(ownerType);
      return;
    }
    if (act === 'cancelframemodal') {
      if (view === 'roleform') draftRoleFormValues = captureFormValues('role-form');
      if (view === 'userprofile') draftUserFormValues = captureFormValues('user-profile-form');
      closeFrameModalInPlace();
      return;
    }
    if (act === 'applyframemodal') {
      const ownerType = frameModalOwner;
      if (!ownerType || !modalFrameDraft) {
        closeFrameModalInPlace();
        return;
      }
      if (ownerType === 'role') draftRoleFormValues = captureFormValues('role-form');
      else draftUserFormValues = captureFormValues('user-profile-form');
      const existing=Boolean(getModalBaseOwnerAndDisplayName(ownerType).baseOwner);
      if(applyFrameModalInPlace(ownerType)) notify(existing ? '头像框已保存并应用' : '已更新头像框草稿，创建角色后保存');
      return;
    }
    if (act === 'toggleframeadjust') {
      const ownerType = frameModalOwner || 'role';
      const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        baseOwner as RoleData | null
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      frameModalAdjustOpen = !frameModalAdjustOpen;
      patchFrameModalAdjustDrawerInPlace(ownerType);
      return;
    }
    if (act === 'resetframeadjust') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : r
      );
      staged.frameScale = DEFAULT_FRAME_SCALE;
      staged.frameX = 0;
      staged.frameY = 0;
      staged.frameLayoutVersion = 2;
      patchFrameModalAdjustDrawerInPlace(ownerType);
      patchFrameModalSelectionInPlace(ownerType);
      notify('已恢复默认缩放与位置');
      return;
    }
    if (act === 'framesourcetab') {
      const ownerType = frameModalOwner || 'role';
      const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        baseOwner as RoleData | null
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      frameGallerySourceTab = b.dataset.tab === 'custom' ? 'custom' : 'preset';
      patchFrameModalBodyAndTabsInPlace(ownerType);
      return;
    }
    if (act === 'framepage') {
      const ownerType = frameModalOwner || 'role';
      const { baseOwner } = getModalBaseOwnerAndDisplayName(ownerType);
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        baseOwner as RoleData | null
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      const delta = Number(b.dataset.delta) || 0;
      frameGalleryPage = Math.max(0, frameGalleryPage + delta);
      patchFrameModalPresetGridInPlace(ownerType);
      return;
    }
    if (act === 'applyframedraftadjust') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : r
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      patchFrameModalSelectionInPlace(ownerType);
      notify('已更新弹窗内头像框位置预览');
      return;
    }
    if (act === 'selectpresetframe') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : r
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      const frameId = b.dataset.frameId || 'none';
      const presetItem = PRESET_AVATAR_FRAMES.find((x) => x.id === frameId);
      if(frameId !== 'none' && !presetItem) return;
      selectModalFrame(staged, {frameId,frameData:presetItem?.url||'',frameMediaId:''});
      patchFrameModalSelectionInPlace(ownerType);
      return;
    }
    if (act === 'selectcustomframe') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : r
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      const customId = b.dataset.customId || '';
      const cf = (data.customFrames || []).find((x) => x.id === customId);
      if (!cf) return;
      selectModalFrame(staged, {frameId:cf.id,frameMediaId:cf.mediaId||'',frameData:cf.sourceUrl||cf.dataUrl||''});
      patchFrameModalSelectionInPlace(ownerType);
      return;
    }
    if (act === 'confirmterminalframeupload') {
      if (!stagedTerminalFrameBlob) return;
      const blobToSave = stagedTerminalFrameBlob,world=data;
      const nameInput = document.getElementById(
        'terminal-staged-frame-name'
      ) as HTMLInputElement | null;
      const cleanName =
        (nameInput?.value || stagedTerminalFrameName || '自定义头像框')
          .trim()
          .slice(0, 36) || '自定义头像框';
      void (async () => {
        try {
          const mediaId = makeUid('frm_u');
          await mediaPut(mediaId, blobToSave);
          if(data!==world||stagedTerminalFrameBlob!==blobToSave)return;
          const customId = makeUid('cf');
          const previous=data.customFrames;
          data.customFrames=[{
            id: customId,
            name: cleanName,
            mediaId,
            createdAt: now(),
          },...(previous||[])];
          if(!saveLogged('ui',`终端入库自定义头像框素材：${cleanName}`)){
            data.customFrames=previous;
            return;
          }
          resetStagedTerminalFrame();
          render(false);
          notify(`已将「${cleanName}」加入头像框图库，可在人物编辑页选用`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          notify('入库自定义头像框失败：' + msg);
        }
      })();
      return;
    }
    if (act === 'cancelterminalframeupload') {
      resetStagedTerminalFrame();
      render(false);
      notify('已取消上传，未写入头像框图库');
      return;
    }
    if (act === 'deletecustomframe') {
      const customId = b.dataset.customId || '';
      const list = data.customFrames || [];
      const idx = list.findIndex((x) => x.id === customId);
      if (idx < 0) return;
      const removed=list[idx];
      const sharesMedia=list.some(item=>item!==removed&&item.mediaId&&item.mediaId===removed.mediaId);
      const sharesData=list.some(item=>item!==removed&&item.dataUrl&&item.dataUrl===removed.dataUrl);
      const usesAsset=(owner:AvatarFrameFields)=>owner.frameId===removed.id || Boolean(!sharesMedia&&removed.mediaId&&owner.frameMediaId===removed.mediaId) || Boolean(!sharesData&&removed.dataUrl&&owner.frameData===removed.dataUrl);
      if(data.portfolio?.inactive.some(({world})=>[world.user,...world.roles].some(usesAsset))){
        notify('此素材仍在另一个身份中使用。请先到该身份解除使用，再删除图库素材。');return;
      }
      const affected=[data.user,...data.roles,draftUserFrame,draftRoleFrame,modalFrameDraft].filter((owner):owner is RoleData|UserProfileData|StagedFrameState=>Boolean(owner)&&usesAsset(owner!));
      const snapshots=affected.map(owner=>({owner,frameId:owner.frameId,frameMediaId:owner.frameMediaId,frameData:owner.frameData}));
      list.splice(idx,1);
      for(const owner of affected) Object.assign(owner,{frameId:'none',frameMediaId:'',frameData:''});
      if(!save()){
        list.splice(idx,0,removed);
        for(const {owner,...fields}of snapshots)Object.assign(owner,fields);
        return;
      }
      for(const [key,choice]of modalFrameChoices)if(usesAsset(choice))modalFrameChoices.delete(key);
      if (frameModalOwner && document.querySelector('[data-testid="avatar-frame-modal"]')) {
        patchFrameModalBodyAndTabsInPlace(frameModalOwner);
      } else {
        render(false);
      }
      notify('已删除该自定义头像框素材');
      return;
    }
    if (act === 'cacheactiveframe') {
      const ownerType = b.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : r
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      const remoteUrl = staged?.frameData || '';
      if (!staged || !/^https:\/\//i.test(remoteUrl)) return;
      const selectionId=staged.frameId,world=data;
      void (async () => {
        try {
          const resp = await fetch(remoteUrl, { mode: 'cors' });
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const blob = await resp.blob();
          const mediaId = makeUid('frm_cache');
          await mediaPut(mediaId, blob);
          if(data!==world)return;
          if (!Array.isArray(data.customFrames)) data.customFrames = [];
          const presetInfo = findPresetFrameByIdOrUrl(
            selectionId || remoteUrl
          );
          const cachedFrame:CustomAvatarFrame={
            id: makeUid('cf'),
            name: presetInfo ? `离线缓存 · ${presetInfo.label}` : '离线缓存头像框',
            mediaId,
            sourceUrl: remoteUrl,
            createdAt: now(),
          };
          data.customFrames.unshift(cachedFrame);
          if(!save()){data.customFrames=data.customFrames.filter(item=>item!==cachedFrame);return;}
          if(frameModalOwner!==ownerType || modalFrameDraft!==staged || staged.frameId!==selectionId || staged.frameData!==remoteUrl){notify('素材已缓存，当前新选择保持不变');return;}
          staged.frameMediaId=mediaId;
          if (frameModalOwner && document.querySelector('[data-testid="avatar-frame-modal"]')) {
            patchFrameModalBodyAndTabsInPlace(ownerType);
          } else {
            render(false);
          }
          notify('已将该头像框缓存至浏览器本地 IndexedDB');
        } catch {
          notify(
            '远程图床未开放跨域读取或当前处于离线状态；将继续以远程链接加载，你也可以在「终端 → 头像框素材管理」上传本地文件'
          );
        }
      })();
      return;
    }
    if (act?.startsWith('hometask')) { homeTasks.handle(act,b); return; }
    if (act === 'resetarchives') {
      void resetArchives();
      return;
    }
    if (act === 'export') {
      exportData();
      return;
    }
    if (act === 'removeuseravatar') {
      draftUserFormValues = captureFormValues('user-profile-form');
      userAvatarUploadVersion++;
      draftUserAvatarBlob = null;
      draftUserAvatarPreviewUrl = '';
      draftUserAvatarRemove = true;
      render(false);
      notify('已标记移除个人头像，保存资料后生效');
      return;
    }
    if (act === 'removeroleavatar') {
      draftRoleFormValues = captureFormValues('role-form');
      roleAvatarUploadVersion++;
      draftRoleAvatarBlob = null;
      draftRoleAvatarPreviewUrl = '';
      draftRoleAvatarRemove = true;
      render(false);
      notify('已标记删除角色头像，保存角色后生效');
      return;
    }
    if (act === 'downloadstandalone') {
      const a = document.createElement('a');
      a.href = './Elsewhere_Phase1_Standalone.html';
      a.download = 'Elsewhere_v1_Phase1_Standalone.html';
      a.click();
      notify('正在下载免 Node.js 独立离线版 HTML');
      return;
    }
  });

  appRoot.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target as HTMLFormElement;
    const fd = new FormData(f);
    if(view==='rolearchive'&&['archive-card-form','archive-search-form'].includes(f.id)){handleArchiveForm(f,fd);return;}
    if(view==='worldtools'){
      if(f.id==='world-rule-form'||f.id==='world-memory-form'){
        if(commitWorldTools({op:'save',kind:f.id==='world-rule-form'?'rules':'templates',id:f.dataset.id||undefined,title:String(fd.get('title')||''),text:String(fd.get('text')||'')})){
          worldEditing=undefined;render(false);
        }
        return;
      }
      if(f.hasAttribute('data-world-inject')){
        const roleIds=fd.getAll('roleIds').map(String);
        if(!roleIds.length)return notify('先选择要注入的角色');
        if(!window.confirm('选中的角色会在下次正常回复时收到；注入后不能撤回。继续吗？'))return;
        if(commitWorldTools({op:'inject',id:f.dataset.id||'',roleIds,at:now()}))render(false);
        return;
      }
      if(f.id==='world-story-form'&&worldTab==='story'&&storyView().stage==='create'){
        if(!checkWriteAccess())return;
        const next:StoryView={stage:'create',name:String(fd.get('name')||''),roleId:String(fd.get('roleId')||''),premise:String(fd.get('premise')||'')};
        try{
          const branch=createBranch(data,next.roleId||'',next.name||'',next.premise||'',now(),uid());
          if(saveStoryBranches(data,[...branches(data),branch]))showStory({stage:'list'});
        }catch(error){showStory({...next,error:(error as Error).message});}
        return;
      }
      if(f.id==='world-story-turn-form'&&worldTab==='story'){void requestWorldStory(f.dataset.id||'',String(fd.get('continuation')||''));return;}
    }
    if(f.id==='role-freeze-form'){
      const r=role();if(!r||!checkWriteAccess())return;
      const before=structuredClone(r.freeze),at=Date.parse(String(fd.get('start')||''));
      if(!scheduleFreeze(r,uid(),at,fd.get('farewell')==='on',now()))return notify('请选择未来的整分钟时间');
      if(!save())r.freeze=before;else render(false);return;
    }
    const owner=role();if(owner&&roleFrozen(owner)&&['message-form','novel-form','intermission-form'].includes(f.id))return notify('角色休眠中，请先解除冻结');

    if (f.id === 'inline-edit-form') {
      const r = role();
      const msgId = f.dataset.id || editingMessageId;
      const scope = (f.dataset.scope as RevisionScope) || editingMessageScope;
      if (!r || !msgId) return;
      const previous=structuredClone(r);
      let newText = String(fd.get('editText') || '').trim();
      if(scope==='chat'&&r.chats.some(m=>m.id===msgId&&phoneLocationLabel(m))){
        newText=formatChatLocation(newText);
        if(!newText)return notify('请输入有效的地点名称');
      }
      if(scope==='intermission'&&(view!=='intermission'||!r.play?.paused))return;
      const res = editMessage(r, scope, msgId, newText, now());
      if (!res.ok) {
        notify(res.reason || '修改失败');
        return;
      }
      if(scope==='chat'){syncRoleMemory(r,now());revisePhoneSchedule(r,false,msgId,previous.pendingReplies);}
      if(scope==='intermission')reviseBackstageQueue(r.play!,msgId);
      if(!saveLogged('revision', `编辑 ${scope} 消息`, {
        targetMessageId: msgId,
        revisionId: res.revision?.id,
      })){
        restoreFields(r,previous);
        return;
      }
      if(scope==='chat'){activeChatRequests.get(r.id)?.abort();chatTyping.delete(r.id);}
      editingMessageId = null;
      editingMessageDraft = '';
      render(false);
      notify('消息已修改，旧版本已归档并从正式上下文移除');
      return;
    }

    if (f.id === 'packet-form') {
      const amount = Math.round(Number(fd.get('amount')) * 100) / 100;
      const wish = String(fd.get('wish') || '收下这份心意')
        .trim()
        .slice(0, 100);
      if (!Number.isFinite(amount) || amount < 0.01 || amount > 200) {
        notify('请输入 0.01 至 200 的虚拟金额');
        return;
      }
      sendRichMessage({ kind: 'packet', amount, wish });
      return;
    }

    if(f.id==='portfolio-create-form'){
      try{activatePortfolio(makePortfolioEntry(portfolioFormFields(fd)));}
      catch(error){notify(error instanceof Error?error.message:'无法创建身份。');}
      return;
    }

    if (f.id === 'user-profile-form') {
      if(profileSaves.has(f)||portfolioSwitching)return;
      let playerIdentity:UserProfileData['playerIdentity'];
      try{playerIdentity=playerIdentityFromForm(portfolioFormFields(fd));}
      catch(error){notify(error instanceof Error?error.message:'身份资料无效。');return;}
      const world=data,version=userAvatarUploadVersion;
      let avatarId=draftUserAvatarRemove?'':undefined;
      if(draftUserAvatarBlob){
        try{avatarId=await stageFormAvatar(f,draftUserAvatarBlob);}
        catch{notify('个人头像暂存失败，资料未修改。');return;}
        if(data!==world||version!==userAvatarUploadVersion||!f.isConnected||portfolioSwitching)return;
      }
      const previous=data.user;
      data.user={...previous,playerIdentity};
      if(avatarId!==undefined){data.user.avatarMediaId=avatarId;data.user.avatarCrop=avatarId?draftUserAvatarCrop:undefined;}
      for (const k of [
        'name',
        'pronouns',
        'background',
        'notes',
      ] as const) {
        data.user[k] = String(fd.get(k) || '')
          .trim()
          .slice(0, 10000);
      }
      if (draftUserFrame) {
        const wrap = document.getElementById('frame-adjust-user');
        if (wrap) {
          const sizeEl = wrap.querySelector<HTMLInputElement>('[name="size"]');
          const xEl = wrap.querySelector<HTMLInputElement>('[name="x"]');
          const yEl = wrap.querySelector<HTMLInputElement>('[name="y"]');
          if (sizeEl) draftUserFrame.frameScale = Math.max(0.5, Math.min(3, Number(sizeEl.value) || 1.25));
          if (xEl) draftUserFrame.frameX = Math.max(-80, Math.min(80, Number(xEl.value) || 0));
          if (yEl) draftUserFrame.frameY = Math.max(-80, Math.min(80, Number(yEl.value) || 0));
        }
        data.user.frameId = draftUserFrame.frameId;
        data.user.frameMediaId = draftUserFrame.frameMediaId;
        data.user.frameData = draftUserFrame.frameData;
        data.user.frameScale = draftUserFrame.frameScale;
        data.user.frameX = draftUserFrame.frameX;
        data.user.frameY = draftUserFrame.frameY;
        data.user.frameLayoutVersion = draftUserFrame.frameLayoutVersion;
      }
      if(!saveLogged('identity','更新用户全局资料与头像框')){data.user=previous;return;}
      resetUserAvatarDraft();
      go('landing',undefined,false);
      notify('我的资料与头像框已保存');
      return;
    }

    if (f.id === 'role-form') {
      const name=String(fd.get('name')||'').trim();
      if(profileSaves.has(f)||!checkWriteAccess())return;
      const world=data,version=roleAvatarUploadVersion,isNew=formMode!=='edit';
      let r=isNew?undefined:data.roles.find(x=>x.id===editingRoleId);
      if(!isNew&&!r)return;
      const isCanon=isNew&&fd.get('isCanon')==='yes';
      const canon=isCanon?normalizeCanonInput({name,work:fd.get('canonWork'),era:fd.get('canonEra')}):null;
      const showProblem=(tab:number,message:string,id?:string)=>{
        if(isNew){draftRoleFormValues=captureFormValues('role-form');roleWizardTab=tab;render(false);if(id)document.getElementById(id)?.focus();}
        notify(message);
      };
      if(!name||name.length>60){showProblem(0,'请填写 60 字以内的角色名字。','role-name');return;}
      if(isCanon&&!canon){showProblem(0,'请填写原作和原作时间线。','role-new-canonWork');return;}
      const memoryDraft=String(fd.get('authoredMemories')||'');
      const memoryDraftLines=[...new Set(memoryDraft.split(/\r?\n/).map(line=>line.trim()).filter(Boolean))];
      if(!isNew&&(memoryDraftLines.length>AUTHORED_MEMORY_LIMIT||memoryDraftLines.some(line=>line.length>AUTHORED_MEMORY_LINE_LIMIT))){notify(`记忆库最多 ${AUTHORED_MEMORY_LIMIT} 条，每条 ${AUTHORED_MEMORY_LINE_LIMIT} 字；资料未保存。`);return;}
      let activation:RoleActivation|undefined;
      const historyVersion=roleHistoryVersion,signature=JSON.stringify(captureFormValues('role-form'));
      if(isNew){
        if(roleHistoryLoading||roleHistoryChoice<0&&(roleHistoryPairs.length||roleHistoryStatus)){showProblem(1,roleHistoryLoading?'正在读取文件，请稍等。':'请选择要导入的对话，或移除导入。');return;}
        let lines;
        try{lines=historySourceLines(String(fd.get('roleHistory')||''),roleHistoryPairs[roleHistoryChoice]?.lines||[]);}
        catch(error){showProblem(1,(error as Error).message);return;}
        const relationship=fd.get('relationshipStart'),route=openingRoute(relationship,fd.get('openingRoute'));
        if(!route){showProblem(2,'请选择你们是否认识，以及初次互动的方式。','role-relationship');return;}
        activation={route,relationship:relationship==='known'?'known':'stranger',opening:String(fd.get('firstMeetingOpening')||'').slice(0,FIRST_MEETING_OPENING_LIMIT),lines,state:'waiting'};
      }
      let avatarId=draftRoleAvatarRemove?'':undefined;
      if(draftRoleAvatarBlob){
        try{avatarId=await stageFormAvatar(f,draftRoleAvatarBlob);}
        catch{notify('角色头像暂存失败，资料未修改。');return;}
        if(data!==world||version!==roleAvatarUploadVersion||!f.isConnected||r&&!world.roles.includes(r)||isNew&&(historyVersion!==roleHistoryVersion||signature!==JSON.stringify(captureFormValues('role-form'))))return;
      }
      const rolesBefore=data.roles,selectedBefore=data.selected,roleBefore=r?{...r}:undefined;
      if (!r) {
        r = createRole(
          name,
          '',
          String(fd.get('job') || ''),
          String(fd.get('traits') || ''),
          String(fd.get('place') || ''), now()
        );
        r.relationship = '';
        data.roles=[...rolesBefore,r];
      }
      for (const k of [
        'name',
        'job',
        'traits',
        'place',
        'profile',
        'relationship',
        'canonNotes',
      ] as const) {
        r[k] = String(fd.get(k) || '')
          .trim()
          .slice(0, 20000);
      }
      if(activation){
        r.activation=activation;
        r.chats=[];r.lifeAt=now();
        r.relationship=activation.relationship==='known'?'你们已经认识，具体关系以有依据的正式记忆为准。':'当前双方互不认识，不擅自补写共同经历或既定亲密关系。';
        if(canon){r.canonIdentity={...canon,source:'manual'};r.job='';r.traits='';r.place='';}
        else r.profile=[['年龄',fd.get('age')],['外貌',fd.get('appearance')]].flatMap(([label,value])=>String(value||'').trim()?[label+'：'+String(value).trim().slice(0,1000)]:[]).join('\n');
      }else if(fd.has('authoredMemories'))r.authoredMemories=authoredMemoryEntries(memoryDraft);
      if(avatarId!==undefined){r.avatarMediaId=avatarId;r.avatarCrop=avatarId?draftRoleAvatarCrop:undefined;}
      if (draftRoleFrame) {
        const wrap = document.getElementById('frame-adjust-role');
        if (wrap) {
          const sizeEl = wrap.querySelector<HTMLInputElement>('[name="size"]');
          const xEl = wrap.querySelector<HTMLInputElement>('[name="x"]');
          const yEl = wrap.querySelector<HTMLInputElement>('[name="y"]');
          if (sizeEl) draftRoleFrame.frameScale = Math.max(0.5, Math.min(3, Number(sizeEl.value) || 1.25));
          if (xEl) draftRoleFrame.frameX = Math.max(-80, Math.min(80, Number(xEl.value) || 0));
          if (yEl) draftRoleFrame.frameY = Math.max(-80, Math.min(80, Number(yEl.value) || 0));
        }
        r.frameId = draftRoleFrame.frameId;
        r.frameMediaId = draftRoleFrame.frameMediaId;
        r.frameData = draftRoleFrame.frameData;
        r.frameScale = draftRoleFrame.frameScale;
        r.frameX = draftRoleFrame.frameX;
        r.frameY = draftRoleFrame.frameY;
        r.frameLayoutVersion = draftRoleFrame.frameLayoutVersion;
      }
      if(!isNew)data.selected=r.id;
      if(!saveLogged('role',`${isNew?'创建':'编辑'}角色：${r.name}`)){
        if(roleBefore)restoreFields(r,roleBefore);
        data.roles=rolesBefore;
        data.selected=selectedBefore;
        return;
      }
      resetRoleAvatarDraft();
      go(isNew?'landing':roleFormReturnView,undefined,false);
      notify(isNew?`已创建角色 ${r.name}。首次打开角色手机后才会激活。`:'角色资料与头像框修改已保存');
      return;
    }

    if (f.id === 'delete-role-form') {
      const target = data.roles.find((x) => x.id === deleteRoleId);
      if (!target) return;
      if (String(fd.get('confirmName') || '').trim() !== target.name) {
        notify('名字不匹配，未删除角色');
        return;
      }
      const previous={focus:data.focus,roles:data.roles,logs:data.logs,selected:data.selected};
      ensureFocusData();
      if (data.focus?.active) {
        data.focus.active={...data.focus.active};
        data.focus.active.participantRoleIds = (
          data.focus.active.participantRoleIds || []
        ).filter((id) => id !== target.id);
        data.focus.active.invitedRoleIds = (
          data.focus.active.invitedRoleIds || []
        ).filter((id) => id !== target.id);
        data.focus.active.participants = (
          data.focus.active.participants || []
        ).filter((p) => p.roleId !== target.id);
        if (data.focus.active.ownerId === target.id) {
          data.focus.active.ownerId =
            data.focus.active.participantRoleIds[0] || null;
        }
      }
      if (Array.isArray(data.focus?.draftInvitedRoleIds)) {
        data.focus!.draftInvitedRoleIds = data.focus!.draftInvitedRoleIds.filter(
          (id) => id !== target.id
        );
      }
      data.roles = data.roles.filter((x) => x.id !== target.id);
      data.logs = (data.logs || []).filter((x) => x.roleId !== target.id);
      data.selected = null;
      if(!saveLogged('role',`已删除角色及其存档：${target.name}`)){Object.assign(data,previous);return;}
      if(novelTasks.cancel(target.id))busy=false;
      if(target.play)intermissionOperations.get(target.play)?.abort();
      clearRoleDrafts(target);
      editingRoleId = null;
      deleteRoleId = null;
      go('landing',undefined,false);
      notify('已删除角色');
      return;
    }

    if (f.id==='message-form'||f.id==='novel-form'||f.id==='intermission-form') {
      const draft=currentDraft(f);
      if(!draft||isComposing||draft.mode!=='chat'&&busy)return;
      const text=draft.input.value;
      if(!text.trim())return;
      captureDrafts(draft.input);
      if(!checkWriteAccess())return;
      if(draft.mode==='intermission')submitIntermission(draft,text);
      else void submitText(draft,text);
      return;
    }

    if (f.id === 'intermission-settings-form') {
      const p = role()?.play;
      if (!p || !p.paused) return;
      const previous={...p,intermissionMessages:p.intermissionMessages?.slice()};
      ensureIntermission(p);
      for (const field of ['world', 'user', 'char'] as const) {
        p[field] = String(fd.get(field) || '')
          .trim()
          .slice(0, 20000);
      }
      p.intermissionMessages!.push({
        id: uid(),
        speaker: 'note',
        text: '已在幕间更新戏剧设定；之后的演出以新设定继续。',
        at: now(),
        status: 'active',
      });
      if(!saveLogged('intermission','幕间修改剧本设定',{source:p.id})){restoreFields(p,previous);return;}
      render();
      notify('设定已保存，返回演出后生效');
      return;
    }

    if (f.id === 'diary-form') {
      const r = role();
      const text = String(fd.get('text') || '').trim();
      if (!r || !text) return;
      const diaryCount=r.diaries.length,eventCount=r.events.length;
      createUserDiary(r,text,now());
      if(!saveLogged('diary','保存了一篇私人日记（默认未向角色公开）')){
        r.diaries.length=diaryCount;
        r.events.length=eventCount;
        return;
      }
      f.reset();
      render();
      notify('私人日记已保存');
      return;
    }

    if (f.id === 'play-start') {
      const r = role();
      if (!r) return;
      if (r.play) {
        notify('请先完成当前戏剧；不会覆盖未落幕的演出');
        return;
      }
      const previous=r.play;
      r.play = {
        id: uid(),
        title: String(fd.get('title') || '无题'),
        world: String(fd.get('world') || ''),
        user: String(fd.get('user') || ''),
        char: String(fd.get('char') || ''),
        startedAt: now(),
        messages: [
          {
            id: uid(),
            speaker: 'note',
            text: `${String(fd.get('world') || '故事开始了。')}\n\n帷幕升起。`,
            at: now(),
            status: 'active',
          },
        ],
      };
      if(!save()){r.play=previous;return;}
      go('novel','play',false);
      return;
    }

    if (f.dataset.frameAdjustOwner || f.id === 'frame-adjust') {
      const ownerType = f.dataset.frameAdjustOwner === 'user' ? 'user' : 'role';
      const targetOwner = ownerType === 'user' ? data.user : role();
      if (!targetOwner) return;
      const previous={frameScale:targetOwner.frameScale,frameX:targetOwner.frameX,frameY:targetOwner.frameY};
      targetOwner.frameScale = Math.max(
        0.5,
        Math.min(3, Number(fd.get('size')) || 1.25)
      );
      targetOwner.frameX = Math.max(-80, Math.min(80, Number(fd.get('x')) || 0));
      targetOwner.frameY = Math.max(-80, Math.min(80, Number(fd.get('y')) || 0));
      if(!save()){Object.assign(targetOwner,previous);return;}
      render(false);
      notify('头像框尺寸与偏移位置已保存');
      return;
    }

    if (f.id === 'profile-form') {
      const r = role();
      if (!r) return;
      const previous={profile:r.profile,traits:r.traits,relationship:r.relationship,notes:r.notes,userAlias:r.userAlias};
      r.profile = String(fd.get('profile') || '');
      r.traits = String(fd.get('traits') || '');
      r.relationship = String(fd.get('relationship') || '');
      r.notes = String(fd.get('notes') || '');
      r.userAlias = String(fd.get('userAlias') || '').trim();
      if(!save()){Object.assign(r,previous);return;}
      render(false);
      notify('人设已保存');
      return;
    }
  });

  appRoot.addEventListener('change', async (e) => {
    const el = e.target as HTMLInputElement;
    if(el.hasAttribute('data-player-identity-kind')){
      if(el instanceof HTMLSelectElement)syncPlayerFormFields(el);
      return;
    }
    if(el.matches('[data-log-date]')){systemLogDate=el.value==='all'?null:el.value;systemLogDetail='';refreshSystemLogs(true);return;}
    if(el.matches('[data-log-mode]')){systemLogMode=el.value;systemLogDetail='';refreshSystemLogs(true);return;}
    if (el.id === 'focus-minutes-slider') {
      ensureFocusData();
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      data.focus!.workMinutes = clampFocusMinutes(Number(el.value) || FOCUS_DEFAULT_MINUTES, true);
      save();
      render(false);
      return;
    }
    if (el.id === 'focus-history-date-input') {
      const taskInputEl = document.getElementById('focus-task-input') as HTMLInputElement | null;
      if (taskInputEl) focusTaskInputDraft = taskInputEl.value;
      if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) {
        focusHistoryDateKey = el.value;
        render(false);
      }
      return;
    }
    if (el.id === 'user-avatar-input' && el.files?.[0]) {
      const f = el.files[0];
      if (f.size > 8 * 1024 * 1024 || !f.type.startsWith('image/')) {
        notify('请选择 8MB 以内的图片文件（PNG / JPG / WebP / GIF）');
        return;
      }
      const version=++userAvatarUploadVersion;
      let preview:string;
      try{preview=await makeAvatarPreview(f);}catch{notify('图片无法解码，请选择有效的头像图片');return;}
      if(version!==userAvatarUploadVersion||view!=='userprofile'){avatarPreviewURLs.set(preview,false);clearMediaURLs();return;}
      let crop:AvatarCrop|null=null;
      try{crop=await openAvatarCrop(preview);}catch{notify('头像裁切预览未能打开');}
      if(!crop||version!==userAvatarUploadVersion||view!=='userprofile'){avatarPreviewURLs.set(preview,false);clearMediaURLs();el.value='';return;}
      draftUserAvatarCrop=crop;
      draftUserFormValues = captureFormValues('user-profile-form');
      draftUserAvatarBlob = f;
      draftUserAvatarPreviewUrl = preview;
      avatarPreviewURLs.set(preview,false);
      draftUserAvatarRemove = false;
      render(false);
      notify('已预览新个人头像，点击「保存我的资料」后生效');
      return;
    }
    if(view==='roleform'&&formMode==='new'&&el.id==='role-canon-toggle'){
      const show=el.checked;
      document.getElementById('role-canon-fields')!.hidden=!show;
      document.getElementById('role-original-fields')!.hidden=show;
      draftRoleFormValues=captureFormValues('role-form');return;
    }
    if(view==='roleform'&&formMode==='new'&&el.id==='role-relationship'){
      document.getElementById('role-first-route')!.hidden=el.value!=='stranger';
      document.getElementById('role-known-hint')!.hidden=el.value!=='known';
      draftRoleFormValues=captureFormValues('role-form');return;
    }
    if(view==='rolearchive'&&el.id==='archive-import-file'){await readArchiveFile(el);return;}
    if(view==='rolearchive'&&el.id==='archive-import-choice'){captureArchiveDraft();archiveImportChoice=Number(el.value);return;}
    if(view==='roleform'&&formMode==='new'&&el.id==='role-history-choice'){
      draftRoleFormValues=captureFormValues('role-form');roleHistoryChoice=Number(el.value);roleHistoryVersion++;render(false);return;
    }
    if(view==='roleform'&&formMode==='new'&&el.id==='role-history-file'){
      const file=el.files?.[0];if(!file)return;
      const revision=++roleHistoryVersion,world=data;
      roleHistoryLoading=true;roleHistoryPairs=[];roleHistoryChoice=-1;roleHistoryStatus='';
      try{
        if(file.size>HISTORY_FILE_LIMIT)throw Error('文件太大，请改用 Parallel 的文字存档。');
        const raw=await file.text();
        if(revision!==roleHistoryVersion||view!=='roleform'||world!==data)return;
        roleHistoryPairs=readHistoryImport(raw);
        if(roleHistoryPairs.length===1)roleHistoryChoice=0;
        else roleHistoryStatus='文件中有多段对话，请挑选一段。';
      }catch(error){if(revision===roleHistoryVersion)roleHistoryStatus=(error as Error).message;}
      finally{if(revision===roleHistoryVersion&&view==='roleform'&&world===data){
        roleHistoryLoading=false;draftRoleFormValues=captureFormValues('role-form');render(false);
      }}
      return;
    }
    if (el.id === 'role-avatar-input' && el.files?.[0]) {
      const f = el.files[0];
      if (f.size > 8 * 1024 * 1024 || !f.type.startsWith('image/')) {
        notify('请选择 8MB 以内的图片文件（PNG / JPG / WebP / GIF）');
        return;
      }
      const version=++roleAvatarUploadVersion;
      const targetRole=editingRoleId;
      let preview:string;
      try{preview=await makeAvatarPreview(f);}catch{notify('图片无法解码，请选择有效的头像图片');return;}
      if(version!==roleAvatarUploadVersion||view!=='roleform'||editingRoleId!==targetRole){avatarPreviewURLs.set(preview,false);clearMediaURLs();return;}
      let crop:AvatarCrop|null=null;
      try{crop=await openAvatarCrop(preview);}catch{notify('头像裁切预览未能打开');}
      if(!crop||version!==roleAvatarUploadVersion||view!=='roleform'||editingRoleId!==targetRole){avatarPreviewURLs.set(preview,false);clearMediaURLs();el.value='';return;}
      draftRoleAvatarCrop=crop;
      draftRoleFormValues = captureFormValues('role-form');
      draftRoleAvatarBlob = f;
      draftRoleAvatarPreviewUrl = preview;
      avatarPreviewURLs.set(preview,false);
      draftRoleAvatarRemove = false;
      render(false);
      notify('已预览新角色头像，点击下方保存按钮后生效');
      return;
    }
    if (el.id === 'terminal-frame-file-input' && el.files?.[0]) {
      const f = el.files[0];
      const allowedTypes = [
        'image/png',
        'image/svg+xml',
        'image/gif',
        'image/webp',
      ];
      if (f.size > 4 * 1024 * 1024 || !allowedTypes.includes(f.type)) {
        notify('请使用 4MB 以内的 PNG / SVG / GIF / WebP 头像框图片');
        return;
      }
      resetStagedTerminalFrame();
      stagedTerminalFrameBlob = f;
      stagedTerminalFramePreviewUrl = URL.createObjectURL(f);
      stagedTerminalFrameName =
        f.name.replace(/\.[^.]+$/, '').slice(0, 32) || '自定义头像框';
      render(false);
      notify('已加载头像框素材预览，请点击「确认加入头像框图库」或「取消上传」');
      return;
    }
    if (
      (el.id === 'frame-file' || el.dataset.frameUploadOwner) &&
      el.files?.[0]
    ) {
      const f = el.files[0];
      const allowedTypes = [
        'image/png',
        'image/svg+xml',
        'image/gif',
        'image/webp',
      ];
      if (f.size > 4 * 1024 * 1024 || !allowedTypes.includes(f.type)) {
        notify('请使用 4MB 以内的 PNG / SVG / GIF / WebP 头像框图片');
        return;
      }
      const ownerType =
        el.dataset.frameUploadOwner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : role()
      );
      syncModalAdjustInputsToStaged(ownerType, staged);
      const selectionId=staged.frameId,world=data;

      void (async () => {
        try {
          const mediaId = makeUid('frm_u');
          await mediaPut(mediaId, f);
          if(data!==world)return;
          const customId = makeUid('cf');
          const cleanName = f.name.replace(/\.[^.]+$/, '').slice(0, 32) || '自定义头像框';
          if (!Array.isArray(data.customFrames)) data.customFrames = [];
          data.customFrames.unshift({
            id: customId,
            name: cleanName,
            mediaId,
            createdAt: now(),
          });
          if(!save()){data.customFrames=data.customFrames.filter(item=>item.id!==customId);return;}
          if(frameModalOwner!==ownerType || modalFrameDraft!==staged || staged.frameId!==selectionId){notify('素材已加入图库，当前新选择保持不变');return;}
          selectModalFrame(staged,{frameId:customId,frameMediaId:mediaId,frameData:''});
          if (frameModalOwner && document.querySelector('[data-testid="avatar-frame-modal"]')) {
            patchFrameModalBodyAndTabsInPlace(ownerType);
          } else {
            render(false);
          }
          notify(`已上传「${cleanName}」并放入当前弹窗预览（点击「应用」确认）`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          notify('上传自定义头像框失败：' + msg);
        }
      })();
      return;
    }
    if(el.id==='photo-upload'){void prepareGalleryPhotos(Array.from(el.files||[]));return;}
    if(el.id==='sticker-pack-files'){
      const root=$('#sticker-pack-labels');if(root)root.innerHTML=Array.from(el.files||[]).slice(0,24).map((file,i)=>'<label class="sticker-label-row"><span>'+String(i+1)+'</span><input class="caption-field" data-sticker-label="'+i+'" maxlength="80" value="'+esc(file.name.replace(/\.[^.]+$/,'').slice(0,80))+'" aria-label="表情名称 '+String(i+1)+'"></label>').join('');
      return;
    }
    if (el.id === 'audio-upload') {
      sendFileAttachment(
        el.files?.[0],
        'voice',
        ($('#voice-caption') as HTMLInputElement | null)?.value || ''
      );
    }
    if (el.id === 'backup-file' || el.id === 'landing-backup-file') {
      const file=el.files?.[0];
      el.value='';
      void importBackup(file);
    }


  });

  appRoot.addEventListener('input', (e) => {
    const el = e.target as HTMLTextAreaElement | HTMLInputElement;
    if(view==='worldtools'&&worldTab==='story'){
      const page=worldStories.get(data);
      if(page?.stage==='thread'&&!page.busy&&el.id==='world-story-next')page.draft=el.value;
      if(page?.stage==='create'){
        if(el.id==='world-story-name')page.name=el.value;
        if(el.id==='world-story-role')page.roleId=el.value;
        if(el.id==='world-story-premise')page.premise=el.value;
      }
    }
    if(view==='roleform'&&formMode==='new'&&el.closest('#role-form'))draftRoleFormValues=captureFormValues('role-form');
    if(el.hasAttribute('data-scoped-draft')){captureDrafts(el);return;}
    if (el.id === 'focus-task-input') {
      focusTaskInputDraft = el.value;
      return;
    }
    if (el.id === 'focus-minutes-slider') {
      ensureFocusData();
      const mins = clampFocusMinutes(Number(el.value) || FOCUS_DEFAULT_MINUTES, true);
      data.focus!.workMinutes = mins;
      const clockEl = document.querySelector<HTMLElement>('[data-testid="focus-planned-clock"]');
      if (clockEl) clockEl.textContent = `${String(mins).padStart(2, '0')}:00`;
      const labelEl = document.querySelector<HTMLElement>('[data-testid="focus-planned-label"]');
      if (labelEl) labelEl.textContent = `${mins} 分钟`;
      const startBtnEl = document.querySelector<HTMLElement>('[data-testid="start-focus-btn"]');
      if (startBtnEl) startBtnEl.textContent = `开始专注 · ${mins} 分钟`;
      return;
    }
    if (el.id === 'terminal-staged-frame-name') {
      stagedTerminalFrameName = el.value;
      return;
    }
    if (el.dataset.frameAdjustInput) {
      const ownerType = el.dataset.owner === 'user' ? 'user' : 'role';
      const staged = getActiveModalOrFormFrameDraft(
        ownerType,
        formMode === 'edit' ? data.roles.find((x) => x.id === editingRoleId) : role()
      );
      const field = el.dataset.frameAdjustInput;
      if (field === 'size') {
        staged.frameScale = Math.max(0.5, Math.min(3, Number(el.value) || 1.25));
      } else if (field === 'x') {
        staged.frameX = Math.max(-80, Math.min(80, Number(el.value) || 0));
      } else if (field === 'y') {
        staged.frameY = Math.max(-80, Math.min(80, Number(el.value) || 0));
      }
      document
        .querySelectorAll<HTMLElement>('.frame-live-preview .avatar-frame')
        .forEach((imgEl) => {
          imgEl.style.cssText = frameStyle(staged);
          const box=imgEl.closest<HTMLElement>('[data-avatar-box]');
          if(box) delete box.dataset.avatarRenderKey;
        });
      return;
    }
    if (el.id === 'frame-search-input') {
      const ownerType = frameModalOwner || 'role';
      frameGallerySearch = el.value;
      frameGalleryPage = 0;
      patchFrameModalPresetGridInPlace(ownerType);
      return;
    }

  });

  appRoot.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement;
    if(e.key==='Escape'){
      const menu=appRoot.querySelector<HTMLDetailsElement>('details.landing-portfolio[open]');
      if(menu){menu.open=false;menu.querySelector<HTMLElement>('summary')?.focus();return;}
    }
    const bubble=target.closest<HTMLElement>('[data-action="openbubbleactions"]');
    if(bubble&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();
      const r=role();if(r&&bubble.dataset.id)openBubbleActionSheet(r,bubble.dataset.id);
      return;
    }
    if(e.key==='Escape'&&appRoot.querySelector('#chat-bubble-action-sheet')){
      closeBubbleActionSheet();return;
    }
    if (
      target.id === 'focus-task-input' &&
      e.key === 'Enter' &&
      !isComposing &&
      !e.isComposing
    ) {
      e.preventDefault();
      const addBtn = document.querySelector<HTMLButtonElement>('[data-testid="focus-add-task-btn"]');
      addBtn?.click();
      return;
    }
    if (
      target.tagName === 'TEXTAREA' &&
      (target.id === 'message-input' ||
        target.id === 'novel-input' ||
        target.id === 'intermission-input') &&
      e.key === 'Enter' &&
      !e.shiftKey &&
      !isComposing &&
      !e.isComposing
    ) {
      e.preventDefault();
      target.closest('form')?.requestSubmit();
    }
  });

  if(saveSession.hasWriter()){
    const interrupted=activeFocus();
    if(interrupted?.studyRoom&&interrupted.status==='running')checkStudyDeparture(Math.min(Date.now(),interrupted.studyRoom.checkpointAt));
    if((activeFocus()?.studyRoom||focusSettlementModalSessionId)&&data.selected)view='focus';
    pumpFreezeDeadlines(false);
    const nav=(performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined)?.type;
    for (const roleItem of data.roles) {
      recoverCalls(roleItem);
      // A fresh writer may be taking over while another tab's provider is still working.
      recoverChatTiming(roleItem,nav!=='back_forward',nav==='reload');
      recoverProactive(roleItem);
      if(!roleItem.activation)syncRoleDiaryTasks(roleItem, data.settings, now(), { resetGenerating: true,zone:activeWorldZone() });
    }
    traceStorage('app-recovery-started',{scenes:data.roles.filter(r=>r.scene).length,tickets:data.roles.reduce((n,r)=>n+r.chats.filter(m=>m.sceneReply).length,0)});
    if(!save()){traceStorage('startup-save-failed');throw Error('startup-storage-unconfirmed');}
    traceStorage('startup-save-confirmed');
    for(const item of data.roles)resumeLocalSceneReplies(item);
    if(canUseRealModel(data.settings))void processDiaryQueue();
  }
  window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY||event.key===null)refreshSaveAccess();});
  window.addEventListener('pagehide',event=>{
    checkStudyDeparture();
    modelPageHidden=true;
    if(livePhone)endPhoneCall(livePhone,'interrupted','页面离开',false);
    modelPageEpoch++;
    // A dispatched diary can still store its existing F05 receipt on BFCache return.
    for(const [request,keepOnBFCache] of activeModelReads){
      if(!event.persisted||!keepOnBFCache)request.cancel();
    }
    captureDrafts();
    voicePageHidden=true;
    suspendVoiceOperations(true);
  });
  window.addEventListener('pageshow',event=>{
    if(portfolioSwitching){window.location.reload();return;}
    modelPageHidden=false;
    for(const request of activeModelReads.keys())request.check();
    if(!event.persisted)return;
    voicePageHidden=false;
    if(view==='chat'&&chatPanel==='voice')render(false);
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)checkStudyDeparture();
    if(document.hidden&&livePhone)endPhoneCall(livePhone,'interrupted','页面进入后台',false);
    if(document.hidden&&(voiceOperation?.phase==='waiting'||voiceOperation?.phase==='recording'))leaveVoicePanel();
    else if(!document.hidden&&!voicePageHidden&&view==='chat'&&chatPanel==='voice')render(false);
    if(document.hidden)captureDrafts();
    if(!document.hidden){
      for(const request of activeModelReads.keys())request.check();
      refreshSaveAccess();if(view==='home')homeTasks.refresh();if(activeFocus()?.studyRoom||focusSettlementModalSessionId)render(false);
    }
  });
  window.addEventListener(SAVE_ACCESS_EVENT,refreshSaveAccess);
  queueMicrotask(()=>{if(saveSession.current()){pumpFreezeDeadlines();pumpChatSchedules();void pumpFreezeFarewell();void pumpRemoteEvents();pumpProactive();pumpLifeExecution();pumpRoleLife();pumpEpisodeArchives();}});

  if (typeof setInterval === 'function') {
    setInterval(() => {
      if(!saveSession.current())return;
      pumpFreezeDeadlines();
      refreshSystemLogs();
      if(livePhone){const c=livePhone.card.callRecord!,clock=livePhone.dialog.querySelector<HTMLElement>('[data-call-clock]');if(clock&&c.connectedAt!==undefined)clock.textContent=callClock((c.endedAt??now())-c.connectedAt);if(!callOwned(livePhone)&&['dialing','connected'].includes(c.status))endPhoneCall(livePhone,'interrupted','连接或存档状态已变化');}
      if(view==='home')homeTasks.refresh();
      pumpChatSchedules();
      void pumpFreezeFarewell();
      void pumpRemoteEvents();
      pumpProactive();
      pumpLifeExecution();
      pumpRoleLife();
      pumpEpisodeArchives();
      let chatDelivered=false;for(const item of data.roles){if(deliverPending(item)&&item.id===data.selected)chatDelivered=true;}
      const sf=activeFocus();
      let studyChanged=false;
      if(sf?.studyRoom&&sf.status==='running'){
        if(document.hidden||view!=='focus')studyChanged=checkStudyDeparture();
        else if(Date.now()-sf.studyRoom.checkpointAt>=15000){const old=sf.studyRoom.checkpointAt;sf.studyRoom.checkpointAt=Date.now();if(!save())sf.studyRoom.checkpointAt=old;}
      }
      studyChanged=syncStudyPresence()||studyChanged;
      void pumpStudyJoin();
      if(!document.hidden&&!modelPageHidden&&!focusSummaryOperation&&!activeFocus()&&canUseRealModel(data.settings)){
        const pending=data.focus?.completed.find(r=>r.studySummaryPending&&r.participantRoleIds?.some(id=>data.roles.some(x=>x.id===id&&!roleFrozen(x))));
        if(pending)void requestAiFocusSummariesForSession(pending.id,false);
      }
      let update = syncFocusMoments() || chatDelivered||studyChanged;
      update = completeFocusIfDue() || update;

      // Midnight (00:00) local calendar date rollover detection
      const currentLocalDay = roleDate(now());
      if (currentLocalDay !== lastObservedLocalDay) {
        if(monitorDateKey===lastObservedLocalDay)monitorDateKey=currentLocalDay;
        lastObservedLocalDay = currentLocalDay;
        for (const roleItem of data.roles) {
          if(!roleItem.activation)syncRoleDiaryTasks(roleItem, data.settings, now(), {
            ensureYesterday: true,zone:activeWorldZone(),
          });
        }
        syslog('diary', `跨日检测 (00:00)：已为各角色排入前一日私人日记生成队列`);
        save();
        if (canUseRealModel(data.settings)) {
          void processDiaryQueue();
        }
        update = true;
      }

      // Always keep visible clocks fresh without re-rendering
      document
        .querySelectorAll<HTMLElement>('.homescreen-time')
        .forEach((el) => {
          const next = hm(Date.now());
          if (el.textContent !== next) el.textContent = next;
        });

      if (
        update &&
        (view === 'chat' ||
          view === 'focus' ||
          view === 'home' ||
          view === 'monitor' ||
          view === 'diary') &&
        !busy
      ) {
        const activeEl = document.activeElement as HTMLElement | null;
        const intermissionTools = document.querySelector<HTMLDetailsElement>(
          'details.intermission-tools'
        );
        const deferFullRender = shouldDeferFullRenderOnTick({
          isComposing,
          activeTagName: activeEl?.tagName || '',
          activeElementId: activeEl?.id || '',
          chatPanelOpen: Boolean(chatPanel),
          editingMessageId,
          intermissionToolsOpen: Boolean(intermissionTools?.open),
        });
        if (deferFullRender || view==='chat') {
          patchDynamicRegionsOnTick();
        } else {
          render();
        }
      } else if (view === 'focus') {
        renderFocusTick();
      }
    }, 850);
  }

  render();
  if(nainMigration.cleaned)notify('奈恩的演示开场已清理，角色资料保留，清档前副本已保存。');
  else if(nainMigration.error)notify(nainMigration.error);
}
