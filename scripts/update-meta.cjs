const fs = require('node:fs');
const assert = require('node:assert/strict');
const source = 'https://yysrank.win/query/team';
const ranking = 'https://yysrank.win/shishen';
const output = 'public/meta/teams.json';

// Only the ranking table is public. The three portraits point from the
// ranked character to the opponents that counter them, not the reverse.
function readTiers(){
  const info=document.body.innerText.match(/统计自\s*([\d,]+)\s*场对局[\s\S]*?(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)/);
  const rows=[...document.querySelectorAll('table tbody tr')]
    .filter(tr=>tr.querySelector('a[href*="/shishen/"]'))
    .map(tr=>({
      c:[...tr.querySelectorAll('td')].slice(0,6).map(td=>td.innerText.trim()),
      h:[...tr.querySelectorAll('img')].map(im=>[im.closest('a')?.getAttribute('href')?.split('/').pop(),im.alt])
    }));
  return {rows,total:rows.length,updated:info?.[2],battles:Number(info?.[1].replaceAll(',',''))};
}

async function collectTiers(page){
  await page.goto(ranking,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForFunction(()=>document.body.innerText.includes('受制于') &&
    document.querySelectorAll('table tbody tr a[href*="/shishen/"]').length>=4,null,{timeout:60000});
  const first=await page.evaluate(readTiers);
  await page.waitForTimeout(1200);
  const result=await page.evaluate(readTiers);
  assert(result.total>=first.total && result.updated,'Incomplete tier list');
  return result;
}

// Read only the public ranking. No login, private endpoints or VIP detail requests.
async function collect() {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({headless:true,channel:process.env.META_BROWSER||undefined});
  try {
    const page = await browser.newPage({locale:'zh-CN', viewport:{width:1440,height:960}});
    await page.goto(source,{waitUntil:'domcontentloaded',timeout:60000});
    const selector = 'table tbody tr a[href*="/shishen/"]';
    await page.locator(selector).first().waitFor({timeout:60000});
    const size = page.getByText('20条/页',{exact:true});
    if (await size.count() && Number((await page.locator('body').innerText()).match(/共\s*(\d+)\s*个阵容/)?.[1])>=50) {
      await size.first().click();
      await page.getByRole('option',{name:'50条/页',exact:true}).first().click();
      await page.waitForFunction(s=>document.querySelectorAll(s).length>=250,selector,{timeout:15000});
    }
    const rows = [];
    let updated, reported;
    for (let i=0;i<100;i++) {
      const data = await page.evaluate(()=>{
        const info = document.body.innerText.match(/共\s*(\d+)\s*个阵容[\s\S]*?(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)/);
        return {
          updated:info?.[2], reported:Number(info?.[1]),
          rows:[...document.querySelectorAll('table tbody tr')].filter(tr=>tr.querySelector('a[href*="/shishen/"]')).map(tr=>({
            c:[...tr.querySelectorAll('td')].map(c=>c.innerText.trim()),
            h:[...tr.querySelectorAll('a[href*="/shishen/"]')].map(a=>[a.getAttribute('href').split('/').pop(),a.querySelector('img')?.alt])
          }))
        };
      });
      if (!i) ({updated,reported}=data);
      assert(data.rows.length && updated && data.updated===updated && data.reported===reported,'Source changed while reading');
      rows.push(...data.rows);
      const next = page.getByRole('button',{name:'下一页',exact:true}).first();
      await next.waitFor();
      if (await next.isDisabled()) return {rows,updated,reported,tiers:await collectTiers(page)};
      const previous = await page.locator(selector).evaluateAll(as=>as.slice(0,5).map(a=>a.href).join());
      await page.waitForTimeout(1100);
      await next.click();
      await page.waitForFunction(({selector,previous})=>{
        const links = [...document.querySelectorAll(selector)];
        return links.length>=5 && links.slice(0,5).map(a=>a.href).join()!==previous;
      },{selector,previous},{timeout:45000});
      await page.waitForTimeout(600);
    }
    throw Error('Unexpected page count');
  } finally { await browser.close(); }
}

function normalizeTiers(data,names) {
  const {battles,updated,total,rows}=data;
  assert(Number.isSafeInteger(battles) && battles>0 && total===rows.length && total>0);
  assert(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(updated));
  const seen=new Set();
  function percent(text){
    assert(/^\d+(\.\d+)?%$/.test(text) && parseFloat(text)<=100,'Invalid tier percentage');
    return parseFloat(text);
  }
  const list=rows.map(({c,h},i)=>{
    assert(+c[0]===i+1 && h.length===4,'Incomplete tier row '+(i+1));
    const [id,...counters]=h.map(([key,zh])=>{
      assert(/^[1-9]\d*$/.test(key) && zh && (!names[key]||names[key]===zh),'Inconsistent hero ID '+key);
      names[key]=zh;
      return +key;
    });
    const tier=c[1].match(/^T?(\d+)\s+/);
    assert(tier && c[1].endsWith(names[id]) && !seen.has(id) && new Set([id,...counters]).size===4,'Invalid tier row '+(i+1));
    seen.add(id);
    return {rank:i+1,id,tier:+tier[1],win:percent(c[2]),pick:percent(c[3]),ban:percent(c[4]),
      banWin:c[5]==='-'?null:percent(c[5]),counters};
  });
  return {updated,battles,rows:list};
}

function normalize({rows,updated,reported,tiers}) {
  assert(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(updated));
  // The displayed count is approximate. The last page can contain extra rows.
  assert(reported>0 && Math.abs(reported-rows.length)<=Math.min(50,Math.ceil(reported*0.05)),'Incomplete ranking');
  const names={}, seen=new Set();
  let last=100;
  const teams=rows.map(({h,c},i)=>{
    assert(Number(c[0])===i+1 && h.length===5,'Missing rank or member at '+(i+1));
    const ids=h.map(([id,zh])=>{
      assert(/^\d+$/.test(id) && zh && (!names[id]||names[id]===zh));
      names[id]=zh;
      return Number(id);
    });
    const key=[...ids].sort().join();
    assert(!seen.has(key),'Repeated team '+key);
    seen.add(key);
    const win=Number(c[2].replace(/%$/,''));
    const match=c[3].replaceAll(',','').match(/^([\d.]+)%\s*\/\s*(\d+)$/);
    const seconds=Number(c[4]);
    assert(c[2].endsWith('%') && win>=0 && win<=last && match && +match[1]>=0 && +match[1]<=100 && +match[2]>=100 && seconds>0 && Number.isFinite(seconds),'Unexpected data at '+(i+1));
    last=win;
    return {ids,win,pick:+match[1],battles:+match[2],seconds};
  });
  return {updated,names,tiers:normalizeTiers(tiers,names),teams};
}
// Most recent Wednesday at noon in UTC+7. No OS scheduler or Git integration.
function weeklySlot(now=Date.now()){
  const local=new Date(now+7*3600000);
  const noon=Date.UTC(local.getUTCFullYear(),local.getUTCMonth(),local.getUTCDate()-(local.getUTCDay()+4)%7,5);
  return now<noon ? noon-7*86400000 : noon;
}
async function run(){
  const incoming=process.argv[2]==='--from'? JSON.parse(fs.readFileSync(process.argv[3],'utf8')):await collect();
  if(process.argv[2]==='--from' && process.argv[4]) incoming.tiers=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
  const result=validateUpdate(incoming);
  publish(result);
}
function validateUpdate(incoming){
  const result=normalize(incoming);
  if (fs.existsSync(output)) {
    const old=JSON.parse(fs.readFileSync(output,'utf8'));
    assert(old.updated<=result.updated && (!old.tiers||old.tiers.updated<=result.tiers.updated),'Older ranking');
    if(old.tiers && old.tiers.updated===result.tiers.updated)
      assert(result.tiers.rows.length>=old.tiers.rows.length,'Truncated tier list');
  }
  return result;
}
function publish(result){
  fs.mkdirSync('public/meta',{recursive:true});
  const body=JSON.stringify(result).replaceAll('},{"ids"', '},\n{"ids"')+'\n';
  if (!fs.existsSync(output) || fs.readFileSync(output,'utf8').replaceAll('\r\n','\n')!==body) {
    const tmp=output+'.'+process.pid+'.tmp';
    fs.writeFileSync(tmp,body);
    fs.renameSync(tmp,output);
  }
  console.log(result.updated,result.teams.length,'đội hình ·',result.tiers.rows.length,'thức thần xếp hạng ·',result.tiers.battles,'trận');
}
async function watch(){
  console.log('Thứ Tư lúc 12h00 (Việt Nam). Giữ cửa sổ này mở. Ctrl+C để dừng.');
  let retry=0;
  while(true){
    const due=weeklySlot();
    const mtime=fs.existsSync(output)?fs.statSync(output).mtimeMs:0;
    const marker='work/meta/last-checked.txt';
    const checked=fs.existsSync(marker)?Number(fs.readFileSync(marker,'utf8')):0;
    // The source date survives a local checkout or recopy of the JSON file.
    const current=mtime?JSON.parse(fs.readFileSync(output,'utf8')):null;
    const date=current?.tiers?[current.updated,current.tiers.updated].sort()[0].slice(0,10):'';
    if((!date||Math.max(checked,Date.parse(date+'T00:00:00+08:00')||0)<due) && Date.now()>=retry){
      try{
        await run();
        fs.mkdirSync('work/meta',{recursive:true});
        fs.writeFileSync(marker,String(due));
      }catch(e){
        console.error('Chưa cập nhật được. Giữ bảng cũ và thử lại sau 30 phút.',e.message);
        retry=Date.now()+1800000;
      }
    }
    await new Promise(resolve=>setTimeout(resolve,60000));
  }
}
if(require.main===module) (process.argv.includes('--watch')?watch():run()).catch(e=>{ console.error(e); process.exitCode=1; });
module.exports={collect,validateUpdate,normalize,weeklySlot,readTiers,collectTiers};
