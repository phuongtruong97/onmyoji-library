"""Ưu tiên cách ghi chỉ số và mốc kỹ năng thống nhất trên thẻ ngự."""
import re
from translate import detail

phrases={
    '·算生命':'Ưu tiên máu','·算防御':'Ưu tiên thủ','·算命中':'Ưu tiên chính xác',
    '·算攻击':'Ưu tiên công','·算爆伤':'Ưu tiên STCM','暴击≥100；满暴击':'Chí mạng ≥ 100%',
    '攻攻爆伤':'Công · Công · STCM','二四六全勾选':'Tùy chọn vị trí 2, 4, 6',
    '二四六可全勾选':'Tùy chọn vị trí 2, 4, 6','二号位速度,四六号位全勾':'Tốc · X · X',
    '速/全勾/全勾':'Tốc · X · X','满暴，算伤害':'Đủ chí mạng, ưu tiên sát thương',
    '满暴，算伤害 /爆':'Đủ chí mạng, ưu tiên sát thương hoặc STCM','锁妖术':'Khóa yêu thuật',
    '觉醒就行·技能任意':'Chỉ cần thức tỉnh, không yêu cầu cấp kỹ năng','满二三':'Tối đa K2, K3',
    '满暴，/暴伤':'Đủ chí mạng, ưu tiên STCM','锁贰':'Khóa K2',
    '锁4技能合守':'Khóa K4 Hợp Thủ','锁4技能合守;白茧阶段放三次3技能、一次2技能':'Khóa K4 Hợp Thủ. Khi có kén trắng, dùng K3 ba lần rồi dùng K2 một lần.',
    '抵抗指标,速度>220;做不出来酌情降速':'Ưu tiên kháng, tốc > 220. Có thể hạ tốc nếu thiếu chỉ số.',
    '有条件用满1不满2':'Nếu có thể, nâng tối đa K1 và giữ K2 dưới mức tối đa.',
    '满暴；爆伤不需堆高':'Đủ chí mạng, không cần STCM cao',
    '轮蜃/轮入道四件套均可':'Luân Nhập Đạo + Thận Khí Lâu hoặc chỉ cần 4 món Luân Nhập Đạo',
    '至少满23技能':'Cần nâng tối đa K2, K3','至少满3技能':'Tối đa K3','至少满2技能':'Tối đa K2',
    '至少2技能满4':'K2 ≥ 4','输出指标;速度117-131.1;满暴;同面板优先高爆伤':'Ưu tiên sát thương, tốc 117–131.1, đủ chí mạng. Nếu chỉ số ngang nhau, chọn STCM cao hơn.',
    '生命指标;速度固定120':'Ưu tiên máu, tốc đúng 120','生命指标;二四六可全勾选;速度固定120':'Ưu tiên máu, tùy chọn vị trí 2, 4, 6. Tốc đúng 120.',
    '防御指标;保证为全队攻击最低单位;推荐速度253-259.9,兼容最低250.6':'Ưu tiên thủ, công thấp nhất đội. Khuyến nghị tốc 253–259.9, tối thiểu 250.6.',
    '抵抗指标;与心狩鬼女红叶至少一个带油赤子':'Ưu tiên kháng. Vị trí này hoặc Tâm Thú Quỷ Nữ Hồng Diệp phải mang Du Xích Tử.',
    '生命指标;与缚骨清姬至少一个带油赤子':'Ưu tiên máu. Vị trí này hoặc Phược Cốt Thanh Cơ phải mang Du Xích Tử.',
}
def stats(s):
    def part(x):
        if x in phrases:return phrases[x]
        m=re.fullmatch('技能(下限|要求)·([0-9]{3})',x)
        if m:return ('Kỹ năng tối thiểu ' if m[1]=='下限' else 'Kỹ năng ')+'-'.join(m[2])
        return detail(x.replace('抗','抵'))
    return ' · '.join(part(x) for x in s.split(' · ') if x.strip())
