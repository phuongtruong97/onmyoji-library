import type {ReactNode} from 'react';

type Props={
  rows:ReadonlyArray<{id:number;tier:number}>;
  icon:(id:number)=>ReactNode;
  lang:'vi'|'en'|'zh';
  caption?:string;
  clear?:()=>void;
};

export default function TierBoard({rows,icon,lang,clear,caption}:Props){
  const levels=[0,1,2,3];
  return <section className="mt-analysis tier-board" aria-label="Tier List">
    {caption&&<p className="tier-caption">{caption}</p>}
    {clear&&<button className="mt-switch tier-clear" onClick={clear}>
      {{vi:'Xóa tìm kiếm',en:'Clear search',zh:'清除搜索'}[lang]} ×
    </button>}
    <div className="tier-stack">
      {levels.map(level=>{
        const group=rows.filter(r=>r.tier===level);
        if(!group.length)return null;
        return <div className={'tier-row tier-'+level} key={level}>
          <strong>T{level}</strong>
          <div className="tier-icons">{group.map(r=><div key={r.id}>{icon(r.id)}</div>)}</div>
        </div>;
      })}
      {!rows.length&&<p className="mt-note">{{vi:'Không tìm thấy thức thần',en:'No matching shikigami',zh:'未找到式神'}[lang]}</p>}
    </div>
  </section>;
}
