import json, os, asyncio, urllib.request
import edge_tts
os.makedirs('assets/img', exist_ok=True); os.makedirs('assets/voice', exist_ok=True)
imgs = {
 'mirae':'15z_z87oaRQ_HX3qOaXd5MyOaRVP7QUa2=w1600', 'khoa':'1UsGsnMJXeN-N3jpUhaEGk5itvgsZX-3I=w600',
 'sao':'1rspAu3lXGm0ZZGSkBva-r2wKz7OYca7L=w500', 'bg':'1taNZcSV_xjiDlwq9ghrwlbsqqjJajvIV=w1920',
 'poster':'15VFE5JZIJya-1a7OlaiSIqd-ZY5OZ6Gj=w1200', 'nhanvat':'1UD7gVx4DKKEhEEwIMZi30n5RAPgdJmwK=w3000', 'guoc':'153vhJyCPlT8Ejz5X9mZg_ytSGEzxKXVi=w800', 'season2':'1VhAAw6IzbP0f9XhNu52VwNLoOs5LVqZJ=w1200', 'mascot':'1UD7gVx4DKKEhEEwIMZi30n5RAPgdJmwK=w3000',
 '01':'1zghgYSyqD7G3TDXTFCuQO_0nDgPdmuIF','02':'1NUF9egNBdZ97N7Hr5DicrRg6mHE_taSQ','03':'1D-IU6PtG1ZWbZ2gMXhuCUwYgSFILVjiW',
 '04':'1HaEIdL3QsDNg73_meLbqw2K0vaWApmk9','05':'1z7lBrhDjGks63ePB0lr-OCxIcUJVhDBu','06':'17yf0wn_OajD_WcjZ88ouFNyKEEd25u_k',
 '07':'1QwN39CRYUO0snAZRjBQoz-pGTuinCigd','08':'1gvGDtGgVflzlcCvWvX0zMmgqY9qLBaYA','09':'18VJUpy6dwDc9I8xI5YH92d6OKiKYw3av',
 '10':'1EznhEej1uodXJp_zaL-B_Goq_LY7wXDj','11':'1TStbEW3ELF7qkm-uZfqOGf_Wkg3MwuI0','12':'187AVKZhwYhq0rueUV-CzdCuOPeePt3qQ',
 '13':'1PU__14l4ZyZ_3RgA3ZEseWdUVDBOI4gh','14':'10LbU3KBP2cHpqRZF0EbH0kHDOYxQajlG','15':'17fYiuFcSJLVASaOnfYtFRtv2Sv-129QS',
}
for k, v in imgs.items():
    if '=' not in v: v += '=w700'
    req = urllib.request.Request('https://lh3.googleusercontent.com/d/' + v, headers={'User-Agent': 'Mozilla/5.0'})
    data = urllib.request.urlopen(req, timeout=60).read()
    open(f'assets/img/{k}.png', 'wb').write(data); print(k, len(data))
os.makedirs('assets/hi', exist_ok=True)
for k in ['01','02','05','06','07','09','10','15']:
    req = urllib.request.Request('https://lh3.googleusercontent.com/d/' + imgs[k].split('=')[0] + '=w2400', headers={'User-Agent': 'Mozilla/5.0'})
    open(f'assets/hi/{k}.jpg', 'wb').write(urllib.request.urlopen(req, timeout=90).read()); print('hi', k)
import sys
if os.environ.get('ONLY_IMG'): sys.exit(0)
lines = json.load(open('tools/lines.json', encoding='utf-8'))
import time
async def one(k, t):
    for attempt in range(6):
        for voice, kw in [('vi-VN-HoaiMyNeural', dict(rate='+12%', pitch='+8Hz', volume='+10%')), ('vi-VN-HoaiMyNeural', dict(rate='+12%')), ('vi-VN-NamMinhNeural', dict(rate='+10%'))]:
            try:
                await edge_tts.Communicate(t, voice, **kw).save(f'assets/voice/{k}.mp3')
                print('edge', voice, kw, k); return True
            except Exception as e:
                print('edge fail', k, voice, e); await asyncio.sleep(3)
    return False
async def main():
    for k, t in lines.items():
        if os.path.exists(f'assets/voice/{k}.mp3') and os.environ.get('REDO_VOICE') != '1': print('keep', k); continue
        if not await one(k, t):
            from gtts import gTTS
            gTTS(t, lang='vi').save(f'assets/voice/{k}.mp3'); print('gtts', k)
asyncio.run(main())
