"""Monta a gaveta das rodadas no ARCO (PT e EN), o seletor do cerne.html, as listas
de casos da telemetria e as entradas dos catálogos EN.

uso: python3 montar_gaveta.py [RAIZ_DO_SITE]

Lê indice.json (de gerar_registros.py) e os registros em assets/cerne/casos.
Depois de rodar, confira com: node i18n/build.mjs --check
"""
import json, os, re, sys, html
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = sys.argv[1] if len(sys.argv) > 1 else os.path.join(AQUI, "..", "..")
IDX = json.load(open(os.path.join(AQUI, "indice.json"), encoding="utf-8"))

T = {
 "pt": dict(chamada="Escolha um ato das rodadas de testes do CERNE <span class=\"cl-gav__v\">v6.0.0</span> para reproduzir", grupo="Rodadas por origem", lista="Rodadas do CERNE 6",
            todas="Todas", real="Reais", ficticio="Fictícios", sintetico="Votos sintéticos",
            cab=["Nº", "Ato", "Origem", "Perguntas", "Resultado"],
            origem={"STF": "STF", "STJ": "STJ", "TJPR": "TJPR", "F": "Fictício", "V": "Sintético", "J": "Jornada"},
            selo={"c": "Correspondência", "a": "Achado corroborado", "n": "Não alcançado", "": "Trajeto"},
            perg=lambda n: f"{n} pergunta" + ("s" if n != 1 else ""),
            jornada="Caso da jornada 0012345"),
 "en": dict(chamada="Choose a ruling from the CERNE <span class=\"cl-gav__v\">v6.0.0</span> test rounds to replay", grupo="Rounds by source", lista="CERNE 6 rounds",
            todas="All", real="Real", ficticio="Fictitious", sintetico="Synthetic opinions",
            cab=["No.", "Ruling", "Source", "Questions", "Result"],
            origem={"STF": "STF", "STJ": "STJ", "TJPR": "TJPR", "F": "Fictitious", "V": "Synthetic", "J": "Journey"},
            selo={"c": "Match", "a": "Corroborated finding", "n": "Not reached", "": "Path"},
            perg=lambda n: f"{n} question" + ("s" if n != 1 else ""),
            jornada="Journey case 0012345"),
}
FILTRO = {"STF": "real", "STJ": "real", "TJPR": "real", "F": "ficticio", "V": "sintetico", "J": "jornada"}
conta = {f: sum(1 for c in IDX if FILTRO[c["origem"]] == f) for f in ("real", "ficticio", "sintetico")}
assert conta == {"real": 22, "ficticio": 18, "sintetico": 10}, conta

IDX = [c for c in IDX if c["k"] == "0012345"] + [c for c in IDX if c["k"] != "0012345"]
CASOS_DIR = os.path.join(RAIZ, "assets/cerne/casos")
RG = {c["k"]: json.load(open(os.path.join(CASOS_DIR, c["slug"] + ".json"), encoding="utf-8")) for c in IDX}

def reproducao(d):
    """Duração da reprodução no demonstrativo, pela mesma linha do tempo de cerne-historicos.js."""
    np_ = len(d["ato"]); tot = d["contagens"]["formadas"]; nq = len(d["perguntas"])
    passo = max(260, min(640, round(7600 / np_)))
    t = 250 + 850 + 1600 + np_ * passo + 300 + 1300 + tot * 270 + 350 + 1300 + nq * 750 + 250 + 200
    pula = set(([] if d.get("conferencia") else ["of"]) + ([] if d.get("dissolvidas") else ["ox"]))
    for k, v in (("o0", 450), ("oe", 1000), ("ox", 700), ("od", 700), ("of", 1000), ("og", 450)):
        if k not in pula: t += v + 90
    return round((t + 150) / 1000)

def dur_txt(s, lg):
    m, r = divmod(s, 60)
    return f"{r} s" if not m else f"{m} min {r:02d} s"

def ementa(k, d):
    ps = [p["texto"].strip() for p in d["ato"]]
    t = ps[0]
    if t.upper() == "EMENTA": t = ps[1]; rot = 0
    elif re.match(r"^EMENTA\b[:\s]*", t, re.I): t = re.sub(r"^EMENTA\b[:\s]*", "", t, flags=re.I); rot = 0
    elif k == "R03" or sum(c.isupper() for c in t) > .6 * max(1, sum(c.isalpha() for c in t)): rot = 0
    else:
        rot = 1; i = 0
        while len(t) < 60 and i + 1 < len(ps): i += 1; t = t + " " + ps[i]
    if len(t) > 320:
        c = t[:320]; j = c.rfind(" "); t = (c[:j] if j > 200 else c).rstrip(" ,;:") + "…"
    return rot, t

L = {
 "pt": dict(proc="Processo", rod="Rodada", ext="Extensão", par=lambda n: f"{n} parágrafos", em=("Ementa", "Início do ato"),
            rodar="Reproduzir a rodada", ler="Ler o ato", dur="reprodução de"),
 "en": dict(proc="Case no.", rod="Round", ext="Length", par=lambda n: f"{n} paragraphs", em=("Headnote", "Start of the ruling"),
            rodar="Replay the round", ler="Read the ruling", dur="replay of"),
}
T["pt"]["cab"] = ["Nº", "Ato", "Origem", "Duração", "Perguntas", "Resultado"]
T["en"]["cab"] = ["No.", "Ruling", "Source", "Duration", "Questions", "Result"]
T["pt"]["paginas"] = "Páginas da lista"; T["en"]["paginas"] = "List pages"

def gaveta(lg, ind):
    t = T[lg]; l = L[lg]; e = html.escape; i = lg == "en"
    p = " " * ind
    linhas = [f'{p}<div class="cl-gav" data-cl-menu hidden>',
              f'{p}  <button class="cl-gav__faixa" type="button" aria-expanded="false" aria-controls="cl-casos"><span>{t["chamada"]}</span><i class="cl-gav__seta" aria-hidden="true"></i></button>',
              f'{p}  <div class="cl-gav__corpo" id="cl-casos" hidden>',
              f'{p}    <div class="cl-gav__tabs" role="group" aria-label="{e(t["grupo"])}">',
              f'{p}      <button type="button" data-cl-f="todas" aria-pressed="true">{e(t["todas"])}</button>']
    for f in ("real", "ficticio", "sintetico"):
        linhas.append(f'{p}      <button type="button" data-cl-f="{f}" aria-pressed="false">{e(t[f])} <small>{conta[f]}</small></button>')
    linhas += [f'{p}    </div>',
               f'{p}    <div class="cl-ix__cab" aria-hidden="true">' + "".join(f"<span>{e(x)}</span>" for x in t["cab"]) + "</div>",
               f'{p}    <ol class="cl-ix" aria-label="{e(t["lista"])}">']
    for n, c in enumerate(IDX):
        d = RG[c["k"]]; m = d["en" if i else "pt"]
        jor = c["k"] == "0012345"
        tit = t["jornada"] if jor else c["titulo"][1 if i else 0]
        org = t["origem"][c["origem"]]
        selo = t["selo"][c["selo"]]
        r = c["selo"] or "j"
        dur = dur_txt(reproducao(d), lg)
        rid = f"clc{n:02d}"
        rot = f'{tit}, {org}, {l["dur"]} {dur}, {t["perg"](c["perguntas"])}, {selo}'
        em_rot, em_txt = ementa(c["k"], d)
        atual = ' aria-current="true"' if jor else ""
        linhas.append(f'{p}      <li data-f="{FILTRO[c["origem"]]}">')
        linhas.append(f'{p}        <button type="button" class="cl-ix__i" id="{rid}" aria-expanded="false" aria-controls="{rid}d" aria-label="{e(rot)}"{atual}>'
                      f'<span class="cl-ix__n">{n:02d}</span><span class="cl-ix__t">{e(tit)}</span>'
                      f'<span class="cl-ix__m"><span class="cl-ix__o">{e(org)}</span><span class="cl-ix__d">{dur}</span>'
                      f'<span class="cl-ix__q">{c["perguntas"]}<span class="cl-ix__qr"> {t["perg"](c["perguntas"]).split(" ", 1)[1]}</span></span>'
                      f'<span class="cl-ix__r" data-r="{r}">{e(selo)}</span></span><i class="cl-ix__ch" aria-hidden="true"></i></button>')
        linhas.append(f'{p}        <div class="cl-ix__x" id="{rid}d" role="region" aria-labelledby="{rid}" hidden>'
                      f'<p class="cl-ix__esp">{e(m["especie"])}</p>'
                      f'<dl class="cl-ix__dl"><div><dt>{l["proc"]}</dt><dd>{e(d["processo"])}</dd></div>'
                      f'<div><dt>{l["rod"]}</dt><dd>{e(m["rodada"])}</dd></div>'
                      f'<div><dt>{l["ext"]}</dt><dd>{l["par"](len(d["ato"]))}</dd></div></dl>'
                      f'<blockquote class="cl-ix__em"><b>{l["em"][em_rot]}</b><p lang="pt-BR">{e(em_txt)}</p></blockquote>'
                      f'<div class="cl-ix__acao"><button type="button" class="cl-ix__rodar" data-cl-caso="{c["slug"]}" aria-controls="demonstracao-cerne"><span>{l["rodar"]}</span><i aria-hidden="true"></i></button>'
                      f'<button type="button" class="cl-ix__ler" data-cl-ler="{c["slug"]}" aria-haspopup="dialog"><span>{l["ler"]}</span></button></div></div>')
        linhas.append(f'{p}      </li>')
    linhas += [f'{p}    </ol>',
               f'{p}    <nav class="cl-gav__pag" aria-label="{e(t["paginas"])}" hidden></nav>',
               f'{p}  </div>', f'{p}</div>']
    return "\n".join(linhas)

def troca_controles(caminho, lg):
    s = open(caminho, encoding="utf-8").read()
    ini = s.index('<div class="cl__controles">')
    fim = s.index('<p class="arx-sr" role="status" data-cl-status>', ini)
    bloco = s[ini:fim]
    ind = len(s[:ini]) - len(s[:ini].rstrip(" "))
    novo = '<div class="cl__controles">\n' + gaveta(lg, ind + 2) + "\n" + " " * ind + "</div>\n" + " " * ind
    s = s[:ini] + novo + s[fim:]
    open(caminho, "w", encoding="utf-8").write(s)
    return bloco

troca_controles(os.path.join(RAIZ, "arco.html"), "pt")
troca_controles(os.path.join(RAIZ, "en/arco.html"), "en")

# seletor do cerne.html (página avulsa)
for caminho, lg in ((os.path.join(RAIZ, "cerne.html"), "pt"), (os.path.join(RAIZ, "en/cerne.html"), "en")):
    s = open(caminho, encoding="utf-8").read()
    ini = s.index('<select id="caso">'); fim = s.index("</select>", ini)
    ind = " " * (len(s[:ini]) - len(s[:ini].rstrip(" ")) + 2)
    opcoes = []
    for c in IDX:
        jor = c["k"] == "0012345"
        tit = T[lg]["jornada"] if jor else c["titulo"][1 if lg == "en" else 0]
        opcoes.append(f'{ind}<option value="{c["slug"]}"{" selected" if jor else ""}>{html.escape(tit)}</option>')
    s = s[:ini] + '<select id="caso">\n' + "\n".join(opcoes) + "\n" + ind[:-2] + s[fim:]
    open(caminho, "w", encoding="utf-8").write(s)

# listas de casos aceitos pela telemetria
slugs = [c["slug"] for c in IDX]
for caminho, padrao, com_padrao in ((os.path.join(RAIZ, "assets/shared/js/demo-frame.js"), r'const allowed=\[[^\]]*\];', False),
                                     (os.path.join(RAIZ, "assets/arco/js/arco-analytics.js"), r'const cases=new Set\(\[[^\]]*\]\);', True)):
    s = open(caminho, encoding="utf-8").read()
    lista = ",".join(json.dumps(x) for x in slugs if com_padrao or x != "0012345")
    novo = f"const allowed=[{lista}];" if not com_padrao else f"const cases=new Set([{lista}]);"
    s, n = re.subn(padrao, novo, s); assert n == 1, caminho
    open(caminho, "w", encoding="utf-8").write(s)

# catálogos EN (chave = texto PT)
for nome in ("arco", "cerne"):
    p = os.path.join(RAIZ, f"i18n/catalogs/{nome}.en.json")
    d = json.load(open(p, encoding="utf-8"))
    cfg_i18n = json.load(open(os.path.join(RAIZ, "i18n/pages.json"), encoding="utf-8"))
    fixos = set(d.get("keep", [])) | set(cfg_i18n.get("invariant", []))
    class Texto(dict):
        def __setitem__(self, k, v):
            # o build só traduz texto com letras (ou número com separador); o resto viraria órfão
            traduzivel = any(ch.isalpha() for ch in re.sub(r"<[^>]*>", "", k)) or re.search(r"\d[.,]\d", k)
            if k not in fixos and traduzivel: super().__setitem__(k, v)
    d["text"] = Texto(d["text"])
    for c in IDX:
        if c["k"] != "0012345":
            d["text"][c["titulo"][0]] = c["titulo"][1]
    if nome == "arco":
        tp, te = T["pt"], T["en"]
        for k in ("chamada", "grupo", "lista", "todas"):
            d["text"][tp[k]] = te[k]
        for f in ("real", "ficticio", "sintetico"):
            d["text"][f"{tp[f]} <small>{conta[f]}</small>"] = f"{te[f]} <small>{conta[f]}</small>"
            d["text"].pop(f"{tp[f]}", None)
        for a, b in zip(tp["cab"], te["cab"]):
            d["text"][a] = b
        for k in tp["origem"]:
            d["text"][tp["origem"][k]] = te["origem"][k]
        for k in tp["selo"]:
            d["text"][tp["selo"][k]] = te["selo"][k]
        d["text"][tp["paginas"]] = te["paginas"]
        for k in ("proc", "rod", "ext", "rodar", "ler"):
            d["text"][L["pt"][k]] = L["en"][k]
        for a_, b_ in zip(L["pt"]["em"], L["en"]["em"]):
            d["text"][a_] = b_
        d["text"]["pergunta"] = "question"; d["text"]["perguntas"] = "questions"
        d.setdefault("inline", {})
        for n, c in enumerate(IDX):
            rg = RG[c["k"]]; mp, me = rg["pt"], rg["en"]
            jor = c["k"] == "0012345"
            org_pt, org_en = T["pt"]["origem"][c["origem"]], T["en"]["origem"][c["origem"]]
            selo_pt, selo_en = T["pt"]["selo"][c["selo"]], T["en"]["selo"][c["selo"]]
            tit_pt = T["pt"]["jornada"] if jor else c["titulo"][0]
            tit_en = T["en"]["jornada"] if jor else c["titulo"][1]
            dur = dur_txt(reproducao(rg), "pt")
            d["text"][dur] = dur
            d["text"][f'{tit_pt}, {org_pt}, {L["pt"]["dur"]} {dur}, {T["pt"]["perg"](c["perguntas"])}, {selo_pt}'] = \
                f'{tit_en}, {org_en}, {L["en"]["dur"]} {dur}, {T["en"]["perg"](c["perguntas"])}, {selo_en}'
            d["text"][html.escape(mp["especie"], quote=False)] = html.escape(me["especie"], quote=False)
            d["text"][html.escape(rg["processo"], quote=False)] = html.escape(rg["processo"], quote=False)
            d["text"][L["pt"]["par"](len(rg["ato"]))] = L["en"]["par"](len(rg["ato"]))
            em_txt = html.escape(ementa(c["k"], rg)[1], quote=False)
            d["text"][" ".join(em_txt.split())] = em_txt
            if mp["rodada"] != me["rodada"]:
                d["inline"][mp["rodada"]] = me["rodada"]
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    open(p, "a", encoding="utf-8").write("\n")
print("ok", len(IDX))
