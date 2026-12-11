#!/usr/bin/env python3
"""
BusAI 울산 발표자료 생성 (PPTX → PDF) - v3.0 업데이트 버전
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
import os

# 색상 정의
BLUE = RGBColor(0x3B, 0x82, 0xF6)
EMERALD = RGBColor(0x10, 0xB9, 0x81)
SLATE_DARK = RGBColor(0x0F, 0x17, 0x2A)
SLATE = RGBColor(0x33, 0x41, 0x55)
SLATE_LIGHT = RGBColor(0x64, 0x74, 0x8B)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BG_LIGHT = RGBColor(0xF8, 0xFA, 0xFC)
AMBER = RGBColor(0xF5, 0x9E, 0x0B)
RED = RGBColor(0xEF, 0x44, 0x44)
PURPLE = RGBColor(0x8B, 0x5C, 0xF6)
CYAN = RGBColor(0x06, 0xB6, 0xD4)

prs = Presentation()
prs.slide_width = Inches(13.333)  # 16:9
prs.slide_height = Inches(7.5)

def add_bg(slide, color=BG_LIGHT):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_text_box(slide, left, top, width, height, text, font_size=18, color=SLATE_DARK, bold=False, alignment=PP_ALIGN.LEFT, font_name='Noto Sans KR'):
    txBox = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return tf

def add_rect(slide, left, top, width, height, color, opacity=None):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape

def add_rounded_rect(slide, left, top, width, height, color, radius=0.1):
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape

def add_para(tf, text, font_size=14, color=SLATE, bold=False, alignment=PP_ALIGN.LEFT, space_before=0, space_after=0):
    p = tf.add_paragraph()
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = 'Noto Sans KR'
    p.alignment = alignment
    if space_before:
        p.space_before = Pt(space_before)
    if space_after:
        p.space_after = Pt(space_after)
    return p

def add_gradient_bar(slide, left, top, width, height, color1, color2):
    """짧은 그라데이션 막대"""
    shape = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE,
        Inches(left), Inches(top), Inches(width), Inches(height)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color1
    shape.line.fill.background()
    return shape

# ===== 슬라이드 1: 타이틀 =====
slide1 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide1, SLATE_DARK)
add_gradient_bar(slide1, 0, 0, 0.3, 7.5, BLUE, EMERALD)

add_text_box(slide1, 0.8, 0.5, 8, 0.4, "공모전 예선 아이디어 기반 MVP 개발 · v3.0", 
             font_size=12, color=BLUE, bold=True)

add_text_box(slide1, 0.8, 1.3, 11, 1.2, "BusAI 울산", 
             font_size=60, color=WHITE, bold=True)
add_text_box(slide1, 0.8, 2.5, 11, 0.6, "AI 기반 버스 도착 예측 서비스", 
             font_size=24, color=RGBColor(0x94, 0xA3, 0xB8))

add_text_box(slide1, 0.8, 3.5, 10, 0.5, 
             "버스 위치 + 교차로 신호망 + 날씨·축제 일정 → 기점 출발부터 실제 도착까지 예측", 
             font_size=15, color=RGBColor(0xCB, 0xD5, 0xE1))

# 데이터 요약 박스
add_rounded_rect(slide1, 0.8, 4.5, 11.7, 1.4, RGBColor(0x1E, 0x29, 0x3B))
tf1 = add_text_box(slide1, 1.0, 4.6, 11.3, 1.2, "", font_size=13)
add_para(tf1, "현재 구현 (v4.0)", font_size=14, color=BLUE, bold=True, space_before=4)
add_para(tf1, "• 15개 버스 노선 (광역 5, 시내 6, 순환 1, 지선 1) · 33개 정류장 — 실제 울산시 정보 기반", font_size=12, color=WHITE, space_before=4)
add_para(tf1, "• 모던 도시 교통 플랫폼 스타일 UI/UX — 일관된 색상·타이포그래피·여백", font_size=12, color=WHITE)
add_para(tf1, "• 노선별 정류장 필터링 · 운행 방향 선택 · 예측 과정 STEP 1~4 시각화", font_size=12, color=WHITE)
add_para(tf1, "• 변동계수(CV) 기반 신뢰도 · 데이터 구분 라벨 · 로딩/빈/오류 상태 일관된 디자인", font_size=12, color=WHITE)

add_text_box(slide1, 0.8, 6.5, 8, 0.3, 
             "https://busai-ulsan.vercel.app  ·  github.com/yyio-crypto/busai-ulsan", 
             font_size=11, color=RGBColor(0x64, 0x74, 0x8B))

# ===== 슬라이드 2: 문제 정의 =====
slide2 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide2, WHITE)
add_rect(slide2, 0, 0, 13.333, 1.0, SLATE_DARK)
add_text_box(slide2, 0.8, 0.2, 10, 0.6, "문제 정의", font_size=28, color=WHITE, bold=True)

# 문제 상황
add_rounded_rect(slide2, 0.8, 1.4, 5.8, 2.0, RGBColor(0xFE, 0xF2, 0xF2))
tf2 = add_text_box(slide2, 1.0, 1.5, 5.4, 1.8, "", font_size=12)
tf2.paragraphs[0].text = "⚠️  현재 상황의 문제"
tf2.paragraphs[0].font.size = Pt(16)
tf2.paragraphs[0].font.bold = True
tf2.paragraphs[0].font.color.rgb = RED
tf2.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf2, "• '3분 후 도착'이 10분 넘게 오지 않음", font_size=12, color=SLATE_LIGHT, space_before=8)
add_para(tf2, "• 같은 번호 버스가 두 대씩 붙어 옴", font_size=12, color=SLATE_LIGHT)
add_para(tf2, "• 기점(종점) 출발 버스는 예측 불가", font_size=12, color=SLATE_LIGHT)
add_para(tf2, "• 울산대 정류장 ↔ 율리차고지: 차고지 대기 후 출발", font_size=12, color=SLATE_LIGHT)
add_para(tf2, "• 울산역 5003번: 네이버 예상 22:25, 실제 22:30", font_size=12, color=SLATE_LIGHT)

# 원인
add_rounded_rect(slide2, 7.0, 1.4, 5.5, 2.0, RGBColor(0xFE, 0xF3, 0xC7))
tf2b = add_text_box(slide2, 7.2, 1.5, 5.1, 1.8, "", font_size=12)
tf2b.paragraphs[0].text = "🔍  근본 원인"
tf2b.paragraphs[0].font.size = Pt(16)
tf2b.paragraphs[0].font.bold = True
tf2b.paragraphs[0].font.color.rgb = AMBER
tf2b.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf2b, "• 버스정보시스템 = 달리는 버스 위치 + 구간 평균속도로 계산", font_size=12, color=SLATE_LIGHT, space_before=8)
add_para(tf2b, "• 출발 전 버스 = 시간표에만 의존 (실제 운행 기록 미반영)", font_size=12, color=SLATE_LIGHT)
add_para(tf2b, "• 신호 대기·축제 등 돌발 상황 미반영", font_size=12, color=SLATE_LIGHT)
add_para(tf2b, "• 늦어진 뒤에야 예측을 고침 (사후 수정)", font_size=12, color=SLATE_LIGHT)

# 대기시간 공식
add_rounded_rect(slide2, 0.8, 3.7, 11.7, 1.3, RGBColor(0xF1, 0xF5, 0xF9))
tf2c = add_text_box(slide2, 1.0, 3.8, 11.3, 1.1, "", font_size=12)
tf2c.paragraphs[0].text = "📊  평균 대기시간 공식 (랜덤 도착, 독립 배차 가정)"
tf2c.paragraphs[0].font.size = Pt(14)
tf2c.paragraphs[0].font.bold = True
tf2c.paragraphs[0].font.color.rgb = SLATE_DARK
tf2c.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf2c, "E[대기시간] = (배차간격 ÷ 2) × (1 + 변동계수²)  |  CV = 표준편차 ÷ 평균", font_size=16, color=BLUE, bold=True, space_before=4)
add_para(tf2c, "배차간격 30분, CV 0.5 → 15 × 1.25 = 18.75분  |  CV 0.3 → 15 × 1.09 = 16.35분 (약 2.4분 절감)", font_size=12, color=SLATE, space_before=4)

# 기존 서비스 한계 표
add_text_box(slide2, 0.8, 5.3, 5, 0.4, "기존 서비스 한계", font_size=14, color=SLATE_DARK, bold=True)
add_rect(slide2, 0.8, 5.7, 11.7, 0.4, SLATE_DARK)
add_text_box(slide2, 1.0, 5.72, 3, 0.35, "서비스", font_size=11, color=WHITE, bold=True)
add_text_box(slide2, 4.2, 5.72, 8.3, 0.35, "한계", font_size=11, color=WHITE, bold=True)

limits = [
    ("버스 시간표", "계획상 시간일 뿐, 실제 운행과 괴리"),
    ("네이버/지도 앱", "이미 달리는 버스만 예측, 기점 출발 불가"),
    ("버스정보시스템", "구간 평균속도 기반, 돌발 상황 미반영"),
]
for i, (svc, limit) in enumerate(limits):
    y = 6.2 + i * 0.35
    bg = BG_LIGHT if i % 2 == 0 else WHITE
    add_rect(slide2, 0.8, y, 11.7, 0.33, bg)
    add_text_box(slide2, 1.0, y + 0.02, 3, 0.3, svc, font_size=11, color=SLATE_DARK, bold=True)
    add_text_box(slide2, 4.2, y + 0.02, 8.3, 0.3, limit, font_size=11, color=SLATE_LIGHT)

# ===== 슬라이드 3: 해결 방식 =====
slide3 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide3, WHITE)
add_rect(slide3, 0, 0, 13.333, 1.0, SLATE_DARK)
add_text_box(slide3, 0.8, 0.2, 10, 0.6, "해결 방식 — AI 예측 파이프라인", font_size=28, color=WHITE, bold=True)

# 파이프라인 단계
steps = [
    ("버스 위치\n(GPS)", 0.5, 1.8, BLUE),
    ("교차로 신호\n상태", 2.6, 1.8, BLUE),
    ("교통량\n데이터", 4.7, 1.8, BLUE),
    ("날씨\n정보", 6.8, 1.8, BLUE),
    ("축제·행사\n일정", 8.9, 1.8, BLUE),
]

for text, x, y, color in steps:
    add_rounded_rect(slide3, x, y, 1.7, 0.8, color)
    add_text_box(slide3, x, y + 0.12, 1.7, 0.55, text, font_size=10, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# GNN 박스
add_rounded_rect(slide3, 3.5, 2.9, 6.3, 0.9, EMERALD)
add_text_box(slide3, 3.5, 3.0, 6.3, 0.7, 
              "Graph Neural Network (향후)\n도로 교차로 망에서 정체 전파 학습 → 10~20분 후 예측", 
              font_size=12, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 현재 시뮬레이션 박스
add_rounded_rect(slide3, 3.5, 4.0, 6.3, 0.8, SLATE_DARK)
add_text_box(slide3, 3.5, 4.1, 6.3, 0.6, 
              "현재 MVP: 확률적 시뮬레이션\n교차로 신호·날씨·행사 계수 반영 → 도착 시간 예측", 
              font_size=12, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 화살표
for x in [1.3, 3.4, 5.5, 7.6, 9.7, 11.8]:
    add_rect(slide3, x, 2.6, 0.06, 0.3, SLATE_LIGHT)

# 결과 분기
add_rect(slide3, 5.5, 4.9, 2.3, 0.04, SLATE_DARK)
add_rect(slide3, 5.0, 4.94, 0.25, 0.4, SLATE_DARK)
add_rect(slide3, 7.75, 4.94, 0.25, 0.4, SLATE_DARK)

# 승객 앱
add_rounded_rect(slide3, 2.0, 5.4, 2.5, 0.7, BLUE)
add_text_box(slide3, 2.0, 5.5, 2.5, 0.5, "승객 앱\n예측 도착 시간 확인", font_size=11, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 기사 앱
add_rounded_rect(slide3, 8.8, 5.4, 2.5, 0.7, AMBER)
add_text_box(slide3, 8.8, 5.5, 2.5, 0.5, "기사 앱 (향후)\n간격 조정 음성 안내", font_size=11, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# ===== 슬라이드 4: 데이터 확장 및 기능 =====
slide4 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide4, WHITE)
add_rect(slide4, 0, 0, 13.333, 1.0, SLATE_DARK)
add_text_box(slide4, 0.8, 0.2, 10, 0.6, "데이터 확장 — 울산시 실제 버스 정보 반영", font_size=28, color=WHITE, bold=True)

# 노선 표
add_text_box(slide4, 0.8, 1.3, 5, 0.4, "15개 버스 노선 (실제 정보 기반 시뮬레이션)", font_size=14, color=SLATE_DARK, bold=True)

routes_table = [
    ("5001", "광역", "울산역 → 꽃바위차고지", "60분", "급행"),
    ("5002", "광역", "울산역 → 꽃바위차고지", "60분", "급행"),
    ("5003", "광역", "울산역 → 달천(쇠곳)", "45분", "급행"),
    ("5004", "광역", "울산역 → 남창고등학교", "65분", "★ 울산대 경유"),
    ("5005", "광역", "울산역 → 달천(쇠곳)", "65분", "장거리"),
    ("101", "순환", "꽃바위차고지 → 꽃바위차고지", "60분", "순환"),
    ("102", "시내", "꽃바위차고지 → 달천(쇠곳)", "30분", ""),
    ("103", "시내", "꽃바위차고지 → 들꽃학습원", "90분", "장거리"),
    ("1003", "시내", "울산역 → 삼산동", "20분", ""),
    ("702", "시내", "태화강역 → 굴화주공", "25분", ""),
    ("433", "시내", "율리차고지 → 태화강역", "30분", "★ 울산대 경유"),
    ("407", "시내", "삼산동 → 꽃바위차고지", "20분", ""),
    ("205", "시내", "달동 → 신천", "25분", ""),
    ("712", "시내", "무거복개천 → 꽃바위차고지", "30분", ""),
    ("413", "지선", "울산대학교 → 문수경기장", "20분", "단거리"),
]

add_rect(slide4, 0.8, 1.8, 11.7, 0.35, SLATE_DARK)
headers = [("번호", 0.9), ("유형", 2.3), ("노선 정보", 3.2), ("배차", 7.5), ("비고", 8.4)]
for h, x in headers:
    add_text_box(slide4, x, 1.82, 1.5, 0.3, h, font_size=10, color=WHITE, bold=True)

for i, (num, typ, info, headway, note) in enumerate(routes_table):
    y = 2.2 + i * 0.26
    bg = BG_LIGHT if i % 2 == 0 else WHITE
    add_rect(slide4, 0.8, y, 11.7, 0.24, bg)
    add_text_box(slide4, 0.9, y + 0.01, 1.3, 0.22, num, font_size=9, color=SLATE_DARK, bold=True)
    add_text_box(slide4, 2.4, y + 0.01, 0.8, 0.22, typ, font_size=9, color=SLATE_LIGHT)
    add_text_box(slide4, 3.3, y + 0.01, 4.1, 0.22, info, font_size=9, color=SLATE)
    add_text_box(slide4, 7.6, y + 0.01, 0.7, 0.22, headway, font_size=9, color=SLATE_DARK)
    if note:
        add_text_box(slide4, 8.5, y + 0.01, 3.8, 0.22, f"★ {note}", font_size=9, color=EMERALD, bold=True)

# 정류장 수
add_text_box(slide4, 0.8, 6.3, 6, 0.4, "33개 정류장 (울산역, 울산대, 꽃바위차고지, 태화강역, 삼산동 등)", font_size=12, color=SLATE_DARK, bold=True)

# ===== 슬라이드 5: 예측 과정 시각화 =====
slide5 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide5, WHITE)
add_rect(slide5, 0, 0, 13.333, 1.0, SLATE_DARK)
add_text_box(slide5, 0.8, 0.2, 10, 0.6, "예측 과정 시각화 — 투명성 확보", font_size=28, color=WHITE, bold=True)

add_text_box(slide5, 0.8, 1.2, 10, 0.3, "STEP 1~4까지 예측 도출 과정을 단계별로 확인할 수 있습니다", font_size=12, color=SLATE_LIGHT)

# STEP 카드들
step_cards = [
    ("STEP 1", "기점 출발 시각 예측", 
     [("시간표 기준", "15:00"), ("AI 예측 (실제)", "15:03"), ("지연", "+3.1분")],
     BLUE),
    ("STEP 2", "구간 주행 시간",
     [("구간 수", "5개"), ("평균", "5.2분/구간"), ("주행 합계", "26분"), ("신호 지연", "145초")],
     EMERALD),
    ("STEP 3", "외부 요인 반영",
     [("날씨", "맑음 (영향 없음)"), ("요인", "울산대 개강 시기 (×1.15)")],
     AMBER),
    ("STEP 4", "최종 도착 시간",
     [("도착 예정", "15:21"), ("총 소요", "21분"), ("예상 범위", "17~25분"), ("신뢰도", "보통 (CV 0.30)")],
     SLATE_DARK),
]

for i, (step_num, title, items, color) in enumerate(step_cards):
    x = 0.8 + i * 3.1
    add_rounded_rect(slide5, x, 1.7, 2.9, 3.0, RGBColor(0xF8, 0xFA, 0xFC), 0.05)
    add_rect(slide5, x, 1.7, 2.9, 0.06, color)
    
    add_text_box(slide5, x + 0.15, 1.85, 2.6, 0.3, step_num, font_size=12, color=color, bold=True)
    add_text_box(slide5, x + 0.15, 2.1, 2.6, 0.3, title, font_size=11, color=SLATE_DARK, bold=True)
    
    y = 2.5
    for label, value in items:
        add_text_box(slide5, x + 0.15, y, 2.6, 0.22, f"{label}: {value}", font_size=9, color=SLATE)
        y += 0.24

# 하단 설명
add_text_box(slide5, 0.8, 5.0, 11.7, 0.4, 
             "사용자는 예측이 어떻게 도출되었는지 이해할 수 있어, 예측 결과에 대한 신뢰와 활용도가 높아집니다.", 
             font_size=12, color=SLATE_LIGHT)

# 시뮬레이션 가정
add_rounded_rect(slide5, 0.8, 5.5, 11.7, 1.2, RGBColor(0xFE, 0xF3, 0xC7))
tf5 = add_text_box(slide5, 1.0, 5.6, 11.3, 1.0, "", font_size=11)
tf5.paragraphs[0].text = "⚠️ 시뮬레이션 가정 및 한계"
tf5.paragraphs[0].font.size = Pt(11)
tf5.paragraphs[0].font.bold = True
tf5.paragraphs[0].font.color.rgb = AMBER
tf5.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf5, "• 각 정류장별 신호 지연, 날씨 계수, 외부 요인은 시뮬레이션 파라미터로, 실제 데이터 기반 보정 필요", font_size=10, color=SLATE_LIGHT, space_before=4)
add_para(tf5, "• 변동계수(CV)는 시뮬레이션 생성 값, 실제 운행 기록의 표준편차로 계산해야 정확한 신뢰도 지표", font_size=10, color=SLATE_LIGHT)
add_para(tf5, "• 동일 노선+정류장 조합에서 seed 고정 → 동일 예측 결과 재현 (재현성 확보)", font_size=10, color=SLATE_LIGHT)
add_para(tf5, "• 실제 서비스: 울산광역시 BIS 정보 OpenAPI + 기상청 API + 축제/행사 데이터로 대체 예정", font_size=10, color=SLATE_LIGHT)

# ===== 슬라이드 6: 차별점 및 경쟁력 =====
slide6 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide6, WHITE)
add_rect(slide6, 0, 0, 13.333, 1.0, SLATE_DARK)
add_text_box(slide6, 0.8, 0.2, 10, 0.6, "차별점 및 경쟁력 — 현재 구현 / 향후 계획", font_size=28, color=WHITE, bold=True)

# 현재 구현
add_rounded_rect(slide6, 0.8, 1.3, 5.8, 2.8, RGBColor(0xDB, 0xFA, 0xE5))
tf6a = add_text_box(slide6, 1.0, 1.4, 5.4, 2.6, "", font_size=11)
tf6a.paragraphs[0].text = "✅ 현재 구현된 기능"
tf6a.paragraphs[0].font.size = Pt(15)
tf6a.paragraphs[0].font.bold = True
tf6a.paragraphs[0].font.color.rgb = EMERALD
tf6a.paragraphs[0].font.name = 'Noto Sans KR'

current = [
    "15개 노선 · 33개 정류장 (실제 정보 기반)",
    "노선 선택 시 정류장 필터링 · 방향 선택",
    "예측 도착 시간 (큰 숫자 + 예상 범위)",
    "기점 출발 예측 (차별점 핵심)",
    "예측 과정 STEP 1~4 시각화 (투명성)",
    "변동계수(CV) 기반 신뢰도 + 신뢰 구간",
    "데이터 구분 라벨 ('시뮬레이션' 명시)",
    "예측 영향 요소 목록 · 배차 간격 정보",
]
for item in current:
    add_para(tf6a, f"✓ {item}", font_size=11, color=SLATE, space_before=3)

# 향후 계획
add_rounded_rect(slide6, 7.0, 1.3, 5.5, 2.8, RGBColor(0xE9, 0xD5, 0xFF))
tf6b = add_text_box(slide6, 7.2, 1.4, 5.1, 2.6, "", font_size=11)
tf6b.paragraphs[0].text = "🔲 향후 구현 예정"
tf6b.paragraphs[0].font.size = Pt(15)
tf6b.paragraphs[0].font.bold = True
tf6b.paragraphs[0].font.color.rgb = PURPLE
tf6b.paragraphs[0].font.name = 'Noto Sans KR'

future = [
    "울산광역시 BIS 정보 OpenAPI 연동",
    "기상청 API · 축제/행사 데이터 연동",
    "교차로 신호망 GNN 학습 (실제 데이터)",
    "기사 앱 개발 (음성 안내, 간격 조정)",
    "승객 푸시 알림 (지연/간격 알림)",
    "경로 탐색 (출발→목적지 최적 노선)",
    "실시간 버스 위치 기반 예측 고도화",
    "다중 지역 확장 (울산 → 전국)",
]
for item in future:
    add_para(tf6b, f"○ {item}", font_size=11, color=SLATE, space_before=3)

# 핵심 가치
add_rounded_rect(slide6, 0.8, 4.4, 11.7, 1.3, RGBColor(0xF1, 0xF5, 0xF9))
tf6c = add_text_box(slide6, 1.0, 4.5, 11.3, 1.1, "", font_size=11)
tf6c.paragraphs[0].text = "핵심 경쟁력: 기점 출발 예측의 가치"
tf6c.paragraphs[0].font.size = Pt(14)
tf6c.paragraphs[0].font.bold = True
tf6c.paragraphs[0].font.color.rgb = SLATE_DARK
tf6c.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf6c, "기존 지도 앱은 이미 달리는 버스만 예측할 수 있습니다. BusAI는 차고지에서 대기 중인 버스의 실제 출발 시각을 앞 운행 기록으로 예측하여, 기점 출발부터 실제 도착까지의 전체 여정을 예측합니다. 이는 사용자의 '지금 나가도 될까?'라는 질문에 더 정확한 답을 제공합니다.", font_size=11, color=SLATE, space_before=6)

# ===== 슬라이드 7: 데모 및 마무리 =====
slide7 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide7, SLATE_DARK)
add_rect(slide7, 0, 0, 0.3, 7.5, BLUE)

add_text_box(slide7, 0.8, 0.8, 10, 0.5, "라이브 데모", font_size=12, color=BLUE, bold=True)
add_text_box(slide7, 0.8, 1.3, 11, 0.8, "BusAI 울산", font_size=44, color=WHITE, bold=True)
add_text_box(slide7, 0.8, 2.1, 11, 0.4, "AI 기반 버스 도착 예측 서비스", font_size=20, color=RGBColor(0x94, 0xA3, 0xB8))

# 주요 기능 요약
features_summary = [
    ("🎯", "기점 출발 예측", "차고지 대기 중인 버스의 실제 출발 시각 예측"),
    ("📊", "변동계수 신뢰도", "CV 기반 신뢰도 + 예상 범위 표시"),
    ("🔍", "예측 과정 시각화", "STEP 1~4까지 예측 도출 과정 투명 공개"),
    ("🚌", "15개 노선 · 33개 정류장", "실제 울산시 버스 정보 기반 시뮬레이션"),
]

for i, (icon, title, desc) in enumerate(features_summary):
    y = 3.0 + i * 0.65
    add_rounded_rect(slide7, 0.8, y, 3.2, 0.55, RGBColor(0x1E, 0x29, 0x3B))
    add_text_box(slide7, 0.95, y + 0.05, 0.4, 0.45, icon, font_size=16, color=WHITE)
    add_text_box(slide7, 1.35, y + 0.05, 2.6, 0.25, title, font_size=11, color=WHITE, bold=True)
    add_text_box(slide7, 1.35, y + 0.28, 2.6, 0.2, desc, font_size=8, color=RGBColor(0x94, 0xA3, 0xB8))

# URL
add_text_box(slide7, 0.8, 6.2, 11, 0.3, 
             "라이브 서비스: https://busai-ulsan.vercel.app  |  GitHub: github.com/yyio-crypto/busai-ulsan", 
             font_size=12, color=RGBColor(0x64, 0x74, 0x8B))

add_text_box(slide7, 0.8, 6.6, 11, 0.3, 
             "제출물: PRD PDF · 발표자료 PDF · 데모 영상(2분 55초) · 서비스 소개문", 
             font_size=10, color=RGBColor(0x47, 0x55, 0x69))

# 저장
output_path = '/workspace/67377074-65c6-4bcb-a65e-6eb69ff8f83c/busai-ulsan/발표자료.pptx'
prs.save(output_path)
print(f"발표자료 저장 완료: {output_path}")
