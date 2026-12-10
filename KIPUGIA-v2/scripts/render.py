"""Genera la web estática de KIPUGIA con Python estándar."""
from html import escape
import json
from pathlib import Path
import re
from string import Template
from urllib.parse import urlencode
from experiencias import render_experiences

BASE = Path(__file__).resolve().parent.parent
PUBLIC = BASE / "sitio"
CATALOG = json.loads((BASE / "contenido" / "catalogo.json").read_text(encoding="utf-8"))
TEMPLATES = {
    filename.stem: Template(filename.read_text(encoding="utf-8-sig"))
    for filename in (BASE / "plantillas").glob("*.html")
}
LINES = {line["id"]: line for line in CATALOG["lines"]}
LINE_ICONS = {
    path.stem: path.read_text(encoding="utf-8-sig").strip()
    for path in (BASE / "plantillas" / "visuales").glob("*.html")
}
VISUAL_ASSETS = PUBLIC / "assets/img/direccion-artistica"
HERO_ART = "operacion-conectada.svg"
LINE_ART = {
    "software-logistico": ("Software logístico", "wms-trazabilidad.svg", "Trazabilidad del lote y del despacho"),
    "automatizacion-ia": ("Automatización e IA", "ia-orquestacion.svg", "De la solicitud al resultado"),
    "consultoria": ("Consultoría", "consultoria-procesos.svg", "Proceso e indicadores de seguimiento"),
    "soporte-ti": ("Soporte y activos TI", "activos-custodia.svg", "Identificación y cadena de custodia"),
}
BRAND_COLOR = re.search(
    r"--brand-corporate-blue:\s*(#[0-9A-Fa-f]{6});",
    (PUBLIC / "assets/css/tokens.css").read_text(encoding="utf-8"),
).group(1)
SLOGAN = "Tecnología que conecta y transforma."
INTEGRATIONS = {item["id"]: item for item in CATALOG["integrations"]}
INDUSTRIES = CATALOG["industries"]
INDUSTRY_ASSETS = PUBLIC / "assets/img/industrias"
CONTACT = CATALOG["contact"]
MARKET = escape(CATALOG["market"])
PHONE = escape(CONTACT["whatsapp"])
DIGITS = re.sub(r"\D", "", CONTACT["whatsapp"])
CONTACT_TOPICS = (
    ("Inventario y despacho", "inventario, picking o despacho"),
    ("Automatización e IA", "automatización de tareas o atención con IA"),
    ("Procesos e indicadores", "mejora de procesos e indicadores de operación"),
    ("Soporte y activos TI", "soporte tecnológico o gestión de activos TI"),
)


def check_catalog():
    if len(LINES) != 4 or len(INDUSTRIES) != 10:
        raise ValueError("El catálogo debe contener cuatro líneas y diez industrias.")
    if set(LINE_ICONS) != set(LINES) or set(LINE_ART) != set(LINES):
        raise ValueError("Cada línea debe tener una ilustración y un icono con el mismo identificador.")
    for asset in (HERO_ART, *(image for _, image, _ in LINE_ART.values())):
        if not (VISUAL_ASSETS / asset).is_file():
            raise ValueError(f"Falta el recurso gráfico {asset}.")
    slugs = [industry["slug"] for industry in INDUSTRIES]
    if len(set(slugs)) != len(slugs) or any(not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) for slug in slugs):
        raise ValueError("Hay slugs duplicados o no válidos.")
    if not re.fullmatch(r"51\d{9}", DIGITS):
        raise ValueError("Se requiere un número peruano en formato internacional.")
    for industry in INDUSTRIES:
        slug = industry["slug"]
        if not all((INDUSTRY_ASSETS / f"{slug}{suffix}.webp").is_file() for suffix in ("", "-480")):
            raise ValueError(f"Faltan recursos gráficos para {slug}.")
        if len(industry["solutions"]) != 3 or len(industry["targets"]) != 3:
            raise ValueError(f"Ficha incompleta: {industry['slug']}")
        if set(industry["related"]) - set(LINES) or set(industry["integrations"]) - set(INTEGRATIONS):
            raise ValueError(f"Referencia no válida: {industry['slug']}")


def contact_url(industry=None, topic=None):
    text = "Hola, KIPUGIA. Quisiera agendar un diagnóstico digital."
    if industry:
        text += f" Mi industria: {industry}."
    if topic:
        text += f" Me interesa revisar {topic}."
    return escape(f"https://wa.me/{DIGITS}?{urlencode({'text': text})}")


def contact_section(industry=None):
    topics = [
        f'<li><a href="{contact_url(industry, message)}">{escape(label)}'
        '<span class="arrow" aria-hidden="true"></span></a></li>'
        for label, message in CONTACT_TOPICS
    ]
    return TEMPLATES["contacto"].substitute(
        minutes=escape(str(CONTACT["diagnosis_minutes"])),
        market=MARKET,
        phone=PHONE,
        whatsapp=contact_url(industry),
        topics="\n            ".join(topics),
    )


def primary_destinations(root):
    return (
        ("Líneas de negocio", f"{root}index.html#lineas"),
        ("Industrias", f"{root}industrias/index.html"),
        ("Demostraciones", f"{root}index.html#demostraciones"),
    )


def navigation(root, directory=False):
    links = []
    for label, href in primary_destinations(root):
        current = ' aria-current="page"' if directory and label == "Industrias" else ""
        links.append(f'<a href="{href}"{current}>{label}</a>')
    return "\n".join(links)


def footer_section(root, industry):
    line_links = (
        f'<li><a href="{root}index.html#{key}">{escape(item["title"])}</a></li>'
        for key, item in LINES.items()
    )
    pages = primary_destinations(root) + (
        ("Integraciones", f"{root}index.html#integraciones"),
        ("Metodología", f"{root}index.html#metodologia"),
        ("Nosotros", f"{root}index.html#nosotros"),
        ("Contacto", "#contacto"),
    )
    return TEMPLATES["pie"].substitute(
        root=root,
        slogan=escape(SLOGAN),
        line_links="\n          ".join(line_links),
        page_links="\n          ".join(f'<li><a href="{href}">{label}</a></li>' for label, href in pages),
        market=MARKET,
        phone=PHONE,
        whatsapp=contact_url(industry),
    ).rstrip()


def write_page(path, root, title, description, content, industry=None, directory=False, page_assets=""):
    destination = PUBLIC / path
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(TEMPLATES["base"].substitute(
        title=escape(f"{title} | KIPUGIA"),
        brand_color=BRAND_COLOR,
        slogan=escape(SLOGAN),
        description=escape(description),
        root=root,
        page_assets=page_assets,
        navigation=navigation(root, directory),
        content=content,
        footer=footer_section(root, industry),
    ), encoding="utf-8")


def industry_links(prefix, asset_root, directory=False):
    entries = []
    sizes = "(max-width: 760px) 23vw, 17vw" if directory else "140px"
    for index, item in enumerate(INDUSTRIES):
        slug = item["slug"]
        loading = "" if directory and index < 2 else ' loading="lazy"'
        entries.append(
            f'<li><a class="industry-entry" href="{prefix}{slug}/index.html">'
            f'<img class="industry-entry__art" src="{asset_root}{slug}-480.webp" '
            f'srcset="{asset_root}{slug}-480.webp 480w, {asset_root}{slug}.webp 960w" '
            f'sizes="{sizes}" width="480" height="300" alt="" decoding="async"{loading}>'
            f'<span class="industry-entry__copy"><strong>{escape(item["title"])}</strong>'
            f'<span>{escape(item["summary"])}</span></span>'
            '<span class="industry-entry__arrow arrow" aria-hidden="true"></span></a></li>'
        )
    return "\n".join(entries)


def render_home():
    ecosystem_links = []
    line_panels = []
    for key, line in LINES.items():
        label, filename, caption = LINE_ART[key]
        illustration = (VISUAL_ASSETS / filename).read_text(encoding="utf-8").strip()
        ecosystem_links.append(f'<li><a href="#{key}">{LINE_ICONS[key]}{escape(label)}</a></li>')
        line_panels.append(
            f'<article class="art-line" id="{key}">'
            f'<div class="art-line__copy"><h3>{escape(line["title"])}</h3>'
            f'<p>{escape(line["description"])}</p><p class="output">{escape(line["output"])}</p></div>'
            f'<figure class="art-line__visual">{illustration}'
            f'<figcaption>{escape(caption)} · Esquema conceptual</figcaption></figure></article>'
        )
    integration_section, demo_section = render_experiences(BASE, TEMPLATES, INTEGRATIONS)
    company_lines = [
        f'<li><a href="#{key}"><span class="company__line-copy">'
        f'<strong>{escape(item["title"])}</strong><span>{escape(item["description"])}</span></span>'
        '<span class="arrow" aria-hidden="true"></span></a></li>'
        for key, item in LINES.items()
    ]
    content = TEMPLATES["inicio"].substitute(
        hero_art=(VISUAL_ASSETS / HERO_ART).read_text(encoding="utf-8").strip(),
        ecosystem_links="\n            ".join(ecosystem_links),
        industry_count=str(len(INDUSTRIES)),
        line_panels="\n          ".join(line_panels),
        industry_links=industry_links("industrias/", "assets/img/industrias/"),
        integration_section=integration_section,
        demo_section=demo_section,
        company_lines="\n          ".join(company_lines),
        contact=contact_section(),
    )
    write_page("index.html", "./", "Tecnología para toda tu operación",
               "Software logístico, automatización e inteligencia artificial, consultoría de procesos y gestión de activos TI para empresas en Perú.", content,
               page_assets='  <link rel="stylesheet" href="assets/css/experiencias.css">\n'
                           '  <script src="assets/js/integraciones.js" defer></script>\n'
                           '  <script src="assets/js/demostraciones.js" defer></script>\n')


def render_directory():
    content = TEMPLATES["directorio"].substitute(
        industry_links=industry_links("./", "../assets/img/industrias/", directory=True),
        contact=contact_section(),
    )
    write_page("industrias/index.html", "../", "Soluciones por industria",
               "Explora diez soluciones para empresas en Perú, desde gastronomía y educación hasta distribución y gestión de activos TI.", content, directory=True)


def render_industry(item):
    content = TEMPLATES["industria"].substitute(
        slug=item["slug"],
        visual_title=escape(item["visual"]["title"]),
        visual_alt=escape(item["visual"]["alt"]),
        label=escape(item["label"]),
        industry_title=escape(item["title"]),
        summary=escape(item["summary"]),
        problem=escape(item["problem"]),
        solutions="".join(f'<li><p>{escape(step)}</p></li>' for step in item["solutions"]),
        targets="".join(f'<div><dt>{escape(t["indicator"])}</dt><dd>{escape(t["value"])}</dd></div>' for t in item["targets"]),
        target_note=escape(item["target_note"]),
        related_links="".join(f'<li><a href="../../index.html#{key}">{escape(LINES[key]["title"])}</a></li>' for key in item["related"]),
        integration_tags="".join(f'<li><a href="../../index.html#integration-{key}">{escape(INTEGRATIONS[key]["title"])}</a></li>' for key in item["integrations"]),
        contact=contact_section(item["title"]),
    )
    write_page(f'industrias/{item["slug"]}/index.html', "../../", item["title"], item["summary"], content, item["title"])


if __name__ == "__main__":
    check_catalog()
    render_home()
    render_directory()
    for industry in INDUSTRIES:
        render_industry(industry)
    (PUBLIC / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    print(f"Generadas {len(INDUSTRIES) + 2} páginas en {PUBLIC}.")
