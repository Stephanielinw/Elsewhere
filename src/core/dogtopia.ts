import pack from './dogtopia.json';
import {readTextPresetPack,selectTextPreset} from './textPresetExchange';
import {resolvePreset,type ElsewherePreset,type ElsewherePresetLibrary} from './elsewherePreset';

const source=readTextPresetPack(new TextEncoder().encode(JSON.stringify(pack)));
const defaults={
 chat:selectTextPreset(source,'chat').preset,
 meeting:{...selectTextPreset(source,'meeting').preset,id:'dogtopia-meeting'}
};
export function dogtopia(mode:'chat'|'meeting'):ElsewherePreset {
 return structuredClone(defaults[mode]);
}

// Never rewrite the shared novel base: it is also used for theatre and legacy backups.
export function meetingPreset(library:ElsewherePresetLibrary,role:string):ElsewherePreset {
 const own=library.meetingOnly;
 if(own && Object.hasOwn(own,role))return own[role]==='default'?dogtopia('meeting'):structuredClone(own[role]);
 const shared=resolvePreset(library,role);
 return shared.id==='native'&&!shared.entries.length?dogtopia('meeting'):shared;
}
