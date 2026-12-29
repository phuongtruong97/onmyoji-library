import { useState } from 'react';
import OniMask from './oni-mask';
import { ChevronDown, Swords } from 'lucide-react';
import content from '@/public/pve/content.json';

type Props = {
  id:number; lang:'vi'|'en'|'zh'; teamId?:number;
  rank?:{id:number;tier:number;win:number};
};
const text={
  vi:['Khắc chế','Phối hợp','Đội hình','Chưa có dữ liệu PvP','Chưa có đội mẫu PvE'],
  en:['Counters','Synergy','Teams','No PvP data yet','No PvE examples yet'],
  zh:['克制','协作','阵容','暂无斗技数据','暂无副本阵容'],
};

export default function HeroTeamTags({id,lang,teamId,rank}:Props) {
  const [active,setActive]=useState('');
  const categories=content.filter(c=>c.heroes.includes(id));
  const t=text[lang];
  return <div className="hero-battles" onKeyDown={e=>{if(e.key==='Escape')setActive('')}}>
    <div className="hero-modes">
      {(['PvP','PvE'] as const).map(key=><button key={key} aria-expanded={active===key}
        aria-controls="hero-links" onClick={()=>setActive(active===key?'':key)}>
        {key==='PvP'?<Swords size={16}/>:<OniMask size={17}/>}{key}<ChevronDown size={14}/>
      </button>)}
    </div>
    <div id="hero-links" hidden={!active}>
      {active==='PvP'&&<>
        {rank&&<>
          <a href={'/doi-hinh#tier/'+rank.id}>Tier List · T{rank.tier} · {rank.win.toFixed(2)}%</a>
          <a href={'/doi-hinh#counter/'+rank.id}>{t[0]}</a>
        </>}
        {teamId&&<>
          <a href={'/doi-hinh#pair/'+teamId}>{t[1]}</a>
          <a href={'/doi-hinh#team/'+teamId}>{t[2]}</a>
        </>}
        {!teamId&&!rank&&<small>{t[3]}</small>}
      </>}
      {active==='PvE'&&(categories.length?categories.map(c=>
        <a key={c.id} href={'/doi-hinh#pve/'+c.id+'/'+id}>{c[lang]}</a>):<small>{t[4]}</small>)}
    </div>
  </div>;
}
