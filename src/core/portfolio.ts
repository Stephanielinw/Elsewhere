import type {AppData,PlayerIdentity,PlayerIdentityKind,PortfolioEntry,PortfolioWorld,UserProfileData} from './types';

export const LEGACY_PORTFOLIO_ID='legacy';
export const PLAYER_IDENTITY_LABELS={self:'本人',original:'原创身份',canon:'原作角色'} satisfies Record<PlayerIdentityKind,string>;
const text=(value:unknown,max:number)=>typeof value==='string'?value.trim().slice(0,max):'';

export function playerIdentityFromForm(fields:Pick<PlayerIdentity,'kind'> & {name:string;work:string;era:string}):PlayerIdentity {
 if(!Object.hasOwn(PLAYER_IDENTITY_LABELS,fields.kind))throw Error('请选择身份类型。');
 if(fields.kind!=='canon')return {kind:fields.kind};
 const work=text(fields.work,120),era=text(fields.era,120);
 if(!text(fields.name,80)||!work||!era)throw Error('原作身份需要填写名字、作品和所处时间线。');
 return {kind:'canon',work,era};
}

export function withPlayerIdentity(user:UserProfileData):UserProfileData {
 const identity=user.playerIdentity;
 if(identity?.kind!=='canon')return user;
 return {...user,identity:[`玩家扮演的原作角色：${user.name}；作品：${identity.work}；时间线：${identity.era}。`,user.identity].filter(Boolean).join('\n')};
}

export function capturePortfolioWorld(data:AppData):PortfolioWorld {
 const {diaryWorldId,worldTimeZone,draftWorldId,offset,roles,user,selected,sampleMigrated,focus,sharedTasks,logs,worldTools}=data;
 return {diaryWorldId,worldTimeZone,draftWorldId,offset,roles,user,selected,sampleMigrated,focus,sharedTasks,logs,worldTools};
}

/** Active projection deliberately leaves device settings, appearance libraries and connector configuration shared. */
export function projectPortfolioWorld(current:AppData,world:PortfolioWorld):AppData {
 return {...current,...capturePortfolioWorld(world as AppData)};
}

export function makePortfolioEntry(fields:{kind:PlayerIdentityKind;name:string;work:string;era:string}):PortfolioEntry {
 const name=text(fields.name,80);
 if(!name)throw Error('请填写角色们应该怎样称呼这个身份。');
 return {id:crypto.randomUUID(),world:{
  user:{name,identity:'',pronouns:'',background:'',notes:'',playerIdentity:playerIdentityFromForm(fields)},
  roles:[],selected:null,offset:0,sampleMigrated:true,
  draftWorldId:crypto.randomUUID().replaceAll('-',''),diaryWorldId:crypto.randomUUID()
 }};
}

export function portfolioRows(data:AppData):{id:string;user:UserProfileData;active:boolean}[] {
 return [{id:data.portfolio?.activeId||LEGACY_PORTFOLIO_ID,user:data.user,active:true},
  ...(data.portfolio?.inactive||[]).map(({id,world})=>({id,user:world.user,active:false}))];
}

export function switchPortfolio(data:AppData,selection:string|PortfolioEntry):AppData {
 const activeId=data.portfolio?.activeId||LEGACY_PORTFOLIO_ID;
 const inactive=data.portfolio?.inactive||[];
 if(selection===activeId)return data;
 const target=typeof selection==='string'?inactive.find(({id})=>id===selection):selection;
 if(!target||target.id===activeId)throw Error('找不到这个身份。');
 if(typeof selection!=='string'&&inactive.some(({id})=>id===target.id))throw Error('身份编号冲突，请重试。');
 return {...projectPortfolioWorld(data,target.world),selected:null,portfolio:{
  activeId:target.id,
  inactive:[...inactive.filter(({id})=>id!==target.id),{id:activeId,world:capturePortfolioWorld(data)}]
 }};
}
