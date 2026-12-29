"""Từ điển ngự hồn, vị trí 2/4/6 và điều kiện kỹ năng."""
import re

terms=dict(t.split('=',1) for t in """尾速=Đi cuối
满暴击=Đủ chí mạng
无需满暴=Không cần đủ chí mạng
无需暴击=Không cần chí mạng
满暴=Đủ chí mạng
二技能=K2
三技能=K3
满23技能=Tối đa K2, K3
满3技能=Tối đa K3
满2技能=Tối đa K2
2技能满4=K2 ≥ 4
2技能4级=K2 ≥ 4
3技能4=K3 ≥ 4
2技能别升满（不满无先机，省2s）=Giữ K2 dưới cấp tối đa
2技能=K2
3技能=K3
满级= tối đa
满= tối đa
级=
至少=Tối thiểu 
务必=Bắt buộc 
技能任意=Kỹ năng tùy ý
等级任意=Cấp tùy ý
妖术叁(锁三)=Khóa K3
妖术贰=Khóa K2
妖术=Tự động
锁普攻=Khóa đánh thường
普攻=Đánh thường
锁2=Khóa K2
锁二=Khóa K2
锁3=Khóa K3
无速，爆伤320+=Không thêm tốc, STCM ≥ 320%
超星=Trước Seimei
速度=Tốc
雪速=Tốc Tuyết
防御输出=Sát thương theo thủ
防御=Thủ
攻击除天照外全队最高=Công cao nhất sau Thiên Chiếu
全队最高攻击=Công cao nhất
全队攻击最高=Công cao nhất
攻击全队最高=Công cao nhất
最高=Cao nhất
除那美外攻击最高=Công cao nhất sau Y Tà Na Mỹ
攻击=Công
爆伤需全队最高=STCM cao nhất
额外属性爆伤填27%=Cộng thêm 27% STCM
暴击伤害=STCM
爆伤=STCM
效果命中=Chính xác
效果抵抗=Kháng
且= và 
最低=thấp nhất
生命=Máu
指标=ưu tiên
伤害输出=Sát thương
不带御魂=Không ngự
散件=Ngự lẻ
2星，不带生命=2 sao, tránh cộng máu
2星=2 sao
片叶/海月/破势+荒骷髅均可=Phiến Diệp, Hải Nguyệt hoặc Phá Thế + Hoang Khô Lâu
片叶/海月+荒骷髅均可=Phiến Diệp hoặc Hải Nguyệt + Hoang Khô Lâu
遗念火/散件均可；散件需带火灵契灵=Di Niệm Hỏa hoặc ngự lẻ kèm Khế Linh Hỏa Linh
4件套海月火玉/镇墓兽/隐念均可=4 Hải Nguyệt, Trấn Mộ Thú hoặc Ẩn Niệm
4件套心眼/片叶之苇均可=4 Tâm Nhãn hoặc Phiến Diệp
4件套片叶之苇/海月火玉均可=4 Phiến Diệp hoặc Hải Nguyệt
破势/片叶/散件均可，尽量算套装补伤害=Phá Thế, Phiến Diệp hoặc ngự lẻ
破势/片叶/海月均可=Phá Thế, Phiến Diệp hoặc Hải Nguyệt
片歌/隐歌均可=Phiến Diệp hoặc Ẩn Niệm + Ca Kỹ
片/海歌均可=Phiến Diệp hoặc Hải Nguyệt + Ca Kỹ
片荒/破荒均可=Phiến Diệp hoặc Phá Thế + Hoang Khô Lâu
首领荒骷髅2+蜃气楼2（无4件套效果）=2 Hoang Khô Lâu + 2 Thận Khí Lâu, bỏ bộ 4
首领2+2+2（无4件套效果）=Ngự boss 2+2+2
遗念火=Di Niệm Hỏa
均可= đều được
也可只带火灵=Có thể chỉ dùng Hỏa Linh
高生命狗粮=Vị trí nuôi nhiều máu
无技能也有12%真伤=12% sát thương chuẩn khi chưa tăng kỹ năng
可换铁鼠或增伤位=Có thể thay bằng Thiết Thử hoặc vị trí tăng sát thương
可换铁鼠=Có thể thay bằng Thiết Thử
可换SP铃鹿=Có thể thay bằng Linh Lộc SP
达摩=Đạt Ma
任意=Tùy ý
龙吟铃鹿御前=Linh Lộc SP
须佐=Tu Tá
石长姬=Thạch Trường Cơ
SP紧=Khẩn SP
桃花妖=Đào Hoa Yêu
叶荒/心荒紧=Khẩn SP dùng Phiến Diệp hoặc Tâm Nhãn
额外20%攻击、300爆伤（面板计算）=Khi tính ngự cộng 20% công và 300 STCM
额外300爆伤（面板计算）=Khi tính ngự cộng 300 STCM
御魂未注明=Chưa xác nhận ngự
需要高攻=Cần công cao
攻击约=Công khoảng 
面板约=Chỉ số khoảng 
治疗技能需能将2星丑时之女生命完全治疗=Hồi đầy máu cho Sửu Nữ 2 sao
可改生命指标=Có thể ưu tiên máu
，=, 
、=, 
；= · 
;= · 
＞= > 
（= (
）=)
爆=STCM""".splitlines())
rx=re.compile('|'.join(map(re.escape,sorted(terms,key=len,reverse=True))))
def detail(s):
 parts=s.split(' · ')
 a=parts[0]
 if re.fullmatch('[攻防速生暴爆命抵Xx /,]+',a):
  def main(t):
   if t in ['速防防/防防防','防防防/速防防','速生暴/速生生']:return ' hoặc '.join(main(v) for v in t.split('/'))
   chunks=t.split(',') if ',' in t else re.findall(r'\w(?:/\w)*',t)
   return ' · '.join('/'.join(dict(zip('攻防速生暴爆命抵Xx',['Công','Thủ','Tốc','Máu','CM','STCM','Chính xác','Kháng','X','X']))[x] for x in chunk.split('/')) for chunk in chunks)
  parts[0]=main(a)
 t=rx.sub(lambda m:terms[m.group()], ' · '.join(parts)).strip(', ')
 t=re.sub(r'(Công|Máu|Thủ|STCM)(Cao|thấp|ưu tiên|\d)',r'\1 \2',t).replace('Cao nhất','cao nhất').replace('ưu tiênMáu','Ưu tiên máu').replace('ưu tiênTùy','Ưu tiên tùy').replace('2 sao','2 sao')
 if re.search('[一-龥]',t):raise ValueError('Chưa dịch được yêu cầu ngự: '+s)
 t=t.replace('K2 tối đa4','K2 ≥ 4').replace('Công ưu tiên,Công cao nhất','Công cao nhất').replace('Máu ưu tiên','Ưu tiên máu').replace('CM · Đủ chí mạng, /STCM','CM/STCM · Đủ chí mạng').replace('Tốc Tuyết×0.95','95% tốc Tuyết').replace('Tốc180','Tốc 180').replace('Chính xác3','Chính xác 3').replace('Chính xác11','Chính xác 11').replace('Kháng15','Kháng 15').replace('Tốc>','Tốc > ').replace('thủ·','thủ · ').replace('thương·','thương · ')
 t=re.sub(r' *(≥|≤|>|<) *',r' \1 ',t)
 t=re.sub(r',(?=[A-ZĐ])',', ',t)
 return t
metrics=dict(zip("爆伤 治疗量 生命 输出 防御输出 防御 命中 暴击伤害 攻击".split(),['STCM','Hồi máu','Máu','Sát thương','Sát thương theo thủ','Thủ','Chính xác','STCM','Công']))
