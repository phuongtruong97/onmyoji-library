import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight, CirclePlus, Search, X } from 'lucide-react';

export type Mode='team'|'tier'|'counter'|'pair';
export type Ranking={rank:number;id:number;tier:number;win:number;pick:number;ban:number;banWin:number|null;counters:number[]};
export type Snapshot={updated:string;names:Record<string,string>;teams:{ids:number[];battles:number;win:number;seconds:number;pick:number}[];tiers:{updated:string;battles:number;rows:Ranking[]}};
type Field='rank'|'win'|'pick'|'ban'|'banWin';
type Props={
  lang:'vi'|'en'|'zh';data:Snapshot;mode:Mode;selected:number;single:number;
  choose:(id:number)=>void; switchTo:(mode:Mode,id:number)=>void;showTeams:(ids:number[])=>void;
  member:(id:number,i:number)=>ReactNode;name:(id:number)=>string;focus:()=>void;
};
export const words={
  vi:{team:'Đội hình',tier:'Tier List',counter:'Khắc chế',pair:'Phối hợp',all:'Tất cả',rank:'Hạng',win:'Tỷ lệ thắng',pick:'Tỷ lệ chọn',ban:'Tỷ lệ cấm',banWin:'Thắng sau cấm',who:'Thức thần',weak:'Bị khắc chế bởi',strong:'Khắc chế',matches:'trận',select:'Đổi thức thần',none:'Chưa có dữ liệu cho chiều này.',guide:'YYSRank liệt kê 3 đối thủ cho mỗi thức thần có hạng. Chiều ngược lại được tổng hợp từ chính danh sách đó.',partners:'Đồng đội thường gặp',sample:'Số đội hình có mặt cùng nhau trong danh sách PvP. Mỗi đội hình được tính một lần.',view:'Xem đội hình',pin:'Thêm vào nhóm',replace:'So sánh vị trí còn lại',core:'Chọn thêm đồng đội để thu hẹp nhóm. Khi đủ 4 thức thần, bảng sẽ so sánh các lựa chọn cho vị trí còn lại.',shared:'Đội hình chung',portion:'Tỷ lệ đi cùng',noRank:'Chưa có hạng',help:'Tỷ lệ thắng loại trừ đấu gương. Thắng sau cấm áp dụng cho các đội liên quan khi cả hai bên đều không được chọn thức thần đó. Dấu — nghĩa là chưa đủ mẫu.',found:'thức thần',clear:'Bỏ lọc',change:'Chọn làm thức thần chính',with:'Trong nhóm',reset:'Xóa đồng đội'},
  en:{team:'Teams',tier:'Tier List',counter:'Counters',pair:'Synergy',all:'All',rank:'Rank',win:'Win rate',pick:'Pick rate',ban:'Ban rate',banWin:'After ban',who:'Shikigami',weak:'Countered by',strong:'Counters',matches:'battles',select:'Switch shikigami',none:'No data for this direction.',guide:'YYSRank lists three opponents per ranked shikigami. The reverse list uses the same data.',partners:'Frequent teammates',sample:'Counts distinct lineups in this PvP table, once per lineup.',view:'View teams',pin:'Add to group',replace:'Compare the remaining slot',core:'Add teammates to narrow the group. With four members you can compare options for the remaining slot.',shared:'Shared teams',portion:'Share of teams',noRank:'Unranked',help:'Win rate excludes mirror matches. After ban measures related teams when neither side can pick the shikigami. A dash indicates too few samples.',found:'shikigami',clear:'Clear',change:'Make primary',with:'Group',reset:'Clear teammates'},
  zh:{team:'阵容',tier:'排行榜',counter:'克制',pair:'协作',all:'全部',rank:'排名',win:'外战胜率',pick:'选用率',ban:'禁用率',banWin:'禁用后胜率',who:'式神',weak:'受制于',strong:'克制',matches:'场',select:'切换式神',none:'暂无相关数据。',guide:'每位上榜式神有三个克制对手，反向列表由此汇总。',partners:'常用队友',sample:'统计本榜单中的不同阵容，每个阵容计一次。',view:'查看阵容',pin:'加入组合',replace:'比较剩余位置',core:'添加队友缩小范围，选满四位后可比较剩余位置。',shared:'共同阵容',portion:'阵容占比',noRank:'未上榜',help:'外战胜率排除镜像。禁用后胜率表示双方都无法使用该式神时相关体系的胜率。— 表示样本不足。',found:'位式神',clear:'清除筛选',change:'设为主式神',with:'组合',reset:'清空队友'}
};
const pct=(n:number|null)=>n===null?'—':n.toFixed(2)+'%';
export function MetaAnalysis({lang,data,mode,selected,single,choose,switchTo,showTeams,member,name,focus}:Props){
  const w=words[lang];
  const [level,setLevel]=useState(-1);
  const [sort,setSort]=useState<Field>('rank');
  const [ascending,asc]=useState(true);
  const [pins,pin]=useState<number[]>([]);
  const all=data.tiers.rows;
  const ranking=all.find(r=>r.id===selected);
  const tier=(r:Ranking)=><b className={'mt-badge mt-t'+r.tier}>T{r.tier}</b>;
  const sheet=all.filter(r=>(single?r.id===single:level===-1||r.tier===level)).sort((a,b)=>{
    const x=a[sort],y=b[sort];
    return x===null?Number(y!==null):y===null?-1:(ascending?1:-1)*(x-y);
  });
  function heading(field:Field) {
    const Icon=field===sort?(ascending?ArrowUp:ArrowDown):ArrowUpDown;
    return <button key={field} className={field===sort?'current':''} onClick={()=>{asc(field===sort?!ascending:field==='rank');setSort(field)}}>{w[field]}<Icon size={12}/></button>
  }
  const fields:Field[]=['win','pick','ban','banWin'];
  function action(target:Mode,id:number){
    return <button className="mt-action" onClick={()=>switchTo(target,id)}>{w[target]}<ChevronRight size={13}/></button>;
  }
  if(mode==='tier')return <div className="mt-analysis">
    <div className="mt-filters">
      {[-1,...new Set(all.map(r=>r.tier))].map(n=><button key={n} aria-pressed={!single&&level===n} onClick={()=>{setLevel(n);choose(0)}}>{n<0?w.all:'T'+n}</button>)}
      {single!==0&&<button className="mt-erase" onClick={()=>{choose(0);setLevel(-1)}}>{name(single)} <X size={14}/></button>}
      <span>{sheet.length} {w.found} · {data.tiers.battles.toLocaleString(lang)} {w.matches}</span>
    </div>
    <div className="mt-tier-grid mt-col">{heading('rank')}<span>{w.who}</span>{fields.map(heading)}<span>{w.weak}</span><span>{w.pair}</span></div>
    {sheet.map(r=><div key={r.id} className="mt-tier-grid mt-entry">
      <div className="mt-number">{tier(r)}<small>#{r.rank}</small></div>
      <div className="mt-person">{member(r.id,0)}</div>
      {fields.map(field=><div key={field} className={'mt-val mt-'+field}><small>{w[field]}</small>{pct(r[field])}</div>)}
      <div className="mt-opponents"><div className="mt-photos">{r.counters.map(member)}</div>{action('counter',r.id)}</div>
      <div className="mt-jump">{action('pair',r.id)}</div>
    </div>)}
    <p className="mt-note">{w.help}</p>
  </div>;

  const core=[selected,...pins];
  const teams=data.teams.filter(team=>core.every(id=>team.ids.includes(id)));
  const counts=new Map<number,typeof teams>();
  for(const team of teams) for(const id of new Set(team.ids)){
    if(core.includes(id))continue;
    if(!counts.has(id))counts.set(id,[]);
    counts.get(id)!.push(team);
  }
  const last=core.length===4;
  const canCounter=!!ranking||all.some(r=>r.counters.includes(selected));
  const peers=[...counts].sort((a,b)=>b[1].length-a[1].length || b[1][0].battles-a[1][0].battles);
  const reverse=all.filter(r=>r.counters.includes(selected)).map(r=>r.id);
  function opponents(title:string,ids:number[]){
    return <section className="mt-block"><h3>{title} <small>{ids.length}</small></h3>
      {!ids.length&&<p>{w.none}</p>}
      {ids.map(id=><div key={id} className="mt-rival"><div className="mt-person">{member(id,0)}</div>
        <button className="mt-action" title={w.change} aria-label={w.change+' · '+name(id)} onClick={()=>switchTo('counter',id)}>{lang==='vi'?'Xem':lang==='en'?'View':'查看'}<ChevronRight size={14}/></button>
      </div>)}
    </section>;
  }
  return <div className="mt-analysis">
    <div className="mt-summary">
      <div className="mt-person">{member(selected,0)}</div>
      <button onClick={focus} className="mt-switch"><Search size={15}/>{w.select}</button>
      {ranking?<>{tier(ranking)}{fields.slice(0,3).map(k=><div key={k}><small>{w[k]}</small><b>{pct(ranking[k])}</b></div>)}</>:<small>{w.noRank}</small>}
      <div className="mt-links">
        {mode==='counter' ? teams.length>0&&action('pair',selected) : canCounter&&action('counter',selected)}
        {teams.length>0&&<button className="meta-add" onClick={()=>showTeams(core)}>{w.view} ({teams.length})</button>}
      </div>
    </div>
    {mode==='counter'?<>
      <div className="mt-dual">
        {opponents(w.weak,ranking?.counters||[])}
        {opponents(w.strong,reverse)}
      </div>
      <p className="mt-note">{w.guide}</p>
    </>:<>
      <div className="mt-core">
        <h3>{last?w.replace:w.partners}</h3>
        {!last&&<p>{w.core}</p>}
        <div><strong>{w.with} · {core.length}/4</strong><span>{name(selected)}</span>
        {pins.map(id=><button key={id} onClick={()=>pin(pins.filter(x=>x!==id))}>{name(id)}<X size={13}/></button>)}
        {!!pins.length&&<button onClick={()=>pin([])}>{w.reset}</button>}</div>
      </div>
      <div className="mt-peer mt-col"><span>{w.who}</span><span>{last?w.matches:w.shared}</span><span>{last?w.win:w.portion}</span><span>{w.team}</span></div>
      {peers.map(([id,list])=>{
        const rate=last?list[0].win:100*list.length/teams.length;
        return <div className="mt-peer mt-entry" key={id}>
          <div className="mt-person">{member(id,0)}</div>
          <strong>{last?list[0].battles.toLocaleString(lang):list.length+' / '+teams.length}</strong>
          <div className="meta-win">{pct(rate)}<span><i style={{width:rate+'%'}}/></span></div>
          <div className="mt-links">
            {!last&&<button className="mt-action" title={w.pin} aria-label={w.pin+' · '+name(id)} onClick={()=>{pin([...pins,id]);window.scrollTo({top:0})}}><CirclePlus size={17}/>{w.pin}</button>}
            <button className="mt-action" onClick={()=>showTeams([...core,id])}>{w.view}<ChevronRight size={14}/></button>
          </div>
        </div>
      })}
      {!peers.length&&<p className="mt-note">{w.none}</p>}
      <p className="mt-note">{w.sample}</p>
    </>}
  </div>
}
