import json
ICONS = json.load(open("/home/claude/video/icons.json"))
def icon(n, s=56, c="currentColor", w=2.2):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{ICONS.get(n,"")}</svg>'
LOGO = '<svg width="72" height="72" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0b6e4f"/><path d="M17 19h30L23 45h24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="19" r="4" fill="#ff8f5a"/></svg>'
def card(img, cls, title, sub, price):
    return f'''<div class="card {cls}"><img src="{img}"><div class="shade"></div>
<div class="price">{price}<small> €/jour</small></div>
<div class="txt"><div class="t">{title}</div><div class="s">{sub}</div></div></div>'''
html = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face{{font-family:Inter;src:url(inter.woff2) format("woff2");font-weight:100 900}}
*{{box-sizing:border-box}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;background:#eef6f1;color:#063f2d}}
.wrap{{position:absolute;inset:0;padding:56px 64px 52px;display:flex;flex-direction:column}}
.brand{{display:flex;align-items:center;gap:18px;font-size:50px;font-weight:900;letter-spacing:-.03em}}
.tag{{margin-left:auto;background:#ff8f5a;color:#3d1606;border-radius:999px;padding:12px 26px;font-size:28px;font-weight:800;display:flex;align-items:center;gap:10px}}
h1{{font-size:74px;line-height:1;font-weight:900;letter-spacing:-.045em;margin:30px 0 0}}
h1 em{{font-style:normal;color:#0b6e4f}}
.lead{{display:flex;align-items:center;gap:10px;font-size:32px;font-weight:600;margin:18px 0 26px;color:#2c4a3e}}
.card{{position:relative;border-radius:34px;overflow:hidden;background:#063f2d}}
.card img{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}}
.shade{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 40%,rgba(3,30,21,.92) 100%)}}
.big{{height:380px}}
.big img{{object-position:50% 70%}}
.row{{display:flex;gap:18px;margin-top:18px;flex:1;min-height:0}}
.row .card{{flex:1}}
.price{{position:absolute;top:22px;right:22px;background:#fff;color:#063f2d;border-radius:999px;padding:10px 22px;font-size:36px;font-weight:900;letter-spacing:-.02em}}
.price small{{font-size:24px;font-weight:700;color:#2c4a3e}}
.txt{{position:absolute;left:28px;right:28px;bottom:24px;color:#fff}}
.t{{font-size:40px;font-weight:900;letter-spacing:-.03em;line-height:1.05}}
.s{{font-size:25px;font-weight:600;margin-top:6px;color:#d6ece1;line-height:1.25}}
.row .t{{font-size:34px}} .row .s{{font-size:23px}}
.cta{{margin-top:22px;display:flex;align-items:center;justify-content:space-between;background:#063f2d;color:#fff;border-radius:999px;padding:24px 44px;font-size:40px;font-weight:900;letter-spacing:-.02em}}
.cta span{{color:#9be3bf}}
</style></head><body><div class="wrap">
<div class="brand">{LOGO}Zouti<span class="tag">{icon("sparkles",30,"#3d1606",2.4)}Nouveau</span></div>
<h1>Un week-end au carbet ?<br><em>Tout se loue ici.</em></h1>
<div class="lead">{icon("map-pin",34,"#0b6e4f")}3 nouvelles annonces à Rémire-Montjoly</div>
{card("kayak.jpg","big","Canoë-kayak 2 places","Pagaies, gilets, bidon et attaches pour la voiture","25")}
<div class="row">
{card("carbet.jpg","","Kit carbet bâche","Bâche 3 × 4,5 m, hamac, piquets","6")}
{card("rechaud.jpg","","Réchaud à gaz","En mallette, idéal au carbet","5")}
</div>
<div class="cta">zouti97.fr<span>Je réserve →</span></div>
</div></body></html>'''
open("post.html","w").write(html)
