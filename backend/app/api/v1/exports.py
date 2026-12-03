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
        # Default 12 standard startup slides
        slides_data = [
            {"slide_number": 1, "title": project.startup_name, "content": [f"Venture Blueprint: {project.startup_idea}", f"Industry: {project.industry} | Target: {project.country}"]},
            {"slide_number": 2, "title": "The Problem", "content": [f"Target Customer: {project.target_audience}", "Existing solutions are fragmented, costly, and lack modern automation.", "Pain points cause substantial operational inefficiency and revenue loss."]},
            {"slide_number": 3, "title": "The Solution", "content": [f"{project.startup_name} provides an intelligent end-to-end platform.", "Automated workflows and personalized insights.", "Proven 3x speed and measurable ROI for target founders/teams."]},
            {"slide_number": 4, "title": "Product Overview", "content": ["AI Orchestration Engine", "Real-Time Intelligence & Analytics Dashboard", "Seamless multi-stakeholder collaboration"]},
            {"slide_number": 5, "title": "Market Opportunity", "content": ["Total Addressable Market (TAM): Multi-billion dollar growth segment", "Serviceable Available Market (SAM): Rapidly digitizing regional segments", "Serviceable Obtainable Market (SOM): Target initial beachhead capture"]},
            {"slide_number": 6, "title": "Competitive Landscape", "content": ["Direct Competitors: Legacy tools with slow innovation", "Indirect Competitors: Manual spreadsheets and generic agencies", "Our Advantage: Proprietary AI workflows, lower TCO, and 10x faster execution"]},
            {"slide_number": 7, "title": "Business Model", "content": [f"Business Type: {project.business_type}", "SaaS Tiered Subscription & Usage-based pricing", "Expansion revenue via enterprise intelligence modules"]},
            {"slide_number": 8, "title": "Go-to-Market Strategy", "content": ["Direct inbound content & product-led onboarding", "Industry partnerships and ecosystem integrations", "Targeted outbound for enterprise decision makers"]},
            {"slide_number": 9, "title": "Financial Projections", "content": ["High gross margins (>75%) at scale", "Clear break-even timeline within 18 months", "Strong LTV/CAC ratio driven by sticky workflows"]},
            {"slide_number": 10, "title": "Competitive Moats", "content": ["Network effects from proprietary dataset", "High switching costs through integrated team workflows", "Fast-moving multi-agent AI execution capability"]},
            {"slide_number": 11, "title": "Execution Roadmap", "content": ["Phase 1 (Day 1-30): Core MVP validation & pilot cohort", "Phase 2 (Day 31-60): Product polish, feedback iterations & analytics", "Phase 3 (Day 61-90): Commercial public launch & distribution scaling"]},
            {"slide_number": 12, "title": "The Ask & Next Steps", "content": [f"Seeking strategic investment / grant to scale {project.startup_name}", "Funds allocated to engineering, sales, and partner expansion", "Contact: founder@venturepilot.ai | Built with VenturePilot AI"]},
        ]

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

        bullets = item.get("content", [])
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
    story.append(Paragraph(f"VenturePilot AI — Startup Execution Blueprint", subtitle_style))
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
        tam = mr.get("tam", "Multi-Billion Market")
        sam = mr.get("sam", "Growing Regional Segment")
        som = mr.get("som", "Target Early Beachhead")
        story.append(Paragraph(f"• <b>TAM:</b> {tam}<br/>• <b>SAM:</b> {sam}<br/>• <b>SOM:</b> {som}", body_style))
        pain_points = mr.get("pain_points", [])
        if pain_points:
            story.append(Paragraph(f"<b>Primary Customer Pain Points:</b> {', '.join(pain_points[:3])}", body_style))

    # 3. Competitor Intelligence
    comp = outputs.get("competitor_analysis", {})
    if comp:
        story.append(Paragraph("3. Competitor Intelligence", h2_style))
        direct = comp.get("direct_competitors", [])
        adv = comp.get("our_differentiation", "Superior automation and user-centric workflows.")
        story.append(Paragraph(f"<b>Key Competitors:</b> {', '.join(direct[:4]) if direct else 'Regional legacy players'}", body_style))
        story.append(Paragraph(f"<b>Differentiation Advantage:</b> {adv}", body_style))

    # 4. Business Model & Financial Summary
    bm = outputs.get("business_model", {})
    fin = outputs.get("financial_analysis", {})
    if bm or fin:
        story.append(Paragraph("4. Business Model & Financial Framework", h2_style))
        rev_streams = bm.get("revenue_streams", ["Subscription SaaS", "Usage Add-ons"])
        story.append(Paragraph(f"<b>Revenue Streams:</b> {', '.join(rev_streams)}", body_style))
        if fin:
            be = fin.get("break_even_timeline", "12-18 months")
            margin = fin.get("projected_gross_margin", "75%")
            story.append(Paragraph(f"<b>Break-Even Target:</b> {be} | <b>Projected Gross Margin:</b> {margin}", body_style))

    # 5. 90-Day Execution Roadmap
    road = outputs.get("execution_roadmap", {})
    if road:
        story.append(Paragraph("5. 90-Day Execution Roadmap", h2_style))
        phases = [
            ("Day 1 - 30", road.get("day_1_30", ["Build minimal functional prototype", "Conduct 15 customer discovery interviews"])),
            ("Day 31 - 60", road.get("day_31_60", ["Pilot with 5-10 beta customers", "Incorporate telemetry & usage feedback"])),
            ("Day 61 - 90", road.get("day_61_90", ["Public launch", "Initiate repeatable customer acquisition engine"])),
        ]
        for title, tasks in phases:
            story.append(Paragraph(f"<b>{title}:</b>", body_style))
            for t in tasks[:3]:
                story.append(Paragraph(f"  • {t}", body_style))

    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#E2E8F0'), spaceBefore=20, spaceAfter=10))
    story.append(Paragraph("Generated by VenturePilot AI Multi-Agent Startup Engine. All figures are estimates based on input parameters.", subtitle_style))

    doc.build(story)
    buffer.seek(0)

    filename = f"{project.startup_name.lower().replace(' ', '_')}_blueprint.pdf"
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
