from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from urllib import error as url_error
from urllib import request as url_request
from urllib.parse import quote, urlparse

from flask import (
    Flask,
    abort,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY") or secrets.token_hex(32)
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
)

DB_PATH = os.path.join(os.path.dirname(__file__), "portfolio.db")

STATIC_PORTFOLIO_META = {
    "name": "A. Adithyan",
    "email": "aadithyan758@gmail.com",
    "location": "Kerala, India",
    "portrait": "assets/WhatsApp_Image_2026-11-28_at_3.18.38_PM_6a091c5d.jpeg",
    "typing_roles": [
        "AI / ML Developer",
        "Co-founder & Technical Head, 12codes",
        "Deep Learning & TinyML Engineer",
        "IEEE Xplore Published Researcher",
    ],
    "education": [
        {
            "degree": "Master of Computer Applications (MCA)",
            "institution": "LEAD College Autonomous",
            "location": "Palakkad, Kerala",
            "period": "Pursuing",
            "detail": "Advanced systems architecture and applied machine intelligence.",
        },
        {
            "degree": "Bachelor of Computer Applications (BCA)",
            "institution": "Amrita School of Computing",
            "location": "Amrita Vishwa Vidyapeetham, Amritapuri",
            "period": "Graduated 2026",
            "detail": "CGPA 8.72 · Core grounding in algorithms, machine learning, and computer vision.",
        },
    ],
    "experience": [
        {
            "period": "Current",
            "role": "Co-founder & Technical Head",
            "organization": "12codes",
            "location": "Kerala, India",
            "description": "Leading product strategy, full-stack architecture, and engineering delivery—building production websites, web platforms, mobile applications, and student innovation builds.",
            "highlight": "End-to-end engineering leadership & client delivery",
            "featured": False,
        },
        {
            "period": "Feb 2024 – Oct 2024",
            "role": "Machine Learning Intern (9 Months)",
            "organization": "Amrita Center for Wireless Networks & Applications",
            "location": "Digital Resilience Lab · Amritapuri",
            "description": "Completed a 9-month research and model development internship focused on web-based disaster detection, SVM-driven impact prediction, and gender-inclusive resilience mapping.",
            "highlight": "Resulted in 1 peer-reviewed IEEE Xplore publication",
            "featured": True,
        },
        {
            "period": "Sep 2024 – Oct 2024",
            "role": "Cyber Security Industrial Intern",
            "organization": "Extech Digital · Edu-versity",
            "location": "Remote",
            "description": "Completed industrial training and applied cyber security workflows covering web vulnerability assessment and defensive engineering practices.",
            "highlight": "",
            "featured": False,
        },
    ],
    "skills": [
        {
            "id": "ml",
            "eyebrow": "Intelligence · AI Research",
            "label": "ML Skills",
            "icon": "brain",
            "description": "Model architecture, statistical generalization, computer vision, and edge inference.",
            "items": [
                {"name": "CNN / ANN", "focus": "Multi-label classification & deep neural networks", "icon": "network"},
                {"name": "TinyML", "focus": "Quantized offline inference on constrained devices", "icon": "cpu"},
                {"name": "NLP", "focus": "Clinical speech structuring & text extraction", "icon": "message"},
                {"name": "Computer Vision", "focus": "OpenCV, EasyOCR, terrain & crop leaf pipelines", "icon": "scan"},
                {"name": "Data Visualization", "focus": "Diagnostic metrics, variance & exploratory plots", "icon": "chart"},
            ],
        },
        {
            "id": "web",
            "eyebrow": "Full-Stack Engineering",
            "label": "Web Skills",
            "icon": "globe",
            "description": "Production web applications, backend APIs, and relational database architecture.",
            "items": [
                {"name": "PHP", "focus": "Server-rendered business platforms & client systems", "icon": "code"},
                {"name": "Python / Flask", "focus": "ML model serving & multimodal web pipelines", "icon": "server"},
                {"name": "MySQL", "focus": "Normalized schemas & indexed query design", "icon": "database"},
                {"name": "HTML / CSS / JS", "focus": "Responsive, accessible interfaces", "icon": "layers"},
            ],
        },
        {
            "id": "mobile",
            "eyebrow": "Device & Edge Systems",
            "label": "Mobile & IoT Skills",
            "icon": "smartphone",
            "description": "Native Android workflows and connected IoT hardware deployments.",
            "items": [
                {"name": "Java", "focus": "Object-oriented Android & application logic", "icon": "terminal"},
                {"name": "Android Studio", "focus": "Offline-capable mobile interfaces & local storage", "icon": "smartphone"},
                {"name": "Edge / IoT Integration", "focus": "Standalone camera & sensor-driven hardware systems", "icon": "radio"},
            ],
        },
    ],
    "soft_skills": [
        "Technical Leadership & Venture Strategy",
        "Research & Analytical Problem-Solving",
        "Client Delivery & Stakeholder Communication",
        "Team Collaboration & Hackathon Execution",
        "Student Mentorship & Knowledge Sharing",
        "Adaptability & Edge-Constraint Engineering",
    ],
    "social_links": [
        {"label": "GitHub", "href": "https://github.com/Adithyan10010"},
        {"label": "LinkedIn", "href": "https://www.linkedin.com/in/a-adithyan-07a6b5288"},
        {"label": "IEEE Xplore", "href": "https://ieeexplore.ieee.org/document/11478240"},
        {"label": "12codes", "href": "https://twelvecodes.in/"},
    ],
}

SEED_PROJECTS = [
    (
        "swasthscribe",
        "SwasthScribe",
        "TCS AI Hackathon Project · Offline PHC Doctor Scribe",
        "edge",
        "TCS AI Hackathon · Edge ML",
        "Built for the TCS AI Hackathon—an offline-first clinical speech transcription and structured medical note scribe engineered for rural Primary Health Centres without internet connectivity.",
        "Doctors in rural Primary Health Centres lose valuable patient care time manually charting consultations where reliable internet access is unavailable.",
        "Combines quantized on-device speech recognition with lightweight NLP entity extraction to transform spoken doctor-patient consultations into structured clinical records locally.",
        "Recognized at the TCS iON AI Hackathon for delivering private, zero-latency clinical documentation entirely at the edge.",
        json.dumps(["NLP", "Android Studio", "Java", "On-Device Inference"]),
        "",
        "",
        1,
    ),
    (
        "noteflow",
        "NoteFlow",
        "Multimodal Audio & Video Note Summarizer",
        "web",
        "Multimodal AI · Web Platform",
        "A multimodal study pipeline that converts long lecture recordings and presentation frames into searchable, timestamp-anchored structured notes.",
        "Revising dense technical lectures becomes slow when spoken explanations and visual slide formulas remain trapped inside lengthy video files.",
        "Integrates Whisper speech transcription with EasyOCR and OpenCV slide frame extraction, compiling clean PDFs via ReportLab on a Python, Flask, and MySQL backend.",
        "Produces searchable revision documents linked to exact recording moments, including an offline-friendly basic mode requiring no external API key.",
        json.dumps(["Python", "Flask", "Whisper", "EasyOCR", "OpenCV", "ReportLab", "MySQL"]),
        "https://github.com/Adithyan10010",
        "",
        2,
    ),
    (
        "marketing-campaign-responder",
        "Marketing Campaign Responder",
        "Logistic Regression Propensity Model",
        "ml",
        "Supervised ML · Predictive Analytics",
        "A disciplined binary classification pipeline built with Logistic Regression over a 3,000+ record customer dataset, achieving 65% accuracy with minimal overfitting.",
        "Marketing teams waste outreach budget when targeting campaigns broadly without reliable propensity scoring or models that fail to generalize beyond training data.",
        "Engineered clean feature preprocessing and trained a regularized Logistic Regression classifier on a 3k+ dataset, prioritizing bias-variance balance over brittle complexity.",
        "Delivered a stable 65% accuracy model with very low train-to-test variance, demonstrating strong out-of-sample generalization.",
        json.dumps(["Python", "Logistic Regression", "Scikit-Learn", "Data Visualization"]),
        "https://github.com/Adithyan10010/marketing-campaign-responder",
        "",
        3,
    ),
    (
        "landslide-detection",
        "Disaster & Landslide Detection",
        "Web-Based Impact Prediction · IEEE GTC 2025",
        "ml",
        "Supervised ML (SVM) · IEEE Xplore",
        "A web-based disaster detection and impact prediction system leveraging near real-time online news crawling and a Support Vector Machine (SVM) model, validated on the 2024 Wayanad landslide case study with 70–80% accuracy and gender-inclusive vulnerability insights.",
        "While existing systems forecast physical hazards, first responders face gaps in coordinating relief and assessing disproportionate impacts on vulnerable groups such as women and children during unfolding disasters.",
        "Developed a web crawler, scraper, and data filter to extract disaster-relevant online news reports, trained a Support Vector Machine (SVM) classifier to identify disaster events and impact, and integrated gender-vulnerability analysis into an interactive responder dashboard.",
        "Validated on the 2024 Wayanad, Kerala landslide case study with 70–80% event detection accuracy, surfacing women’s vulnerabilities and recovery roles in my published 2025 IEEE GTC paper (#11478240).",
        json.dumps(["SVM", "Web Scraping", "NLP", "Interactive Dashboard", "Data Visualization"]),
        "",
        "https://ieeexplore.ieee.org/document/11478240",
        4,
    ),
    (
        "plant-leaf-disease",
        "Plant Leaf Disease Detection",
        "Bilingual Vegetable Crop Diagnostics",
        "ml",
        "Computer Vision · Agricultural AI",
        "An image-based plant leaf disease prediction system trained on Kaggle vegetable plant datasets, achieving 85% accuracy and delivering actionable treatment steps in both English and regional language.",
        "Vegetable growers often spot leaf infections too late and face technical agricultural advisories written only in English rather than accessible local languages.",
        "Trained a computer vision classification pipeline on Kaggle vegetable leaf imagery to diagnose disease classes from uploaded leaf photos and output guided recovery steps in English and regional language.",
        "Reached 85% diagnostic accuracy across vegetable leaf classes with clear, bilingual step-by-step action guidance for end users.",
        json.dumps(["Python", "CNN", "Computer Vision", "Kaggle Dataset", "Bilingual Output"]),
        "https://github.com/Adithyan10010/plantdisease",
        "",
        5,
    ),
]

SEED_CERTIFICATES = [
    (
        "amrita-ml-internship",
        "Machine Learning Model Development for Disaster Impact Assessment",
        "Research Internship",
        "Amrita Center for Wireless Networks & Applications",
        "Feb 2024 – Oct 2024",
        "",
        "Awarded by Amrita Vishwa Vidyapeetham (Amritapuri campus) for completing the internship program developing machine learning models for disaster impact assessment.",
        "assets/amrita_internship_fbb21fc6.jpeg",
        "image",
        1,
    ),
    (
        "tcs-ion-ai-hackathon",
        "TCS iON AI Hackathon — Certificate of Merit",
        "Hackathon Merit",
        "TCS iON · Tata Consultancy Services",
        "30 Oct 2026 (Issued 05 Nov 2026)",
        "26051117156",
        "Awarded for securing a Merit position in the AI Hackathon held on 30 October 2026 at LEAD College Autonomous, Palakkad, demonstrating applied problem-solving with SwasthScribe.",
        "assets/certificate_page-0001_25d5ac1c.jpg",
        "image",
        2,
    ),
    (
        "mathworks-image-processing",
        "Image Processing Onramp",
        "Computer Vision Training",
        "MathWorks Training Services",
        "19 Nov 2026",
        "",
        "Successfully completed 100% of the self-paced Image Processing Onramp course covering image segmentation, filtering, and practical computer vision workflows.",
        "assets/imageprocessing_certificate_1aa4f296.pdf",
        "pdf",
        3,
    ),
    (
        "extech-cyber-internship",
        "Industrial Internship in Cyber Security",
        "Industrial Internship",
        "Extech Digital · Edu-versity",
        "01 Sep 2024 – 30 Oct 2024",
        "Verified via Wipro DICE ID",
        "Completed an industrial internship in Cyber Security (issued 25 January 2025), applying system hardening and vulnerability assessment techniques.",
        "assets/0_1738394706170_1017d274.pdf",
        "pdf",
        4,
    ),
    (
        "extech-industrial-training",
        "Industrial Training in Cyber Security",
        "Industrial Training",
        "Extech Digital · Edu-versity",
        "01 Sep 2024 – 30 Oct 2024",
        "Verified via Wipro DICE ID",
        "Completed intensive industrial training in Cyber Security fundamentals, defensive workflows, and web application security practices (issued 25 January 2025).",
        "assets/0_1737859087952_f6a631ed.pdf",
        "pdf",
        5,
    ),
    (
        "traboda-web-security",
        "Web Security Workshop (2 Days)",
        "Security Workshop",
        "Traboda Academy · Amrita Center for Cybersecurity",
        "Sep 2023",
        "",
        "Certificate of Participation for completing the 2-day hands-on Web Security workshop conducted by Traboda Academy in association with Amrita Center for Cybersecurity Systems and Networks.",
        "assets/A_ADITHYAN__eedc0992.pdf",
        "pdf",
        6,
    ),
]

SEED_ACHIEVEMENTS = [
    (
        "ieee-disaster-impact-paper",
        "Web-Based Disaster Detection and Impact Prediction: Integrating Gender Perspectives for Inclusive Disaster Resilience",
        "Published Research Paper · 2025 IEEE GTC",
        "Amrita School of Computing & Amrita WNA",
        "Jan 2025",
        "Co-authored IEEE Xplore paper (DOI: 10.1109/GTC64325.2025.11478240) combining a near real-time online news crawler/scraper, Support Vector Machine (SVM) disaster classification, manual gender-vulnerability analysis, and an interactive first-responder dashboard—validated on the 2024 Wayanad landslide with 70–80% accuracy.",
        "https://ieeexplore.ieee.org/document/11478240",
        "IEEE Xplore Document #11478240",
        1,
        1,
    ),
    (
        "tcs-ion-merit",
        "TCS iON AI Hackathon — Certificate of Merit",
        "Recognition & Credentials",
        "Tata Consultancy Services",
        "Oct 2026",
        "SwasthScribe · Tata Consultancy Services · Oct 2026",
        "",
        "26051117156",
        0,
        2,
    ),
    (
        "cyber-security-industrial-training",
        "Cyber Security Industrial Training",
        "Recognition & Credentials",
        "Extech Digital · Offenso & Traboda Academy",
        "2024",
        "Extech Digital · Offenso & Traboda Academy",
        "",
        "",
        0,
        3,
    ),
]


def get_db() -> sqlite3.Connection:
    if "db" not in g:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        g.db = conn
    return g.db


@app.teardown_appcontext
def close_db(_exc=None):
    conn = g.pop("db", None)
    if conn is not None:
        conn.close()


def init_db_and_seed():
    conn = get_db()
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS admin_auth (
            key TEXT PRIMARY KEY,
            user_id TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            subtitle TEXT NOT NULL,
            category TEXT NOT NULL,
            category_label TEXT NOT NULL,
            summary TEXT NOT NULL,
            problem TEXT NOT NULL,
            approach TEXT NOT NULL,
            outcome TEXT NOT NULL,
            tech_stack_json TEXT NOT NULL,
            github_url TEXT NOT NULL,
            paper_url TEXT NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 100
        );

        CREATE TABLE IF NOT EXISTS certificates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            issuer TEXT NOT NULL,
            date_label TEXT NOT NULL,
            credential_id TEXT NOT NULL DEFAULT '',
            description TEXT NOT NULL,
            file_path TEXT NOT NULL,
            file_type TEXT NOT NULL DEFAULT 'pdf',
            sort_order INTEGER NOT NULL DEFAULT 100
        );

        CREATE TABLE IF NOT EXISTS achievements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slug TEXT UNIQUE NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            issuer TEXT NOT NULL,
            date_label TEXT NOT NULL,
            description TEXT NOT NULL,
            link_url TEXT NOT NULL DEFAULT '',
            document_id TEXT NOT NULL DEFAULT '',
            is_publication INTEGER NOT NULL DEFAULT 0,
            sort_order INTEGER NOT NULL DEFAULT 100
        );
        """
    )

    if conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 0:
        conn.executemany(
            """
            INSERT OR IGNORE INTO projects (
                slug, title, subtitle, category, category_label, summary,
                problem, approach, outcome, tech_stack_json, github_url, paper_url, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            SEED_PROJECTS,
        )

    if conn.execute("SELECT COUNT(*) FROM certificates").fetchone()[0] == 0:
        conn.executemany(
            """
            INSERT OR IGNORE INTO certificates (
                slug, title, category, issuer, date_label, credential_id,
                description, file_path, file_type, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            SEED_CERTIFICATES,
        )

    if conn.execute("SELECT COUNT(*) FROM achievements").fetchone()[0] == 0:
        conn.executemany(
            """
            INSERT OR IGNORE INTO achievements (
                slug, title, category, issuer, date_label, description,
                link_url, document_id, is_publication, sort_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            SEED_ACHIEVEMENTS,
        )

    conn.commit()


@app.before_request
def before_request_hook():
    init_db_and_seed()


@app.after_request
def adjust_iframe_cookie(response):
    is_https = request.is_secure or request.headers.get("X-Forwarded-Proto", "") == "https"
    if is_https and "Set-Cookie" in response.headers:
        updated = []
        for cookie_hdr in response.headers.getlist("Set-Cookie"):
            if "SameSite=Lax" in cookie_hdr:
                cookie_hdr = cookie_hdr.replace("SameSite=Lax", "SameSite=None")
            if "Secure" not in cookie_hdr:
                cookie_hdr += "; Secure"
            if "Partitioned" not in cookie_hdr:
                cookie_hdr += "; Partitioned"
            updated.append(cookie_hdr)
        del response.headers["Set-Cookie"]
        for cookie_hdr in updated:
            response.headers.add("Set-Cookie", cookie_hdr)
    return response


def _timing_safe_equal(a: str, b: str) -> bool:
    digest_a = hashlib.sha256(a.encode("utf-8")).digest()
    digest_b = hashlib.sha256(b.encode("utf-8")).digest()
    return hmac.compare_digest(digest_a, digest_b)


def _slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")[:48]
    return f"{cleaned or 'item'}-{secrets.token_hex(3)}"


def _require_text(raw: str | None, label: str, max_len: int = 240) -> str:
    val = (raw or "").strip()
    if not val:
        raise ValueError(f"{label} is required.")
    if len(val) > max_len:
        raise ValueError(f"{label} exceeds {max_len} characters.")
    return val


def _optional_text(raw: str | None, label: str, max_len: int = 240) -> str:
    val = (raw or "").strip()
    if len(val) > max_len:
        raise ValueError(f"{label} exceeds {max_len} characters.")
    return val


def _sanitize_url(raw: str | None, label: str, required: bool = True) -> str:
    val = (raw or "").strip()
    if not val:
        if required:
            raise ValueError(f"{label} is required.")
        return ""
    if val.startswith("assets/") or (val.startswith("/") and not val.startswith("//")):
        return val
    parsed = urlparse(val)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise ValueError(f"{label} must be an http://, https://, or assets/... path.")
    return val


def _get_csrf_token() -> str:
    token = session.get("_csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["_csrf_token"] = token
    return token


def _verify_csrf() -> None:
    expected = session.get("_csrf_token", "")
    submitted = request.form.get("csrf_token", "")
    if not expected or not submitted or not hmac.compare_digest(expected, submitted):
        abort(403, description="Invalid CSRF token.")
    origin = request.headers.get("Origin")
    if origin:
        expected_host = request.headers.get("X-Forwarded-Host") or request.host
        if urlparse(origin).netloc != expected_host:
            abort(403, description="Origin mismatch.")


def _env_admin_credentials():
    env_pw = os.environ.get("FLASK_ADMIN_PASSWORD", "").strip()
    env_uid = os.environ.get("FLASK_ADMIN_USER_ID", "").strip() or "admin"
    return env_uid, env_pw


def _needs_first_run_setup() -> bool:
    _, env_pw = _env_admin_credentials()
    if env_pw:
        return False
    row = get_db().execute("SELECT user_id FROM admin_auth WHERE key = 'primary'").fetchone()
    return row is None


def _verify_admin_credentials(user_id: str, password: str) -> bool:
    env_uid, env_pw = _env_admin_credentials()
    if env_pw:
        return _timing_safe_equal(user_id, env_uid) and _timing_safe_equal(password, env_pw)
    row = get_db().execute(
        "SELECT user_id, password_hash FROM admin_auth WHERE key = 'primary'"
    ).fetchone()
    if row is None:
        return False
    return _timing_safe_equal(user_id, row["user_id"]) and check_password_hash(
        row["password_hash"], password
    )


def _estimate_reading_time(*segments: str) -> dict:
    combined = " ".join(s.strip() for s in segments if s and s.strip()).strip()
    word_count = len(combined.split()) if combined else 0
    minutes = max(1, (word_count + 179) // 180)
    unit = "minute" if minutes == 1 else "minutes"
    return {
        "minutes": minutes,
        "wordCount": word_count,
        "label": f"{minutes} min read",
        "ariaLabel": f"Estimated reading time: {minutes} {unit} ({word_count} words)",
    }


def _load_portfolio_payload() -> dict:
    conn = get_db()
    proj_rows = conn.execute(
        "SELECT * FROM projects ORDER BY sort_order ASC, id ASC"
    ).fetchall()
    cert_rows = conn.execute(
        "SELECT * FROM certificates ORDER BY sort_order ASC, id ASC"
    ).fetchall()
    ach_rows = conn.execute(
        "SELECT * FROM achievements ORDER BY sort_order ASC, id ASC"
    ).fetchall()

    projects = []
    for r in proj_rows:
        rt = _estimate_reading_time(
            r["title"], r["subtitle"], r["summary"], r["problem"], r["approach"], r["outcome"]
        )
        projects.append(
            {
                "dbId": r["id"],
                "id": r["slug"],
                "title": r["title"],
                "subtitle": r["subtitle"],
                "category": r["category"],
                "categoryLabel": r["category_label"],
                "summary": r["summary"],
                "problem": r["problem"],
                "approach": r["approach"],
                "outcome": r["outcome"],
                "techStack": json.loads(r["tech_stack_json"]),
                "githubUrl": r["github_url"],
                "paperUrl": r["paper_url"],
                "readingTime": rt["label"],
                "readingAriaLabel": rt["ariaLabel"],
                "wordCount": rt["wordCount"],
            }
        )

    certificates = [
        {
            "dbId": r["id"],
            "id": r["slug"],
            "title": r["title"],
            "category": r["category"],
            "issuer": r["issuer"],
            "date": r["date_label"],
            "credentialId": r["credential_id"],
            "description": r["description"],
            "file": r["file_path"],
            "fileType": r["file_type"],
        }
        for r in cert_rows
    ]

    achievements = []
    for r in ach_rows:
        rt = _estimate_reading_time(r["title"], r["category"], r["issuer"], r["description"])
        achievements.append(
            {
                "dbId": r["id"],
                "id": r["slug"],
                "title": r["title"],
                "category": r["category"],
                "issuer": r["issuer"],
                "date": r["date_label"],
                "description": r["description"],
                "linkUrl": r["link_url"],
                "documentId": r["document_id"],
                "isPublication": bool(r["is_publication"]),
                "readingTime": rt["label"],
                "readingAriaLabel": rt["ariaLabel"],
                "wordCount": rt["wordCount"],
            }
        )

    pub_count = max(1, sum(1 for a in achievements if a["isPublication"]))
    metrics = [
        {"value": 8.72, "decimals": 2, "prefix": "", "suffix": "", "label": "BCA CGPA", "context": "Amrita School of Computing"},
        {"value": 9, "decimals": 0, "prefix": "", "suffix": " mo", "label": "ML Internship", "context": "Amrita WNA · Feb–Oct 2024"},
        {"value": pub_count, "decimals": 0, "prefix": "0", "suffix": "", "label": "Research Paper", "context": "Published on IEEE Xplore"},
        {"value": len(projects), "decimals": 0, "prefix": "0", "suffix": "", "label": "Core ML & Software Builds", "context": "Edge, Multimodal, CV & Analytics"},
    ]

    return {
        **STATIC_PORTFOLIO_META,
        "metrics": metrics,
        "projects": projects,
        "certificates": certificates,
        "achievements": achievements,
        "publications": [a for a in achievements if a["isPublication"]],
        "recognitions": [a for a in achievements if not a["isPublication"]],
    }


@app.route("/")
def index():
    return render_template(
        "index.html",
        data=_load_portfolio_payload(),
        year=datetime.now().year,
    )


@app.route("/cv")
def model_cv():
    return render_template(
        "cv.html",
        data=_load_portfolio_payload(),
    )


@app.route("/admin", methods=["GET", "POST"])
def admin_panel():
    conn = get_db()
    csrf_token = _get_csrf_token()
    error_msg = ""
    success_msg = request.args.get("saved", "")

    if request.method == "POST":
        _verify_csrf()
        action = request.form.get("action", "")

        try:
            if action == "claim":
                if not _needs_first_run_setup():
                    raise ValueError("Admin credentials have already been claimed.")
                user_id = _require_text(request.form.get("user_id"), "Admin User ID", 64)
                password = _require_text(request.form.get("password"), "Password", 128)
                confirm = request.form.get("confirm_password", "")
                if len(user_id) < 3:
                    raise ValueError("User ID must be at least 3 characters.")
                if len(password) < 8:
                    raise ValueError("Password must be at least 8 characters.")
                if not hmac.compare_digest(password, confirm):
                    raise ValueError("Passwords do not match.")

                pw_hash = generate_password_hash(password)
                cur = conn.execute(
                    """
                    INSERT OR IGNORE INTO admin_auth (key, user_id, password_hash, updated_at)
                    VALUES ('primary', ?, ?, ?)
                    """,
                    (user_id, pw_hash, datetime.now(timezone.utc).isoformat()),
                )
                conn.commit()
                if cur.rowcount == 0:
                    raise ValueError("Admin credentials have already been claimed.")
                session["admin_authenticated"] = True
                session["admin_user_id"] = user_id
                return redirect(url_for("admin_panel", saved="Admin access claimed."))

            elif action == "login":
                user_id = _require_text(request.form.get("user_id"), "Admin User ID", 64)
                password = _require_text(request.form.get("password"), "Password", 128)
                if not _verify_admin_credentials(user_id, password):
                    raise ValueError("Invalid User ID or password.")
                session["admin_authenticated"] = True
                session["admin_user_id"] = user_id
                return redirect(url_for("admin_panel", saved="Signed in successfully."))

            elif action == "logout":
                session.pop("admin_authenticated", None)
                session.pop("admin_user_id", None)
                return redirect(url_for("admin_panel", saved="Signed out."))

            # All CRUD mutations below strictly require an authenticated admin session
            if not session.get("admin_authenticated"):
                abort(401, description="Authentication required.")

            if action == "update_credentials":
                _, env_pw = _env_admin_credentials()
                if env_pw:
                    raise ValueError("Credentials are locked by environment configuration.")
                user_id = _require_text(request.form.get("user_id"), "New User ID", 64)
                password = _require_text(request.form.get("password"), "New Password", 128)
                confirm = request.form.get("confirm_password", "")
                if len(user_id) < 3 or len(password) < 8:
                    raise ValueError("User ID (3+ chars) and Password (8+ chars) are required.")
                if not hmac.compare_digest(password, confirm):
                    raise ValueError("Passwords do not match.")
                conn.execute(
                    """
                    INSERT INTO admin_auth (key, user_id, password_hash, updated_at)
                    VALUES ('primary', ?, ?, ?)
                    ON CONFLICT(key) DO UPDATE SET
                        user_id = excluded.user_id,
                        password_hash = excluded.password_hash,
                        updated_at = excluded.updated_at
                    """,
                    (user_id, generate_password_hash(password), datetime.now(timezone.utc).isoformat()),
                )
                conn.commit()
                session["admin_user_id"] = user_id
                return redirect(url_for("admin_panel", saved="Credentials updated."))

            elif action in ("create_project", "update_project"):
                title = _require_text(request.form.get("title"), "Project title", 120)
                subtitle = _require_text(request.form.get("subtitle"), "Subtitle", 160)
                category = _require_text(request.form.get("category"), "Category", 20)
                if category not in ("ml", "web", "edge"):
                    raise ValueError("Category must be ml, web, or edge.")
                category_label = _require_text(request.form.get("category_label"), "Category label", 80)
                summary = _require_text(request.form.get("summary"), "Summary", 600)
                problem = _require_text(request.form.get("problem"), "Problem", 800)
                approach = _require_text(request.form.get("approach"), "Approach", 800)
                outcome = _require_text(request.form.get("outcome"), "Outcome", 800)
                tech_raw = _require_text(request.form.get("tech_stack"), "Tech stack", 300)
                tech_stack = [t.strip() for t in tech_raw.split(",") if t.strip()][:12]
                if not tech_stack:
                    raise ValueError("Provide at least one technology.")
                github_url = _sanitize_url(request.form.get("github_url"), "GitHub URL", required=True)
                paper_url = _sanitize_url(request.form.get("paper_url"), "Paper URL", required=False)

                if action == "create_project":
                    conn.execute(
                        """
                        INSERT INTO projects (
                            slug, title, subtitle, category, category_label, summary,
                            problem, approach, outcome, tech_stack_json, github_url, paper_url
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            _slugify(title),
                            title,
                            subtitle,
                            category,
                            category_label,
                            summary,
                            problem,
                            approach,
                            outcome,
                            json.dumps(tech_stack),
                            github_url,
                            paper_url,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Project added."))
                else:
                    rec_id = int(request.form.get("record_id", "0"))
                    conn.execute(
                        """
                        UPDATE projects SET
                            title = ?, subtitle = ?, category = ?, category_label = ?,
                            summary = ?, problem = ?, approach = ?, outcome = ?,
                            tech_stack_json = ?, github_url = ?, paper_url = ?
                        WHERE id = ?
                        """,
                        (
                            title,
                            subtitle,
                            category,
                            category_label,
                            summary,
                            problem,
                            approach,
                            outcome,
                            json.dumps(tech_stack),
                            github_url,
                            paper_url,
                            rec_id,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Project updated."))

            elif action == "delete_project":
                rec_id = int(request.form.get("record_id", "0"))
                conn.execute("DELETE FROM projects WHERE id = ?", (rec_id,))
                conn.commit()
                return redirect(url_for("admin_panel", saved="Project deleted."))

            elif action in ("create_certificate", "update_certificate"):
                title = _require_text(request.form.get("title"), "Certificate title", 160)
                category = _require_text(request.form.get("category"), "Category", 80)
                issuer = _require_text(request.form.get("issuer"), "Issuer", 140)
                date_label = _require_text(request.form.get("date_label"), "Date", 80)
                credential_id = _optional_text(request.form.get("credential_id"), "Credential ID", 80)
                description = _require_text(request.form.get("description"), "Description", 700)
                file_path = _sanitize_url(request.form.get("file_path"), "Document / Image URL", required=True)
                file_type = request.form.get("file_type", "pdf")
                if file_type not in ("image", "pdf"):
                    raise ValueError("Format must be image or pdf.")

                if action == "create_certificate":
                    conn.execute(
                        """
                        INSERT INTO certificates (
                            slug, title, category, issuer, date_label,
                            credential_id, description, file_path, file_type
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            _slugify(title),
                            title,
                            category,
                            issuer,
                            date_label,
                            credential_id,
                            description,
                            file_path,
                            file_type,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Certificate added."))
                else:
                    rec_id = int(request.form.get("record_id", "0"))
                    conn.execute(
                        """
                        UPDATE certificates SET
                            title = ?, category = ?, issuer = ?, date_label = ?,
                            credential_id = ?, description = ?, file_path = ?, file_type = ?
                        WHERE id = ?
                        """,
                        (
                            title,
                            category,
                            issuer,
                            date_label,
                            credential_id,
                            description,
                            file_path,
                            file_type,
                            rec_id,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Certificate updated."))

            elif action == "delete_certificate":
                rec_id = int(request.form.get("record_id", "0"))
                conn.execute("DELETE FROM certificates WHERE id = ?", (rec_id,))
                conn.commit()
                return redirect(url_for("admin_panel", saved="Certificate deleted."))

            elif action in ("create_achievement", "update_achievement"):
                title = _require_text(request.form.get("title"), "Title", 180)
                category = _require_text(request.form.get("category"), "Category", 80)
                issuer = _require_text(request.form.get("issuer"), "Issuer / Venue", 140)
                date_label = _require_text(request.form.get("date_label"), "Date", 80)
                description = _require_text(request.form.get("description"), "Description", 800)
                link_url = _sanitize_url(request.form.get("link_url"), "Link URL", required=False)
                document_id = _optional_text(request.form.get("document_id"), "Document ID", 80)
                is_pub = 1 if request.form.get("is_publication") == "1" else 0

                if action == "create_achievement":
                    conn.execute(
                        """
                        INSERT INTO achievements (
                            slug, title, category, issuer, date_label,
                            description, link_url, document_id, is_publication
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            _slugify(title),
                            title,
                            category,
                            issuer,
                            date_label,
                            description,
                            link_url,
                            document_id,
                            is_pub,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Achievement added."))
                else:
                    rec_id = int(request.form.get("record_id", "0"))
                    conn.execute(
                        """
                        UPDATE achievements SET
                            title = ?, category = ?, issuer = ?, date_label = ?,
                            description = ?, link_url = ?, document_id = ?, is_publication = ?
                        WHERE id = ?
                        """,
                        (
                            title,
                            category,
                            issuer,
                            date_label,
                            description,
                            link_url,
                            document_id,
                            is_pub,
                            rec_id,
                        ),
                    )
                    conn.commit()
                    return redirect(url_for("admin_panel", saved="Achievement updated."))

            elif action == "delete_achievement":
                rec_id = int(request.form.get("record_id", "0"))
                conn.execute("DELETE FROM achievements WHERE id = ?", (rec_id,))
                conn.commit()
                return redirect(url_for("admin_panel", saved="Achievement deleted."))

            else:
                raise ValueError("Unsupported action.")

        except ValueError as err:
            error_msg = str(err)

    payload = _load_portfolio_payload()
    posted_action = request.form.get("action", "") if request.method == "POST" else ""
    edit_project_id = request.args.get("edit_project", type=int) or (
        request.form.get("record_id", type=int) if posted_action == "update_project" else None
    )
    edit_cert_id = request.args.get("edit_cert", type=int) or (
        request.form.get("record_id", type=int) if posted_action == "update_certificate" else None
    )
    edit_ach_id = request.args.get("edit_ach", type=int) or (
        request.form.get("record_id", type=int) if posted_action == "update_achievement" else None
    )

    edit_project = next((p for p in payload["projects"] if p["dbId"] == edit_project_id), None)
    edit_cert = next((c for c in payload["certificates"] if c["dbId"] == edit_cert_id), None)
    edit_ach = next((a for a in payload["achievements"] if a["dbId"] == edit_ach_id), None)

    _, env_pw = _env_admin_credentials()
    return render_template(
        "admin.html",
        csrf_token=csrf_token,
        is_authenticated=bool(session.get("admin_authenticated")),
        admin_user_id=session.get("admin_user_id", ""),
        needs_setup=_needs_first_run_setup(),
        env_managed=bool(env_pw),
        error_msg=error_msg,
        success_msg=success_msg,
        data=payload,
        edit_project=edit_project,
        edit_cert=edit_cert,
        edit_ach=edit_ach,
    )


@app.route("/api/contact", methods=["POST"])
def contact():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    subject = str(payload.get("subject", "General Inquiry")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not email or not message:
        return jsonify({"ok": False, "error": "Please fill in your name, email, and message."}), 400

    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", email):
        return jsonify({"ok": False, "error": "Please enter a valid email address."}), 400

    record = {
        "name": name,
        "email": email,
        "subject": subject,
        "message": message,
        "received_at": datetime.now(timezone.utc).isoformat(),
    }

    log_path = os.path.join(os.path.dirname(__file__), "inquiries.jsonl")
    with open(log_path, "a", encoding="utf-8") as fh:
        fh.write(json.dumps(record) + "\n")

    return jsonify({"ok": True, "message": "Inquiry recorded successfully."}), 201


_GH_REPO_RE = re.compile(r"^([A-Za-z0-9_.-]{1,100})/([A-Za-z0-9_.-]{1,100})$")
_GH_ACTIONS_CACHE = {}


def _safe_gh_run_url(candidate, owner, repo):
    fallback = f"https://github.com/{quote(owner, safe='')}/{quote(repo, safe='')}/actions"
    if not candidate or not isinstance(candidate, str):
        return fallback
    try:
        parsed = urlparse(candidate)
        if parsed.scheme == "https" and parsed.netloc == "github.com":
            return candidate
    except ValueError:
        pass
    return fallback


def _safe_gh_repo_url(candidate, owner, repo):
    fallback = f"https://github.com/{quote(owner, safe='')}/{quote(repo, safe='')}"
    if not candidate or not isinstance(candidate, str):
        return fallback
    try:
        parsed = urlparse(candidate)
        if parsed.scheme == "https" and parsed.netloc == "github.com":
            return candidate
    except ValueError:
        pass
    return fallback


def _fetch_repo_action_status(owner, repo):
    full = f"{owner}/{repo}"
    now = time.time()
    cached = _GH_ACTIONS_CACHE.get(full)
    if cached and cached["expires_at"] > now:
        return cached["data"]

    runs_api_url = f"https://api.github.com/repos/{quote(owner, safe='')}/{quote(repo, safe='')}/actions/runs?per_page=1"
    repo_api_url = f"https://api.github.com/repos/{quote(owner, safe='')}/{quote(repo, safe='')}"
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "adithyan-portfolio-flask",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    token = os.environ.get("GITHUB_TOKEN", "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"

    fallback_repo_url = f"https://github.com/{quote(owner, safe='')}/{quote(repo, safe='')}"
    fallback_url = f"{fallback_repo_url}/actions"

    stars = None
    repo_url = fallback_repo_url
    try:
        repo_req = url_request.Request(repo_api_url, headers=headers)
        with url_request.urlopen(repo_req, timeout=6) as repo_resp:
            repo_payload = json.loads(repo_resp.read().decode("utf-8"))
        raw_stars = repo_payload.get("stargazers_count")
        if isinstance(raw_stars, int) and raw_stars >= 0:
            stars = raw_stars
        repo_url = _safe_gh_repo_url(repo_payload.get("html_url"), owner, repo)
    except (url_error.URLError, url_error.HTTPError, ValueError, TimeoutError):
        pass

    try:
        req = url_request.Request(runs_api_url, headers=headers)
        with url_request.urlopen(req, timeout=6) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        runs = payload.get("workflow_runs") or []
        if not runs:
            result = {
                "repo": full,
                "state": "no_runs",
                "label": "No CI runs",
                "workflowName": None,
                "branch": None,
                "runUrl": fallback_url,
                "repoUrl": repo_url,
                "stars": stars,
                "updatedAt": None,
            }
        else:
            latest = runs[0]
            status = (latest.get("status") or "").lower()
            conclusion = (latest.get("conclusion") or "").lower()
            workflow_name = (latest.get("name") or "Workflow").strip() or "Workflow"
            branch = (latest.get("head_branch") or "").strip() or None
            updated_at = latest.get("updated_at")
            run_url = _safe_gh_run_url(latest.get("html_url"), owner, repo)
            if status in ("queued", "in_progress", "waiting", "requested", "pending"):
                state, label = "running", "Build running"
            elif conclusion == "success":
                state, label = "passing", "Build passing"
            elif conclusion in ("failure", "timed_out", "action_required"):
                state = "failing"
                label = "Build timed out" if conclusion == "timed_out" else "Build failing"
            else:
                state = "neutral"
                label = f"Build {conclusion.replace('_', ' ')}" if conclusion else "Build completed"
            result = {
                "repo": full,
                "state": state,
                "label": label,
                "workflowName": workflow_name,
                "branch": branch,
                "runUrl": run_url,
                "repoUrl": repo_url,
                "stars": stars,
                "updatedAt": updated_at,
            }
        _GH_ACTIONS_CACHE[full] = {"expires_at": now + 300, "data": result}
        return result
    except (url_error.URLError, url_error.HTTPError, ValueError, TimeoutError):
        result = {
            "repo": full,
            "state": "unavailable",
            "label": "CI unavailable",
            "workflowName": None,
            "branch": None,
            "runUrl": fallback_url,
            "repoUrl": repo_url,
            "stars": stars,
            "updatedAt": None,
        }
        _GH_ACTIONS_CACHE[full] = {"expires_at": now + 60, "data": result}
        return result


@app.route("/api/github/actions-status", methods=["GET"])
def github_actions_status():
    raw_repos = request.args.get("repos", "")
    statuses = {}
    seen = set()
    for token in [s.strip() for s in raw_repos.split(",") if s.strip()]:
        if len(seen) >= 15:
            break
        match = _GH_REPO_RE.match(token)
        if not match:
            continue
        owner, repo = match.group(1), match.group(2)
        if owner in (".", "..") or repo in (".", ".."):
            continue
        full = f"{owner}/{repo}"
        if full not in seen:
            seen.add(full)
            statuses[full] = _fetch_repo_action_status(owner, repo)
    return jsonify({"statuses": statuses})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
