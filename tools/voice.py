import asyncio, edge_tts, os
os.makedirs('out', exist_ok=True)
LINES = {
 'e01': 'Xin chào mọi người! Mình là Mi, trợ lý ảo của Vườn Sao MIRAE 2026 nè!',
 'e02': 'Vườn Sao là một hòn đảo lấp lánh, nơi tám thí sinh MIRAE có tám khu vườn riêng quanh Tháp Sao!',
 'e03': 'Dưới đảo còn có công viên, đài phun nước và quán trà sữa nữa! Các thí sinh hay rủ nhau ra đây chơi lắm luôn!',
 'e04': 'Muốn tham gia thì siêu dễ! Chọn một khu vườn, rồi trở thành cư dân MIRAE. Chỉ cần nhập mã sinh viên và họ tên một lần thôi!',
 'e05': 'Bấm Viết lời chúc, gửi lời cổ vũ tới thí sinh, rồi chọn hình giấy note, màu sắc và hoa văn thật xinh nhé!',
 'e06': 'Chọn công khai để mọi người cùng đọc, hoặc riêng tư: ẩn danh, chỉ thí sinh mới đọc được!',
 'e07': 'Gửi đi là lời chúc của bạn treo ngay lên Cây Sao! Mỗi ngày bạn có tận mười lời chúc đó!',
 'e08': 'Lời chúc công khai còn hiện trên bảng lời chúc của khu vườn nữa!',
 'e10': 'Vào Vườn Sao MIRAE ngay và gửi thật nhiều lời chúc nhé! Hẹn gặp bạn ở đêm Chung kết nha!',
}
async def main():
    for k, t in LINES.items():
        for kw in [dict(rate='+12%', pitch='+26Hz', volume='+15%'), dict()]:
            try:
                await edge_tts.Communicate(t, 'vi-VN-HoaiMyNeural', **kw).save(f'out/{k}.mp3'); print('ok', k); break
            except Exception as e: print('fail', e); await asyncio.sleep(3)
asyncio.run(main())
