import base from '@/public/pve/teams.json';
import stages from '@/public/pve/content.json';
import manual from '@/public/pve/chinh-sua.json';
import soulData from '@/public/data/souls.json';
import qrIds from '@/scripts/lineups/soul-ids.json';

type Original=typeof base[number];
type Member={id:number;alias?:string;souls:number[];stats:string;goal:string};
type Lineup={master:number;bond:number;instructions:string[];members:Member[]};
type Edit={share?:{server:"cn"|"global";image?:string;code?:string};cat?:string;title?:string;lineup?:Lineup;speed?:string|string[];note?:string|string[]};
type StageEdit={group?:string;chapter?:string;variant?:string;vi?:string;description?:string|string[]};
export const edits=manual as unknown as {teams:Record<string,Edit>;content:Record<string,StageEdit>};
const ids:Record<string,number>=qrIds;
const qrBySoul=new Map(soulData.souls.map(s=>[s.id,ids[s.name.zh.replace('·','')]]));
const originals=new Map(base.map(t=>[t.id,t]));
function merge(id:string,edit:Edit,source?:Original){
  const lineup=edit.lineup;
  const changed=!source||!!lineup&&(source.master!==lineup.master||source.bond!==lineup.bond||
    lineup.members.length!==source.members.length||lineup.members.some((m,i)=>
      m.id!==source.members[i].id||m.souls.join()!==source.members[i].souls.join()));
  const share=edit.share;
  const global=share?.server==='global';
  const inherit=!changed&&!global;
  const image=share?.image;
  const code=share?.code??(inherit?source?.code||'':'');
  const qr=image!==undefined?!!image:inherit&&!!source?.qr;
  return {
    time:'',video:'',credit:'',note:'',speed:'',cat:edit.cat||'',...source,...lineup,id,
    title:edit.title||source?.title||'Đội tự tạo',
    master:lineup?.master??source?.master??1,bond:lineup?.bond??source?.bond??0,
    instructions:lineup?.instructions??source?.instructions??[],
    members:(lineup?.members??source?.members??[]).map((m:Member,i)=>{
      const old=changed?undefined:source?.members[i];
      return {...old,...m,qrSouls:old?.qrSouls??m.souls.map(s=>qrBySoul.get(s)??null)};
    }),
    code,qr,global,qrImage:image?'/pve-qr/'+image:'',
    warning:global||image!==undefined||changed&&code?'':changed?(source?'Đội đã chỉnh sửa, mã và QR gốc đã được ẩn.':'Đội tự tạo'):source?.warning||''
  };
}
export const teams=base.map(t=>merge(t.id,edits.teams[t.id]||{},t));
for(const [id,edit] of Object.entries(edits.teams)){
  if(id.startsWith('local-')&&edit.cat&&edit.lineup&&!originals.has(id))teams.push(merge(id,edit));
}
export const content=stages.map(c=>{
  const e=edits.content[c.id];
  const heroes=[...new Set(teams.filter(t=>t.cat===c.id).flatMap(t=>t.members.map(m=>m.id))
    .filter(id=>id!==0&&![410,411,412,413].includes(id)))];
  return {...c,group:e?.group||c.group,chapter:e?.chapter||c.chapter,variant:e?.variant||c.variant,
    vi:e?.vi||c.vi,heroes,groupKey:c.group,chapterKey:c.chapter};
});

const byStage=new Map(content.map(c=>[c.id,c]));
const rankedTeams=teams.filter(t=>t.cat!=='dojo0'&&t.cat!=='dojo1');
export const rankedTotal=rankedTeams.length;
const appearances=new Map<number,{count:number;groups:Map<string,string>}>();
for(const team of rankedTeams){
  const stage=byStage.get(team.cat);
  for(const id of new Set(team.members.map(m=>m.id))){
    if(!id||[410,411,412,413].includes(id))continue;
    const row=appearances.get(id)??{count:0,groups:new Map<string,string>()};
    row.count++;
    if(stage&&!row.groups.has(stage.groupKey))row.groups.set(stage.groupKey,stage.id);
    appearances.set(id,row);
  }
}
export const pveTiers=[...appearances].sort((a,b)=>b[1].count-a[1].count||a[0]-b[0]).map(([id,row])=>{
  const frequency=row.count/rankedTotal;
  return {id,count:row.count,groups:[...row.groups.values()].map(key=>byStage.get(key)!),
    tier:frequency>=.15?0:frequency>=.05?1:frequency>=.02?2:3};
});
