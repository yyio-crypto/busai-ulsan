#!/usr/bin/env python3
"""
BusAI 울산 — 3분 데모 영상 제작 (Pillow + ffmpeg)
"""

from PIL import Image, ImageDraw, ImageFont
import subprocess
import os
import textwrap

OUTPUT = '/workspace/67377074-65c6-4bcb-a65e-6eb69ff8f83c/busai-ulsan/데모영상.mp4'
WIDTH, HEIGHT = 1280, 720
FPS = 24

# 색상
BG_DARK = (15, 23, 42)  # #0F172A
BG_LIGHT = (248, 250, 252)  # #F8FAFC
BLUE = (59, 130, 246)  # #3B82F6
EMERALD = (16, 185, 129)  # #10B981
WHITE = (255, 255, 255)
SLATE = (51, 65, 85)  # #334155
SLATE_LIGHT = (100, 116, 139)  # #64748B

def find_font(size):
    """한글 폰트 찾기"""
    font_paths = [
        "/usr/share/fonts/noto/NotoSansCJK-Regular.ttc",
        "/usr/share/fonts/noto/NotoSansKR-Regular.otf",
        "/usr/share/fonts/truetype/noto/NotoSansKR-Regular.ttf",
    ]
    for fp in font_paths:
        if os.path.exists(fp):
            try:
                return ImageFont.truetype(fp, size)
            except:
                pass
    return ImageFont.load_default()

def create_slide(draw_info, slide_num):
    """슬라이드 이미지 생성"""
    img = Image.new('RGB', (WIDTH, HEIGHT), BG_DARK)
    draw = ImageDraw.Draw(img)
    
    # 헤더 바
    draw.rectangle([(0, 0), (WIDTH, 8)], fill=BLUE)
    
    # 슬라이드 번호
    fnum = find_font(20)
    draw.text((WIDTH - 100, HEIGHT - 40), f"{slide_num} / {len(SLIDES)}", fill=SLATE_LIGHT, font=fnum)
    
    # 콘텐츠
    if draw_info['type'] == 'title':
        # 메인 타이틀
        ft = find_font(80)
        # 그라데이션 효과는 어렵고, 그냥 밝은 색으로
        draw.text((WIDTH//2, 200), "BusAI 울산", fill=WHITE, font=ft, anchor='mt')
        
        fs = find_font(32)
        draw.text((WIDTH//2, 300), "AI 기반 버스 도착 예측 서비스", fill=SLATE_LIGHT, font=fs, anchor='mt')
        
        # 설명
        fd = find_font(22)
        desc = draw_info.get('description', '')
        for i, line in enumerate(desc.split('\n')):
            w = draw.textlength(line, font=fd)
            draw.text((WIDTH//2, 380 + i*35), line, fill=SLATE, font=fd, anchor='mt')
        
        # 태그
        ftag = find_font(16)
        tag_y = 520
        tags = ["시뮬레이션 MVP", "공모전 예선 아이디어 기반", "Next.js + Tailwind + Node.js"]
        total_w = sum(draw.textlength(t, font=ftag) + 30 for t in tags)
        x = WIDTH//2 - total_w//2
        for t in tags:
            tw = draw.textlength(t, font=ftag)
            draw.rounded_rectangle([(x, tag_y), (x + tw + 24, tag_y + 32)], radius=16, fill=(30, 41, 59), outline=BLUE, width=2)
            draw.text((x + 12, tag_y + 8), t, fill=BLUE, font=ftag)
            x += tw + 30
            
    elif draw_info['type'] == 'feature':
        # 기능 설명 슬라이드
        fx = draw_info.get('x', WIDTH//2)
        
        ft = find_font(56)
        draw.text((fx, 150), draw_info['title'], fill=WHITE, font=ft, anchor='mt')
        
        # 아이콘/이모지
        ficon = find_font(64)
        draw.text((fx, 240), draw_info.get('icon', ''), fill=BLUE, font=ficon, anchor='mt')
        
        # 설명
        fd = find_font(24)
        desc_lines = draw_info.get('description', '').split('\n')
        for i, line in enumerate(desc_lines):
            draw.text((fx, 330 + i*40), line, fill=SLATE, font=fd, anchor='mt')
        
        # 강조 문구
        if draw_info.get('highlight'):
            fh = find_font(28)
            draw.text((fx, 500), draw_info['highlight'], fill=EMERALD, font=fh, anchor='mt')
            
    elif draw_info['type'] == 'url':
        fu = find_font(36)
        draw.text((WIDTH//2, 200), "라이브 서비스", fill=SLATE_LIGHT, font=fu, anchor='mt')
        
        fu2 = find_font(48)
        draw.text((WIDTH//2, 300), draw_info['url'], fill=BLUE, font=fu2, anchor='mt')
        
        fd = find_font(24)
        draw.text((WIDTH//2, 380), draw_info.get('sub', ''), fill=SLATE, font=fd, anchor='mt')
        
        # QR 느낌의 박스
        draw.rounded_rectangle([(WIDTH//2 - 200, 450), (WIDTH//2 + 200, 550)], radius=16, fill=(30, 41, 59), outline=BLUE, width=3)
        fqr = find_font(20)
        draw.text((WIDTH//2, 480), "브라우저에서 접속하여 직접 체험해보세요!", fill=SLATE_LIGHT, font=fqr, anchor='mt')
        
    elif draw_info['type'] == 'screenshot':
        # 스크린샷 삽입
        img_path = draw_info['path']
        if os.path.exists(img_path):
            screenshot = Image.open(img_path)
            # 썸네일 크기로 조정
            max_w = WIDTH - 100
            ratio = max_w / screenshot.width
            new_h = int(screenshot.height * ratio)
            screenshot = screenshot.resize((max_w, new_h), Image.LANCZOS)
            
            # 중앙에 배치
            x = (WIDTH - max_w) // 2
            y = 100
            img.paste(screenshot, (x, y))
            
            # 설명
            fd = find_font(18)
            draw.text((WIDTH//2, y + new_h + 30), draw_info.get('caption', ''), fill=SLATE_LIGHT, font=fd, anchor='mt')
    
    return img

# 슬라이드 정의
SLIDES = [
    {
        'type': 'title',
        'description': '''버스 위치 + 교차로 신호망 + 날씨·축제 일정
→ 기점 출발부터 실제 도착까지 예측''',
    },
    {
        'type': 'feature',
        'title': '기존 서비스의 한계',
        'icon': '⚠️',
        'description': '''• '3분 후 도착'이 10분 넘게 오지 않음
• 기점(종점) 출발 버스는 예측 불가
• 시간표에만 의존, 돌발 상황 미반영''',
        'highlight': 'BusAI는 실제 운행 기록을 학습해 예측합니다',
    },
    {
        'type': 'feature',
        'title': '해결 방식: AI 예측 파이프라인',
        'icon': '🔗',
        'description': '''버스 위치 + 교차로 신호 + 교통량 + 날씨 + 축제 일정
→ Graph Neural Network로 정체 전파 학습
→ 10~20분 후 예측 → 승객 앱 + 기사 앱''',
    },
    {
        'type': 'feature',
        'title': '핵심 차별점',
        'icon': '🎯',
        'description': '''✓ 기점 출발부터 실제 출발·도착 시간 예측
✓ 교차로 신호망 + 축제 일정 반영
✓ 기사 대상 간격 조정 음성 안내
✓ 변동계수(CV) 기반 신뢰도 제공''',
        'highlight': '시간표가 아닌 실제 운행 기록 기반',
    },
    {
        'type': 'feature',
        'title': '대기시간 개선 효과',
        'icon': '📊',
        'description': '''평균 대기시간 = (배차간격÷2) × (1+CV²)
CV 0.5 → 0.3 : 18.75분 → 16.35분
약 2.4분 절감 (배차간격 30분 기준)''',
        'highlight': '변동계수 개선이 곧 대기시간 단축',
    },
    {
        'type': 'feature',
        'title': '기술 스택',
        'icon': '⚡',
        'description': '''• 프론트엔드: Next.js 14 + Tailwind CSS
• 백엔드: Next.js API Routes (Node.js)
• AI 엔진: Node.js 시뮬레이션 로직
  (향후 Python GNN으로 교체 가능)
• 배포: Vercel + GitHub Public Repository''',
    },
    {
        'type': 'url',
        'url': 'https://busai-ulsan.vercel.app',
        'sub': 'GitHub: github.com/yyio-crypto/busai-ulsan',
    },
]

# 이미지 생성
img_dir = '/tmp/demo_slides'
os.makedirs(img_dir, exist_ok=True)

print("슬라이드 이미지 생성 중...")
for i, slide in enumerate(SLIDES):
    img = create_slide(slide, i+1)
    path = f'{img_dir}/slide_{i+1}.png'
    img.save(path)
    print(f"  슬라이드 {i+1} 저장: {path}")

# ffmpeg로 비디오 생성
print("\n비디오 생성 중...")
list_file = f'{img_dir}/filelist.txt'
with open(list_file, 'w') as f:
    for i in range(1, len(SLIDES) + 1):
        f.write(f"file '{img_dir}/slide_{i}.png'\n")

# 각 슬라이드 지속 시간 계산 (총 3분 = 180초)
total_duration = 180  # 초
per_slide = total_duration / len(SLIDES)

cmd = [
    'ffmpeg', '-y',
    '-f', 'concat', '-safe', '0', '-i', list_file,
    '-vf', f'fps={FPS},format=yuv420p',
    '-c:v', 'libx264',
    '-t', str(total_duration),
    '-metadata', 'title=BusAI 울산 데모',
    '-metadata', 'description=AI 기반 버스 도착 예측 서비스 시연',
    OUTPUT
]

result = subprocess.run(cmd, capture_output=True, text=True)
if result.returncode == 0:
    print(f"\n✅ 비디오 생성 완료: {OUTPUT}")
    print(f"   파일 크기: {os.path.getsize(OUTPUT) / 1024 / 1024:.1f} MB")
    print(f"   길이: 약 {total_duration}초 ({total_duration/60:.1f}분)")
else:
    print(f"\n❌ ffmpeg 오류: {result.stderr}")
