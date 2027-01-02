'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, CircleMinus, CirclePlus, ExternalLink, ListFilter, RotateCcw, Search, Swords, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MetaAnalysis, words, type Mode, type Snapshot } from './meta-analysis';
import { Trophy, Shield, Users } from 'lucide-react';
import PveView from './pve-view';
import {teams} from './pve-data';
import OniMask from '../oni-mask';
import DonateButton from '../donate-button';

type Lang = 'vi'|'en'|'zh';
export type Hero = {id:number;name:Record<Lang,string>;rarity:string;assets:{headIconFile:string;portraitFile:string}};
type Score = 'win'|'pick'|'battles'|'seconds';
type Filter = {id:number;omit:boolean};
const labels = {
  vi:['Đội hình đấu kỹ','đội hình','Tìm thức thần','Tỷ lệ thắng','Tỷ lệ chọn','Số trận','TB / trận','Có mặt','Loại trừ','Đặt lại','Thứ Tư hằng tuần','Tối thiểu','Đội hình','Không có đội hình phù hợp','Không tính đấu gương','Chưa có hồ sơ kỹ năng trong thư viện.','Xem đội hình','Không tìm thấy thức thần','Danh Sĩ 0+','Cập nhật','Hạng','trận'],
  en:['Duel teams','teams','Find a shikigami','Win rate','Pick rate','Battles','Avg. time','Include','Exclude','Reset','Every Wednesday','Minimum','Lineup','No matching teams','Non-mirror matches','No skill profile in the library yet.','View teams','No shikigami found','Celebrity 0+','Updated','Rank','battles'],
  zh:['斗技阵容','个阵容','搜索式神','胜率','出场率','场次','平均时长','包含','排除','重置','每周三','至少','阵容','暂无匹配阵容','非镜像对局','暂无技能资料。','查看阵容','未找到式神','名士 0+','更新','排名','场'],
};
const normalize = (s:string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,'');
const perPage = 12;

export default function MetaView({initial,heroes}:{initial:Snapshot;heroes:Hero[]}) {
  const [pve,setPve]=useState('');
  const [mode,setMode]=useState<Mode>('team');
  const [selected,select]=useState(initial.tiers.rows[0].id);
  const [single,choose]=useState(0);
  const modeIcons={team:Swords,tier:Trophy,counter:Shield,pair:Users};
  const HeaderIcon=modeIcons[mode];
  useEffect(()=>{
    function fromLink(){
      const [key,hero]=location.hash.slice(1).split('/');
      setPve(key==='pve'?location.hash:'');
      show(false);
      search('');
      if(key==='pve')return;
      const id=Number(hero);
      choose(0);
      if(key==='tier'||key==='counter'||key==='pair'){
        setMode(key);
        if(initial.names[id]){select(id);if(key==='tier')choose(id);}
      }else {
        setMode('team');
        if(key==='team' && initial.names[id]) {
          filter([{id,omit:false}]);go(1);minimum('100');
        } else if (!key || key==='pvp') reset();
      }
    }
    fromLink();
    window.addEventListener('hashchange',fromLink);
    window.addEventListener('popstate',fromLink);
    return ()=>{
      window.removeEventListener('hashchange',fromLink);
      window.removeEventListener('popstate',fromLink);
    };
  },[initial]);
  const [lang,language] = useState<Lang>('vi');
  const [query,search] = useState('');
  const [open,show] = useState(false);
  const [filters,filter] = useState<Filter[]>([]);
  const [min,minimum] = useState('100');
  const [sort,order] = useState<Score>('win');
  const [desc,direction] = useState(true);
  const [page,go] = useState(1);
  const [profile,inspect] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const t=labels[lang];
  // YYSRank and the Excel catalogue have independent numeric IDs.
  const byName=new Map(heroes.filter(h=>h.name.zh).map(h=>[h.name.zh,h]));
  const roster=Object.entries(initial.names).map(([key,zh])=>{
    const id=Number(key), h=byName.get(zh);
    const guest=zh==='灶门祢豆子'?'Nezuko Kamado':'';
    const name=h?.name[lang] || h?.name.vi || (lang!=='zh' && guest) || zh;
    const file=h?.assets.headIconFile;
    const src=file?'/head-icons/'+file:h?.assets.portraitFile?'/portraits/'+h.assets.portraitFile:guest?'/head-icons/360a.webp':'';
    const match=normalize([h?.rarity,h?.name.vi,h?.name.en,guest,zh,h?.id].join(' '));
    return {id,name,match,src,local:h?.id,rarity:h?.rarity};
  }).sort((a,b)=>a.name.localeCompare(b.name,lang));
  const members=new Map(roster.map(h=>[h.id,h]));
  const teamIds=new Set(initial.teams.flatMap(t=>t.ids));
  const options=roster.filter(h=>h.match.includes(normalize(query)) && (
    mode==='team'?teamIds.has(h.id)&&!filters.some(f=>f.id===h.id):
    mode==='tier'?initial.tiers.rows.some(r=>r.id===h.id):
    mode==='pair'?teamIds.has(h.id):initial.tiers.rows.some(r=>r.id===h.id||r.counters.includes(h.id))
  ));
  function switchTo(next:Mode,id=selected){
    if((next==='pair'&&!teamIds.has(id))||(next==='counter'&&!initial.tiers.rows.some(r=>r.id===id||r.counters.includes(id))))id=initial.tiers.rows[0].id;
    select(id);setMode(next);choose(0);search('');show(false);input.current?.blur();
    history.replaceState(history.state,'',location.pathname+(next==='team'?'':'#'+next+(next==='tier'?'':'/'+id)));
    window.scrollTo({top:0});
  }
  function showTeams(ids:number[]){
    reset();filter(ids.map(id=>({id,omit:false})));switchTo('team',ids[0]);
  }
  const results=initial.teams.map((row,i)=>({...row,rank:i+1})).filter(row=>
    row.battles>=Math.max(100,Number(min)) && filters.every(f=>row.ids.includes(f.id)!==f.omit)
  ).sort((a,b)=>(desc?-1:1)*(a[sort]-b[sort]));
  const pages=Math.max(1,Math.ceil(results.length/perPage));
  const guest=members.get(profile);
  const focus=()=>{input.current?.focus();show(true)};
  function add(id:number,omit:boolean,only=false) {
    if(only)return showTeams([id]);
    if(mode!=='team'){
      switchTo(mode,id);
      if(mode==='tier')choose(id);
      return;
    }
    if(!omit && filters.filter(f=>!f.omit).length>=5)return;
    filter([...filters,{id,omit}]);
    go(1);search('');show(false);input.current?.blur();
  }
  function reset(){
    filter([]);search('');minimum('100');order('win');direction(true);go(1);show(false);
  }
  function changePage(n:number){
    go(n);window.scrollTo({top:0});
  }
  function avatar(id:number){
    const h=members.get(id)!;
    return h.src?<img src={h.src} alt="" className={h.src.startsWith('/portraits/')?'meta-portrait':''}/>:<b>{h.name.slice(0,1)}</b>;
  }
  function member(id:number,i:number,iconOnly=false){
    const h=members.get(id)!;
    const content=<><span className="meta-face">{avatar(id)}</span>{!iconOnly&&<span className="meta-name">{h.name}</span>}</>;
    const title=[h.rarity,h.name].filter(Boolean).join(' · ');
    return h.local?<a key={i} title={title} aria-label={title} href={'/?hero='+h.local}>{content}</a>:
      <button key={i} title={title} aria-label={title} onClick={()=>{inspect(id);dialog.current?.showModal()}}>{content}</button>;
  }
  const useTier=mode==='tier'||mode==='counter';
  const date=(useTier?initial.tiers.updated:initial.updated).slice(0,10).split('-').reverse().join('/');
  return <main className="shiki-shell ui-asset-preview meta-shell">
    <div className="scene" aria-hidden="true"/>
    <header className="topbar">
      <button className="icon-button" aria-label={t[2]} onClick={focus}><ListFilter/></button>
      <div className="brand-lockup"><span>ONMYOJI • ĐỘI HÌNH</span><strong>{pve?teams.length:initial.teams.length} {t[1]}</strong></div>
      <nav className="section-nav">
        <a className="section-link" href="/">Thức thần</a><a className="section-link" href="/onmyoji">Âm Dương Sư</a>
        <a className="section-link" href="/ngu-hon">Ngự Hồn</a><a className="section-link" href="/bondling">Khế Linh</a>
        <a className="section-link active" aria-current="page" href="/doi-hinh">Đội hình</a>
      </nav>
      <div className="searchbox meta-search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false)}}
        onKeyDown={e=>{if(e.key==='Escape'){show(false);input.current?.blur()}}}>
        <Search size={18}/><input ref={input} placeholder={t[2]} aria-label={t[2]} value={query} autoComplete="off"
          onFocus={()=>show(true)} onClick={()=>show(true)} onChange={e=>{search(e.target.value);show(true)}}
          onKeyDown={e=>{if(!pve&&e.key==='Enter'&&options[0])add(options[0].id,e.shiftKey)}}/>
        {pve&&query&&<button aria-label={t[9]} onClick={()=>search('')}><X size={16}/></button>}
        {!pve&&open&&<div className={'meta-options'+(mode==='team'?'':' mt-search')} onMouseDown={e=>e.preventDefault()}>
          <div><strong>{t[2]}</strong>{mode==='team'&&<><span>{t[7]}</span><span>{t[8]}</span></>}</div>
          {!options.length&&<p>{t[17]}</p>}
          {options.map(h=><div key={h.id}>
            <button disabled={mode==='team'&&filters.filter(f=>!f.omit).length>=5} onClick={()=>add(h.id,false)}><span className="meta-face">{avatar(h.id)}</span>{h.name}</button>
            {mode==='team'&&<>
            <button disabled={filters.filter(f=>!f.omit).length>=5} aria-label={t[7]+' '+h.name} onClick={()=>add(h.id,false)}><CirclePlus size={20}/></button>
            <button aria-label={t[8]+' '+h.name} onClick={()=>add(h.id,true)}><CircleMinus size={20}/></button>
            </>}
          </div>)}
        </div>}
      </div>
      <div className="language-tabs">{(['vi','en','zh'] as const).map((l,i)=><button key={l} className={lang===l?'active':''} onClick={()=>language(l)}>{['VN','EN','中文'][i]}</button>)}</div>
      <DonateButton/>
    </header>
    <section className="meta-board">
      <nav className="battle-types" aria-label={words[lang].team}>
        <a href="#pvp" aria-current={!pve?'page':undefined} onClick={e=>{if(!pve)e.preventDefault()}}><Swords size={19}/>PvP</a>
        <a href="#pve" aria-current={pve?'page':undefined} onClick={e=>{if(pve)e.preventDefault()}}><OniMask size={20}/>PvE</a>
      </nav>
      {pve?<PveView heroes={heroes} hash={pve} lang={lang} query={query} clear={()=>search('')} navigate={hash=>{
        if(location.hash!==hash)history.pushState(null,'',hash);
        setPve(hash);
      }}/>:<>
      <div className="meta-heading">
        <div><HeaderIcon size={28} aria-hidden="true"/><h1>{mode==='team'?t[0]:words[lang][mode]}</h1><span>{t[18]}</span></div>
        <div className="meta-source"><span>{t[19]} {date} · {t[10]}</span><a href={useTier?'https://yysrank.win/shishen':'https://yysrank.win/query/team'} target="_blank" rel="noreferrer">YYSRank <ExternalLink size={13}/></a></div>
      </div>
      <nav className="mt-tabs" aria-label="PvP">
        {(['team','tier','counter','pair'] as const).map(key=>{
          const Icon=modeIcons[key];
          return <button key={key} aria-pressed={mode===key} onClick={()=>switchTo(key)}><Icon size={17}/>{words[lang][key]}</button>
        })}
      </nav>
      {mode!=='team'?<MetaAnalysis key={mode==='tier'?mode:mode+selected} mode={mode} lang={lang} data={initial}
        selected={selected} single={single} choose={choose} focus={focus} member={member}
        name={id=>members.get(id)!.name} switchTo={switchTo} showTeams={showTeams}/>:<>
      <div className="meta-tools">
        <button className="meta-add" onClick={focus}><ListFilter size={17}/>{t[2]}</button>
        <label>{t[11]} <input aria-label={t[11]} type="number" inputMode="numeric" min="100" value={min}
          onChange={e=>{minimum(e.target.value);go(1)}} onBlur={()=>minimum(String(Math.max(100,Math.ceil(+min))))}/> {t[21]}</label>
        <button className="meta-clear" onClick={reset}><RotateCcw size={15}/>{t[9]}</button>
        <strong aria-live="polite">{results.length} {t[1]}</strong>
      </div>
      {!!filters.length&&<div className="meta-tags">{filters.map(f=>
        <button key={f.id} className={f.omit?'omit':''} onClick={()=>{filter(filters.filter(x=>x.id!==f.id));go(1)}}>
          {f.omit?t[8]:t[7]} · {members.get(f.id)?.name} <X size={14}/>
        </button>)}</div>}
      <div className="meta-grid meta-columns">
        <span>{t[20]}</span><span>{t[12]}</span>
        {(['win','pick','battles','seconds'] as const).map((key,i)=>{
          const Sort=key!==sort?ArrowUpDown:desc?ArrowDown:ArrowUp;
          return <button key={key} className={key===sort?'chosen':''} title={key==='win'?t[14]:t[i+3]}
            onClick={()=>{direction(sort===key?!desc:key!=='seconds');order(key);go(1)}}>{t[i+3]} <Sort size={13}/></button>;
        })}
      </div>
      {results.slice((page-1)*perPage,page*perPage).map(row=>
        <div className="meta-grid meta-row" key={row.rank}>
          <span className="meta-rank" data-rank={row.rank}>{row.rank}</span>
          <div className="meta-lineup">{row.ids.map((id,i)=>member(id,i))}</div>
          <div className="meta-win">{row.win.toFixed(2)}%<span><i style={{width:row.win+'%'}}/></span></div>
          <span>{row.pick.toFixed(2)}%</span><span>{row.battles.toLocaleString(lang)}</span>
          <span>{Math.floor(row.seconds/60)}:{String(row.seconds%60).padStart(2,'0')}</span>
        </div>)}
      {!results.length&&<div className="meta-empty">{t[13]} <button onClick={reset}>{t[9]}</button></div>}
      <footer className="meta-footer">
        <small>{t[3]} · {t[14]}</small>
        <div><button disabled={page===1} aria-label="←" onClick={()=>changePage(page-1)}><ChevronLeft size={17}/></button>
        {Array.from({length:pages},(_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-page)<=1).map((n,i,a)=>
          <span key={n}>{i>0&&n-a[i-1]>1?' … ':''}<button aria-current={page===n?'page':undefined} onClick={()=>changePage(n)}>{n}</button></span>)}
        <button disabled={page===pages} aria-label="→" onClick={()=>changePage(page+1)}><ChevronRight size={17}/></button></div>
      </footer>
      </>}
      </>}
    </section>
    <dialog ref={dialog} className="meta-guest" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      {guest&&<article><button aria-label="×" onClick={()=>dialog.current?.close()}><X size={18}/></button>
        <span className="meta-face">{avatar(guest.id)}</span><h2>{guest.name}</h2>
        <p>{initial.names[guest.id]} · {initial.teams.filter(r=>r.ids.includes(guest.id)).length} {t[1]}</p>
        <p>{t[15]}</p><button className="meta-add" onClick={()=>{add(guest.id,false,true);dialog.current?.close();changePage(1)}}>{t[16]}</button>
      </article>}
    </dialog>
  </main>;
}
