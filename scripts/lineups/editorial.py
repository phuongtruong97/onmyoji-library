"""Bản dịch biên tập cho các stage, gắn theo nội dung thay vì theo vị trí."""
overview={
's11':"""Giảm 2 quỷ hỏa cho mỗi kỹ năng. Chiêu tốn 1 lửa được dùng miễn phí, chiêu tốn 3 chỉ còn 1. Một bộ Hỏa Linh thường đủ để bỏ vị trí cấp lửa. Đi đơn tốn 12 thể lực, tổ đội tốn 8.
Lượt 1 · Thanh Cơ (145 tốc), Lạc Tân Phụ (132) và Thủ Vô (150). Không có cơ chế đặc biệt.
Lượt 2 · Tuyết Nữ (150), Hắc Seimei (155) và Đại Thiên Cẩu (158). Hắc Seimei mở màn bằng Linh Ngôn · Ám Tinh, tăng 20% công cho cả hai bên và đưa phòng thủ về 0. Cuối mỗi lượt, Hắc Seimei hồi 25% máu tối đa. Cần trên 158 tốc để đi trước cả ba.
Lượt 3 · Hai Quỷ Thiết (156) và Vu Nữ Đại Xà (134). Khi hạ mục tiêu, Đại Xà hồi lửa và nhận thêm lượt chắc chắn chí mạng. Lúc thấp máu, rắn dùng Cuồng Loạn đánh ngẫu nhiên 8 lần hoặc Gào Thét gây sát thương diện rộng kèm choáng.""",
's12':"""30% lượng trị liệu vượt mức chuyển thành sát thương chuẩn chia cho địch. 20% sát thương đơn mục tiêu lan sang quái khác, tối đa 7 lần mỗi lượt.
Cuối mỗi lượt, phe ta mất 12% máu tối đa. Dưới 70% máu, sát thương gây ra giảm 70%. Sát thương gánh chịu mỗi lần tối đa 100.000.
Lượt 1 · Tốc bên trái 132, chủ lực 141, bên phải 145.
Lượt 2 · Tốc bên trái 148, chủ lực 137, bên phải 152.
Lượt 3 · Tốc bên trái 127, chủ lực 135, bên phải 127.""",
's13':"""Đầu mỗi lượt quái, cả đội nhận Sợ Hãi, giảm 100% sát thương chí mạng. Trị liệu vượt mức chuyển Sợ Hãi thành Dũng Khí, tăng 100% sát thương chí mạng. Đội cần có nguồn hồi máu.
Phương án nhanh · Tuyết Ngự Tiền đi đầu, chủ lực thứ hai kết liễu. Yêu cầu ngự cao.
Phương án dễ ghép ngự hơn · Thiên Chiếu đi đầu, chủ lực thứ hai kết liễu và tận dụng sát thương sao chép. Thời gian chạy dài hơn.""",
'snake':'Mở Chân Bát Kỳ Đại Xà khi vượt các tầng Bát Kỳ Đại Xà. Có hai lượt mỗi tuần. Một số đội sáu vị trí cho phép mang thêm Đạt Ma để lên cấp.',
'sea1':'Vĩnh Sinh Chi Hải tầng 4 có hai lượt với hai cấu hình đội riêng. Lượt đầu ưu tiên xử lý nhanh để dành thức thần cho lượt sau. Có thể nhận Trân Châu và Bạng Tinh.',
'sea2':'Lượt hai của Vĩnh Sinh Chi Hải tầng 4. Kiểm tra những thức thần đã dùng ở lượt một trước khi chọn đội kết liễu. Phần thưởng gồm Trân Châu và Bạng Tinh.',
'sun':'Nhật Luân Chi Vẫn tầng 3 cho ngự hồn Binh Chủ Bộ, Thanh Nữ Phòng và các bộ khác. Đối chiếu thứ tự tốc giữa hai chủ lực trước khi chạy tự động.',
'eclipse':'Nhật Thực là tầng khó của Nhật Luân Chi Vẫn, có thể nhận Binh Chủ Bộ và Thanh Nữ Phòng. Kiểm tra cấp kỹ năng của Himiko và lượng máu của Thiết Thử trước khi dùng đội mẫu.',
'fire':'Nghiệp Nguyên Hỏa rơi ngự như Phản Hồn Hương, Thế Hồn và có tỷ lệ rơi vé Si cao. Nên tận dụng đợt tăng thưởng Hoa Xa.',
'bond':'Thám tra trước để tìm một nhóm Khế Linh. Sau đó dùng Bách Vật Thức Bàn cấp thấp nhất để bắt, giúp duy trì vòng thám tra và thu phục.',
'kyoto0':'Khi Âm Dương Sư nhận đòn chí tử, Trấn Mộ Thú tiêu hao một tầng để miễn tử và hồi 50% máu. Tối đa 3 lần mỗi trận. Phù hợp trận dài cần giữ Âm Dương Sư sống sót.',
'kyoto1':'Nhận 2 quỷ hỏa đầu trận. Sau lượt Âm Dương Sư, Hỏa Linh đánh toàn bộ địch 3 lần, mỗi lần bằng 100% công. Trong trận kết khế, hồi quỷ hỏa làm tăng cộng hưởng.',
'kyoto2':'Tỳ Cầu tăng 10% công cho cả đội trong 3 lượt đầu. Phù hợp đội cần dồn sát thương ngay khi vào trận.',
'kyoto3':'Tiểu Hắc tăng 10% chí mạng cho cả đội trong 3 lượt đầu. Tính cả phần cộng này khi ghép ngự cho đội đánh nhanh.',
'field0':'Khi đồng minh nhận sát thương chí tử, Thế Hồn gánh đòn đó và hồi 20% máu cho mục tiêu. Tối đa 3 lần mỗi trận. Dùng để bảo vệ thức thần chủ lực.',
'field1':'Khi thức thần chí mạng, có 40% xác suất gây thêm sát thương tương tự hiệu ứng bộ Châm Nữ. Phù hợp với chủ lực đánh nhiều lần.',
'field2':'Nguyệt Ma Thố tăng 15% tốc cho cả đội trong 3 lượt đầu, giúp giành quyền hành động trước.',
'field3':'Hồ Hỏa tăng 15% chính xác cho cả đội trong 3 lượt đầu, thích hợp với đội cần khống chế.',
'geisha':"""Boss thứ Hai, ra trận 6 thức thần. Khung giờ Phùng Ma từ 17h đến 22h theo giờ máy chủ.
Giai đoạn 1 · Người Cầm Ô gọi thị nữ áo trắng. Hạ hết thị nữ để Ca Kỹ ban hiệu ứng tăng công vĩnh viễn có thể cộng dồn.
Giai đoạn 2 · Khi Ca Kỹ còn 70% máu, ba thị nữ áo đen xuất hiện và đánh cắp nhiều phòng thủ khi tấn công. Giữ máu của cả ba tương đương nhau để tránh Người Cầm Ô ép Ca Kỹ đánh mạnh vào đội.
Giai đoạn 3 · Khi Ca Kỹ hết máu hoặc toàn bộ thị nữ áo đen bị hạ, Người Cầm Ô nổi giận và tấn công cả hai bên. Hạ Người Cầm Ô trước khi hắn giết Ca Kỹ.""",
'dojo0':'Bố trí đội phòng thủ cho lượt một hoặc lượt hai của quán chủ. Chú ý giới hạn công, thứ tự kéo tốc và kỹ năng Kagura của từng phương án. Đội có cùng thức thần vẫn có thể yêu cầu ngự khác nhau.',
'dojo1':'Chọn đội theo mục tiêu dọn lính, đánh học việc hay công quán chủ. Đối chiếu mốc tốc và bộ ngự của từng vị trí trước khi chọn phương án đánh.',
'yor0':'Ải kinh nghiệm Quỷ Binh Diễn Võ của Minamoto no Yorimitsu. Bật tăng kinh nghiệm cá nhân và của Liêu khi cày cấp. Xem lưu ý để đặt kỹ năng cho chủ lực.',
'fuji0':'Ải kinh nghiệm truyền thừa của Fujiwara no Michinaga. Bật tăng kinh nghiệm và nhờ hội trưởng mua tăng kinh nghiệm của Liêu. Có phương án dùng hai Sơn Thố cho người mới.',
'yor1':'Ải kỹ năng Thiên Tru Quỷ Thần của Minamoto no Yorimitsu. Dùng đội vượt ải kỹ năng, khóa đánh thường cho Anh Kiệt và chọn chúc phúc theo thứ tự trong phần lưu ý.',
'yor2':'Ải kỹ năng Bố Võ Huyết Khế của Minamoto no Yorimitsu. Kiểm tra tốc của thức thần mở đầu, khóa đánh thường cho Anh Kiệt và ưu tiên chúc phúc hỗ trợ đòn đánh thường.',
'fuji1':'Ải kỹ năng Xảo Vận Tề Minh của Fujiwara no Michinaga. Các đội có thứ tự nâng chúc phúc riêng. Chú ý vị trí được ưu tiên tăng công và mốc chuyển sang tự động.',
'fuji2':'Ải kỹ năng Phá Trận Thần Điểu của Fujiwara no Michinaga. Xem thứ tự chọn chúc phúc và thiết lập kỹ năng trước khi chuyển sang tự động.',
'spirit':'Các đội dùng chung để kiếm nguyên liệu cho cả bốn Ngự Linh. Nếu cần cày Hội Quyển, ưu tiên Ám Bạch Tàng Chủ vì dễ đánh và mở hằng ngày.',
'fox':'Ám Bạch Tàng Chủ mở cả ngày, thích hợp cày Hội Quyển. Hai đội mẫu dùng Tu Tá Chi Nam hoặc Tẫn Thiên Ngọc Tảo Tiền để kết thúc nhanh.',
'region':'Đội dùng chung khi chinh phục 30 mục tiêu đầu của Địa Vực Quỷ Vương Cực. Chọn cấu hình theo số mục tiêu của ải để hướng tới thành tích Thiên Hạ Nhất.',
'six':'Lục Đạo Chi Môn cần nhiều đội để xử lý từng cửa. Đội dưới đây dành cho tuyến Khổng Tước Quốc, sử dụng Tỳ Mộc Đồng Tử để dọn nhanh.',
'guild1':'Hoạt động săn Kỳ Lân của Liêu. Chọn đội cùng hội viên, kiểm tra mốc tốc và cách đặt kỹ năng được nêu trong hướng dẫn.',
'guild2':'Cùng thành viên Liêu tập kết khiêu chiến boss Thối Trị. Chọn phương án theo thức thần và ngự đang có.',
}
first="""Cách vượt ải
Cả ba lượt quái đều dùng kỹ năng 3 của Tuyết Ngự Tiền để dọn sân. Nội tại Dao Âm Khẩn Na La tăng sát thương. Đủ chỉ số thì hoàn thành trong 11 giây. Nếu cần vật triệu hồi của Tuyết Ngự Tiền kết liễu, thời gian tăng lên 13 giây.
Để chỉ một chủ lực ra tay, cần cả Tuyết Ngự Tiền và Dao Âm Khẩn Na La. Tuyết Ngự Tiền phải có công cao nhất đội để nhận tăng công từ Huyền Tượng. Âm Dương Sư mang Khế Linh tối đa có 8.824 công.
Thức thần thay thế
Có thể dùng Seimei hoặc Minamoto no Yorimitsu. Không có phương án thay trực tiếp cho Tuyết Ngự Tiền và Dao Âm Khẩn Na La trong cấu hình một chủ lực này.
Ba vị trí còn lại có thể dùng thức thần tăng sát thương không kích hoạt tiên cơ như Thiên Hỏa Mệnh Linh Ngạn Cơ, Họa Tân Thần, Lạc Thiên Y, Hatsune Miku hoặc Natsume.
Nhận xét
Đây là phương án Hồn Thổ nhanh nhất trong nhóm mẫu của nguồn."""

bosses={
'mirage':"""Thứ Ba · Tập kết 3–6 phút.
Thận Khí Lâu gọi tướng bao vây rồi tạo ảo ảnh từ đội mạnh nhất của phe ta. Nhận diện và hạ đúng ảo ảnh để phá ảo cảnh.
Khi ảo cảnh tan, boss tạm thời suy yếu, nhận gấp đôi sát thương. Cả đội dùng kỹ năng miễn phí cho tới khi boss trở lại trạng thái ban đầu.
Bản Cực đổi hiệu ứng mỗi tuần. Nếu đánh nhầm ảo ảnh, những ảo ảnh còn lại được tăng mạnh công và kháng chí mạng.""",
'spider':"""Thứ Tư · Tập kết 3–6 phút.
Giai đoạn 1 · Chưa thể đánh trực tiếp vào thân. Phá chân trái để giảm tốc, càng phải để giảm công và lưng để giảm thủ. Phá đủ ba bộ phận để sang giai đoạn 2.
Giai đoạn 2 · Tập trung đánh thân. Cứ mất một lượng máu, boss lại gọi nhện con. Nhện con mang Luân Nhập Đạo, chiếm nhiều lượt và sẽ xuất hiện lại khi bị diệt hết. Dọn nhanh bằng đòn diện rộng vì sát thương lên nhện con không tính cho thân chính.
Thổ Tri Chu miễn sát thương lan của Hạt Nữ nhưng vẫn bị giảm thủ. Bản Cực tồn tại 60 phút và đổi hiệu ứng mỗi tuần.""",
'skull':"""Thứ Năm · Tập kết 3–6 phút, giới hạn chiến đấu 20 phút.
Giai đoạn 1 · Boss gọi 5 bộ xương và được giảm sát thương khi còn thuộc hạ. Bộ xương ở giữa giảm một phần sát thương diện rộng, vẫn nhận đủ sát thương đơn mục tiêu. Đánh bộ xương không cộng vào tổng sát thương lên boss.
Giai đoạn 2 · Dưới 50% máu, Hoang Khô Lâu bất tử và gọi Đẩu, Ngưu, Hư, Nguy, Thất, Bích. Chia sẻ manh mối của mình trong kênh đội, đối chiếu truyện ký của boss rồi hạ hai kẻ nói thật. Chọn sai sẽ bị phản công mạnh và mất một phần thưởng từ người giấy.
Giai đoạn 3 · Boss cùng 5 bộ xương trở lại. Tiếp tục đánh thân chính.
Bản Cực kéo dài 20 phút. Mỗi tuần cả hai phe nhận hiệu ứng tương ứng với biến thể mới.""",
'catfish':"""Thứ Sáu · Tập kết 3–6 phút.
Địa Chấn Niệm tăng sức mạnh cho thức thần. Cần luân phiên người nhận vì nhận liên tiếp sẽ khiến thức thần kiệt sức và rời trận.
Khi boss định dùng cổng torii làm đường trượt để phóng lên gây động đất, hãy phối hợp phá cổng. Lớp vỏ dày giúp boss giảm mạnh sát thương. Hiệu quả giảm sát thương yếu đi khi có Âm Dương Sư hy sinh.
Bản Cực thay đổi hiệu ứng mỗi tuần.""",
'cart':"""Thứ Bảy · Tập kết 3–6 phút, giới hạn chiến đấu 20 phút.
Giai đoạn 1 · Lung Xa đánh toàn đội và gọi một đàn Oa Thái. Ghi nhớ con có biểu cảm đặc biệt, vì nó sẽ làm chỉ huy ở lượt sau. Boss được giảm sát thương khi có đồng minh bên cạnh.
Giai đoạn 2 · Khi Lung Xa bay lên, tìm và hạ đúng Oa Thái chỉ huy vừa nhận diện để ép xe hạ xuống. Chọn sai sẽ kéo dài trận.
Giai đoạn 3 · Lung Xa giảm sát thương trong lúc sửa chữa. Hạ đồng thời hai thợ sửa xe, hoặc hạ một con khi con kia đã dưới 10% máu. Nếu không ngắt được sửa chữa, boss hồi 12% máu. Mưa sao băng có thể biến thức thần của bạn thành Oa Thái.""",
'night':"""Chủ nhật · Mang 5 thức thần. Khẩn Na La trợ chiến, mỗi chỉ số lấy giá trị cao nhất tương ứng trong đội.
Giai đoạn 1 · Khi Dạ Hoang Hồn còn 90% máu, 5 tôi tớ xuất hiện. Đệm đúng nốt để hạ chúng nhanh và cường hóa Khẩn Na La.
Giai đoạn 2 · Hạ hết tôi tớ, boss bắt đầu tấn công và gọi tiểu quỷ. Máu của chúng phụ thuộc vào sát thương lớn nhất boss nhận trong một đòn.
Giai đoạn 3 · Ở mốc 35% máu, boss hiện nguyên hình. Sát thương gây ra và nhận vào đều tăng dần. Dồn sát thương để kết thúc sớm.
Nhận diện nốt nhạc theo vị trí tính từ trái sang phải
Cung · Mặt đỏ giận dữ, rực như ráng chiều, vị trí 1.
Thương · Mặt cam dữ tợn, vững như núi, vị trí 4.
Giác · Mặt vàng kiêu ngạo, ấm như nắng sớm, vị trí 3.
Chủy · Mặt xanh lục cau mày, dịu như gió xuân, vị trí 2.
Vũ · Mặt xanh lam có nanh, trong như nước suối, hàng sau.
Đối chiếu nốt của quái đầu tiên ở góc trên phải rồi chọn dãy bắt đầu bằng nốt đó.
1 → 3 → 2 → 4 → 5
2 → 3 → 4 → 1 → 5
3 → 2 → 4 → 1 → 5
4 → 5 → 1 → 2 → 3
5 → 4 → 3 → 1 → 2"""
}
overview.update({
'snow0':"""Từ tầng 6, mỗi tầng chỉ có một lượt quái. Hai quái trợ chiến không thể bị hạ.
Tuyết Nữ có nhiều lớp Tuyết Y. Mỗi khi mất một lớp, cô nhận Băng Giáp · Hàn và đánh dấu người phá lớp bằng Ấn Đóng Băng. Các lớp sau có ít máu hơn. Phải phá hết Tuyết Y mới hạ được Tuyết Nữ.
Người mang ấn được tăng sức mạnh trước khi bị đóng băng vĩnh viễn sau vài lượt, tương đương bị trục xuất. Nếu mục tiêu đã đóng băng, ấn sẽ chọn ngẫu nhiên người khác.
Đội ta có kỹ năng Toái Băng Nhận gây trực tiếp 10.000 sát thương lên Tuyết Nữ, xuyên Băng Giáp, khiên và giảm sát thương của khiên. Phá được một lớp Tuyết Y sẽ nhận ấn. Nếu không phá được, Tuyết Nữ lập tức tung Bão Tuyết Cường Hóa.""",
'snow1':"""Kiêu Lãng Hoang Xuyên Chi Chủ thay Âm Dương Sư và chỉ đấu tay đôi với boss. Bên nào hạ được đối phương trước sẽ thắng.
Quái thường khi nhận sát thương chí tử sẽ đóng băng một lượt, không thể hành động, miễn sát thương và mọi hiệu ứng tăng giảm chỉ số. Khi tan băng, chúng hồi đầy máu.
Ở ngoại truyện, cần khiến tất cả quái bên địch trừ boss cùng bị đóng băng để vượt ải.""",
'snow2':"""Từ tầng 8, Tiểu Tụ Chi Thủ được giảm mạnh sát thương. Mỗi lần một quái chết, cô dùng Xuyên Châm Dẫn Tuyến. Khi hết quái, cô tăng mạnh tốc và sát thương, sau đó tiếp tục tích sát thương sau mỗi lượt.
Cuối lượt, boss nối chỉ với một quái ngẫu nhiên. 120% sát thương quái đó nhận sẽ truyền sang Tiểu Tụ Chi Thủ và bỏ qua giảm sát thương. Chỉ Tiểu Tụ Chi Thủ ở vị trí boss có thể gọi kim chỉ.""",
'snow3':"""Mỗi tầng có một lượt quái. Sơn Thố có chỉ số và kỹ năng riêng, thay Âm Dương Sư làm tay đua. Nếu tay đua chết, bạn thua ngay. Tay đua miễn hầu hết hiệu ứng kỹ năng ngoài sát thương.
Mỗi lần hành động, tay đua tiến lên đường đua. Về đích trước hoặc hạ hết địch để thắng. Trong trận, tay đua mở thêm kỹ năng đặc biệt và đồng đội có thể cổ vũ.
Từ tầng 8, bắt buộc thắng cuộc đua. Đơn vị không phải vật triệu hồi khi nhận sát thương chí tử sẽ hồi đầy máu và choáng một lượt.
Ngoại truyện · Trong trận giao hữu, Mạnh Bà nhận kỹ năng mạnh hơn khi qua điểm tiếp tế."""
})
overview['race0']='Bí Văn Bách Chiến · Càng dùng nhiều thức thần khác nhau để vượt tầng 10, thứ hạng càng cao. Phù hợp với người có nhiều thức thần đã nuôi.'
overview['race1']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
overview['race10']='Đội tự động để lấy mốc thưởng 420 khuyết ngọc. Muốn đua hạng, xem đội Cạnh Tốc hoặc Bách Chiến của từng Bí Văn.'
overview['race2']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Dùng thức thần kéo thanh hành động tốc cao kết hợp chủ lực gây sát thương.'
overview['race3']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Dùng thức thần khống chế tốc cao kết hợp chủ lực gây sát thương.'
overview['race4']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
overview['race5']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
overview['race6']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
overview['race7']='Bí Văn Bách Chiến · Càng dùng nhiều thức thần khác nhau để vượt tầng 10, thứ hạng càng cao. Phù hợp với người có nhiều thức thần đã nuôi.'
overview['race8']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
overview['race9']='Bí Văn Cạnh Tốc · Thời gian vượt ải càng ngắn, thứ hạng càng cao. Ưu tiên chủ lực tốc cao để dọn quái nhanh.'
for stage,boss in {'cart0': 'cart', 'cart1': 'cart', 'cart2': 'cart', 'cart3': 'cart', 'cart4': 'cart', 'cart5': 'cart', 'cart6': 'cart', 'cart7': 'cart', 'catfish0': 'catfish', 'catfish1': 'catfish', 'catfish2': 'catfish', 'catfish3': 'catfish', 'catfish4': 'catfish', 'catfish5': 'catfish', 'catfish6': 'catfish', 'catfish7': 'catfish', 'mirage0': 'mirage', 'mirage1': 'mirage', 'mirage2': 'mirage', 'mirage3': 'mirage', 'mirage4': 'mirage', 'mirage5': 'mirage', 'mirage6': 'mirage', 'mirage7': 'mirage', 'night': 'night', 'skull0': 'skull', 'skull1': 'skull', 'skull2': 'skull', 'skull3': 'skull', 'skull4': 'skull', 'skull5': 'skull', 'skull6': 'skull', 'skull7': 'skull', 'spider0': 'spider', 'spider1': 'spider', 'spider2': 'spider', 'spider3': 'spider', 'spider4': 'spider', 'spider5': 'spider', 'spider6': 'spider', 'spider7': 'spider'}.items():
    overview[stage]=bosses[boss]
