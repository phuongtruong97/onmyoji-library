'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const pvp=require('./update-meta.cjs');

const home='work/lineups';
const filePvP='public/meta/teams.json';
const filePvE='public/pve/teams.json';
const content='public/pve/content.json';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const json=data=>JSON.stringify(data,null,2)+'\n';
const mkdir=f=>fs.mkdirSync(f,{recursive:true});
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const when=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,19).replace('T',' ');

function atomic(file,body){
  mkdir(path.dirname(file));
  const tmp=file+'.'+process.pid+'.tmp';
  try{
    fs.writeFileSync(tmp,body);
    fs.renameSync(tmp,file);
  }finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
}
function saveJson(batch,file,value,body=json(value)){
  if(!fs.existsSync(file)||!equal(read(file),value))batch.set(file,body);
}
function snapshot(dir,file){
  if(!fs.existsSync(file))return;
  const copy=path.join(dir,'backup',file);
  mkdir(path.dirname(copy));
  fs.copyFileSync(file,copy,fs.constants.COPYFILE_EXCL);
}
function publish(dir,batch){
  const done=[];
  try{
    for(const [file,body] of batch){
      const backup=path.join(dir,'backup',file);
      assert(fs.existsSync(file)===fs.existsSync(backup) &&
        (!fs.existsSync(file)||fs.readFileSync(file).equals(fs.readFileSync(backup))),
        'Tệp vừa thay đổi khi đang chạy, xin thử lại: '+file);
      atomic(file,body);
      done.push(file);
    }
  }catch(e){
    for(const file of done.reverse()){
      const backup=path.join(dir,'backup',file);
      if(fs.existsSync(backup))atomic(file,fs.readFileSync(backup));
      else fs.unlinkSync(file);
    }
    throw e;
  }
}
function trend(oldRows,rows,key){
  const prev=new Map(oldRows.map(r=>[key(r),r]));
  let added=0,changed=0;
  for(const row of rows){
    const id=key(row);
    if(!prev.has(id))added++;
    else if(!equal(prev.get(id),row))changed++;
    prev.delete(id);
  }
  return '+'+added+' mới, '+changed+' thay đổi, '+prev.size+' rời bảng';
}
async function duels(batch,log,review){
  const old=read(filePvP);
  const result=pvp.validateUpdate(await pvp.collect());
  const names=new Set(read('public/data/shikigami_catalog.json').heroes.map(h=>h.name.zh));
  for(const [id,name] of Object.entries(result.names))
    if(!names.has(name)&&name!=='灶门祢豆子')review.push('PvP · Chưa có trong Excel: '+name+' (YYSRank '+id+')');
  log.push('PvP · '+result.updated+' · '+result.teams.length+' đội · '+trend(old.teams,result.teams,r=>[...r.ids].sort().join()));
  log.push('Tier List và khắc chế · '+result.tiers.updated+' · '+result.tiers.rows.length+' thức thần · '+trend(old.tiers.rows,result.tiers.rows,r=>r.id));
  saveJson(batch,filePvP,result,JSON.stringify(result).replaceAll('},{"ids"', '},\n{"ids"')+'\n');
}
async function guides(batch,log,review){
  const result=await require('./lineups/guide.cjs').load();
  review.push(...result.review);
  if(result.error)throw Error(result.error);
  const old=read(filePvE);
  assert(result.content.length>=read(content).length && result.teams.length>=old.length,'Thiếu đội hoặc phó bản PvE');
  for(const row of result.teams){
    assert(/^[a-z0-9]+-[a-z0-9]+$/.test(row.id),'ID đội không hợp lệ');
    if(!row.qr)continue;
    const qr='public/pve/'+row.id+'.json';
    if(result.qr[row.id])saveJson(batch,qr,result.qr[row.id],JSON.stringify(result.qr[row.id]));
    else assert(fs.existsSync(qr),'Thiếu QR '+row.id);
  }
  saveJson(batch,filePvE,result.teams);
  saveJson(batch,content,result.content);
  log.push('PvE · '+result.content.length+' mục · '+result.teams.length+' hướng dẫn · '+result.teams.filter(t=>t.qr).length+' QR · '+trend(old,result.teams,t=>t.id));
  log.push(...result.changes);
}
const handlers={pvp:duels,pve:guides};
const marker=name=>home+'/last-'+name+'.txt';
function due(now=Date.now()){
  const slot=pvp.weeklySlot(now);
  return ['pvp'].filter(name=>!fs.existsSync(marker(name))||!(Number(fs.readFileSync(marker(name),'utf8'))>=slot));
}
function lock(){
  mkdir(home);
  const file=home+'/running.pid';
  if(fs.existsSync(file)){
    const pid=Number(fs.readFileSync(file,'utf8'));
    let running=true;
    if(Number.isSafeInteger(pid)&&pid>0){
      try{process.kill(pid,0)}catch(e){running=e.code!=='ESRCH'}
    }
    if(running)throw Error('Đã có lượt cập nhật đang chạy. Hãy chờ lượt đó hoàn tất.');
    fs.unlinkSync(file);
  }
  fs.writeFileSync(file,String(process.pid),{flag:'wx'});
  return ()=>fs.unlinkSync(file);
}
async function run(modes,check=false){
  const release=lock();
  try{
    const start=Date.now();
    const dir=home+'/'+when().replace(/[: ]/g,'-')+'-'+start%1000+'-'+process.pid;
    const log=[when()+' · '+(check?'KIỂM TRA, KHÔNG GHI DỮ LIỆU WEB':'CẬP NHẬT ĐỘI HÌNH')];
    const review=[];
    const failed=[];
    mkdir(dir);
    for(const mode of modes){
      const batch=new Map();
      try{
        console.log('Đang kiểm tra '+mode.toUpperCase()+'…');
        if(mode==='pvp')snapshot(dir,filePvP);
        else{
          for(const f of fs.readdirSync('public/pve'))if(f.endsWith('.json'))snapshot(dir,'public/pve/'+f);
        }
        await handlers[mode](batch,log,review);
        if(!check){
          publish(dir,batch);
          atomic(marker(mode),String(pvp.weeklySlot(start)));
        }
        const count=[...batch.keys()].filter(f=>f.startsWith('public/')).length;
        log.push(mode.toUpperCase()+' · '+(check?'Dự kiến đổi ': 'Đã đổi ')+count+' tệp web.');
      }catch(e){
        failed.push(mode);
        log.push(mode.toUpperCase()+' · LỖI · '+e.message.slice(0,800));
      }
    }
    log.push('Cần kiểm tra · '+review.length);
    const report=log.join('\n')+'\n';
    const details=review.join('\n')+'\n';
    for(const folder of [dir,home]){
      atomic(folder+'/bao-cao.txt',report);
      atomic(folder+'/can-kiem-tra.txt',details);
    }
    console.log(report+'Báo cáo và bản sao lưu: '+path.resolve(dir));
    return failed;
  }finally{release()}
}
async function watch(){
  console.log('Chỉ cập nhật PvP lúc 12h00 thứ Tư (Việt Nam). Giữ cửa sổ mở. Ctrl+C để dừng.');
  console.log('Nếu đã bỏ lỡ, công cụ kiểm tra bù ngay. Nguồn lỗi sẽ được thử lại sau 30 phút.');
  let retry=0;
  for(;;){
    const modes=due();
    if(modes.length && Date.now()>=retry){
      try{
        const failed=await run(modes);
        retry=failed.length?Date.now()+1800000:0;
      }catch(e){
        console.error(e.message);retry=Date.now()+1800000;
      }
    }
    await new Promise(resolve=>setTimeout(resolve,60000));
  }
}
async function main(){
  process.chdir(path.resolve(__dirname,'..'));
  const mode=process.argv[2];
  if(mode==='--watch')return watch();
  if(mode==='--check-pvp'){
    if((await run(['pvp'],true)).length)process.exitCode=1;
    return;
  }
  assert(['--pvp','--pve','--check'].includes(mode),'Dùng --pvp, --pve, --watch hoặc --check');
  const modes=mode==='--check'?Object.keys(handlers):[mode.slice(2)];
  if((await run(modes,mode==='--check')).length)process.exitCode=1;
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={run,due,publish};
