import {Preview,PreviewScope,type Entry} from './pve-preview';
import TierBoard from './tier-board';
import {teams,content,edits,pveTiers,rankedTotal} from './pve-data';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CirclePlay, ChevronDown, Clock3, Copy, ExternalLink, QrCode, Trophy, Users } from 'lucide-react';


import soulData from '@/public/data/souls.json';
import OniMask from '../oni-mask';
import masters from '@/public/data/onmyoji_catalog.json';
import bondData from '@/public/data/bondlings.json';
import qrIds from '@/scripts/lineups/soul-ids.json';
import type { Hero } from './meta-view';

type Team=typeof teams[number];
type Lang='vi'|'en'|'zh';
type Props={heroes:Hero[];lang:Lang;hash:string;query:string;clear:()=>void;navigate:(hash:string)=>void};
const souls=new Map(soulData.souls.map(s=>[s.id,s]));
const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s]/g,'').replace(/đ/g,'d');
const labels={
  vi:['Đội hình PvE','phó bản','đội mẫu','Ngự & chỉ số','Sao chép mã','Đã sao chép','Thứ tự tốc & lưu ý','Ưu tiên','Mã máy chủ Trung Quốc','Mã chưa khớp đội mẫu.','Chưa có đội phù hợp','Ngự Mix (Tán Kiện)','Không ngự','Chưa ghi rõ','Tần suất góp mặt trong các đội khác nhau','Chọn thức thần','Chọn đồng đội để xem các đội chung','Mẫu ít, chỉ hiển thị số lần xuất hiện.','Mở nguồn để xem QR','Đang tải QR…','Cách đọc vị trí 2 · 4 · 6. CM là chí mạng, STCM là sát thương chí mạng, X là tùy chọn.'],
  en:['PvE teams','stages','teams','Build & stats','Copy code','Copied','Speed & notes','Priority','China server code','Code does not match this lineup.','No matches','Mixed','No souls','Unspecified','Appearance rate in distinct lineups','Choose a shikigami','Pick a partner to view shared teams','Small sample, showing counts only.','Open source for QR','Loading QR…','Slots 2 · 4 · 6. CM = crit, STCM = crit damage, X = any.'],
  zh:['副本阵容','副本','阵容','御魂与属性','复制阵容码','已复制','配速与提示','指标','国服阵容码','阵容码不符。','暂无匹配阵容','散件','不带御魂','未注明','不同阵容中的出场率','选择式神','选择队友查看共同阵容','样本较少，仅显示出场数。','查看来源二维码','加载中…','二四六号位。CM 暴击，STCM 暴击伤害，X 任意。']
};
function TeamQR({src,url,t}:{src:string;url:string;t:string[]}) {
  const [qr,setQr]=useState<{size:number;path:string}>();
  const [failed,fail]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    fetch(src,{signal:controller.signal}).then(r=>r.json()).then(([n,encoded]:[number,string])=>{
      const bytes=atob(encoded);
      if(bytes.length!==Math.ceil(n*n/8))throw Error('QR');
      let path='';
      for(let i=0;i<n*n;i++)if(bytes.charCodeAt(i>>3)&(128>>(i%8)))path+='M'+(i%n+4)+' '+(Math.floor(i/n)+4)+'h1v1h-1z';
      setQr({size:n+8,path});
    }).catch(()=>{if(!controller.signal.aborted)fail(true)});
    return ()=>controller.abort();
  },[src]);
  return <div className="pv-qr">
    {failed?<a href={url} target="_blank" rel="noreferrer">{t[18]}</a>:qr?
      <svg role="img" aria-label={t[8]} viewBox={'0 0 '+qr.size+' '+qr.size} shapeRendering="crispEdges">
        <rect width="100%" height="100%" fill="white"/><path d={qr.path} fill="black"/>
      </svg>:t[19]}
  </div>;
}

function Build({team,lang,url}:{team:Team;lang:Lang;url:string}){
  const [qr,show]=useState(false);
  const [copied,mark]=useState(false);
  const t=labels[lang];
  const server=team.global?({vi:'Máy chủ Global',en:'Global server',zh:'国际服'})[lang]:t[8];
  async function copy(){
    try{await navigator.clipboard.writeText(team.code);mark(true)}
    catch{const input=document.getElementById('code-'+team.id) as HTMLInputElement;input.focus();input.select()}
  }
  return <div className="pv-detail">
    {team.warning&&<p className="pv-warning">{team.warning}</p>}
    <small className="pv-legend">{t[20]}</small>
    {team.code||team.qr?<div className="pv-code">
      <b>{server}</b>{team.code&&<><input aria-label={server} id={'code-'+team.id} value={team.code} readOnly onClick={e=>e.currentTarget.select()}/>
      <button onClick={copy}><Copy size={15}/>{copied?t[5]:t[4]}</button></>}
      {team.qr?<button aria-expanded={qr} onClick={()=>show(!qr)}><QrCode size={16}/>QR</button>:
        null}
    </div>:!team.warning&&<p>{text[lang][5]}</p>}
    {!team.id.startsWith('local-')&&<div className="pv-credit">
      <a href={url} target="_blank" rel="noreferrer">YYS Guide <ExternalLink size={13}/></a>
      {team.video&&<a href={team.video} target="_blank" rel="noreferrer"><CirclePlay size={16}/>Bilibili</a>}
      {team.credit&&<span>{team.credit}</span>}
    </div>}
    {qr&&team.qr&&(team.qrImage.endsWith('.png')?
      <div className="pv-qr"><a href={team.qrImage} target="_blank" rel="noreferrer">
        <img src={team.qrImage} alt={'QR · '+team.title+' · '+server}/>
      </a></div>:<TeamQR key={team.qrImage||team.id} src={team.qrImage||'/pve/'+team.id+'.json'} url={url} t={t}/>)}
  </div>
}


const ids:Record<string,number>=qrIds;
const qrSouls=new Map(soulData.souls.map(s=>[ids[s.name.zh.replace('·','')],s]));
const extra:Record<number,string>={576:'Natsume & Nyanko-sensei',553:'Văn Nhân Dực Huyền',397:'Sakata Gintoki',567:'Thân Đồ Tử Dạ',360:'Nezuko'};
type Stage=typeof content[number];
const stageLink=(c:Stage)=>'#pve/'+c.id;
const unique=(items:Stage[],key:keyof Stage)=>items.filter((c,i)=>items.findIndex(x=>x[key]===c[key])===i);
function edited(value:string|string[]|undefined,original:string){
  return Array.isArray(value)?value.join('\n'):value??original;
}
function references(heroes:Hero[],lang:Lang){
  const entries=new Map<string,Entry>();
  const links=new Map<string,string>();
  const labels={vi:['THỨC THẦN','ÂM DƯƠNG SƯ','KHẾ LINH','NGỰ HỒN'],en:['SHIKIGAMI','ONMYOJI','BONDLING','SOUL'],zh:['式神','阴阳师','契灵','御魂']}[lang];
  for(const h of heroes){
    const url='/?hero='+h.id;
    const avatar=<MemberAvatar hero={h} id={h.id}/>;
    entries.set(url,{label:labels[0],name:h.name[lang]||h.name.vi,avatar});
    if(h.name.vi){
      links.set(h.name.vi,url);
      if(soulData.souls.some(s=>s.name.vi===h.name.vi))links.set('Thức thần '+h.name.vi,url);
    }
  }
  for(const h of masters.characters){
    const url='/onmyoji?id='+h.id;
    entries.set(url,{label:labels[1],name:h.name[lang]||h.name.vi,avatar:<span className="pv-leader" data-leader={h.id}><span className="pv-head"><img alt="" src={'/portraits/'+h.assets.portraitFile}/></span></span>});
    links.set(h.name.vi,url);
  }
  for(const b of bondData.bondlings){
    const url='/bondling?id='+b.id;
    entries.set(url,{label:labels[2],name:b.name[lang]||b.name.vi,avatar:<BondIcon key={b.id} pet={b}/>});
    links.set('Khế Linh '+b.name.vi,url);
    links.set(b.name.vi+' Khế Linh',url);
  }
  for(const s of souls.values()){
    const url='/ngu-hon?soul='+s.id;
    entries.set(url,{label:labels[3],name:s.name[lang]||s.name.vi,avatar:<img alt="" src={'/souls/portraits/'+s.assets.iconFile}/>,soul:s});
    links.set(s.name.vi,url);
  }
  links.set('A Tu La','/?hero=364');
  links.set('SP Serpent','/?hero=383');
  links.set('SP Orochi','/?hero=383');
  links.set('Hatsune','/?hero=563');
  links.set('Kiêu Lãng Hoang Xuyên Chi Chủ','/?hero=334');
  links.set('Địa Chấn Niệm','/ngu-hon?soul=37');
  links.set('Thổ Tri Chu','/ngu-hon?soul=34');
  const names=['Hắc Seimei',...links.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^$\\{}()|[\]]/g,'\\$&'));
  const pattern=new RegExp('(?<![\\p{L}\\p{N}])('+names.join('|')+')(?![\\p{L}\\p{N}])','gu');
  const rich=(value:string)=>value.split(pattern).map((part,i)=>i%2&&links.has(part)?<Preview key={i} url={links.get(part)!}>{part}</Preview>:part);
  return {entries,rich};
}
function BondIcon({pet}:{pet:typeof bondData.bondlings[number]}){
  // During local sync the source catalogue may still list PNGs already converted to WebP.
  const {chibiFile,fullImageFile}=pet.assets;
  const base='/bondlings/chibi/'+chibiFile.replace(/\.(png|webp)$/i,'');
  const sources=[base+'.webp',base+'.png','/bondlings/full/'+fullImageFile.replace(/\.png$/i,'.webp')];
  const [attempt,retry]=useState(0);
  if(attempt>=sources.length)return <span className="pv-bond-placeholder" aria-hidden="true">{pet.name.vi[0]}</span>;
  return <img key={attempt} src={sources[attempt]} alt="" className={attempt===2?'pv-full-bond':undefined}
    onError={()=>retry(attempt+1)}/>;
}

function MemberAvatar({hero,id}:{hero?:Hero;id:number}){
  const icon=hero?.assets.headIconFile||(id<0?(-id)+'a.webp':'');
  if(icon)return <img loading="lazy" src={'/head-icons/'+icon} alt=""/>;
  if(hero?.assets.portraitFile)return <span className="pv-portrait" data-hero={id}>
    <img loading="lazy" alt="" src={'/portraits/'+hero.assets.portraitFile}/>
  </span>;
  return <Daruma id={id}/>;
}

function Daruma({id}:{id:number}){
  return <svg viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="40" r="40" fill="#ebe4cb"/>
    <path d="M1 63Q1 4 40 4T79 63Z" fill={id===410?'#b74132':id===413?'#547ba2':'#fffefb'} stroke="#938268"/>
    <rect x="7" y="19" width="66" height="42" rx="18" fill="#edc9a9" stroke="#715039"/>
    {[0,1].map(i=><g key={i} transform={i?'translate(80) scale(-1 1)':undefined}>
      <path d="M14 25Q24 27 36 22Q32 35 14 25M6 55Q10 37 29 53Q22 65 6 55" fill="#302826"/>
      <ellipse cx="24" cy="39" rx="9" ry="11" fill="#332824"/><circle cx="21" cy="35" r="3" fill="#fff"/>
    </g>)}
    <path d="M32 51Q40 47 48 51M35 55H45" stroke="#563a27" strokeWidth="2" fill="none"/>
    <path d="M28 64H52L48 78H32Z" fill="#d6ae5a" stroke="#a77931"/>
  </svg>
}
function Squad({team,heroes,name,lang,open}:{team:Team;heroes:Map<number,Hero>;name:(id:number)=>string;lang:Lang;open:boolean}){
  const leader=masters.characters.find(c=>c.id===team.master)!;
  const pet=bondData.bondlings.find(b=>b.id===team.bond);
  const t=labels[lang];
  return <div className={'pv-squad pv-count-'+team.members.length}>
    <div className="pv-slot pv-leader" data-leader={leader.id}>
      <div className="pv-face">
        <a className="pv-head" href={'/onmyoji?id='+leader.id} aria-label={leader.name.vi}>
          <img src={'/portraits/'+leader.assets.portraitFile} alt=""/>
        </a>
        {pet&&<a className="pv-bond" title={pet.name.vi} aria-label={pet.name.vi} href={'/bondling?id='+pet.id}>
          <BondIcon key={pet.id} pet={pet}/>
        </a>}
      </div>
      <Preview url={'/onmyoji?id='+leader.id}>{leader.name[lang]||leader.name.vi}</Preview>
      {open&&<div className="pv-stats">
        {pet&&<Preview url={'/bondling?id='+pet.id}>{pet.name[lang]||pet.name.vi}</Preview>}
        {team.instructions.map((v,i)=><span key={i}>{v}</span>)}
      </div>}
    </div>
    {team.members.map((m,i)=>{
      const h=heroes.get(m.id);
      const memberName=m.alias||name(m.id);
      const href=h?'/?hero='+h.id:undefined;
      const stats=m.stats.split(' · ').filter(part=>
        !(m.souls.includes(-2)&&/^không ngự( hồn)?$/i.test(part))&&
        !(m.souls.includes(-1)&&/^ngự lẻ$/i.test(part))
      ).join(' · ');
      const alts=team.qr&&!team.qrImage?(m as {altQrSouls?:number[]}).altQrSouls:undefined;
      return <div className="pv-slot" key={i}>
        <div className="pv-face">
          <a className="pv-head" href={href} aria-label={memberName}>
            <MemberAvatar hero={h} id={m.id}/>
          </a>
          {m.souls.some(id=>id!==-2)&&<div className="pv-sets">{m.souls.map((id,j)=>{
            const s=souls.get(id);
            return s?<Preview key={j} url={'/ngu-hon?soul='+id} qrId={m.qrSouls[j]??undefined}>
              <img loading="lazy" src={'/souls/portraits/'+s.assets.iconFile} alt={s.name[lang]||s.name.vi}/>
            </Preview>:id===-1?<span key={j} className="pv-mix" title={t[11]}><img src="/ui-theme/empty-soul-flower.webp" alt={t[11]}/></span>:null
          })}</div>}
        </div>
        {href?<Preview url={href}>{memberName}</Preview>:<span>{memberName}</span>}
        {open&&<div className="pv-stats">
          {m.souls.some(id=>id!==-2)&&<div>{m.souls.filter(id=>id!==-2).map((id,j)=>{
            const s=souls.get(id);
            return <span key={j}>{j>0?' + ':''}{s?<Preview url={'/ngu-hon?soul='+id}>{s.name[lang]||s.name.vi}</Preview>:id===-1?t[11]:t[12]}</span>
          })}</div>}
          {stats&&<span>{stats}</span>}
          {m.goal&&<b>{t[7]} · {m.goal}</b>}
          {!!alts?.length&&<small>Ngự trong QR · {alts.map((id,j)=>{
            const s=qrSouls.get(id);
            return <span key={j}>{j>0?' + ':''}{s?<Preview url={'/ngu-hon?soul='+s.id}>{s.name[lang]||s.name.vi}</Preview>:'#'+id}</span>
          })}</small>}
        </div>}
      </div>
    })}
  </div>
}

const text={
  vi:['Thứ tự tốc','Lưu ý','Hướng dẫn vượt ải','Nguồn chỉ có hướng dẫn cho mục này, chưa có đội mẫu.','Nguồn chưa ghi thứ tự tốc.','Nguồn chưa cung cấp mã đội.'],
  en:['Speed order','Notes','Walkthrough','Guide only, no teams yet.','Speed not specified.','No team code provided.'],
  zh:['配速','要点','通关攻略','仅有攻略，暂无阵容。','暂无配速。','暂无阵容码。']
};
export default function PveView({heroes,lang,hash,query,clear,navigate}:Props){
  const [,cat,id]=hash.split('/');
  const isTier=cat==='tier';
  const [lastStage,remember]=useState('#pve');
  useEffect(()=>{if(!isTier)remember(hash)},[hash,isTier]);
  const stage=content.find(c=>c.id===cat)??content[0];
  const groups=unique(content,'groupKey');
  const section=content.filter(c=>c.groupKey===stage.groupKey);
  const chapters=unique(section,'chapterKey');
  const variants=section.filter(c=>c.chapterKey===stage.chapterKey);
  const t=labels[lang],u=text[lang];
  const map=useMemo(()=>new Map(heroes.map(h=>[h.id,h])),[heroes]);
  const {entries,rich}=useMemo(()=>references(heroes,lang),[heroes,lang]);
  const name=(id:number)=>map.get(id)?.name[lang]||map.get(id)?.name.vi||extra[-id]||'#'+id;
  const tierEntries=useMemo(()=>{
    const items=new Map<string,Entry>();
    if(isTier)for(const row of pveTiers){
      const hero=map.get(row.id);
      const total=row.count+' / '+rankedTotal;
      const tags=new Map(row.groups.map(c=>[lang==='zh'?c.zh.split(' / ')[0]:c.group,c]));
      items.set('/?hero='+row.id,{
        label:{vi:'THỨC THẦN',en:'SHIKIGAMI',zh:'式神'}[lang],
        name:hero?.name[lang]||hero?.name.vi||extra[-row.id]||'#'+row.id,
        noLink:!hero,avatar:<MemberAvatar hero={hero} id={row.id}/>,
        details:<div className="pv-frequency">
          <div>{{vi:'Xuất hiện trong ',en:'Appears in ',zh:'出场 ' }[lang]}<b>{total}</b>{{vi:' đội hình',en:' teams',zh:' 个阵容'}[lang]}</div>
          <div className="pv-group-tags">{[...tags].map(([tag,c])=>
            <a key={tag} href={stageLink(c)+'/'+row.id} title={lang==='zh'?c.zh:c.vi}>{tag}</a>
          )}</div>
        </div>
      });
    }
    return items;
  },[isTier,map,lang]);
  const match=(id:number)=>normalize([name(id),...Object.values(map.get(id)?.name||{}),map.get(id)?.rarity,id].join(' ')).includes(normalize(query));
  const selected=stage.heroes.includes(Number(id))?Number(id):0;
  const wasTier=useRef(isTier);
  const firstTeam=useRef<HTMLElement>(null);
  function prose(value:string){
    return value.split(/\r?\n/).map((line,i)=>{
      const custom=line.match(/^\s*#\s*(\S.*)$/);
      const heading=custom||(line.length<34&&/^(?:Điểm cần chú ý|Thao tác|Ghi chú|Cách vượt ải|Thức thần thay thế|Nhận xét|Cơ chế|Gợi ý|Trình tự|Lưu ý|Quy trình|Yêu cầu|Thay thế|Điểm chính)/i.test(line));
      return <p key={i}>{heading?<strong>{custom?custom[1]:line}</strong>:rich(line)}</p>;
    });
  }
  useEffect(()=>{
    if(wasTier.current&&!isTier&&selected)firstTeam.current?.scrollIntoView({block:'start'});
    wasTier.current=isTier;
  },[isTier,selected]);
  const pool=teams.filter(r=>r.cat===stage.id);
  const teamNumbers=new Map(pool.map((team,i)=>[team.id,String(i+1).padStart(2,'0')]));
  const filtered=pool.filter(row=>row.members.some(m=>match(m.id)||normalize(m.alias||'').includes(normalize(query)))&&(!selected||row.members.some(m=>m.id===selected)));
  const [expanded,expand]=useState('');
  const others=query?content.filter(s=>s!==stage&&s.heroes.some(match)):[];
  const category=(c:Stage,key:'group'|'chapter'|'variant')=>{
    const zh=c.zh.split(' / ');
    return <a href={stageLink(c)} key={c.id} aria-current={c[key]===stage[key]?'page':undefined}
      onClick={e=>{
        if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
        e.preventDefault();clear();expand('');navigate(stageLink(c));
      }}>{lang==='zh'?zh[key==='group'?0:key==='chapter'&&c.variant?zh.length-2:zh.length-1]:c[key]}</a>
  }
  return <PreviewScope entries={isTier?tierEntries:entries} lang={lang} key={hash}><section className="pv-pane">
    <div className="meta-heading">
      <div><OniMask size={30}/><h1>{isTier?(lang==='zh'?'PvE 排行榜':'Tier List PvE'):t[0]}</h1></div>
      <div className="meta-source"><a href={isTier?'https://yys-guide.online/':stage.url} target="_blank" rel="noreferrer">YYS Guide <ExternalLink size={14}/></a></div>
    </div>
    <nav className="mt-tabs pv-tabs" aria-label="PvE">
      <button aria-pressed={!isTier} onClick={()=>{if(isTier){clear();navigate(lastStage)}}}>
        <Users size={17}/>{{vi:'Đội hình',en:'Teams',zh:'阵容'}[lang]}
      </button>
      <button aria-pressed={isTier} onClick={()=>{if(!isTier){clear();navigate('#pve/tier')}}}>
        <Trophy size={17}/>{lang==='zh'?'排行榜':'Tier List'}
      </button>
    </nav>
    {isTier?<TierBoard lang={lang} rows={query?pveTiers.filter(row=>match(row.id)):pveTiers}
      caption={{vi:'Xếp dựa trên tần suất xuất hiện trong các đội hình.',en:'Ranked by how often each shikigami appears in team lineups.',zh:'根据式神在阵容中的出现频率排名。'}[lang]}
      icon={id=><Preview url={'/?hero='+id} label={name(id)}>
        <span className="meta-face"><MemberAvatar hero={map.get(id)} id={id}/></span>
      </Preview>}/>:<>
    <nav className="pv-nav" aria-label={t[1]}>
      <div>{groups.map(c=>category(c,'group'))}</div>
      {chapters.length>1&&<div>
        {stage.groupKey==='Bí Văn'&&<strong>{u[2]}</strong>}
        {chapters.map(c=>category(c,'chapter'))}
      </div>}
      {variants.length>1&&<div>{variants.map(c=>category(c,'variant'))}</div>}
    </nav>
    <div className="pv-body">
      <details className="pv-about" open>
        <summary>{[stage.chapter,stage.variant].filter(Boolean).join(' · ')}<ChevronDown size={18}/></summary>
        <small>{stage.zh}</small>
        <div className="pv-prose">{prose(edited(edits.content[stage.id]?.description,stage.description))}</div>
      </details>
      {selected!==0&&<button className="pv-active-filter" onClick={()=>{clear();expand('');navigate(stageLink(stage))}}>
        {name(selected)} ×
      </button>}
      {others.length>0&&<details className="pv-related" open={!filtered.length}><summary>{others.length} {t[1]} · {query}</summary>
        {others.map(c=><a href={stageLink(c)+'/'+c.heroes.find(match)} key={c.id}>{c[lang]}</a>)}
      </details>}
      {!filtered.length&&<p className="pv-empty">{pool.length?t[10]:u[3]}</p>}
      {filtered.map((team,index)=>{
        const open=expanded===team.id;
        const edit=edits.teams[team.id];
        const note=edited(edit?.note,team.note);
        const speed=edited(edit?.speed,team.speed);
        return <article className="pv-card" key={team.id} ref={index===0?firstTeam:null}>
          <header>
            <h3>
              <span className="pv-team-number">{teamNumbers.get(team.id)}</span>
              {team.time&&<Clock3 size={18}/>}{team.title}
            </h3>
            <button type="button" className="pv-open" aria-expanded={open} onClick={()=>expand(open?'':team.id)}>
              {t[3]}{team.qr&&<QrCode size={16}/>}<ChevronDown size={16}/>
            </button>
          </header>
          <Squad team={team} heroes={map} name={name} lang={lang} open={open}/>
          {open&&<Build team={team} lang={lang} url={stage.url}/>}
          <div className="pv-speed pv-prose"><b>{u[0]}</b><div>{rich(speed||u[4])}</div></div>
          <details className="pv-notes" open={filtered.length===1}>
            <summary>{u[1]}<ChevronDown size={16}/></summary>
            <div className="pv-prose">{prose(note||['Nguồn chưa ghi lưu ý riêng.','No additional notes.','暂无其他说明。'][['vi','en','zh'].indexOf(lang)])}</div>
          </details>
        </article>
      })}
    </div>
    </>}
  </section></PreviewScope>
}
