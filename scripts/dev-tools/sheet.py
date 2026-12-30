import sys, glob, os
from PIL import Image
d = sys.argv[1]; cols = int(sys.argv[2]) if len(sys.argv) > 2 else 4; tw = int(sys.argv[3]) if len(sys.argv) > 3 else 480
fs = sorted(glob.glob(os.path.join(d, '[0-9]*.png')))
ims = [Image.open(f).convert('RGB') for f in fs]
ims = [im.resize((tw, int(im.height * tw / im.width))) for im in ims]
th = max(im.height for im in ims)
per = cols * 3
for k in range(0, len(ims), per):
    sub = ims[k:k + per]; r = (len(sub) + cols - 1) // cols
    sh = Image.new('RGB', (cols * (tw + 6), r * (th + 6)), 'white')
    for i, im in enumerate(sub): sh.paste(im, ((i % cols) * (tw + 6), (i // cols) * (th + 6)))
    sh.save(os.path.join(d, f'sheet{k // per}.jpg'), quality=85)
    print(os.path.join(d, f'sheet{k // per}.jpg'))
