import asyncio, edge_tts, os
os.makedirs('out', exist_ok=True)
LINES = {
 'v01': 'Xin chào! Mình là Mi, trợ lý ảo của Vườn Sao MIRAE 2026.',
 'v02': 'Vườn Sao là một hòn đảo nhỏ lấp lánh, nơi tám thí sinh MIRAE có tám khu vườn riêng quanh Tháp Sao.',
 'v03': 'Dưới đảo còn có công viên, đài phun nước và quán trà sữa. Các thí sinh hay rủ nhau ra đây chơi lắm đó!',
 'v04': 'Muốn tham gia, bạn chọn một khu vườn, rồi trở thành cư dân MIRAE. Chỉ cần nhập mã sinh viên và họ tên một lần thôi.',
 'v05': 'Bấm Viết lời chúc, gửi vài lời cổ vũ tới thí sinh. Sau đó chọn hình giấy note, màu sắc và hoa văn bạn thích nhé.',
 'v06': 'Chọn công khai để mọi người cùng đọc, hoặc riêng tư: ẩn danh, chỉ thí sinh mới đọc được.',
 'v07': 'Gửi đi là lời chúc của bạn treo ngay lên Cây Sao! Mỗi ngày, bạn có mười lời chúc.',
 'v08': 'Lời chúc công khai còn hiện trên bảng lời chúc của khu vườn.',
 'v09': 'Mỗi lời chúc tặng vườn một xu sao, để thí sinh mua đồ trang trí và trang phục cho nhân vật của mình.',
 'v10': 'Vào Vườn Sao MIRAE ngay và gửi thật nhiều lời chúc nhé! Hẹn gặp bạn ở đêm Chung kết!',
}
async def main():
    for k, t in LINES.items():
        for kw in [dict(rate='+8%', pitch='+12Hz'), dict()]:
            try:
                await edge_tts.Communicate(t, 'vi-VN-HoaiMyNeural', **kw).save(f'out/{k}.mp3'); print('ok', k); break
            except Exception as e: print('fail', e); await asyncio.sleep(3)
asyncio.run(main())
