import io
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.orm import Session
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib import colors

from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.models.project import Project
from backend.app.api.v1.auth import get_current_user
from backend.app.api.v1.intelligence import get_intelligence_data

router = APIRouter(prefix="/exports", tags=["Exports"])

@router.get("/{project_id}/pitch-deck.pptx")
def export_pitch_deck(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    data = get_intelligence_data(project_id, db, current_user)
    agent_outputs = data["agent_outputs"]
    pitch = agent_outputs.get("pitch_outline", {})
    slides_data = pitch.get("slides", [])

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Colors
    c_primary = RGBColor(79, 70, 229)    # #4F46E5 Indigo
    c_dark = RGBColor(15, 23, 42)        # #0F172A Slate 900
    c_muted = RGBColor(100, 116, 139)    # #64748B Slate 500
    c_bg = RGBColor(248, 250, 252)       # #F8FAFC Slate 50

    if not slides_data:
        # Build a short, factual project brief when no pitch analysis exists.
        slides_data = [{
            "slide_number": 1,
            "title": project.startup_name,
            "key_points": [
                f"Idea: {project.startup_idea}",
                f"Industry: {project.industry}; market: {project.country}",
                f"Target audience: {project.target_audience}",
                f"Stage: {project.startup_stage}; business type: {project.business_type}",
                "Market, traction, and financial claims have not been supplied yet.",
            ],
        }]

    for item in slides_data:
        slide = prs.slides.add_slide(blank_layout)
        
        # Header banner
        txBox = slide.shapes.add_textbox(Inches(1.0), Inches(0.8), Inches(11.3), Inches(1.2))
        tf = txBox.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = f"{item.get('title', 'Slide')}"
        p.font.size = Pt(36)
        p.font.bold = True
        p.font.color.rgb = c_primary

        # Slide Number badge
        numBox = slide.shapes.add_textbox(Inches(11.5), Inches(0.8), Inches(1.0), Inches(0.5))
        np = numBox.text_frame.paragraphs[0]
        np.text = f"#{item.get('slide_number', 1)}"
        np.font.size = Pt(14)
        np.font.color.rgb = c_muted
        np.alignment = PP_ALIGN.RIGHT

        # Content bullets
        bodyBox = slide.shapes.add_textbox(Inches(1.0), Inches(2.2), Inches(11.3), Inches(4.5))
        btf = bodyBox.text_frame
        btf.word_wrap = True

        bullets = item.get("key_points", item.get("content", []))
        if item.get("visual_suggestion"):
            bullets = [*bullets, f"Visual: {item['visual_suggestion']}"]
        if isinstance(bullets, str):
            bullets = [bullets]

        for i, text in enumerate(bullets):
            bp = btf.add_paragraph() if i > 0 else btf.paragraphs[0]
            bp.text = f"•  {text}"
            bp.font.size = Pt(20)
            bp.font.color.rgb = c_dark
            bp.space_after = Pt(14)

    output = io.BytesIO()
    prs.save(output)
    output.seek(0)

    filename = f"{project.startup_name.lower().replace(' ', '_')}_pitch_deck.pptx"
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/{project_id}/blueprint.pdf")
def export_blueprint_pdf(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    data = get_intelligence_data(project_id, db, current_user)
    outputs = data["agent_outputs"]

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#4F46E5'),
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=15
    )
    h2_style = ParagraphStyle(
        'DocH2',
        parent=styles['Heading2'],
        fontSize=16,
        leading=20,
        textColor=colors.HexColor('#0F172A'),
        spaceBefore=14,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'DocBody',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#334155'),
        spaceAfter=6
    )

    story = []

    # Title & Header
    story.append(Paragraph(f"StartupPilot AI — Startup Execution Blueprint", subtitle_style))
    story.append(Paragraph(f"Executive Blueprint: {project.startup_name}", title_style))
    story.append(Paragraph(f"Industry: <b>{project.industry}</b> | Market: <b>{project.country}</b> | Business Model: <b>{project.business_type}</b>", body_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#E2E8F0'), spaceAfter=15))

    # 1. Executive Summary & Problem
    story.append(Paragraph("1. Executive Summary & Problem-Solution Fit", h2_style))
    story.append(Paragraph(f"<b>Idea Overview:</b> {project.startup_idea}", body_style))
    story.append(Paragraph(f"<b>Target Audience:</b> {project.target_audience}", body_style))
    story.append(Paragraph(f"<b>Stage & Budget:</b> {project.startup_stage} | Available Budget: {project.currency} {project.available_budget:,.2f}", body_style))

    # 2. Market Research
    mr = outputs.get("market_research", {})
    if mr:
        story.append(Paragraph("2. Market Opportunity Analysis", h2_style))
        def market_value(key):
            value = mr.get(key)
            if isinstance(value, dict):
                return value.get("value") or "Not available"
            return value or "Not available"

        tam, sam, som = market_value("tam"), market_value("sam"), market_value("som")
        story.append(Paragraph(f"• <b>TAM:</b> {tam}<br/>• <b>SAM:</b> {sam}<br/>• <b>SOM:</b> {som}", body_style))
        pain_points = mr.get("pain_points", [])
        if pain_points:
            story.append(Paragraph(f"<b>Primary Customer Pain Points:</b> {', '.join(pain_points[:3])}", body_style))

    # 3. Competitor Intelligence
    comp = outputs.get("competitor_analysis", {})
    if comp:
        story.append(Paragraph("3. Competitor Intelligence", h2_style))
        direct = comp.get("direct_competitors", [])
        names = [item.get("name", "") if isinstance(item, dict) else str(item) for item in direct[:4]]
        adv = comp.get("differentiation_strategy") or comp.get("competitive_strengths") or []
        story.append(Paragraph(f"<b>Key Competitors:</b> {', '.join(filter(None, names)) if names else 'Not identified'}", body_style))
        if adv:
            story.append(Paragraph(f"<b>Differentiation inputs:</b> {', '.join(map(str, adv[:4]))}", body_style))

    # 4. Business Model & Financial Summary
    bm = outputs.get("business_model", {})
    fin = outputs.get("financial_analysis", {})
    if bm or fin:
        story.append(Paragraph("4. Business Model & Financial Framework", h2_style))
        rev_streams = bm.get("revenue_streams", [])
        stream_names = [item.get("name", item.get("description", "")) if isinstance(item, dict) else str(item) for item in rev_streams]
        if stream_names:
            story.append(Paragraph(f"<b>Revenue Streams:</b> {', '.join(filter(None, stream_names))}", body_style))
        if fin:
            be = fin.get("break_even", {}).get("estimated_month")
            margin = fin.get("revenue_assumptions", {}).get("gross_margin_percent")
            details = []
            if be is not None:
                details.append(f"Break-even month estimate: {be}")
            if margin is not None:
                details.append(f"Gross margin assumption: {margin}%")
            if details:
                story.append(Paragraph("<b>Financial estimates:</b> " + " | ".join(details), body_style))

    # 5. 90-Day Execution Roadmap
    road = outputs.get("execution_roadmap", {})
    if road:
        story.append(Paragraph("5. 90-Day Execution Roadmap", h2_style))
        phases = [
            ("Day 1 - 30", road.get("day_1_30", [])),
            ("Day 31 - 60", road.get("day_31_60", [])),
            ("Day 61 - 90", road.get("day_61_90", [])),
        ]
        for title, tasks in phases:
            story.append(Paragraph(f"<b>{title}:</b>", body_style))
            for t in tasks[:3]:
                story.append(Paragraph(f"  • {t}", body_style))

    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceBefore=20, spaceAfter=10))
    story.append(Paragraph("Generated by StartupPilot AI Multi-Agent Startup Engine. All figures are estimates based on input parameters.", subtitle_style))

    doc.build(story)
    buffer.seek(0)

    filename = f"{project.startup_name.lower().replace(' ', '_')}_blueprint.pdf"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
