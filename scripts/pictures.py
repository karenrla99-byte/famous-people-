"""그림-에셋의 PNG를 앱에서 쓰는 WebP로 바꾼다: python3 scripts/pictures.py (Pillow 필요)

빈 캔버스는 건너뛴다. 새 그림을 넣거나 바꾼 뒤 다시 실행하면 된다.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / '그림-에셋', ROOT / 'src/assets/pictures'
PEOPLE = {'이순신': 'yi-sun-sin', '세종대왕': 'sejong', '유관순': 'yu-gwan-sun', '김구': 'kim-gu', '손흥민': 'son-heung-min', '김연아': 'kim-yu-na',
          '신사임당': 'shin-saimdang', '율곡이이': 'yi-i', '허균': 'heo-gyun', '허난설헌': 'heo-nanseolheon'}


def convert(src: Path, name: str, size: tuple[int, int], quality: int) -> int:
    img = Image.open(src).convert('RGBA')
    if img.getchannel('A').getextrema()[1] == 0:
        return 0
    if img.getchannel('A').getextrema()[0] == 255:
        img = img.convert('RGB')
    img = img.resize(size, Image.LANCZOS)
    dst = OUT / f'{name}.webp'
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, quality=quality, method=4)
    return 1


def jobs():
    for f in sorted((SRC / '1-대표그림').glob('[0-9]*.png')):
        yield f, f'art/{PEOPLE[f.stem.split("-")[1]]}', (1600, 1200), 85
    for f in sorted((SRC / '2-이야기장면').glob('*.png')):
        _, who, page = f.stem.split('-')
        yield f, f'scene/{PEOPLE[who]}-{page.removesuffix("장")}', (1200, 900), 82
    for f in sorted((SRC / '3-작은그림').glob('*.png')):
        yield f, f'small/{f.stem[:2]}', (400, 400), 88
    for f in sorted((SRC / '4-출처카드').glob('*.png')):
        yield f, f'lesson/{f.stem[0]}', (400, 400), 88
    for f in sorted((SRC / '5-보기그림').glob('*.png')):
        yield f, f'choice/{f.stem[:2]}', (400, 400), 88


if __name__ == '__main__':
    with ThreadPoolExecutor() as pool:
        n = sum(pool.map(lambda j: convert(*j), jobs()))
    print(f'{n}장', f'{sum(p.stat().st_size for p in OUT.rglob("*.webp")) / 1e6:.1f}MB')
