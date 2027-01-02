import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import type soulData from '@/public/data/souls.json';

export type Entry = {
  label:string;
  name:string;
  avatar:ReactNode;
  details?:ReactNode;
  noLink?:boolean;
  soul?:typeof soulData.souls[number];
};
type Active={trigger:HTMLButtonElement;url:string;item:Entry;touch:boolean};
type Actions={show:(trigger:HTMLButtonElement,touch:boolean)=>void;leave:()=>void};
const Context=createContext<Actions|null>(null);

export function Preview({url,children,qrId,label}:{url:string;children:ReactNode;qrId?:number;label?:string}){
  const actions=useContext(Context)!;
  return <button type="button" className="pv-reference" data-pv-url={url} data-qr-id={qrId}
    aria-label={label} aria-haspopup="dialog"
    onPointerEnter={e=>{if(e.pointerType==='mouse')actions.show(e.currentTarget,false)}}
    onPointerLeave={e=>{if(e.pointerType==='mouse')actions.leave()}}
    onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))actions.show(e.currentTarget,false)}}
    onBlur={actions.leave}
    onClick={e=>actions.show(e.currentTarget,(e.nativeEvent as PointerEvent).pointerType!=='mouse')}>{children}</button>
}

export function PreviewScope({entries,lang,children}:{entries:Map<string,Entry>;lang:'vi'|'en'|'zh';children:ReactNode}){
  const [active,setActive]=useState<Active|null>(null);
  const card=useRef<HTMLElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const cancel=useCallback(()=>clearTimeout(timer.current),[]);
  const dismiss=useCallback(()=>{cancel();setActive(null)},[cancel]);
  const actions=useMemo(()=>({
    show(trigger:HTMLButtonElement,touch:boolean){
      cancel();
      const url=trigger.dataset.pvUrl!;
      const item=entries.get(url);
      if(item)setActive({trigger,url,item,touch});
    },
    leave(){
      cancel();
      timer.current=setTimeout(()=>setActive(old=>old?.touch?old:null),160);
    }
  }),[entries,cancel]);
  useEffect(()=>cancel,[cancel]);
  useLayoutEffect(()=>{
    if(!active)return;
    const el=card.current!;
    const anchor=active.trigger;
    function position(){
      const r=anchor.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight;
      if(!anchor.isConnected||!r.width||r.top>h||r.bottom<0){dismiss();return}
      const width=el.offsetWidth,height=el.offsetHeight;
      const below=h-r.bottom,above=r.top;
      const left=Math.min(w-width-10,Math.max(10,r.left+(r.width-width)/2));
      const top=below>=height+10||below>above?r.bottom+8:r.top-height-8;
      el.style.left=left+'px';
      el.style.top=Math.max(10,Math.min(h-height-10,top))+'px';
    }
    function outside(e:Event){
      const target=e.target as Node;
      if(!el.contains(target)&&!anchor.contains(target))dismiss();
    }
    function key(e:KeyboardEvent){
      if(e.key==='Escape'){if(el.contains(document.activeElement))anchor.focus({preventScroll:true});dismiss()}
      if(e.key==='Tab'&&!e.shiftKey&&document.activeElement===anchor){
        const next=el.querySelector<HTMLElement>('a,button');
        if(next){e.preventDefault();next.focus({preventScroll:true})}
      }
    }
    position();
    anchor.setAttribute('aria-expanded','true');
    window.addEventListener('resize',position);
    window.addEventListener('scroll',position,true);
    document.addEventListener('pointerdown',outside,true);
    document.addEventListener('focusin',outside,true);
    document.addEventListener('keydown',key);
    return ()=>{
      anchor.removeAttribute('aria-expanded');
      window.removeEventListener('resize',position);
      window.removeEventListener('scroll',position,true);
      document.removeEventListener('pointerdown',outside,true);
      document.removeEventListener('focusin',outside,true);
      document.removeEventListener('keydown',key);
    };
  },[active,dismiss]);
  const item=active?.item, soul=item?.soul;
  const text={vi:['Mở trang','Đóng','HIỆU QUẢ BỘ','Không có'],en:['Open page','Close','SET BONUS','None'],zh:['前往','关闭','件套效果','无']}[lang];
  return <Context.Provider value={actions}>
    {children}
    {active&&item&&createPortal(
      <aside ref={card} role="dialog" aria-label={item.name} className="recommend-soul-tooltip pv-popover"
        onPointerEnter={cancel} onPointerLeave={e=>{if(e.pointerType==='mouse')actions.leave()}}
        onFocus={cancel}>
        <header>{item.avatar}<div><small>{item.label}</small><strong>{item.name}</strong></div></header>
        {item.details}
        {!item.noLink&&<a className="pv-go" href={active.url} title={text[0]+' '+item.name} aria-label={text[0]+' '+item.name}><ArrowUpRight size={20}/></a>}
        {active.touch&&<button className="pv-close" type="button" onClick={dismiss} aria-label={text[1]}><X size={17}/></button>}
        {soul&&([2,4] as const).map(count=>{
          const effect=count===2?soul.set2:soul.set4;
          return <section key={count} className={count===4?'set-four':''}><b>{count}</b>
            <div><span>{lang==='zh'?count+text[2]:text[2]+' '+count}</span><p>{effect[lang]||effect.vi||text[3]}</p></div>
          </section>
        })}
      </aside>,document.body)}
  </Context.Provider>
}
