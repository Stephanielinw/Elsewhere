export const NOVEL_SECTION_TYPES=['content','novel_header','status_bar','prologue','角色状态面板','meow_fm','profile','branches'] as const;
export type NovelSectionType=typeof NOVEL_SECTION_TYPES[number];
export interface NovelSection {type:NovelSectionType;text:string}
export interface NovelDocument {
 schema:1;roleId:string;stageId:string;messageId:string;mode:'meeting'|'theatre';revisionCount:number;createdAt:number;presetId:string;presetHash:string;sections:NovelSection[];
}
