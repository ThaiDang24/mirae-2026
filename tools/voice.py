import asyncio, edge_tts, os
os.makedirs('out', exist_ok=True)
LINES = {
 't01': 'Xin chào các thí sinh MIRAE! Mình là Mi. Cùng xem cách dùng khu vườn của riêng bạn nhé!',
 't02': 'Ban tổ chức sẽ gửi riêng cho mỗi bạn một mã khu vườn. Vào Vườn Sao, bấm Đăng nhập thí sinh, rồi nhập mã là xong!',
 't03': 'Trong vườn của mình, bạn đọc được tất cả lời chúc, kể cả lời chúc riêng tư mà chỉ bạn mới thấy.',
 't04': 'Bạn có thể viết lời nhắn gửi tới khán giả, lời nhắn hiện ngay trong khu vườn.',
 't05': 'Mỗi lời chúc tặng vườn một xu sao. Vào cửa hàng, chạm một lần để xem thử, chạm lần nữa để mua đồ trang trí.',
 't06': 'Tab trang phục có váy, phụ kiện, cánh tiên và nhiều món xinh khác cho nhân vật.',
 't07': 'Ở tab Sắp xếp, bạn kéo thả đồ trang trí tới chỗ mình thích, rồi bấm Lưu.',
 't08': 'Tạo dáng nhân vật giúp bạn đổi màu da, kiểu tóc, màu tóc, biểu cảm và trang phục.',
 't09': 'Nhân vật của bạn sẽ dạo chơi trên đảo, gặp gỡ các thí sinh khác ở công viên và quán trà sữa.',
 't10': 'Nhớ chia sẻ Vườn Sao để mọi người gửi lời chúc cho bạn nhé! Chúc bạn toả sáng ở đêm Chung kết!',
}
async def main():
    for k, t in LINES.items():
        for kw in [dict(rate='+8%', pitch='+12Hz'), dict()]:
            try:
                await edge_tts.Communicate(t, 'vi-VN-HoaiMyNeural', **kw).save(f'out/{k}.mp3'); print('ok', k); break
            except Exception as e: print('fail', e); await asyncio.sleep(3)
asyncio.run(main())
