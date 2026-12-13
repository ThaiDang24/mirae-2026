import asyncio, edge_tts, os
os.makedirs('out', exist_ok=True)
LINES = {
 'w01': 'Xin chào! Mình là Mi đây!',
 'w02': 'Vườn Sao là hòn đảo của 8 thí sinh MIRAE, có cả công viên, đài phun nước và quán trà sữa nữa!',
 'w03': 'Chọn một khu vườn, nhập mã sinh viên và họ tên để thành cư dân MIRAE.',
 'w04': 'Viết lời chúc, rồi chọn kiểu giấy, màu và hoa văn thật xinh.',
 'w05': 'Công khai cho mọi người cùng đọc, hoặc riêng tư, chỉ thí sinh đọc được.',
 'w06': 'Bấm gửi, lời chúc treo ngay lên Cây Sao! Mỗi ngày bạn có 10 lời chúc.',
 'w07': 'Vào Vườn Sao gửi lời chúc ngay nhé!',
}
async def main():
    for k, t in LINES.items():
        for kw in [dict(rate='+20%', pitch='+12Hz'), dict()]:
            try:
                await edge_tts.Communicate(t, 'vi-VN-HoaiMyNeural', **kw).save(f'out/{k}.mp3'); print('ok', k); break
            except Exception as e: print('fail', e); await asyncio.sleep(3)
asyncio.run(main())
