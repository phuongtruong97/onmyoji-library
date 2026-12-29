const assert = require('node:assert/strict');
const fs = require('node:fs');
const {spawnSync} = require('node:child_process');

// Read only visible team cards from the public guide. No login or private endpoints.
function cardsOnPage() {
  const text=(e,s)=>e.querySelector(s)?.innerText?.trim()||'';
  return [...document.querySelectorAll('.team-card:has(.team-name)')].map(c=>({
    title:text(c,'.team-name'),code:text(c,'.team-code-code'),onmyoji:text(c,'.card-onmyoji'),
    pet:[...c.querySelectorAll('.card-onmyoji img[title]')].find(i=>/^(镇墓兽|火灵|茨球|小黑|针女|薙魂|月魔兔|狐火)( |$)/.test(i.title))?.title||'',
    meta:text(c,'.team-meta'),src:text(c,'.team-source'),video:c.querySelector('.team-source a')?.href,
    members:[...c.querySelectorAll('.card-member')].map(m=>[text(m,'.cm-name'),
      [...m.querySelectorAll('.cs img')].map(i=>i.title),text(m,'.cm-detail'),text(m,'.cm-metric')])
  }));
}

async function bitmap(locator){
  const sharp=require('sharp');
  const png=await locator.screenshot({animations:'disabled',timeout:8000});
  const {data,info:{width,height}}=await sharp(png).removeAlpha().greyscale().raw().toBuffer({resolveWithObject:true});
  assert(width>=80 && height>=80 && width<=1800 && height<=1800,'QR không đúng kích thước');
  const stride=Math.ceil(width/8);
  const bytes=Buffer.alloc(stride*height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)
    if(data[y*width+x]<128)bytes[y*stride+(x>>3)]|=128>>(x%8);
  return {width:stride*8,bitmap:[bytes.toString('hex')]};
}

async function collect(cats){
  const {chromium}=require('playwright');
  const browser=await chromium.launch({channel:process.env.META_BROWSER||undefined,headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1050},locale:'zh-CN',deviceScaleFactor:1});
    const guide={};
    for(const cat of cats){
      console.log('PvE · '+cat.vi);
      const url=new URL(cat.url);
      assert(url.origin==='https://yys-guide.online'&&url.pathname==='/teams'&&url.searchParams.get('cat'),'URL phó bản không hợp lệ');
      const res=await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000});
      assert(res?.ok(),'Không tải được '+cat.vi);
      const cards=page.locator('.team-card:has(.team-name)');
      await page.waitForFunction(crumb=>Array.from(document.querySelectorAll('.breadcrumb')).some(e=>e.innerText.replace(/\s/g,'')===crumb.replace(/\s/g,'')),cat.zh,{timeout:30000});
      await page.waitForTimeout(1100);
      assert(new URL(page.url()).searchParams.get('cat')===url.searchParams.get('cat'),'Sai phó bản '+cat.vi);
      const rows=await page.evaluate(cardsOnPage);
      const desc=await page.locator('.sub-desc').allInnerTexts();
      assert((rows.length||desc.some(s=>s.trim())) && rows.length<500,'Số đội bất thường');
      for(let i=0;i<rows.length;i++){
        if(!rows[i].code)continue;
        const box=cards.nth(i).locator('.qr-box:visible').first();
        if(!await box.count())continue;
        const graphic=box.locator('canvas:visible,svg:visible,img:visible').first();
        try{
          Object.assign(rows[i],await bitmap(await graphic.count()?graphic:box));
        }catch(e){console.warn(cat.vi+' #'+(i+1)+' · '+e.message.split('\n')[0])}
      }
      assert.deepEqual(await page.evaluate(cardsOnPage),rows.map(({width,bitmap,...fields})=>fields),
        'Danh sách thay đổi khi đang đọc '+cat.vi);
      guide[cat.id]={path:cat.zh,desc,rows};
    }
    return guide;
  }finally{await browser.close()}
}

function prepare(data){
  const proc=spawnSync(process.env.LINEUP_PYTHON||'python',['-B','scripts/lineups/prepare.py'],{
    input:JSON.stringify(data),encoding:'utf8',windowsHide:true,timeout:180000,maxBuffer:32*1024*1024,
    env:{...process.env,PYTHONUTF8:'1',PYTHONOPTIMIZE:'0'}
  });
  if(proc.error)throw proc.error;
  if(proc.status!==0)throw Error(proc.stderr.trim().slice(-700)||'Lỗi khi kiểm tra PvE');
  return JSON.parse(proc.stdout);
}
async function load(){
  const categories=JSON.parse(fs.readFileSync('scripts/lineups/categories.json','utf8'));
  return prepare(await collect(categories));
}
module.exports={collect,prepare,load};
