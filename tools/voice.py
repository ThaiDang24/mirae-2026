import asyncio, edge_tts, os
os.makedirs('out', exist_ok=True)
LINES = {
 'mi-hello': 'Xin chào! Mình là Mi, trợ lý ảo của Vườn Sao MIRAE 2026. Mình có thể giúp gì cho bạn nè?',
}
async def main():
    for k, t in LINES.items():
        for kw in [dict(rate='+8%', pitch='+12Hz'), dict()]:
            try:
                await edge_tts.Communicate(t, 'vi-VN-HoaiMyNeural', **kw).save(f'out/{k}.mp3'); print('ok', k); break
            except Exception as e: print('fail', e); await asyncio.sleep(3)
asyncio.run(main())
