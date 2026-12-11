#!/usr/bin/env python3
"""BusAI 울산 발표자료 생성 (PPTX → PDF 변환용)"""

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

def add_rounded_rect(slide, left, top, width, height, color):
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

# ===== 슬라이드 1: 타이틀 =====
slide1 = prs.slides.add_slide(prs.slide_layouts[6])  # blank
add_bg(slide1, SLATE_DARK)

# 왼쪽 파란 그라데이션 블록
add_rect(slide1, 0, 0, 0.3, 7.5, BLUE)

# 상단 라벨
add_text_box(slide1, 0.8, 0.5, 8, 0.4, "공모전 예선 아이디어 기반 MVP 개발", 
             font_size=12, color=BLUE, bold=True)

# 메인 타이틀
add_text_box(slide1, 0.8, 1.5, 11, 1.5, "BusAI 울산", 
             font_size=64, color=WHITE, bold=True)
add_text_box(slide1, 0.8, 2.8, 11, 0.8, "AI 기반 버스 도착 예측 서비스", 
             font_size=28, color=RGBColor(0x94, 0xA3, 0xB8))

# 서브타이틀
add_text_box(slide1, 0.8, 4.0, 10, 0.5, 
             "버스 위치 + 교차로 신호망 + 날씨·축제 일정 → 기점 출발부터 실제 도착까지 예측", 
             font_size=16, color=RGBColor(0xCB, 0xD5, 0xE1))

# 하단 정보
add_text_box(slide1, 0.8, 6.5, 6, 0.3, "2026 · Next.js + Tailwind + 시뮬레이션 엔진", 
             font_size=11, color=RGBColor(0x64, 0x74, 0x8B))

# ===== 슬라이드 2: 문제 정의 =====
slide2 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide2, WHITE)
add_rect(slide2, 0, 0, 13.333, 1.1, SLATE_DARK)
add_text_box(slide2, 0.8, 0.25, 10, 0.6, "문제 정의", font_size=32, color=WHITE, bold=True)

# 문제 상황 박스
add_rounded_rect(slide2, 0.8, 1.5, 5.8, 2.2, RGBColor(0xFE, 0xF2, 0xF2))
tf = add_text_box(slide2, 1.0, 1.6, 5.4, 2.0, "", font_size=13)
tf.paragraphs[0].text = "⚠️  현재 상황의 문제"
tf.paragraphs[0].font.size = Pt(18)
tf.paragraphs[0].font.bold = True
tf.paragraphs[0].font.color.rgb = RED
tf.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf, "• '3분 후 도착'이라던 버스가 10분 넘게 오지 않음", font_size=13, color=SLATE_LIGHT, space_before=8)
add_para(tf, "• 같은 번호 버스가 두 대씩 붙어 오는 일 빈번", font_size=13, color=SLATE_LIGHT)
add_para(tf, "• 기점(종점)에서 출발하는 버스는 도착 시간 예측 불가", font_size=13, color=SLATE_LIGHT)
add_para(tf, "• 울산대 정류장 ↔ 율리차고지: 차고지 대기 후 출발", font_size=13, color=SLATE_LIGHT)
add_para(tf, "• 울산역 5003번: 네이버 예상 22:25, 실제 출발 22:30", font_size=13, color=SLATE_LIGHT)

# 원인 박스
add_rounded_rect(slide2, 7.0, 1.5, 5.5, 2.2, RGBColor(0xFE, 0xF3, 0xC7))
tf2 = add_text_box(slide2, 7.2, 1.6, 5.1, 2.0, "", font_size=13)
tf2.paragraphs[0].text = "🔍  근본 원인"
tf2.paragraphs[0].font.size = Pt(18)
tf2.paragraphs[0].font.bold = True
tf2.paragraphs[0].font.color.rgb = AMBER
tf2.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf2, "• 버스정보시스템 = 달리는 버스 위치 + 구간 평균속도로 계산", font_size=13, color=SLATE_LIGHT, space_before=8)
add_para(tf2, "• 출발 전 버스 = 시간표에만 의존 (실제 운행 기록 미반영)", font_size=13, color=SLATE_LIGHT)
add_para(tf2, "• 신호 대기·축제 등 돌발 상황 미반영", font_size=13, color=SLATE_LIGHT)
add_para(tf2, "• 늦어진 뒤에야 예측을 고침 (사후 수정)", font_size=13, color=SLATE_LIGHT)

# 대기시간 공식 박스
add_rounded_rect(slide2, 0.8, 4.0, 11.7, 1.5, RGBColor(0xF1, 0xF5, 0xF9))
tf3 = add_text_box(slide2, 1.0, 4.1, 11.3, 1.3, "", font_size=13)
tf3.paragraphs[0].text = "📊  평균 대기시간 수학적 모델"
tf3.paragraphs[0].font.size = Pt(16)
tf3.paragraphs[0].font.bold = True
tf3.paragraphs[0].font.color.rgb = SLATE_DARK
tf3.paragraphs[0].font.name = 'Noto Sans KR'

add_para(tf3, "대기시간 = (배차간격 ÷ 2) × (1 + 변동계수²)", font_size=20, color=BLUE, bold=True, space_before=6)
add_para(tf3, "배차간격 30분, CV 0.5 → 15 × 1.25 = 18.75분  |  CV 0.3 → 15 × 1.09 = 16.35분  (약 2.4분 절감)", font_size=13, color=SLATE, space_before=6)

# ===== 슬라이드 3: 해결 방식 =====
slide3 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide3, WHITE)
add_rect(slide3, 0, 0, 13.333, 1.1, SLATE_DARK)
add_text_box(slide3, 0.8, 0.25, 10, 0.6, "해결 방식 — AI 예측 파이프라인", font_size=32, color=WHITE, bold=True)

# 파이프라인 다이어그램
boxes = [
    ("버스 위치\n(GPS)", 0.8, 2.0, BLUE),
    ("교차로 신호\n상태", 3.2, 2.0, BLUE),
    ("교통량\n데이터", 5.6, 2.0, BLUE),
    ("날씨\n정보", 8.0, 2.0, BLUE),
    ("축제·행사\n일정", 10.4, 2.0, BLUE),
]

for text, x, y, color in boxes:
    add_rounded_rect(slide3, x, y, 1.8, 0.9, color)
    add_text_box(slide3, x, y + 0.15, 1.8, 0.6, text, font_size=11, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# GNN 박스
add_rounded_rect(slide3, 4.0, 3.4, 5.3, 1.0, EMERALD)
add_text_box(slide3, 4.0, 3.55, 5.3, 0.7, 
              "Graph Neural Network\n도로 교차로 망에서 정체 전파 학습 → 10~20분 후 예측", 
              font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 화살표 (간단한 직사각형으로 표현)
add_rect(slide3, 1.5, 2.9, 0.08, 0.5, SLATE_LIGHT)
add_rect(slide3, 3.9, 2.9, 0.08, 0.5, SLATE_LIGHT)
add_rect(slide3, 6.3, 2.9, 0.08, 0.5, SLATE_LIGHT)
add_rect(slide3, 8.7, 2.9, 0.08, 0.5, SLATE_LIGHT)
add_rect(slide3, 11.1, 2.9, 0.08, 0.5, SLATE_LIGHT)

# 예측 결과
add_rounded_rect(slide3, 4.0, 4.8, 5.3, 1.0, SLATE_DARK)
add_text_box(slide3, 4.0, 4.95, 5.3, 0.7, 
              "예측 결과\n도착 시간 + 신뢰 구간 + 변동계수(CV) + 영향 요인", 
              font_size=13, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 두 갈래 화살표
add_rect(slide3, 5.5, 5.8, 2.3, 0.06, WHITE)
add_rect(slide3, 5.0, 5.86, 0.3, 0.35, WHITE)
add_rect(slide3, 7.6, 5.86, 0.3, 0.35, WHITE)

# 승객 앱
add_rounded_rect(slide3, 2.5, 6.3, 2.5, 0.7, BLUE)
add_text_box(slide3, 2.5, 6.4, 2.5, 0.5, "승객 앱\n예측 도착 시간 확인", font_size=11, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# 기사 앱
add_rounded_rect(slide3, 8.3, 6.3, 2.5, 0.7, AMBER)
add_text_box(slide3, 8.3, 6.4, 2.5, 0.5, "기사 앱\n간격 조정 음성 안내", font_size=11, color=WHITE, bold=True, alignment=PP_ALIGN.CENTER)

# ===== 슬라이드 4: 차별점 =====
slide4 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide4, WHITE)
add_rect(slide4, 0, 0, 13.333, 1.1, SLATE_DARK)
add_text_box(slide4, 0.8, 0.25, 10, 0.6, "차별점 — 기존 서비스 vs BusAI 울산", font_size=32, color=WHITE, bold=True)

# 비교 표
add_rect(slide4, 0.8, 1.5, 11.7, 0.5, SLATE_DARK)
add_text_box(slide4, 1.0, 1.55, 3, 0.4, "구분", font_size=14, color=WHITE, bold=True)
add_text_box(slide4, 4.2, 1.55, 4, 0.4, "기존 서비스 (지도 앱/버스정보)", font_size=14, color=WHITE, bold=True)
add_text_box(slide4, 8.5, 1.55, 4, 0.4, "BusAI 울산 (제안)", font_size=14, color=WHITE, bold=True)

comparisons = [
    ("기점 출발 예측", "불가 (시간표만)", "✅  실제 운행 기록 학습으로 예측"),
    ("예측 방식", "구간 평균속도 기반", "교차로 신호망 + GNN + 다중 요인"),
    ("돌발 상황 반영", "X (사후 수정)", "O (날씨·축제·교통량 반영)"),
    ("변동계수 제공", "X", "O (신뢰도 수치로 표시)"),
    ("기사 피드백", "X", "O (간격 조정 음성 안내)"),
    ("데이터 기반", "계획상 시간표", "실제 운행 기록 학습"),
]

for i, (label, existing, busai) in enumerate(comparisons):
    y = 2.1 + i * 0.55
    bg_color = BG_LIGHT if i % 2 == 0 else WHITE
    add_rect(slide4, 0.8, y, 11.7, 0.5, bg_color)
    add_text_box(slide4, 1.0, y + 0.08, 3, 0.35, label, font_size=13, color=SLATE_DARK, bold=True)
    add_text_box(slide4, 4.2, y + 0.08, 4, 0.35, existing, font_size=13, color=SLATE_LIGHT)
    add_text_box(slide4, 8.5, y + 0.08, 4, 0.35, busai, font_size=13, color=EMERALD, bold=True)

# ===== 슬라이드 5: 기술적 구현 가능성 =====
slide5 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide5, WHITE)
add_rect(slide5, 0, 0, 13.333, 1.1, SLATE_DARK)
add_text_box(slide5, 0.8, 0.25, 10, 0.6, "기술적 구현 가능성 — MVP 아키텍처", font_size=32, color=WHITE, bold=True)

# 기술 스택
add_text_box(slide5, 0.8, 1.5, 5, 0.4, "기술 스택", font_size=20, color=SLATE_DARK, bold=True)
stack_box = add_rounded_rect(slide5, 0.8, 2.0, 5.5, 2.8, RGBColor(0xF1, 0xF5, 0xF9))
tf5 = add_text_box(slide5, 1.0, 2.1, 5.1, 2.6, "", font_size=13)
add_para(tf5, "프론트엔드", font_size=15, color=BLUE, bold=True, space_before=4)
add_para(tf5, "Next.js 14 (App Router) + Tailwind CSS", font_size=13, color=SLATE, space_before=2)
add_para(tf5, "", font_size=6, color=WHITE)
add_para(tf5, "백엔드 / API", font_size=15, color=BLUE, bold=True)
add_para(tf5, "Next.js API Routes (Node.js)", font_size=13, color=SLATE, space_before=2)
add_para(tf5, "AI / 시뮬레이션 엔진", font_size=15, color=BLUE, bold=True)
add_para(tf5, "Node.js 기반 확률적 시뮬레이션 로직", font_size=13, color=SLATE, space_before=2)
add_para(tf5, "→ 향후 Python GNN 모델 파이프라인으로 교체 가능", font_size=12, color=SLATE_LIGHT)
add_para(tf5, "", font_size=6, color=WHITE)
add_para(tf5, "배포", font_size=15, color=BLUE, bold=True)
add_para(tf5, "Vercel (프론트엔드 + API Routes 통합)", font_size=13, color=SLATE, space_before=2)
add_para(tf5, "GitHub Public Repository", font_size=13, color=SLATE)

# 시뮬레이션 데이터 설명
add_text_box(slide5, 7.0, 1.5, 5.5, 0.4, "MVP 시뮬레이션 엔진", font_size=20, color=SLATE_DARK, bold=True)
sim_box = add_rounded_rect(slide5, 7.0, 2.0, 5.5, 2.8, RGBColor(0xFE, 0xF3, 0xC7))
tf5b = add_text_box(slide5, 7.2, 2.1, 5.1, 2.6, "", font_size=13)
add_para(tf5b, "실제 데이터 없이 개념을 시연하기 위한 확률적 시뮬레이션:", font_size=13, color=SLATE, bold=True, space_before=4)
add_para(tf5b, "", font_size=4, color=WHITE)
add_para(tf5b, "① 기점 출발 시뮬레이션", font_size=13, color=SLATE_DARK, bold=True, space_before=4)
add_para(tf5b, "시간표 기준 출발 + 확률적 지연 (차고지 혼잡, 기사 준비)", font_size=12, color=SLATE_LIGHT)
add_para(tf5b, "", font_size=4, color=WHITE)
add_para(tf5b, "② 구간 주행 시뮬레이션", font_size=13, color=SLATE_DARK, bold=True, space_before=4)
add_para(tf5b, "교차로별 신호 주기 + 교통량 가중치 → 구간별 소요 시간", font_size=12, color=SLATE_LIGHT)
add_para(tf5b, "", font_size=4, color=WHITE)
add_para(tf5b, "③ 정체 전파 시뮬레이션", font_size=13, color=SLATE_DARK, bold=True, space_before=4)
add_para(tf5b, "한 교차로 지연이 인접 교차로에 전파되는 효과 모델링", font_size=12, color=SLATE_LIGHT)
add_para(tf5b, "", font_size=4, color=WHITE)
add_para(tf5b, "④ 변동계수(CV) 계산", font_size=13, color=SLATE_DARK, bold=True, space_before=4)
add_para(tf5b, "최근 N회 도착 시간의 표준편차로 CV 산출 → 신뢰도 지표로 사용", font_size=12, color=SLATE_LIGHT)

# 하단 핵심 포인트
add_rounded_rect(slide5, 0.8, 5.2, 11.7, 1.3, RGBColor(0xD1, 0xFA, 0xE5))
tf5c = add_text_box(slide5, 1.0, 5.3, 11.3, 1.1, "", font_size=13)
add_para(tf5c, "핵심 설계 원칙: 실제 데이터 연동 가능한 구조", font_size=16, color=EMERALD, bold=True, space_before=4)
add_para(tf5c, "• 모든 예측은 '시뮬레이션' 라벨로 실제 데이터와 명확히 구분", font_size=13, color=SLATE, space_before=6)
add_para(tf5c, "• 동일한 API 인터페이스로 시뮬레이션 → 실데이터 예측 로직 교체 가능", font_size=13, color=SLATE)
add_para(tf5c, "• 울산시 버스정보시스템 OpenAPI, 기상청 API, 축제 데이터 등 연동 설계 완료", font_size=13, color=SLATE)

# ===== 슬라이드 6: 사회적 가치 및 확장성 =====
slide6 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide6, WHITE)
add_rect(slide6, 0, 0, 13.333, 1.1, SLATE_DARK)
add_text_box(slide6, 0.8, 0.25, 10, 0.6, "사회적 가치 및 확장성", font_size=32, color=WHITE, bold=True)

# 사회적 가치
add_text_box(slide6, 0.8, 1.5, 5, 0.4, "사회적 가치", font_size=20, color=SLATE_DARK, bold=True)
value_box = add_rounded_rect(slide6, 0.8, 2.0, 5.5, 3.5, RGBColor(0xED, 0xF2, 0xFE))
tf6 = add_text_box(slide6, 1.0, 2.1, 5.1, 3.3, "", font_size=13)
add_para(tf6, "교통 약자 이동권 보장", font_size=15, color=BLUE, bold=True, space_before=6)
add_para(tf6, "들쭉날쭉한 배차로 인한 대기 시간 감소 →", font_size=13, color=SLATE_LIGHT, space_before=2)
add_para(tf6, "노인·장애인·임산부 등 교통 약자의 버스 이용 편의 향상", font_size=13, color=SLATE_LIGHT)
add_para(tf6, "", font_size=6, color=WHITE)
add_para(tf6, "탄소 배출 저감", font_size=15, color=BLUE, bold=True, space_before=6)
add_para(tf6, "예측 정확도 향상 → 불필요 대기 감소 →", font_size=13, color=SLATE_LIGHT, space_before=2)
add_para(tf6, "버스 이용 건수 증가 → 자가용 이용 감소 → 탄소 배출 저감", font_size=13, color=SLATE_LIGHT)
add_para(tf6, "", font_size=6, color=WHITE)
add_para(tf6, "지역 상권 활성화", font_size=15, color=BLUE, bold=True, space_before=6)
add_para(tf6, "축제·행사 시 교통 혼잡 완화 → 방문객 체류 시간 증가 → 지역 경제 활성화", font_size=13, color=SLATE_LIGHT)

# 확장성
add_text_box(slide6, 7.0, 1.5, 5.5, 0.4, "확장 로드맵", font_size=20, color=SLATE_DARK, bold=True)
roadmap_box = add_rounded_rect(slide6, 7.0, 2.0, 5.5, 3.5, RGBColor(0xF1, 0xF5, 0xF9))
tf6b = add_text_box(slide6, 7.2, 2.1, 5.1, 3.3, "", font_size=13)

phases = [
    ("Phase 1 (현재 MVP)", "시뮬레이션 기반 기능 시연\n기점 출발 예측 + 변동계수 신뢰도 표시"),
    ("Phase 2 (데이터 연동)", "울산시 버스정보시스템 OpenAPI 연동\n기상청 API, 축제 데이터 연동\n실제 운행 기록 수집"),
    ("Phase 3 (AI 고도화)", "GNN 모델 실제 데이터 학습\n교차로 신호 실시간 연동\n예측 정확도 고도화"),
    ("Phase 4 (서비스 확장)", "기사 앱 개발 (음성 안내)\n승객 푸시 알림\n타 지역 확장 (울산→전국)"),
]

for phase_title, phase_desc in phases:
    add_para(tf6b, phase_title, font_size=14, color=SLATE_DARK, bold=True, space_before=8)
    add_para(tf6b, phase_desc, font_size=12, color=SLATE_LIGHT, space_before=2)

# ===== 슬라이드 7: 데모 시연 =====
slide7 = prs.slides.add_slide(prs.slide_layouts[6])
add_bg(slide7, SLATE_DARK)
add_rect(slide7, 0, 0, 0.3, 7.5, BLUE)

add_text_box(slide7, 0.8, 0.8, 10, 0.5, "라이브 데모", font_size=12, color=BLUE, bold=True)
add_text_box(slide7, 0.8, 1.3, 11, 1.0, "BusAI 울산", font_size=52, color=WHITE, bold=True)
add_text_box(slide7, 0.8, 2.3, 11, 0.5, "AI 기반 버스 도착 예측 서비스", font_size=24, color=RGBColor(0x94, 0xA3, 0xB8))

# 주요 기능 요약
add_rounded_rect(slide7, 0.8, 3.3, 3.5, 2.5, RGBColor(0x1E, 0x29, 0x3B))
tf7a = add_text_box(slide7, 1.0, 3.4, 3.1, 2.3, "", font_size=13)
add_para(tf7a, "🎯  노선·정류장 선택", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7a, "버스 번호 + 정류장 선택 후 AI 예측 실행", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)
add_para(tf7a, "", font_size=8, color=WHITE)
add_para(tf7a, "⏰  예측 도착 시간", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7a, "큰 숫자로 도착 예정 시간 표시\n'지금 출발하면 ○분 후 도착' 안내", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)
add_para(tf7a, "", font_size=8, color=WHITE)
add_para(tf7a, "📊  신뢰도 표시", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7a, "변동계수(CV) 기반 신뢰도\n높음/보통/낮음 + 영향 요인 목록", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)

add_rounded_rect(slide7, 4.6, 3.3, 3.5, 2.5, RGBColor(0x1E, 0x29, 0x3B))
tf7b = add_text_box(slide7, 4.8, 3.4, 3.1, 2.3, "", font_size=13)
add_para(tf7b, "🚀  기점 출발 예측", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7b, "차고지 대기 중인 버스 출발 시각 예측\n앞차와의 간격 정보 제공", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)
add_para(tf7b, "", font_size=8, color=WHITE)
add_para(tf7b, "🔗  교차로 신호 반영", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7b, "교차로별 신호 주기 + 정체 전파 시뮬레이션\n날씨·축제 일정까지 반영", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)
add_para(tf7b, "", font_size=8, color=WHITE)
add_para(tf7b, "🚌  기사 피드백 (시범)", font_size=15, color=WHITE, bold=True, space_before=4)
add_para(tf7b, "앞차와 간격 좁으면 속도 조절 안내\n승객+기사 양방향 서비스", font_size=12, color=RGBColor(0x94, 0xA3, 0xB8), space_before=4)

# URL
add_text_box(slide7, 0.8, 6.3, 11, 0.4, 
             "라이브 서비스: https://busai-ulsan.vercel.app  |  GitHub: github.com/yyio-crypto/busai-ulsan", 
             font_size=14, color=RGBColor(0x64, 0x74, 0x8B))

# ===== 저장 =====
output_path = '/workspace/67377074-65c6-4bcb-a65e-6eb69ff8f83c/busai-ulsan/발표자료.pptx'
prs.save(output_path)
print(f"발표자료 저장 완료: {output_path}")
