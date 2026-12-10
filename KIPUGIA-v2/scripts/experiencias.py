"""Renderiza el mapa ilustrativo y los simuladores locales de la portada."""
from html import escape
import json


ROUTES = (
    ("erp", "ERP", "Maestros y stock", "El ERP podría compartir artículos y existencias con el almacén."),
    ("pos", "POS", "Ventas y caja", "Una venta de caja podría descontar existencias para mantener el inventario al día."),
    ("sunat", "SUNAT", "Comprobantes y guías", "Un despacho podría aportar los datos necesarios para emitir una guía electrónica."),
    ("whatsapp", "WhatsApp", "Solicitudes y avisos", "Una consulta por WhatsApp podría convertirse en una solicitud para el equipo de atención."),
    ("planillas", "Hojas de cálculo", "Reportes operativos", "El flujo podría consolidar movimientos de operación en una hoja de cálculo para revisión."),
    ("equipos", "Equipos tecnológicos", "Lectura e impresión", "Un lector de códigos podría identificar un lote y una impresora generar su etiqueta."),
)
RECORD_TITLES = {
    "wms": "Registro de almacén",
    "ia": "Registro de la solicitud",
    "itam": "Bitácora de custodia",
}


def render_integration_map(template, catalog):
    nodes = []
    details = []
    for index, (key, label, category, example) in enumerate(ROUTES):
        item = catalog["erp" if key == "planillas" else key]
        side = "left" if index < 3 else "right"
        nodes.append(
            f'<a class="integration-node" data-side="{side}" href="#integration-{key}">'
            f'<span class="integration-node__port" aria-hidden="true"></span>'
            f'<span><strong>{escape(label)}</strong><small>{escape(category)}</small></span></a>'
        )
        details.append(
            f'<article class="integration-route" id="integration-{key}" tabindex="-1">'
            f'<div><h3>{escape(label)}</h3><p>{escape(item["description"])}</p></div>'
            f'<div><h4>Ejemplo de intercambio</h4><p>{escape(example)}</p></div></article>'
        )
    return template.substitute(nodes="\n            ".join(nodes), details="\n            ".join(details))


def render_facts(title, reference, fields):
    rows = "".join(f'<div><dt>{escape(label)}</dt><dd>{escape(value)}</dd></div>' for label, value in fields)
    return (
        f'<div class="demo-facts"><h5>{title} <span>{escape(reference)}</span></h5>'
        f'<dl>{rows}</dl></div>'
    )


def render_wms(index, stage):
    if index < 2:
        graphic = '<div class="wms-barcode"></div><span class="wms-code">DEMO-BC-1042</span>'
    elif index == 2:
        graphic = '<div class="wms-shelves"><span>A-01</span><span>A-02</span><strong>A-03</strong><span>A-04</span></div>'
    else:
        graphic = (
            '<div class="wms-parcels"><i></i><i></i><i></i></div>'
            f'<span class="wms-code">{"GUIA-DEMO-006" if index == 4 else "PED-DEMO-016"}</span>'
        )
    return (
        f'<div class="demo-wms demo-wms--{index}" aria-hidden="true">'
        f'{graphic}<span class="demo-visual-caption">{escape(stage["visual"])}</span></div>'
    )


def render_chat(stages, index):
    messages = [f'<p class="demo-chat__incoming">{escape(stages[0]["message"])}</p>']
    if index == 0:
        messages.append('<p class="demo-chat__state">Mensaje de ejemplo listo para ingresar.</p>')
    if index in (1, 2):
        note = "El mensaje ya está en la bandeja." if index == 1 else "Datos encontrados para redactar la respuesta."
        messages.append(f'<p class="demo-chat__state">{note}</p>')
    if index == len(stages) - 1:
        messages.append(f'<p class="demo-chat__reply"><strong>Borrador</strong>{escape(stages[-1]["message"])}</p>')
    return (
        '<div class="demo-chat"><h5>WhatsApp <span>Canal simulado</span></h5>'
        f'<div class="demo-chat__conversation">{"".join(messages)}</div></div>'
    )


def render_asset(reference, status):
    return (
        '<div class="demo-asset">'
        '<div class="demo-asset__screen" aria-hidden="true"><span></span></div>'
        f'<p class="demo-asset__reference">{escape(reference)}</p>'
        f'<p class="demo-visual-caption">{escape(status)}</p></div>'
    )


def render_screens(item):
    stages = item["stages"]
    screens = []
    for index, stage in enumerate(stages):
        kind = item["id"]
        if kind == "wms":
            visual = render_wms(index, stage)
        elif kind == "ia":
            visual = render_chat(stages, index)
        else:
            visual = render_asset(item["reference"], stage["status"])
        facts = render_facts(RECORD_TITLES[kind], item["reference"], stage["fields"])
        order = facts + visual if kind == "wms" else visual + facts
        screens.append(
            f'<div class="demo-screen" data-demo-screen data-next="{escape(stage.get("action", ""))}">'
            f'<div class="demo-screen__heading"><h4 tabindex="-1">{escape(stage["title"])}</h4>'
            f'<p class="demo-screen__status">{escape(stage["status"])}</p></div>'
            f'<p class="demo-screen__intro">{escape(stage["description"])}</p>'
            f'<div class="demo-screen__workspace" data-kind="{kind}">{order}</div></div>'
        )
    return "\n                ".join(screens)


def render_demo_section(base, templates):
    scenarios = json.loads((base / "contenido/demostraciones.json").read_text(encoding="utf-8"))
    tabs = []
    panels = []
    for item in scenarios:
        demo_id = escape(item["id"])
        tabs.append(
            f'<button type="button" id="tab-{demo_id}" role="tab" aria-controls="demo-{demo_id}">'
            f'{escape(item["tab"])}</button>'
        )
        steps = "".join(
            f'<li><span aria-hidden="true">{index}</span>{escape(stage["label"])}</li>'
            for index, stage in enumerate(item["stages"][:-1], start=1)
        )
        panels.append(templates["demostracion"].substitute(
            id=demo_id,
            title=escape(item["title"]),
            industry_url=f'industrias/{escape(item["industry"])}/index.html',
            industry_text=escape(item["industry_text"]),
            steps=steps,
            screens=render_screens(item),
        ))
    return templates["demostraciones"].substitute(tabs="\n          ".join(tabs), panels="\n        ".join(panels))


def render_experiences(base, templates, integrations):
    return render_integration_map(templates["integraciones"], integrations), render_demo_section(base, templates)
