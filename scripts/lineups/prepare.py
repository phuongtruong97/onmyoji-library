"""Normalize public team pages for the local web catalogue."""
import hashlib,json,re,sys
from collections import Counter
from pathlib import Path
from team_qr import scan, entries, decode_saved
from editorial import first,overview
from translate import metrics
from conditions import stats

BASE=Path(__file__).parent
def read(path):
    return json.loads(Path(path).read_text('utf-8-sig'))
def key(s):
    return hashlib.sha256(s.encode()).hexdigest()[:24]

words=read(BASE/'phrases.json')
words.update({'大缘':'Phưởng Nguyện Duyên Kết Thần','SP花鸟':'Họa Thế Hoa Điểu Quyển','SP千姬':'Kình Tịch Thiên Cơ','SP缘':'Phưởng Nguyện Duyên Kết Thần','SP缘结神':'Phưởng Nguyện Duyên Kết Thần','sp千姬':'Kình Tịch Thiên Cơ','SP桃花':'Chước Hoa Đào Hoa Yêu','SP面':'Không Tương Diện Linh Khí','SP草':'Miểu Niệm Huỳnh Thảo','其它':'còn lại','大舅':'Ngọc Tảo Tiền','大缘':'Phưởng Nguyện Duyên Kết Thần','琴师':'Yêu Cầm Sư','小缘':'Duyên Kết Thần','妖琴':'Yêu Cầm Sư','草人':'người rơm','其他人':'các vị trí còn lại','全员':'cả đội','增伤式神':'thức thần tăng sát thương','速度':'Tốc','随意':'tùy ý','镇荒须':'Tu Tá Chi Nam (Trấn Mộ Thú + Hoang Khô Lâu)','海荒须':'Tu Tá Chi Nam (Hải Nguyệt Hỏa Ngọc + Hoang Khô Lâu)','雪速':'tốc Tuyết Ngự Tiền','一速':'đi đầu','神无':'Thần Vô Nguyệt','其余':'còn lại','普攻':'đánh thường','锁普攻':'Khóa đánh thường','达摩':'Đạt Ma','须佐之男':'Tu Tá Chi Nam','输出':'sát thương','任意':'tùy ý','式神':'thức thần','其它式神':'thức thần còn lại','其余式神':'thức thần còn lại','无要求':'không yêu cầu','阴阳师':'Âm Dương Sư','丑时之女':'Sửu Nữ','蚌精':'Bạng Tinh','战斗':'Chiến đấu','通关':'Vượt ải','平替':'Thay thế','建议':'Gợi ý','御魂要求':'Yêu cầu ngự','面板参考':'Chỉ số tham khảo','阴阳师技能':'Kỹ năng Âm Dương Sư','技能要求':'Yêu cầu kỹ năng','属性':'Chỉ số','开局':'Mở trận','打法流程':'Trình tự thao tác','通用':'Dùng chung','替换式神':'Thức thần thay thế','说明':'Giải thích','参考':'Tham khảo','小怪':'quái nhỏ','阴阳术':'Âm Dương Thuật','通灵·疾风':'Thông Linh · Tật Phong','疾风':'Tật Phong'})
words.update({
'吞':'Quỷ Vương Tửu Thôn Đồng Tử','源':'Minamoto no Yorimitsu','八百':'Yao Bikuni','桃':'Đào Hoa Yêu','清':'Thanh Cơ','铃':'Linh Ngạn Cơ','修':'Asura','祸':'Họa Tân Thần','饭':'Phạn Tứ','因':'Nhân Phiên Huy Dạ Cơ','岳':'Bất Kiến Nhạc','不见':'Bất Kiến Nhạc','蝎':'Hạt Nữ','蝶':'Hồ Điệp Tinh','灯':'Thanh Hành Đăng','面':'Diện Linh Khí','小白':'Bạch Tàng Chủ','咲':'Mộc Hoa Khai Da Cơ','丑':'Sửu Nữ','兔':'Sơn Thố','龙':'Long Ngâm Linh Lộc Ngự Tiền','sp紧':'Dao Âm Khẩn Na La','sp铃':'Thiên Hỏa Mệnh Linh Ngạn Cơ','sp草':'Miểu Niệm Huỳnh Thảo',
'星':'Tinh','豹眼':'Báo Nhãn','灭、星':'Diệt, Tinh','机制：':'Cơ chế','大缘可换拉条式神（如：妖琴、弥豆子、兔子、卑）':'Có thể thay Phưởng Nguyện Duyên Kết Thần bằng thức thần kéo thanh hành động như Yêu Cầm Sư, Nezuko, Sơn Thố hoặc Himiko.',
'速,X,防/生/爆/暴 · 总速度>280 · 妖术':'Tốc, X, Thủ/Máu/STCM/CM · Tổng tốc > 280 · Dùng kỹ năng',
'琴月齐鸣':'Cầm Nguyệt Tề Minh','咏叹巧韵':'Vịnh Thán Xảo Vận','齐鸣':'Tề Minh','巧韵':'Xảo Vận','诸律':'Chư Luật','琴月':'Cầm Nguyệt','破阵':'Phá Trận','三齐鸣':'3 Tề Minh','余音':'Dư Âm','契灵术':'Thuật Khế Linh','多巧韵':'nhiều Xảo Vận','多星':'nhiều Tinh','3灭':'3 Diệt','神鸟':'Thần Điểu','天下布武':'Thiên Hạ Bố Vũ','鬼神之策':'Quỷ Thần Chi Sách','破阵奏曲':'Phá Trận Tấu Khúc','秘术·豹眼':'Bí Thuật · Báo Nhãn','秘术·影分身':'Bí Thuật · Ảnh Phân Thân','召唤·炼狱':'Triệu Hồi · Luyện Ngục'})
words.update({'sp吞':'Quỷ Vương Tửu Thôn Đồng Tử','美':'Y Tà Na Mỹ','鼠':'Thiết Thử','晴明技能、等级任意':'Seimei tùy cấp và kỹ năng','八华斩':'Bát Hoa Trảm','高生命狗粮':'phôi nhiều máu','阴阳师带源博雅':'Dùng Hiromasa','sp追':'Lưu Quang Truy Nguyệt Thần','sp蛇':'Thần Đọa Bát Kỳ Đại Xà','sp大蛇':'Thần Đọa Bát Kỳ Đại Xà','座敷':'Tọa Phu Đồng Tử','座':'Tọa Phu Đồng Tử','sp惠':'Thần Huy Huệ Bỉ Thọ','SP铃鹿':'Long Ngâm Linh Lộc Ngự Tiền','sp清姬':'Phược Cốt Thanh Cơ','麓丸':'Lộc Minh Đại Nhạc Hoàn','音':'Hatsune Miku','月':'Nguyệt Độc','烬':'Tẫn Thiên Ngọc Tảo Tiền','帝':'Đế Thích Thiên','sp花':'Dạ Mịch Bỉ Ngạn Hoa','帝蝎不带35位置':'Đế Thích Thiên và Hạt Nữ bỏ ngự vị trí 3 và 5','双白蛋':'2 Phụng Vi Đạt Ma','吸':'Hấp Huyết Cơ','sp灯':'Phù Thế Thanh Hành Đăng','林':'Luyện Ngục Tỳ Mộc Đồng Tử','卷':'Họa Thế Hoa Điểu Quyển','sp卷':'Họa Thế Hoa Điểu Quyển','黑':'Hắc Đồng Tử','申屠':'Thân Đồ Tử Dạ','鸦':'Nha Thiên Cẩu','速':'tốc','藤原':'Fujiwara no Michinaga','小美':'Y Tà Na Mỹ','待验证':'Chưa được xác minh','号':'số','平':'Bình Tướng Môn','sp狐': 'Bản Chân Tam Vĩ Hồ', 'sp夜叉姬': 'Thời Diệu Lang Dạ Xoa Cơ', 'sp桃花妖': 'Chước Hoa Đào Yêu','sp红叶':'Tâm Thú Quỷ Nữ Hồng Diệp','SP空面':'Không Tương Diện Linh Khí','sp缚姬':'Phược Cốt Thanh Cơ','因幡':'Nhân Phiên Huy Dạ Cơ','不满2':'kỹ năng 2 chưa tối đa của','火灵为267':'267 nếu mang Hỏa Linh','SP辉夜姬':'Nhân Phiên Huy Dạ Cơ','SP酒吞童子':'Quỷ Vương Tửu Thôn Đồng Tử','SP云外镜':'Thiền Tâm Vân Ngoại Kính','锁破阵':'khóa Phá Trận','sp花鸟卷':'Họa Thế Hoa Điểu Quyển','那美':'Y Tà Na Mỹ','层':'tầng','石长姬放在最右侧；保存阵容后退出重进，之后即可挂机。':'Đặt Thạch Trường Cơ ngoài cùng bên phải. Lưu đội, thoát và vào lại để đánh tự động.',
'速度不作硬性要求（视频称P1不用操心配速）；画面面板速度参考：食灵约138 > 祸津神约132 > 须佐之男约128。':'Lượt 1 không bắt buộc chỉnh tốc. Tham khảo trong video · Thực Linh khoảng 138 > Họa Tân Thần khoảng 132 > Tu Tá Chi Nam khoảng 128.',
'腹肌':'Phược Cốt Thanh Cơ','影分身':'Ảnh Phân Thân','博雅':'Hiromasa','猫川爆伤要＞神丑腹':'STCM Miêu Xuyên cao hơn Thần Vô Nguyệt, Sửu Nữ và Phược Cốt Thanh Cơ'})
folded={k.lower():v for k,v in words.items()}
translation=read(BASE/'vi.json')
pattern=re.compile('|'.join(re.escape(n) for n in sorted(words,key=len,reverse=True) if n),re.I)
def replace(s):
    return pattern.sub(lambda m:' '+folded[m[0].lower()]+' ',s)
def clean(t):
    t=t.replace('＞','>').replace('＜','<').replace('、',', ').replace('，',', ').replace('（',' (').replace('）',')').replace('；',' • ').replace('：',' · ').replace('。','. ')
    t=re.sub(r' *([<>≤≥]) *',r' \1 ',t)
    t=re.sub(' +',' ',t)
    return re.sub(r' +([.,;)])',r'\1',t).replace('( ','(').strip()
def has_zh(s):
    return re.search('[一-龥]',s)
def vi(s,report,kind=''):
    s=s.strip()
    if not s:return ''
    if s in words:return words[s]
    if kind=='stats':
        try:return stats(s)
        except ValueError:pass
    if kind=='speed':
        s=re.sub('^配速[:： >＞]*','',s)
    temp=replace(s)
    if not has_zh(temp):return clean(temp)
    t=translation.get(key(s)) or translation.get(key('配速'+s))
    if t:
        t=re.split(r'\n+\s*\d{3,4}\. ',t)[0]
        t=re.sub(r'Trùm (?:Quỷ Gặp Gỡ|Gặp gỡ Quỷ|Gặp Quỷ|Quỷ) ', 'Boss Phùng Ma · ',t)
        t=t.replace('Hầm ngục Chạy Nhanh Bí Mật','Bí Văn Cạnh Tốc').replace('Đầy đủ 23 kỹ năng','Tối đa K2, K3').replace('Đầy đủ 3 kỹ năng','Tối đa K3').replace('23 kỹ năng','K2, K3').replace('Shikigami','Thức thần').replace('shikigami','thức thần').replace('Chỉ số đầu ra','Ưu tiên sát thương').replace('chỉ số đầu ra','ưu tiên sát thương').replace('Crit DMG','STCM').replace('Crit','CM').replace('Foxfire','Hồ Hỏa')
        if kind=='speed':t=re.sub(r'^(?:Tốc độ|Tốc|Phối tốc|Nhịp độ)\s*[:：]?\s*','',t,flags=re.I)
        if has_zh(t) and '@' not in t:t=replace(t)
        return clean(t)
    report('Cần dịch '+s)
    return 'Xem hướng dẫn gốc'
def notes(r,report):
    lines=[s.strip() for s in r['meta'].splitlines() if s.strip()]
    speeds=[];body=[]
    take=False
    for s in lines:
        if s in ['配速','速度','配速：']:take=True;continue
        if take or s.startswith('配速') or ('>' in s.replace('＞','>') and not body and not speeds and len(s)<100 and s.count('>')+s.count('＞')>=2):
            speeds.append(vi(s,report,'speed'));take=False
        else:body.append(vi(s,report))
    if key(r['meta'])=='5900a7d05699c4ba98000a15':
        return 'Tuyết Ngự Tiền > 158 > Minamoto no Yorimitsu, Dao Âm Khẩn Na La, Thiên Hỏa Mệnh Linh Ngạn Cơ và các vị trí còn lại',first
    return '\n'.join(speeds),'\n'.join(body)

souls={s['name']['zh']:s['id'] for s in read('public/data/souls.json')['souls']}
souls.update({'散件':-1,'不带御魂':-2,'稻荷穗箭':souls['稻荷·穗箭']})
qr_souls=read(BASE/'soul-ids.json')
heroes={h['name']['zh']:h['id'] for h in read('public/data/shikigami_catalog.json')['heroes']}
heroes.update({'白蛋':412,'夏目&猫老师':-576,'灶门祢豆子':-360,'申屠子夜':-567,'坂田银时':-397,'闻人翊悬':-553})
masters={'晴明':1,'神乐':2,'八百比丘尼':3,'源博雅':4,'源赖光':5,'藤原道长':6}
pets={'镇墓兽':7001,'火灵':7002,'茨球':7003,'小黑':7004,'针女':7005,'薙魂':7006,'月魔兔':7007,'狐火':7008}
metrics.update({'抵抗':'Kháng','速度':'Tốc','暴击':'Chí mạng','效果命中':'Chính xác'})
def game_id(n):
    return {607:608,608:607}.get(n,abs(n))
def identity(members):
    return sorted(game_id(m['id']) for m in members)
names={h['id']:h['name']['vi']for h in read('public/data/shikigami_catalog.json')['heroes']}
names.update({-576:'Natsume & Nyanko-sensei',-553:'Văn Nhân Dực Huyền',-397:'Sakata Gintoki',-567:'Thân Đồ Tử Dạ',-360:'Nezuko'})
def team_title(title,members,duration):
    items=[]
    if duration:items.append(duration)
    pace=re.search(r'([\d.]+(?:-[\d.]+)?)紧\)',title)
    if pace:items.append('Dao Âm Khẩn Na La '+pace[1]+' tốc')
    for chinese,label in [('单体本','Đơn mục tiêu'),('非厚蚌精','Khiên Bạng Tinh mỏng'),('地鬼群体','Đánh diện rộng'),('照紧蝶','Mộng Dẫn Hồ Điệp Tinh'),('祸照紧草','Họa Tân Thần + Miểu Niệm Huỳnh Thảo')]:
        if chinese in title:items.append(label)
    for rg,fmt in [(r'(\d+(?:[-/]\d+)*(?:-番外)?)层','Tầng {}'),(r'(\d+)-番外','Tầng {} đến ngoại truyện'),(r'(4[45]00)','{} điểm'),(r'([\d.~]+)(?:亿|e登顶)','{} trăm triệu'),(r'(\d+)(?:万|w\+)','{} vạn'),(r'阵容([一二三四五六七])','Đội {}'),(r'阵容码(\d+)','Mẫu {}'),(r'(\d+)狗粮','Nuôi {} phôi')]:
        match=re.search(rg,title)
        if match:items.append(fmt.format(match[1].translate(str.maketrans('一二三四五六七','1234567'))))
    if re.fullmatch(r'[0-9-]+',title):items.append('Tầng '+title)
    for keys in [('馆主一阵/二阵|Chủ quán lượt 1 và 2','馆主一阵|Chủ quán lượt 1','馆主二阵|Chủ quán lượt 2'),('极|Cực','普通|Thường'),('萌新|Người mới','中低配|Yêu cầu vừa và thấp','低配|Dễ build','中配|Tầm trung','高配|Yêu cầu cao','面板要求较高|Yêu cầu cao'),('半自动|Bán tự động','半挂机|Bán tự động','自动|Tự động','挂机|Tự động','速刷|Đánh nhanh'),('除易碎外|Trừ Dễ vỡ','易碎|Dễ vỡ','疾行|Tật Hành','狂风|Cuồng Phong','咒术|Chú Thuật','巧劲|Xảo Kình','斗魂|Đấu Hồn'),('通用|Dùng chung','单人|Đánh đơn','献祭蝎|Hiến tế Hạt Nữ','不觉醒蝎女|Hạt Nữ chưa thức tỉnh','无重复式神|Không lặp thức thần','全员普攻|Cả đội đánh thường')]:
        for entry in keys:
            zh,vn=entry.split('|')
            if zh in title:
                items.append(vn)
                break
    if 'PVP' in title or 'PVE' in title:items.append(('PvP' if 'PVP' in title else 'PvE')+' · '+('Phá Trận + Thần Điểu' if '神鸟'in title else 'Xảo Vận + Tề Minh'))
    core=list(dict.fromkeys(names[m['id']] for m in members if m['id']not in (410,412,413)))
    if core and not any(x in title for x in ('照紧蝶','祸照紧草')):items.append(' + '.join(core[:2]))
    return ' · '.join(items) or 'Đội hình mẫu'
def build_row(cat,r,report):
    if not r['title'] or len(r['members'])not in (5,6):raise ValueError('Thiếu tên hoặc thành viên')
    code=r['code'].strip()
    if code and not re.fullmatch(r'\|TA\|[0-9a-fA-F]{32}',code):raise ValueError('Mã không hợp lệ')
    leader,*skills=r['onmyoji'].splitlines()
    if leader not in masters:raise ValueError('Âm Dương Sư '+leader)
    pet,*petnotes=r.get('pet','').split(' · ')
    if pet and pet not in pets:report('Khế Linh '+pet)
    members=[]
    for name,sets,stats,goal in r['members']:
        if name not in heroes:raise ValueError('Thức thần chưa có '+name)
        if any(s not in souls for s in sets):raise ValueError('Ngự chưa biết '+str(sets))
        # Một số thẻ để trống ô bộ ngự nhưng ghi rõ Tán Kiện trong yêu cầu.
        if sets==['不带御魂'] and '散件' in stats and '不带御魂' not in stats:
            sets=['散件']
        members.append(dict(id=heroes[name],souls=[souls[s]for s in sets],qrSouls=[qr_souls.get(s)for s in sets],
                            stats=vi(stats,report,'stats'),goal=metrics.get(goal.removeprefix('指标：'),'')))
    speed,body=notes(r,report)
    if any(x[0]=='雪女' for x in r['members']) and not any(x[0]=='雪御前' for x in r['members']):speed=speed.replace('Tuyết Ngự Tiền','Tuyết Nữ')
    team_names={m[0]for m in r['members']}
    for base,sp in [('紧那罗','瑶音紧那罗'),('缘结神','纺愿缘结神'),('铃彦姬','天火命铃彦姬'),('千姬','鲸汐千姬')]:
        if sp in team_names and base not in team_names:
            short,full=names[heroes[base]],names[heroes[sp]]
            if full.endswith(short):
                speed=re.sub('(?<!'+re.escape(full[:-len(short)])+')'+re.escape(short),full,speed)
    speed=speed.replace('còn lại thức thần','các thức thần còn lại')
    master=masters[leader];bond=pets.get(pet,0)
    mat=r.get('matrix')
    if not mat and r.get('bitmap'):
        try:mat=scan(r)[0]
        except Exception:report('QR không đọc được')
    warning=''
    qrInfo=[]
    if mat:
        pack=entries(decode_saved(mat))
        target=Counter(identity(members));actual=Counter(z[0]for z in pack[1:])
        if target!=actual:
            if set(target-actual)<={410,412,413} and set(actual-target)<={410,412,413,232}:
                warning='Mã dùng biến thể khác ở vị trí nuôi Đạt Ma.'
            else:
                warning='Thành viên trong mã khác đội minh họa. Đã ẩn mã để tránh nhập nhầm.'
                report(warning);mat=None;code=''
        if mat:
            qrMaster={10:1,11:2,12:3,13:4,15:5,16:6}.get(pack[0][0],master)
            if qrMaster!=master:
                qrInfo.append('Âm Dương Sư trong QR là '+{1:'Seimei',2:'Kagura',3:'Yao Bikuni',4:'Hiromasa',5:'Minamoto no Yorimitsu',6:'Fujiwara no Michinaga'}[qrMaster]+'.')
            if pack[0][5]:
                n=pack[0][5][0]
                if 100<=n<=107:
                    if not bond:bond=n+6901
                    elif bond!=n+6901:
                        qrInfo.append('Khế Linh trong QR là '+['Trấn Mộ Thú','Hỏa Linh','Tỳ Cầu','Tiểu Hắc','Châm Nữ','Thế Hồn','Nguyệt Ma Thố','Hồ Hỏa'][n-100]+'.')
            elif bond:qrInfo.append('QR chưa gắn Khế Linh như trong hướng dẫn.')
            for m in members:
                hits=[z for z in pack[1:] if z[0]==game_id(m['id'])]
                if len(hits)!=1:continue
                try:actual_ids=[s[0]for s in hits[0][5][4] if isinstance(s,list) and s]
                except (IndexError,TypeError):continue
                if actual_ids and m['qrSouls'] and all(m['qrSouls']) and sorted(m['qrSouls'])!=sorted(actual_ids):
                    report('Bộ ngự QR khác mô tả ở #'+str(m['id']))
                    m['altQrSouls']=actual_ids
                    if not warning:warning='Một số bộ ngự trong QR khác hướng dẫn. Kiểm tra các vị trí có ghi “Ngự trong QR”.'
    if qrInfo:
        report(' '.join(qrInfo))
        warning=' '.join([*qrInfo,warning]).strip()
    time=re.search(r'(\d+(?:[.~\-]\d+)?)\s*[sS秒](\+?)',r['title'])
    mins=re.search(r'(\d+)\s*(?:min|分)(?:(\d+)\s*[s秒])?',r['title'],re.I)
    duration=mins[1]+'m'+(mins[2]+'s' if mins[2] else '') if mins and ('min' in r['title'] or mins[2]) else time[1]+'s'+time[2] if time else ''
    if '24s-27s' in r['title']:duration='24–27s'
    video=r.get('video','')
    if not re.match(r'https://www\.bilibili\.com/video/BV[A-Za-z0-9]+',video):video=''
    title=team_title(r['title'],members,duration)
    return dict(cat=cat,title=title,time=duration,master=master,bond=bond,
      instructions=[vi(s,report)for s in skills+petnotes if s],speed=speed,note=body,warning=warning,
      members=members,code=code,qr=bool(mat),video=video,credit=' · '.join(dict.fromkeys(re.findall(r'@[^\s@]+',r.get('src',''))))),mat

def prepare(raw):
    cats=read(BASE/'categories.json')
    old=read('public/pve/teams.json')
    old_pages={c['id']:c for c in read('public/pve/content.json')}
    review=[];changes=[];out=[];qr={};seen=set()
    if len(raw)!=len(cats):raise ValueError('Thiếu trang PvE')
    for cat in cats:
        k=cat['id'];page=raw[k]
        if page['path']!=cat['zh']:raise ValueError('Sai mục '+page['path']+' / '+cat['zh'])
        def report(text):review.append(cat['vi']+' · '+text)
        prev=[r for r in old if r['cat']==k]
        lines=[s.strip()for desc in page['desc']for s in desc.splitlines()if s.strip()]
        digest=key('\n'.join(lines))
        desc=overview.get(k) if cat.get('digest')==digest else ''
        if not desc:desc='\n'.join(vi(s,report)for s in lines) or overview.get(k,'')
        if cat['group']=='Phùng Ma'and k!='geisha':desc='Khung giờ Phùng Ma · 17h–22h theo giờ máy chủ.\n'+desc
        if (not desc or 'Xem hướng dẫn gốc' in desc) and old_pages.get(k,{}).get('description'):
            report('Giữ mô tả cũ đến khi có bản dịch mới')
            desc=old_pages[k]['description']
        cat.pop('digest',None)
        cat['description']=desc
        current=[]
        for i,r in enumerate(page['rows']):
            def issue(text):report('#'+str(i+1)+' '+text)
            previous=next((t for t in prev if r.get('code') and t['code']==r['code'] and t['qr']),None)
            if previous and not r.get('matrix') and not r.get('bitmap'):
                path=Path('public/pve')/(previous['id']+'.json')
                if path.exists():
                    issue('Không đọc được ảnh mới, kiểm tra lại QR đã lưu cùng mã')
                    r=dict(r,matrix=read(path))
            try:item,matrix=build_row(k,r,issue)
            except (ValueError,KeyError,IndexError,TypeError) as e:
                issue(str(e));continue
            prior=next((p for p in prev if p['id'] not in seen and identity(p['members'])==identity(item['members']) and p['code']==item['code']),None)
            if not prior and previous and previous['id'] not in seen and matrix:
                prior=previous
            if previous and not matrix and item['code'] and r.get('bitmap'):
                backup=Path('public/pve')/(previous['id']+'.json')
                if backup.exists():
                    item,matrix=build_row(k,dict(r,matrix=read(backup)),issue)
            tid=prior['id'] if prior else k+'-'+key(r['title']+'|'+r['code'])[:12]
            if prior and 'Xem hướng dẫn gốc' in str(item):
                issue('Giữ bản cũ trong lúc chờ dịch thay đổi')
                item=prior
                matrix=None
            if tid in seen:
                issue('Trùng đội '+tid);continue
            seen.add(tid)
            item['id']=tid
            if matrix:qr[tid]=matrix
            if not prior or item!=prior:changes.append(('Thêm ' if not prior else 'Sửa ')+tid+' · '+cat['vi'])
            current.append(item)
        if prev and not current:raise ValueError('Trang không còn đội hoặc chưa tải đủ '+cat['vi'])
        for t in prev:
            if t['id']in seen:continue
            if any(identity(t['members'])==identity(o['members'])and t.get('title')==o.get('title') for o in current):continue
            if 'master' in t:
                report(t['id']+' · không thấy ở nguồn, giữ lại bản cũ')
                current.append(t)
        cat['heroes']=sorted({m['id'] for t in current for m in t['members'] if m['id']>0}-{410,412,413})
        out.extend(current)
    return dict(teams=out,content=cats,qr=qr,changes=changes,review=list(dict.fromkeys(review)))
if __name__=='__main__':
    print(json.dumps(prepare(json.load(sys.stdin)),ensure_ascii=False))
