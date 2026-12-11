from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.enums import TA_LEFT

INK   = HexColor("#16150f")
SOFT  = HexColor("#4a483e")
FAINT = HexColor("#807d70")
RULE  = HexColor("#c3beae")
SIG   = HexColor("#b0220f")

doc = SimpleDocTemplate(
    "/Users/anuragdhiman/Documents/Bayostithi 2/docs/Wire-Submission.pdf",
    pagesize=A4, leftMargin=17*mm, rightMargin=17*mm, topMargin=14*mm, bottomMargin=12*mm,
    title="Wire — 24-Hour Take-Home Submission", author="Anurag Dhiman",
)

H1   = ParagraphStyle("H1", fontName="Times-Bold", fontSize=18, leading=21, textColor=INK, spaceAfter=2)
SUB  = ParagraphStyle("SUB", fontName="Courier", fontSize=7.6, leading=11, textColor=FAINT, spaceAfter=10)
H2   = ParagraphStyle("H2", fontName="Times-Bold", fontSize=10.3, leading=12, textColor=INK, spaceBefore=5.5, spaceAfter=2.5)
BODY = ParagraphStyle("BODY", fontName="Helvetica", fontSize=7.8, leading=10.5, textColor=SOFT, alignment=TA_LEFT, spaceAfter=3)
LBL  = ParagraphStyle("LBL", fontName="Courier", fontSize=7.4, leading=10, textColor=FAINT)
VAL  = ParagraphStyle("VAL", fontName="Helvetica", fontSize=8.4, leading=11, textColor=INK)
URL  = ParagraphStyle("URL", fontName="Courier-Bold", fontSize=8.4, leading=11.4, textColor=SIG)
NOTE = ParagraphStyle("NOTE", fontName="Helvetica-Oblique", fontSize=7.3, leading=10, textColor=FAINT, spaceAfter=2)

S = []
S.append(Paragraph("Wire — 24-Hour Take-Home Submission", H1))
S.append(Paragraph("Technology news, merged across sources &nbsp;·&nbsp; Anurag Dhiman &nbsp;·&nbsp; 11 December 2026", SUB))

# ---- the four submission items -------------------------------------------
S.append(Paragraph("Submission", H2))

rows = [
    [Paragraph("1 &nbsp; LIVE WEBSITE", LBL),
     Paragraph('<link href="https://wire-3ggq.onrender.com">https://wire-3ggq.onrender.com</link><br/>'
               '<font size="8" color="#807d70">Publicly accessible. No account, no sign-in wall, no cookie banner.</font>', URL)],
    [Paragraph("2 &nbsp; ADMIN DASHBOARD", LBL),
     Paragraph('<link href="https://wire-3ggq.onrender.com/admin">https://wire-3ggq.onrender.com/admin?key=ADMIN_PASSWORD</link><br/>'
               '<font size="8" color="#807d70">One-click access link — the key sets an httpOnly cookie on first load, '
               'so the secret leaves the URL bar. Basic auth also accepted.</font>', URL)],
    [Paragraph("3 &nbsp; REPOSITORY", LBL),
     Paragraph('<link href="https://github.com/Anurag9Dhiman/News-Website">https://github.com/Anurag9Dhiman/News-Website</link><br/>'
               '<font size="8" color="#807d70">Public. Full commit history intact.</font>', URL)],
    [Paragraph("4 &nbsp; BRIEF NOTE", LBL),
     Paragraph('Below, and as <font face="Courier">docs/SUBMISSION.md</font> in the repository.', VAL)],
    [Paragraph("&nbsp; &nbsp; PIPELINE STATUS", LBL),
     Paragraph('<link href="https://wire-3ggq.onrender.com/status">https://wire-3ggq.onrender.com/status</link><br/>'
               '<font size="8" color="#807d70">Public, so the ≤15-minute ingestion claim is checkable rather than asserted.</font>', URL)],
]
t = Table(rows, colWidths=[34*mm, 142*mm])
t.setStyle(TableStyle([
    ("VALIGN", (0,0), (-1,-1), "TOP"),
    ("LINEBELOW", (0,0), (-1,-2), 0.4, RULE),
    ("TOPPADDING", (0,0), (-1,-1), 2.8),
    ("BOTTOMPADDING", (0,0), (-1,-1), 2.8),
    ("LEFTPADDING", (0,0), (-1,-1), 0),
]))
S.append(t)

# ---- note ----------------------------------------------------------------
S.append(Paragraph("What I built", H2))
S.append(Paragraph(
    "A technology news site whose unit is the <b>story, not the article</b>. 29 sources are polled every five "
    "minutes; overlapping coverage is merged into one card per event, summarized across sources, and every claim "
    "links back to the outlet that reported it.", BODY))
S.append(Paragraph(
    "Each story page shows <b>how it developed</b> — who reported first, who added what — and where outlets "
    "conflict it says so rather than averaging: on a live Nvidia story, CNBC reported a filing "
    "&ldquo;removed worst-case outcomes&rdquo; while the NYT reported it &ldquo;detailed new and daunting risks&rdquo;.", BODY))

S.append(Paragraph("Measured, not asserted", H2))
S.append(Paragraph(
    "<b>Clustering.</b> 74 candidate pairs from a real ingestion run, hand-labelled, both thresholds swept: "
    "<b>precision 1.000, recall 0.775, F1 0.873</b>. Precision is weighted above recall deliberately — a wrong "
    "merge is a visible editorial error, a missed merge only a duplicate card. Reproduce with "
    "<font face='Courier'>npm run eval:clustering</font>.", BODY))
S.append(Paragraph(
    "<b>Groundedness.</b> Citations are enforced in code: bullets whose sources do not resolve are dropped before "
    "render. But a citation existing is not the same as the source supporting the claim, so a second model — from "
    "a <i>different provider</i> than the generator, avoiding self-preference bias — re-reads each claim against "
    "only its cited sources: <b>59 of 62 fully supported, 0 unsupported</b>. The judge is itself tested against "
    "claims with known verdicts (invented numbers, misattributed speakers, wrong weekdays) and scores 7/7; the "
    "figure is not reportable unless that passes.", BODY))

S.append(Paragraph("Key trade-offs", H2))
S.append(Paragraph(
    "<b>X, with every free path dead.</b> I probed nine routes before designing anything — nitter 410, xcancel 451, "
    "mirrors bot-walled, syndication throttled. So Wire extracts the X posts reporters already embed in their copy "
    "(already present in the RSS we fetch, costing no extra requests) and hydrates them through public oEmbed. No "
    "credentials, and editorially better than a handle firehose: these are posts reporters judged newsworthy.", BODY))
S.append(Paragraph(
    "<b>Scheduling lives outside the host.</b> Vercel's free cron runs once a day and cannot meet the 15-minute "
    "rule at all. Three independent triggers hit one idempotent endpoint.", BODY))
S.append(Paragraph(
    "<b>Latency drove model choice.</b> <font face='Courier'>gemini-flash-latest</font> takes 47–62s per summary "
    "and would consume an entire tick; Groq's <font face='Courier'>gpt-oss-20b</font> does it in 1.1s. Benchmarked, "
    "not assumed.", BODY))
S.append(Paragraph(
    "<b>Reddit is off on purpose.</b> It returns 403 to non-browser clients; reading it would mean spoofing a "
    "browser to defeat deliberate bot protection. A public feed is also not a republication licence — Wire stores "
    "headlines, a short excerpt and metadata, never an outlet's article text.", BODY))

S.append(Paragraph("How I used AI tools", H2))
S.append(Paragraph(
    "Claude Code wrote most of the implementation; I directed the engineering: probe before designing, measure "
    "before tuning, disable with a documented reason rather than delete. The decisive moments were where "
    "measurement contradicted the obvious choice — the model benchmark, the threshold sweep, the linkage fix.", BODY))

S.append(Paragraph("What broke, and what is still rough", H2))
S.append(Paragraph(
    "<b>Centroid drift</b> merged three distinct Nvidia stories into one 16-article blob — A~B and B~C each passed "
    "while A~C never would. Fixed with average linkage plus a minimum-link floor: max cluster 16→3, and "
    "multi-source stories went up, not down.", BODY))
S.append(Paragraph(
    "<b>The eval harness had its own bug</b> — it swept similarity only to 0.80, below where the embedder's "
    "boundary sits, and printed an uninitialised placeholder when nothing met the precision floor.", BODY))
S.append(Paragraph(
    "<b>A fresh deploy was impossible.</b> The build pre-renders the homepage, which queried a table that did not "
    "exist yet, so the build died and there was no running app from which to migrate. Found by rehearsing the "
    "deploy against an empty database, not by reasoning about it.", BODY))
S.append(Paragraph(
    "<b>Still rough:</b> free-tier rate limits are the binding constraint — Gemini's embedding quota ran out "
    "mid-backfill, so only part of the corpus is clustered so far and the rest catches up as quota recovers "
    "(a no-quota lexical embedder is the fallback, at lower quality). GDELT is disabled. Topic classification "
    "occasionally slips. Recall 0.775 means some genuine merges are missed — the deliberate side of the trade. "
    "Render's free instance sleeps after 15 minutes idle; the cron keeps it awake, but a first request after an "
    "outage may take ~50 seconds.", BODY))

doc.build(S)
print("built")
