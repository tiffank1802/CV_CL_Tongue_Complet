"""
Build a professional PPTX version of the React presentation
"PhD Application — Particle-based modelling of scrap handling for green steel production"
Author: Kevin Tongue
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.oxml.ns import qn
from copy import deepcopy
from lxml import etree

# ---------------- Theme ----------------
BG          = RGBColor(0x0A, 0x0E, 0x14)
BG_SOFT     = RGBColor(0x11, 0x16, 0x1F)
BG_CARD     = RGBColor(0x16, 0x1C, 0x27)
BORDER      = RGBColor(0x2A, 0x33, 0x44)
BORDER_STR  = RGBColor(0x3F, 0x4B, 0x5E)
TEXT        = RGBColor(0xE6, 0xED, 0xF3)
TEXT_SOFT   = RGBColor(0xA3, 0xB1, 0xC2)
TEXT_MUTED  = RGBColor(0x6B, 0x78, 0x89)

TEAL        = RGBColor(0x14, 0xB8, 0xA6)
ORANGE      = RGBColor(0xF5, 0x9E, 0x0B)
BLUE        = RGBColor(0x3B, 0x82, 0xF6)
INDIGO      = RGBColor(0x63, 0x66, 0xF1)
SKY         = RGBColor(0x0E, 0xA5, 0xE9)

# 16:9 widescreen
SLIDE_W = Inches(13.333)
SLIDE_H = Inches(7.5)

FONT_DISPLAY = "Inter"
FONT_BODY    = "Inter"
FONT_MONO    = "JetBrains Mono"

# ---------------- Helpers ----------------
def set_solid_fill(shape, color):
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()

def set_no_outline(shape):
    shape.line.fill.background()

def add_rect(slide, x, y, w, h, color, line=False):
    s = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, x, y, w, h)
    s.fill.solid()
    s.fill.fore_color.rgb = color
    if not line:
        s.line.fill.background()
    return s

def add_textbox(slide, x, y, w, h, text, *, font=FONT_BODY, size=14, bold=False,
                color=TEXT, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP, italic=False):
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0)
    tf.margin_right = Inches(0)
    tf.margin_top = Inches(0)
    tf.margin_bottom = Inches(0)
    tf.vertical_anchor = anchor

    lines = text.split("\n") if isinstance(text, str) else text
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = line
        r.font.name = font
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.color.rgb = color
    return tb

def add_rich_text(slide, x, y, w, h, segments, *, align=PP_ALIGN.LEFT, anchor=MSO_ANCHOR.TOP):
    """segments = list of (text, dict) where dict has size, bold, color, font, italic"""
    tb = slide.shapes.add_textbox(x, y, w, h)
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0)
    tf.margin_right = Inches(0)
    tf.margin_top = Inches(0)
    tf.margin_bottom = Inches(0)
    tf.vertical_anchor = anchor
    p = tf.paragraphs[0]
    p.alignment = align
    for i, (text, props) in enumerate(segments):
        if "\n" in text:
            parts = text.split("\n")
            for j, part in enumerate(parts):
                if j > 0:
                    p = tf.add_paragraph()
                    p.alignment = align
                r = p.add_run()
                r.text = part
                r.font.name = props.get("font", FONT_BODY)
                r.font.size = Pt(props.get("size", 14))
                r.font.bold = props.get("bold", False)
                r.font.italic = props.get("italic", False)
                r.font.color.rgb = props.get("color", TEXT)
        else:
            r = p.add_run()
            r.text = text
            r.font.name = props.get("font", FONT_BODY)
            r.font.size = Pt(props.get("size", 14))
            r.font.bold = props.get("bold", False)
            r.font.italic = props.get("italic", False)
            r.font.color.rgb = props.get("color", TEXT)
    return tb

def add_chip(slide, x, y, label, *, color=TEAL, bg_alpha=0.10, font_size=10):
    pad_x = Inches(0.18)
    pad_y = Inches(0.08)
    # Measure text (rough)
    w = Inches(0.18) + Inches(len(label) * 0.075)
    h = Inches(0.32)
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    box.adjustments[0] = 0.5
    box.fill.solid()
    box.fill.fore_color.rgb = color
    # apply alpha
    sp = box.fill.fore_color._xFill
    # We can't set alpha easily with python-pptx; use a darker colour instead
    # but for visual interest, we keep the colour and just set the line
    box.line.color.rgb = color
    tf = box.text_frame
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.02); tf.margin_bottom = Inches(0.02)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name = FONT_BODY
    r.font.size = Pt(font_size)
    r.font.bold = True
    # Chip text uses the chip colour
    r.font.color.rgb = color
    return w  # return actual width for stacking

def add_chip_v2(slide, x, y, label, *, fg_color=TEAL, fill_color=BG_CARD,
                font_size=10, font_color=None):
    """Cleaner chip with explicit fill and text colour."""
    w = Inches(0.16) + Inches(len(label) * 0.072)
    h = Inches(0.30)
    box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    box.adjustments[0] = 0.5
    box.fill.solid()
    box.fill.fore_color.rgb = fill_color
    box.line.color.rgb = fg_color
    box.line.width = Pt(0.75)
    tf = box.text_frame
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.02); tf.margin_bottom = Inches(0.02)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = label
    r.font.name = FONT_BODY
    r.font.size = Pt(font_size)
    r.font.bold = True
    r.font.color.rgb = font_color if font_color else fg_color
    return w

def add_background(slide):
    # Base background
    add_rect(slide, 0, 0, SLIDE_W, SLIDE_H, BG)

    # Soft gradient overlays using shapes (no real gradient support w/o xml hack)
    # We'll add subtle large ellipses with low-alpha-feel using dark colours close to bg
    # plus a border frame
    add_rect(slide, 0, 0, SLIDE_W, Inches(0.04), TEAL)  # top accent line

    # Bottom progress bar placeholder removed - we add per slide as needed

def add_top_header(slide, title="PhD Application · TU Delft", subtitle="Groeien met Groen Staal · NGF Project"):
    # Brand mark
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,
                                Inches(0.55), Inches(0.32), Inches(0.32), Inches(0.32))
    s.adjustments[0] = 0.35
    s.fill.solid(); s.fill.fore_color.rgb = TEAL
    s.line.fill.background()
    tf = s.text_frame
    tf.margin_left = Inches(0); tf.margin_right = Inches(0)
    tf.margin_top = Inches(0); tf.margin_bottom = Inches(0)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = "KT"
    r.font.name = FONT_DISPLAY
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = RGBColor(0x00, 0x11, 0x10)

    add_textbox(slide, Inches(0.97), Inches(0.34), Inches(5), Inches(0.30),
                title, size=11, bold=True, color=TEXT, font=FONT_BODY)

    add_textbox(slide, Inches(7.5), Inches(0.34), Inches(5.3), Inches(0.30),
                subtitle, size=10, color=TEXT_MUTED, font=FONT_BODY, align=PP_ALIGN.RIGHT)

def add_footer(slide, idx, total):
    add_textbox(slide, Inches(0.55), Inches(7.05), Inches(8), Inches(0.3),
                "Kevin Tongue · PhD application · TU Delft · GGS project",
                size=9, color=TEXT_MUTED, font=FONT_BODY)
    add_textbox(slide, Inches(11.5), Inches(7.05), Inches(1.3), Inches(0.3),
                f"{idx:02d} / {total:02d}", size=10, color=TEXT_MUTED,
                font=FONT_MONO, align=PP_ALIGN.RIGHT)

def add_eyebrow(slide, x, y, label):
    # small teal dot
    dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, x, y + Inches(0.10), Inches(0.07), Inches(0.07))
    dot.fill.solid(); dot.fill.fore_color.rgb = TEAL
    dot.line.fill.background()
    add_textbox(slide, x + Inches(0.18), y, Inches(8), Inches(0.30),
                label.upper(), size=10, bold=True, color=TEAL, font=FONT_BODY)

def add_progress(slide, idx, total):
    # Bottom progress bar
    bar_y = Inches(7.45)
    bar_h = Inches(0.04)
    add_rect(slide, 0, bar_y, SLIDE_W, bar_h, BG_SOFT)
    pct = (idx / (total - 1)) if total > 1 else 1.0
    add_rect(slide, 0, bar_y, int(SLIDE_W * pct), bar_h, TEAL)

# ---------------- Card with border ----------------
def add_card(slide, x, y, w, h, *, fill=BG_CARD, border=BORDER, line_w=0.75):
    s = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    s.adjustments[0] = 0.06
    s.fill.solid(); s.fill.fore_color.rgb = fill
    s.line.color.rgb = border
    s.line.width = Pt(line_w)
    return s

# =================================================================
# Build the deck
# =================================================================
prs = Presentation()
prs.slide_width  = SLIDE_W
prs.slide_height = SLIDE_H
blank = prs.slide_layouts[6]  # Blank layout

TOTAL = 11
current_idx = 0  # will increment per slide

# ---------------- Slide 1: Title ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)

# Right panel (placeholder for visual)
right_x = Inches(7.7); right_y = Inches(1.2)
right_w = Inches(5.0); right_h = Inches(5.2)
card = add_card(slide, right_x, right_y, right_w, right_h, fill=BG_SOFT)
# Decorative accent line
add_rect(slide, right_x, right_y, Inches(0.08), right_h, TEAL)

# Decorative "scrap" dots in the right panel
import random
random.seed(42)
for _ in range(36):
    cx = right_x + Inches(0.4 + random.random() * 4.3)
    cy = right_y + Inches(0.5 + random.random() * 4.2)
    size = Inches(0.08 + random.random() * 0.18)
    color = random.choice([TEAL, ORANGE, BLUE, INDIGO, SKY])
    dot = slide.shapes.add_shape(MSO_SHAPE.OVAL, cx, cy, size, size)
    dot.fill.solid(); dot.fill.fore_color.rgb = color
    dot.line.fill.background()

# Left content
add_eyebrow(slide, Inches(0.6), Inches(1.3), "PhD application · TU Delft · 2026")

add_rich_text(slide, Inches(0.6), Inches(1.7), Inches(7.0), Inches(2.6), [
    ("Particle-based modelling of\n", {"size": 42, "bold": True, "color": TEXT, "font": FONT_DISPLAY}),
    ("scrap handling\n",            {"size": 42, "bold": True, "color": TEAL, "font": FONT_DISPLAY}),
    ("for green steel production",  {"size": 42, "bold": True, "color": TEXT, "font": FONT_DISPLAY}),
])

add_textbox(slide, Inches(0.6), Inches(4.45), Inches(6.8), Inches(1.2),
    "A motivated application for a 4-year fully-funded PhD within the National Growth Fund project "
    "“Groeien met Groen Staal” (GGS), in the Machines & Materials Interactions section.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# Tag chips
tags = ["Discrete Element Method", "Granular flow", "EAF optimisation", "Sustainability"]
tx = Inches(0.6); ty = Inches(5.7)
for t in tags:
    w = add_chip_v2(slide, tx, ty, t, fg_color=TEAL, fill_color=BG_CARD, font_size=10)
    tx += w + Inches(0.12)

# Author
add_textbox(slide, Inches(0.6), Inches(6.25), Inches(6), Inches(0.4),
            "Kevin Tongue", size=20, bold=True, color=TEXT, font=FONT_DISPLAY)
add_textbox(slide, Inches(0.6), Inches(6.6), Inches(6), Inches(0.4),
            "PhD candidate · DEM & multiscale particle modelling",
            size=12, color=TEXT_MUTED, font=FONT_BODY)

add_top_header(slide)
add_footer(slide, 1, TOTAL)
add_progress(slide, 0, TOTAL)

# ---------------- Slide 2: Context ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 2, TOTAL)
add_progress(slide, 1, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "01 · Context")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(11), Inches(0.7),
    "Steel must go green — and scrap is at the heart of it",
    size=32, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.8),
    "The European steel industry is one of the largest industrial CO₂ emitters. "
    "Recycling scrap in Electric Arc Furnaces is the most credible path to climate-neutral steel, "
    "but it is bottlenecked by how scrap actually flows.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# 3 stat blocks
stat_y = Inches(3.2); stat_w = Inches(4.0); stat_h = Inches(1.45)
def add_stat(x, value, label, sub, color):
    add_card(slide, x, stat_y, stat_w, stat_h)
    # top accent line
    add_rect(slide, x, stat_y, stat_w, Inches(0.04), color)
    add_textbox(slide, x + Inches(0.25), stat_y + Inches(0.18), stat_w, Inches(0.6),
                value, size=32, bold=True, color=color, font=FONT_DISPLAY)
    add_textbox(slide, x + Inches(0.25), stat_y + Inches(0.78), stat_w, Inches(0.4),
                label, size=13, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.25), stat_y + Inches(1.05), stat_w, Inches(0.4),
                sub, size=11, color=TEXT_MUTED, font=FONT_BODY)

add_stat(Inches(0.6),  "~7%",   "Global CO₂ from steel",  "~2.6 Gt CO₂ / year",   ORANGE)
add_stat(Inches(4.7),  "~30%",  "EAF share, EU target 2050", "Scrap-based route",  TEAL)
add_stat(Inches(8.8),  "4 yrs", "Fully-funded PhD",       "National Growth Fund",  BLUE)

# Two columns at bottom
bot_y = Inches(4.95); bot_h = Inches(2.0)
# left: the bottleneck card
add_card(slide, Inches(0.6), bot_y, Inches(6.2), bot_h)
add_rect(slide, Inches(0.6), bot_y, Inches(0.08), bot_h, ORANGE)
add_textbox(slide, Inches(0.85), bot_y + Inches(0.18), Inches(5.8), Inches(0.4),
            "The bottleneck is not the furnace — it is what happens before the furnace.",
            size=15, bold=True, color=TEXT, font=FONT_BODY)
add_rich_text(slide, Inches(0.85), bot_y + Inches(0.7), Inches(5.8), Inches(1.3), [
    ("Modern Electric Arc Furnaces can melt scrap very efficiently. The real industrial "
     "challenge is ", {"size": 13, "color": TEXT_SOFT}),
    ("upstream", {"size": 13, "bold": True, "color": ORANGE}),
    (": how heterogeneous scrap — varying in size, shape, density and material — flows "
     "through yards, conveyors and vibratory feeders before it ever reaches the EAF. "
     "Poorly controlled infeed means higher energy use, more wear, and unstable arcs.",
     {"size": 13, "color": TEXT_SOFT}),
])

# right: why DEM card
add_card(slide, Inches(6.95), bot_y, Inches(5.85), bot_h, fill=RGBColor(0x1B, 0x14, 0x0E), border=RGBColor(0x4A, 0x3A, 0x1F))
add_rect(slide, Inches(6.95), bot_y, Inches(0.08), bot_h, ORANGE)
add_textbox(slide, Inches(7.18), bot_y + Inches(0.18), Inches(5.5), Inches(0.4),
            "⚡  Why particle-based modelling?", size=14, bold=True, color=ORANGE, font=FONT_BODY)
add_textbox(slide, Inches(7.18), bot_y + Inches(0.7), Inches(5.5), Inches(1.2),
    "Discrete Element Method (DEM) resolves the motion of every individual scrap particle. "
    "It is the right scale to study segregation, jamming and discharge patterns — and the only one "
    "that can be directly coupled with industrial data from Tata Steel Netherlands.",
    size=13, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 3: Mission ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 3, TOTAL)
add_progress(slide, 2, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "02 · The mission")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "From chaotic scrap piles to predictable, optimised furnace infeed",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.7),
    "The GGS project asks: how do scrap characteristics interact with handling equipment — "
    "and can we design discharge sequences that cut energy, reduce wear, and improve EAF performance?",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# Mission statement (with accent border)
ms_y = Inches(3.05)
add_rect(slide, Inches(0.6), ms_y, Inches(0.06), Inches(1.2), TEAL)
add_rich_text(slide, Inches(0.85), ms_y, Inches(12), Inches(1.2), [
    ('The project asks a deceptively simple question — ', {"size": 18, "color": TEXT}),
    ('can we predict, and then design, the way scrap reaches the furnace?',
     {"size": 18, "bold": True, "color": ORANGE}),
    (' — and answers it with a particle-based simulation grounded in Tata Steel industrial data.',
     {"size": 18, "color": TEXT}),
])

# 5 objective cards
objectives = [
    ("01", "Model the flow",
     "Develop and validate a DEM simulation that captures scrap behaviour through handling, "
     "transport and furnace infeed."),
    ("02", "Understand segregation",
     "Investigate how scrap size, shape, density and heterogeneity drive segregation "
     "and discharge dynamics."),
    ("03", "Optimise the recipe",
     "Analyse how different scrap recipes and loading strategies affect process "
     "performance and EAF stability."),
    ("04", "Design the sequence",
     "Design optimised discharge sequences to improve efficiency, cut energy use, "
     "and minimise equipment wear."),
    ("05", "Deliver to industry",
     "Translate modelling results into practical, implementable recommendations for "
     "Tata Steel EAF operations."),
]
oy = Inches(4.45); oh = Inches(2.5)
ow = (SLIDE_W - Inches(1.2) - Inches(0.5) * 4) / 5
for i, (n, title, desc) in enumerate(objectives):
    x = Inches(0.6) + (ow + Inches(0.5)) * i
    add_card(slide, x, oy, ow, oh)
    add_rect(slide, x, oy, ow, Inches(0.04), TEAL)
    add_textbox(slide, x + Inches(0.2), oy + Inches(0.2), ow, Inches(0.4),
                n, size=12, bold=True, color=TEAL, font=FONT_MONO)
    add_textbox(slide, x + Inches(0.2), oy + Inches(0.6), ow, Inches(0.6),
                title, size=15, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), oy + Inches(1.1), ow, Inches(1.3),
                desc, size=11.5, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 4: Approach ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 4, TOTAL)
add_progress(slide, 3, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "03 · Research approach")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "Particle-based modelling, grounded in real industrial data",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.7),
    "Build a DEM simulation of scrap flow through handling, transport and furnace infeed, "
    "validate against Tata Steel data, and translate insights into loading strategies for EAF operations.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# 6-stage flow
stages = [
    ("stage 01", "Scrap data",
     "Industrial scrap characteristics from Tata Steel NL: size distribution, shape, density, material mix."),
    ("stage 02", "DEM model",
     "Particle-based simulation of handling, transport, vibratory feeders and EAF infeed."),
    ("stage 03", "Validation",
     "Calibration & benchmarking against measured industrial discharge behaviour."),
    ("stage 04", "DoE + sensitivity",
     "Design of Experiments and Monte Carlo analysis to map recipe ↔ performance space."),
    ("stage 05", "Optimisation",
     "Design of discharge sequences that minimise energy, wear and segregation effects."),
    ("stage 06", "Industrial transfer",
     "Practical recommendations directly implementable in EAF operations."),
]
sy = Inches(3.15); sh = Inches(1.95)
margin = Inches(0.6); gap = Inches(0.08)
total_w = SLIDE_W - margin * 2
sw = (total_w - gap * 5) / 6
for i, (n, title, desc) in enumerate(stages):
    x = margin + (sw + gap) * i
    add_card(slide, x, sy, sw, sh)
    add_rect(slide, x, sy, sw, Inches(0.04), TEAL)
    add_textbox(slide, x + Inches(0.15), sy + Inches(0.15), sw, Inches(0.4),
                n, size=10, bold=True, color=TEAL, font=FONT_MONO)
    add_textbox(slide, x + Inches(0.15), sy + Inches(0.5), sw, Inches(0.4),
                title, size=14, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.15), sy + Inches(0.95), sw, Inches(1),
                desc, size=11, color=TEXT_SOFT, font=FONT_BODY)

# Two cards at bottom
by = Inches(5.4); bh = Inches(1.6)
# DEM card
add_card(slide, Inches(0.6), by, Inches(6.05), bh)
add_textbox(slide, Inches(0.85), by + Inches(0.15), Inches(2), Inches(0.3),
            "Method", size=10, bold=True, color=TEAL, font=FONT_BODY)
add_textbox(slide, Inches(0.85), by + Inches(0.4), Inches(5.6), Inches(0.4),
            "Discrete Element Method (DEM)", size=15, bold=True, color=TEXT, font=FONT_BODY)
add_textbox(slide, Inches(0.85), by + Inches(0.85), Inches(5.6), Inches(0.8),
    "Particle-based simulation where every scrap piece is modelled as a discrete body interacting through "
    "contact forces. Captures size effects, shape effects, segregation, jamming and discharge dynamics "
    "that continuum models cannot see.", size=12, color=TEXT_SOFT, font=FONT_BODY)

# Coupling card
add_card(slide, Inches(6.8), by, Inches(5.95), bh)
add_textbox(slide, Inches(7.05), by + Inches(0.15), Inches(2), Inches(0.3),
            "Coupling", size=10, bold=True, color=ORANGE, font=FONT_BODY)
add_textbox(slide, Inches(7.05), by + Inches(0.4), Inches(5.6), Inches(0.4),
            "Stochastic & multiscale analysis", size=15, bold=True, color=TEXT, font=FONT_BODY)
add_textbox(slide, Inches(7.05), by + Inches(0.85), Inches(5.6), Inches(0.8),
    "Particle-scale outputs feed macroscopic descriptors (e.g. segregation, discharge profiles). "
    "Design of Experiments + Monte Carlo sensitivity analysis give a statistically grounded view of the "
    "recipe ↔ performance space.", size=12, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 5: Profile ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 5, TOTAL)
add_progress(slide, 4, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "04 · Who I am")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(8), Inches(0.7),
    "Kevin Tongue", size=36, bold=True, color=TEAL, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.0), Inches(11), Inches(0.7),
    "Double-degree engineer in Mechanical Engineering and Master 2 in Numerical Solid Mechanics. "
    "Native French speaker, professional English (B2), ready to relocate to Delft from October 2026.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# Two columns
# LEFT: avatar + name + summary
add_card(slide, Inches(0.6), Inches(3.0), Inches(6.4), Inches(3.95),
         fill=RGBColor(0x10, 0x1A, 0x1B), border=RGBColor(0x1F, 0x44, 0x40))
add_rect(slide, Inches(0.6), Inches(3.0), Inches(0.08), Inches(3.95), TEAL)

# avatar circle
av = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(0.95), Inches(3.25), Inches(0.9), Inches(0.9))
av.fill.solid(); av.fill.fore_color.rgb = TEAL
av.line.fill.background()
tf = av.text_frame
tf.margin_left = Inches(0); tf.margin_right = Inches(0)
tf.margin_top = Inches(0); tf.margin_bottom = Inches(0)
tf.vertical_anchor = MSO_ANCHOR.MIDDLE
p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
r = p.add_run(); r.text = "KT"
r.font.name = FONT_DISPLAY; r.font.size = Pt(28); r.font.bold = True
r.font.color.rgb = RGBColor(0x00, 0x11, 0x10)

add_textbox(slide, Inches(2.0), Inches(3.3), Inches(5), Inches(0.5),
            "Kevin Tongue", size=22, bold=True, color=TEXT, font=FONT_DISPLAY)
add_textbox(slide, Inches(2.0), Inches(3.7), Inches(5), Inches(0.4),
            "PhD candidate · Particle-based & multiscale modelling",
            size=12, color=TEXT_MUTED, font=FONT_BODY)

# contact chips
add_chip_v2(slide, Inches(2.0), Inches(4.1), "tonguekevin00@gmail.com",
            fg_color=TEAL, fill_color=BG_CARD, font_size=10)
add_chip_v2(slide, Inches(2.0) + Inches(2.6), Inches(4.1), "+33 6 98 06 37 69",
            fg_color=TEXT_MUTED, fill_color=BG_CARD, font_size=10)

# divider
add_rect(slide, Inches(0.95), Inches(4.65), Inches(5.85), Inches(0.02), BORDER)

# summary text
add_rich_text(slide, Inches(0.95), Inches(4.8), Inches(5.85), Inches(2.0), [
    ("I am a double-degree engineer in Mechanical Engineering completing a Master 2 in "
     "Numerical Solid Mechanics at Centrale Lyon — ENISE. My research interests sit at the "
     "intersection of ", {"size": 13, "color": TEXT_SOFT}),
    ("particle-based modelling", {"size": 13, "bold": True, "color": TEAL}),
    (", stochastic analysis and ", {"size": 13, "color": TEXT_SOFT}),
    ("industrial process optimisation", {"size": 13, "bold": True, "color": ORANGE}),
    (". I am particularly motivated by problems where fundamental mechanics meet measurable "
     "environmental impact.", {"size": 13, "color": TEXT_SOFT}),
])

# RIGHT: 2x2 facts + mindset card
facts = [
    ("Nationality", "French", "Open to international mobility"),
    ("Languages", "French (native), English (B2)", "Daily professional use"),
    ("Degree", "M2 Numerical Solid Mechanics", "+ Mechanical Engineering"),
    ("Availability", "October 2026", "Full relocation to Delft"),
]
fx0 = Inches(7.2); fy0 = Inches(3.0)
fw = Inches(2.85); fh = Inches(1.25); fgap = Inches(0.15)
for i, (lbl, val, sub) in enumerate(facts):
    col = i % 2; row = i // 2
    x = fx0 + (fw + fgap) * col
    y = fy0 + (fh + fgap) * row
    add_card(slide, x, y, fw, fh)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.15), fw, Inches(0.3),
                lbl.upper(), size=10, bold=True, color=TEXT_MUTED, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.45), fw, Inches(0.4),
                val, size=14, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.85), fw, Inches(0.3),
                sub, size=11, color=TEXT_MUTED, font=FONT_BODY)

# Mindset card
mind_y = Inches(5.8); mind_h = Inches(1.2)
add_card(slide, Inches(7.2), mind_y, Inches(5.85), mind_h)
add_textbox(slide, Inches(7.4), mind_y + Inches(0.12), Inches(3), Inches(0.3),
            "Mindset", size=10, bold=True, color=BLUE, font=FONT_BODY)
add_textbox(slide, Inches(7.4), mind_y + Inches(0.38), Inches(5.5), Inches(0.4),
            "What I bring beyond the technicals", size=14, bold=True, color=TEXT, font=FONT_BODY)
add_textbox(slide, Inches(7.4), mind_y + Inches(0.72), Inches(5.5), Inches(0.6),
    "Analytical rigour, autonomy, genuine collaborative mindset, curiosity for the bridge "
    "between model and shop floor.", size=11.5, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 6: Journey ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 6, TOTAL)
add_progress(slide, 5, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "05 · Academic journey")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "A trajectory built around mechanics, numerics and industrial reality",
    size=28, bold=True, color=TEXT, font=FONT_DISPLAY)

# Timeline on the left
steps = [
    ("2020 – 2023", "Engineering cycle — Mechanical Engineering",
     "ENSPY — University of Yaoundé I, Cameroon",
     "Foundations in continuum mechanics, manufacturing processes, applied thermodynamics and "
     "numerical analysis. First serious exposure to engineering for industry."),
    ("2023 – 2026", "Double degree — Centrale Lyon & ENISE",
     "Saint-Étienne, France",
     "Mechanical engineering diploma + Master 2 in Numerical Solid Mechanics: FEM, contact "
     "mechanics & tribology, fracture, uncertainty quantification, DoE, scientific ML."),
    ("2024", "SOPECAM — industrial diagnostics internship",
     "Yaoundé, Cameroon",
     "Investigated pump and equipment failures on industrial printing machinery, instrumented with "
     "vibration and temperature sensors, FMEA-based recommendations."),
    ("2025 – 2026", "Research & academic projects",
     "Centrale Lyon · Mines Saint-Étienne",
     "Image segmentation for materials characterisation, Dang Van fatigue predictor (160× speedup), "
     "and currently: DEM + Markov chain coupling for granular segregation at IMT Mines Albi / Saint-Étienne."),
    ("2026 →", "PhD — Particle-based modelling of scrap handling",
     "TU Delft · GGS consortium · Tata Steel NL",
     "Bring everything together: industrial DEM modelling, multiscale analysis and design of "
     "optimised discharge strategies for green steel production."),
]
ty = Inches(2.25); th = Inches(0.92); tgap = Inches(0.10)
tlx = Inches(0.7)
# timeline rail
add_rect(slide, tlx + Inches(0.15), ty + Inches(0.05), Inches(0.04),
         th * len(steps) + tgap * (len(steps) - 1) - Inches(0.1), TEAL)

for i, (year, title, where, desc) in enumerate(steps):
    y = ty + (th + tgap) * i
    # node
    node = slide.shapes.add_shape(MSO_SHAPE.OVAL, tlx + Inches(0.04), y + Inches(0.2),
                                   Inches(0.26), Inches(0.26))
    node.fill.solid(); node.fill.fore_color.rgb = BG
    node.line.color.rgb = TEAL
    node.line.width = Pt(2.0)
    # card
    add_card(slide, tlx + Inches(0.5), y, Inches(7.0), th)
    add_textbox(slide, tlx + Inches(0.7), y + Inches(0.08), Inches(6.8), Inches(0.3),
                year, size=10, bold=True, color=TEAL, font=FONT_MONO)
    add_textbox(slide, tlx + Inches(0.7), y + Inches(0.30), Inches(6.8), Inches(0.3),
                title, size=14, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, tlx + Inches(0.7), y + Inches(0.50), Inches(6.8), Inches(0.3),
                where, size=11, color=TEXT_MUTED, font=FONT_BODY)

# Right column
rx = Inches(8.45); ry = Inches(2.25); rw = Inches(4.5)

# Coherent thread card
add_card(slide, rx, ry, rw, Inches(2.8), fill=RGBColor(0x12, 0x12, 0x22),
         border=RGBColor(0x2A, 0x2C, 0x55))
add_rect(slide, rx, ry, Inches(0.08), Inches(2.8), INDIGO)
add_textbox(slide, rx + Inches(0.25), ry + Inches(0.15), rw, Inches(0.4),
            "A coherent thread, not a CV", size=15, bold=True, color=TEXT, font=FONT_BODY)
add_rich_text(slide, rx + Inches(0.25), ry + Inches(0.55), rw - Inches(0.4), Inches(2.2), [
    ("Every step in this journey converges on the same problem family: ",
     {"size": 12, "color": TEXT_SOFT}),
    ("particle systems, mechanics and industrial decision-making",
     {"size": 12, "bold": True, "color": BLUE}),
    (". From manufacturing process courses in Yaoundé, to image-based materials "
     "characterisation in Saint-Étienne, to vibration diagnostics on real machines, to DEM "
     "simulations of segregation — I have been preparing, often without naming it, for exactly "
     "this PhD.", {"size": 12, "color": TEXT_SOFT}),
])

# chips
chips_y = ry + Inches(2.05)
chips_x = rx + Inches(0.25)
for c in [("Continuum mechanics", TEAL), ("FEM", TEAL), ("DEM", ORANGE),
          ("Stochastic", BLUE), ("DoE", TEAL), ("Sensors & FMEA", TEXT_MUTED)]:
    label, col = c
    w = add_chip_v2(slide, chips_x, chips_y, label, fg_color=col, fill_color=BG_CARD, font_size=9)
    chips_x += w + Inches(0.08)

# Quote
qy = ry + Inches(3.1); qh = Inches(1.4)
add_card(slide, rx, qy, rw, qh, fill=RGBColor(0x0E, 0x1A, 0x1A), border=RGBColor(0x1F, 0x44, 0x40))
add_rect(slide, rx, qy, Inches(0.06), qh, TEAL)
add_textbox(slide, rx + Inches(0.25), qy + Inches(0.2), rw - Inches(0.4), qh - Inches(0.4),
    "“I want to spend four years on a problem that matters, with a method I love, "
    "alongside people who care about both rigour and impact.”",
    size=12.5, italic=True, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 7: Experience ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 7, TOTAL)
add_progress(slide, 6, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "06 · Relevant experience")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "Where I have already done the work this PhD requires",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.7),
    "From DEM simulations of granular segregation to vibration-based diagnostics on industrial "
    "printing machinery — every step feeds directly into the GGS project.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

experiences = [
    {
        "color": TEAL,
        "where": "IMT Mines Albi & IMT Mines Saint-Étienne · Master's research",
        "when": "2026",
        "title": "DEM + Markov chain coupling for granular segregation",
        "bullets": [
            "Ran and analysed DEM (LIGGGHTS-type) simulations of heterogeneous particle systems in mixing devices.",
            "Extracted particle-scale transition probabilities from DEM outputs and built an inhomogeneous Markov chain model — microscopic dynamics → macroscopic segregation.",
            "Designed a DoE plan and Monte Carlo sensitivity analysis on particle parameters (size, heterogeneity).",
            "Implemented the whole coupling as an object-oriented Python library.",
        ],
    },
    {
        "color": ORANGE,
        "where": "SOPECAM · Engineering internship",
        "when": "May – Sep 2024",
        "title": "Industrial diagnostics & preventive maintenance",
        "bullets": [
            "Investigated root causes of pump and equipment failures on industrial printing machines.",
            "Instrumented equipment with vibration and temperature sensors; signal processing + FMEA analysis.",
            "Translated equipment behaviour data into concrete maintenance and operational recommendations.",
        ],
    },
    {
        "color": BLUE,
        "where": "École des Mines de Saint-Étienne · Project",
        "when": "Feb – Jun 2025",
        "title": "Microstructural image segmentation for materials",
        "bullets": [
            "Processed and segmented microstructural images (Python, OpenCV, SciPy).",
            "Extracted geometric features and performed statistical characterisation of material phases.",
            "Directly transferable to characterising scrap composition and morphology.",
        ],
    },
    {
        "color": TEAL,
        "where": "Centrale Lyon — ENISE · Project",
        "when": "2025 – 2026",
        "title": "Fatigue predictor — Dang Van multiaxial criterion",
        "bullets": [
            "Implemented and cross-validated two Python approaches to a multiaxial fatigue criterion.",
            "Benchmarked a cheaper geometric formulation (~160× faster) against a rigorous reference.",
            "Hands-on experience trading off accuracy vs. computational cost — relevant to optimising discharge sequences.",
        ],
    },
]

ey = Inches(3.05); eh = Inches(1.85)
ew = (SLIDE_W - Inches(1.2) - Inches(0.2)) / 2
for i, e in enumerate(experiences):
    col = i % 2; row = i // 2
    x = Inches(0.6) + (ew + Inches(0.2)) * col
    y = ey + (eh + Inches(0.10)) * row
    add_card(slide, x, y, ew, eh)
    add_rect(slide, x, y, Inches(0.06), eh, e["color"])
    add_textbox(slide, x + Inches(0.2), y + Inches(0.12), ew - Inches(1.5), Inches(0.3),
                e["where"].upper(), size=9, bold=True, color=TEXT_MUTED, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.32), ew - Inches(0.4), Inches(0.4),
                e["title"], size=13.5, bold=True, color=TEXT, font=FONT_BODY)

    # "when" chip top-right
    chip_w = add_chip_v2(slide, x + ew - Inches(1.4), y + Inches(0.12),
                         e["when"], fg_color=e["color"], fill_color=BG_CARD, font_size=9)

    # bullets - compact
    by = y + Inches(0.7)
    for b in e["bullets"]:
        # bullet dot
        bd = slide.shapes.add_shape(MSO_SHAPE.OVAL, x + Inches(0.22), by + Inches(0.07),
                                     Inches(0.06), Inches(0.06))
        bd.fill.solid(); bd.fill.fore_color.rgb = e["color"]; bd.line.fill.background()
        add_textbox(slide, x + Inches(0.36), by - Inches(0.02), ew - Inches(0.5), Inches(0.5),
                    b, size=10, color=TEXT_SOFT, font=FONT_BODY)
        by += Inches(0.28)

# ---------------- Slide 8: Skills ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 8, TOTAL)
add_progress(slide, 7, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "07 · Technical toolkit")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "A toolkit designed for particle-based industrial modelling",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

skills = [
    ("Particle-based modelling (DEM)", 4, "Core expertise",
     "DEM simulations of heterogeneous particles, contact mechanics, segregation analysis, LIGGGHTS-type tools.", TEAL),
    ("Stochastic & multiscale modelling", 4, "Core expertise",
     "Markov chains, particle-to-macro coupling, transition probability extraction.", TEAL),
    ("Design of Experiments & sensitivity", 4, "Core expertise",
     "DoE plans, Monte Carlo sensitivity analysis, benchmarking against reference solutions.", TEAL),
    ("Python scientific stack", 5, "Daily driver",
     "NumPy, SciPy, PyTorch, OpenCV, object-oriented design, scientific visualisation.", ORANGE),
    ("Mechanics & materials", 4, "Strong foundation",
     "Continuum & contact mechanics, fracture, tribology, microstructural characterisation.", BLUE),
    ("C / C++ & MATLAB", 3, "Working knowledge",
     "Performance-oriented code, simulation glue, numerical prototyping.", TEXT_MUTED),
    ("Sensors, signal processing, FMEA", 3, "Industrial exposure",
     "Vibration & temperature sensors, data acquisition, FMEA-based diagnostics.", ORANGE),
    ("English (B2) · French (native)", 5, "Professional",
     "Excellent written and spoken communication, comfortable in international teams.", BLUE),
]

sy0 = Inches(2.25); sh = Inches(1.05); sgap = Inches(0.10)
sw = (SLIDE_W - Inches(1.2) - Inches(0.15)) / 2
for i, (label, level, badge, note, color) in enumerate(skills):
    col = i % 2; row = i // 2
    x = Inches(0.6) + (sw + Inches(0.15)) * col
    y = sy0 + (sh + sgap) * row
    add_card(slide, x, y, sw, sh)
    # label + badge
    add_textbox(slide, x + Inches(0.2), y + Inches(0.10), sw - Inches(1.6), Inches(0.3),
                label, size=13, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + sw - Inches(1.5), y + Inches(0.10), Inches(1.4), Inches(0.3),
                badge.upper(), size=9, bold=True, color=color,
                font=FONT_MONO, align=PP_ALIGN.RIGHT)
    # bar background
    bar_x = x + Inches(0.2); bar_y = y + Inches(0.50)
    bar_w = sw - Inches(0.4); bar_h = Inches(0.08)
    add_rect(slide, bar_x, bar_y, bar_w, bar_h, BORDER)
    # bar fill
    fill_w = int(bar_w * (level / 5))
    add_rect(slide, bar_x, bar_y, fill_w, bar_h, color)
    # note
    add_textbox(slide, x + Inches(0.2), y + Inches(0.65), sw - Inches(0.4), Inches(0.4),
                note, size=11, color=TEXT_MUTED, font=FONT_BODY)

# ---------------- Slide 9: Alignment ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 9, TOTAL)
add_progress(slide, 8, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "08 · Job ↔ Profile alignment")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "How my experience maps to the vacancy",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.7),
    "Each requirement of the PhD description is matched to a concrete element of my background.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

requirements = [
    ("MSc in Mechanical / Civil / Chemical / Materials Engineering or related", "Direct",
     "Double degree in Mechanical Engineering + Master 2 in Numerical Solid Mechanics (Centrale Lyon — ENISE)."),
    ("Demonstrable experience with DEM or other particle-based methods", "Strong match",
     "Master's research on DEM + Markov chain coupling for granular segregation at IMT Mines Albi / Saint-Étienne."),
    ("Preferably experience with experiments and/or scrap characterisation", "Adjacent",
     "Microstructural image segmentation for materials characterisation + vibration/temperature sensor instrumentation on industrial equipment."),
    ("Demonstrable affinity with industry-related research", "Strong match",
     "SOPECAM industrial diagnostics internship, FMEA-based recommendations, current work directly tied to industrial mixer behaviour."),
    ("Excellent written & spoken English, collaborative mindset", "Direct",
     "B2 certified, native French, written & spoken communication in international teams — comfortable in cross-disciplinary collaboration."),
    ("Work within Machines & Materials Interactions (modelling + experiments + design)", "Strong match",
     "Combined training in mechanics, computational modelling, design optimisation methods and physical instrumentation — exactly the section's profile."),
]

ay = Inches(3.0); ah = Inches(1.25); agap = Inches(0.12)
aw = (SLIDE_W - Inches(1.2) - Inches(0.2)) / 2
for i, (req, match, resp) in enumerate(requirements):
    col = i % 2; row = i // 2
    x = Inches(0.6) + (aw + Inches(0.2)) * col
    y = ay + (ah + agap) * row
    add_card(slide, x, y, aw, ah)
    # match badge top-right
    add_chip_v2(slide, x + aw - Inches(1.4), y + Inches(0.12),
                match.upper(), fg_color=TEAL, fill_color=BG_CARD, font_size=9)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.12), aw - Inches(1.7), Inches(0.4),
                req, size=12.5, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.48), aw - Inches(0.4), Inches(0.3),
                "↳ What the vacancy asks", size=10, italic=True, color=TEXT_MUTED, font=FONT_BODY)
    add_textbox(slide, x + Inches(0.2), y + Inches(0.72), aw - Inches(0.4), Inches(0.5),
                resp, size=11, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 10: Motivation ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 10, TOTAL)
add_progress(slide, 9, TOTAL)

add_eyebrow(slide, Inches(0.6), Inches(0.95), "09 · Why this PhD, why me")

add_textbox(slide, Inches(0.6), Inches(1.35), Inches(12), Inches(0.7),
    "I want to do this work — and I am ready for it",
    size=30, bold=True, color=TEXT, font=FONT_DISPLAY)

add_textbox(slide, Inches(0.6), Inches(2.15), Inches(12), Inches(0.7),
    "A short, honest note on what drives my application and what I would bring to the GGS consortium.",
    size=14, color=TEXT_SOFT, font=FONT_BODY)

# Left: short honest note
add_card(slide, Inches(0.6), Inches(3.05), Inches(6.4), Inches(3.95))
add_rect(slide, Inches(0.6), Inches(3.05), Inches(0.08), Inches(3.95), TEAL)
add_textbox(slide, Inches(0.85), Inches(3.2), Inches(6), Inches(0.4),
            "A short, honest note", size=15, bold=True, color=TEXT, font=FONT_BODY)
add_rich_text(slide, Inches(0.85), Inches(3.65), Inches(5.9), Inches(1.0), [
    ("I am applying because this project sits at the exact intersection I want to grow into: ",
     {"size": 12.5, "color": TEXT_SOFT}),
    ("particle mechanics", {"size": 12.5, "bold": True, "color": TEAL}),
    (", ", {"size": 12.5, "color": TEXT_SOFT}),
    ("industrial reality", {"size": 12.5, "bold": True, "color": ORANGE}),
    (", and ", {"size": 12.5, "color": TEXT_SOFT}),
    ("measurable sustainability impact", {"size": 12.5, "bold": True, "color": BLUE}),
    (".", {"size": 12.5, "color": TEXT_SOFT}),
])
add_textbox(slide, Inches(0.85), Inches(4.6), Inches(5.9), Inches(1.1),
    "My Master's work on DEM + Markov chains taught me how to extract macroscopic behaviour from "
    "particle-scale simulations — the same logic this PhD will use to study scrap recipes and "
    "discharge sequences. My SOPECAM internship taught me what it means to translate modelling "
    "into decisions on a real shop floor.",
    size=12.5, color=TEXT_SOFT, font=FONT_BODY)
add_textbox(slide, Inches(0.85), Inches(5.85), Inches(5.9), Inches(1.0),
    "I am ready to bring rigour, curiosity and a collaborative mindset to the GGS consortium — "
    "and to spend four years turning particle physics into greener steel.",
    size=12.5, color=TEXT_SOFT, font=FONT_BODY)

# Right: 4 reasons
reasons = [
    ("The right problem",
     "A real industrial bottleneck — heterogeneous scrap handling for EAFs — that I can actually "
     "move the needle on with DEM."),
    ("The right method",
     "Particle-based modelling, stochastic analysis, DoE, multiscale coupling — exactly where I "
     "have been investing my energy for the last two years."),
    ("The right environment",
     "TU Delft's Machines & Materials Interactions section, the GGS consortium, and direct "
     "collaboration with Tata Steel Netherlands."),
    ("The right timing",
     "Available from October 2026, fully funded 4-year position, ready to relocate to Delft and start running."),
]
ry = Inches(3.05); rh = Inches(0.9); rgap = Inches(0.10)
for i, (title, desc) in enumerate(reasons):
    y = ry + (rh + rgap) * i
    add_card(slide, Inches(7.2), y, Inches(5.85), rh)
    # checkmark
    check = slide.shapes.add_shape(MSO_SHAPE.OVAL, Inches(7.35), y + Inches(0.22),
                                    Inches(0.45), Inches(0.45))
    check.fill.solid(); check.fill.fore_color.rgb = RGBColor(0x10, 0x1A, 0x1B)
    check.line.color.rgb = TEAL; check.line.width = Pt(1.0)
    tf = check.text_frame
    tf.margin_left = Inches(0); tf.margin_right = Inches(0)
    tf.margin_top = Inches(0); tf.margin_bottom = Inches(0)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = "✓"
    r.font.name = FONT_BODY; r.font.size = Pt(16); r.font.bold = True
    r.font.color.rgb = TEAL

    add_textbox(slide, Inches(7.95), y + Inches(0.12), Inches(5.0), Inches(0.3),
                title, size=13, bold=True, color=TEXT, font=FONT_BODY)
    add_textbox(slide, Inches(7.95), y + Inches(0.40), Inches(5.0), Inches(0.5),
                desc, size=11, color=TEXT_SOFT, font=FONT_BODY)

# ---------------- Slide 11: Thank you ----------------
slide = prs.slides.add_slide(blank)
add_background(slide)
add_top_header(slide)
add_footer(slide, 11, TOTAL)
add_progress(slide, 10, TOTAL)

# Centered "Thank you"
add_eyebrow(slide, Inches(5.5), Inches(1.7), "Thank you for your consideration")

# Big gradient-feel title (use TEAL since we can't do real gradient text)
add_textbox(slide, Inches(0.6), Inches(2.2), Inches(12.1), Inches(1.6),
    "Thank you.", size=84, bold=True, color=TEAL, font=FONT_DISPLAY,
    align=PP_ALIGN.CENTER)

add_textbox(slide, Inches(2.0), Inches(4.0), Inches(9.3), Inches(0.9),
    "I would welcome the opportunity to discuss how my DEM and multiscale modelling "
    "experience could contribute to the Groeien met Groen Staal project.",
    size=16, color=TEXT_SOFT, font=FONT_BODY, align=PP_ALIGN.CENTER)

# Contact chips centered
chips_y = Inches(5.0)
chip_data = [
    ("📧 tonguekevin00@gmail.com", TEAL),
    ("📱 +33 6 98 06 37 69", TEAL),
    ("Saint-Étienne, FR → Delft, NL", ORANGE),
    ("Available October 2026", BLUE),
]
total_chip_w = Inches(0)
chunks = []
for label, col in chip_data:
    w = Inches(0.32) + Inches(len(label) * 0.075)
    chunks.append((label, col, w))
    total_chip_w += w + Inches(0.15)
total_chip_w -= Inches(0.15)
cx = (SLIDE_W - total_chip_w) / 2
for label, col, w in chunks:
    add_chip_v2(slide, cx, chips_y, label, fg_color=col, fill_color=BG_CARD, font_size=11)
    cx += w + Inches(0.15)

# Bottom signature
add_textbox(slide, Inches(0.6), Inches(6.4), Inches(12.1), Inches(0.3),
    "KEVIN TONGUE · PHD APPLICATION", size=11, bold=True,
    color=TEXT_MUTED, font=FONT_BODY, align=PP_ALIGN.CENTER)
add_textbox(slide, Inches(0.6), Inches(6.7), Inches(12.1), Inches(0.3),
    "MACHINES & MATERIALS INTERACTIONS · TU DELFT", size=11, bold=True,
    color=TEXT_MUTED, font=FONT_BODY, align=PP_ALIGN.CENTER)

# Save
out = "/home/user/Kevin_Tongue_PhD_Application_TU_Delft.pptx"
prs.save(out)
print(f"Saved: {out}")
