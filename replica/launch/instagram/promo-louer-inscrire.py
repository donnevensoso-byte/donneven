import json
ICONS = json.load(open("/home/claude/video/icons.json"))
def icon(n, s=56, c="currentColor", w=2.2):
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{ICONS[n]}</svg>'
LOGO = '<svg width="76" height="76" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0b6e4f"/><path d="M17 19h30L23 45h24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="19" r="4" fill="#ff8f5a"/></svg>'
tools = [("droplets","Nettoyeur haute pression"),("tent","Barnum"),("zap","Groupe électrogène"),("trees","Débroussailleuse"),]
chips = "".join(f'<div class="chip">{icon(i,40,"#0b6e4f")}<span>{t}</span></div>' for i,t in tools)
checks = [("message-circle","Question gratuite au propriétaire"),("hand-coins","0 % de commission en main propre"),("map-pin","Dans les 22 communes de Guyane")]
rows = "".join(f'<div class="row"><span class="ic">{icon(i,34,"#063f2d")}</span>{t}</div>' for i,t in checks)
html = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face{{font-family:Inter;src:url(inter.woff2) format("woff2");font-weight:100 900}}
*{{box-sizing:border-box}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased;background:#eef6f1;color:#063f2d}}
.wrap{{position:absolute;inset:0;padding:78px 80px 70px;display:flex;flex-direction:column}}
.brand{{display:flex;align-items:center;gap:20px;font-size:52px;font-weight:900;letter-spacing:-.03em}}
.tag{{margin-left:auto;background:#063f2d;color:#fff;border-radius:999px;padding:14px 28px;font-size:30px;font-weight:700}}
h1{{font-size:84px;line-height:.98;font-weight:900;letter-spacing:-.045em;margin:44px 0 0}}
h1 em{{font-style:normal;color:#0b6e4f}}
.lead{{font-size:36px;line-height:1.3;font-weight:500;margin:26px 0 0;color:#2c4a3e}}
.chips{{display:flex;flex-wrap:wrap;gap:12px;margin-top:38px}}
.chip{{display:inline-flex;align-items:center;gap:14px;background:#fff;border:2px solid #d3e6db;border-radius:999px;padding:12px 24px 12px 16px;font-size:29px;font-weight:700}}
.card{{margin-top:auto;background:#fff;border-radius:40px;padding:30px 40px;display:flex;flex-direction:column;gap:16px}}
.row{{display:flex;align-items:center;gap:22px;font-size:32px;font-weight:700}}
.ic{{width:60px;height:60px;border-radius:50%;background:#e2f3ea;display:flex;align-items:center;justify-content:center;flex:none}}
.owner{{margin-top:auto;background:#063f2d;color:#fff;border-radius:40px;padding:40px 44px}}
.kicker{{display:inline-block;background:#ff8f5a;color:#3d1606;border-radius:999px;padding:8px 22px;font-size:26px;font-weight:800}}
.oh{{font-size:60px;line-height:1.02;font-weight:900;letter-spacing:-.035em;margin-top:20px}}
.oh span{{color:#9be3bf}}
.op{{font-size:32px;line-height:1.3;margin:18px 0 0;color:#d6ece1}}
.op b{{color:#fff}}
.ochips{{display:flex;flex-direction:column;gap:10px;margin-top:20px;font-size:29px;font-weight:700}}
.ochips span{{display:flex;align-items:center;gap:12px}}
.cta{{margin-top:24px;display:flex;align-items:center;justify-content:space-between;background:#ff8f5a;color:#3d1606;border-radius:999px;padding:24px 44px;font-size:42px;font-weight:900;letter-spacing:-.02em}}
</style></head><body><div class="wrap">
<div class="brand">{LOGO}Zouti<span class="tag">Guyane</span></div>
<h1>Pas besoin d'acheter.<br><em>Louez à vos voisins.</em></h1>
<p class="lead">Fêtes, jardin, travaux : le matériel qu'il vous faut est sûrement à côté de chez vous.</p>
<div class="chips">{chips}</div>
<div class="owner"><div class="kicker">Et si c'était vous ?</div><div class="oh">Votre matériel dort ?<br><span>Faites-le travailler.</span></div>
<p class="op">Une débroussailleuse à 25 € louée 3 week-ends, c'est <b>75 € pour vous</b>.</p>
<div class="ochips"><span>{icon("circle-check",34,"#9be3bf")}Inscription gratuite</span><span>{icon("circle-check",34,"#9be3bf")}0 % de commission en main propre</span></div></div>
<div class="cta"><span>zouti97.fr</span><span>Je m'inscris →</span></div>
</div></body></html>'''
open("post.html","w").write(html)
