"""Gera os registros do demonstrativo do CERNE 6 (50 testes da amostra e o 0012345).

uso: python3 gerar_registros.py RODADAS.json [SAIDA_DIR]

RODADAS.json sai de tools/extrair_demonstrativo.py, no repositório do CERNE
(bancos abertos só para leitura). SAIDA_DIR, por padrão, é assets/cerne/casos
deste repositório. Grava também indice.json ao lado deste script, usado por
montar_gaveta.py.
"""
import json, sys, os, re, collections, unicodedata, datetime as dt
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(__file__))
import configuracao as C

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(AQUI, "..", "..", "assets", "cerne", "casos")
S = json.load(open(SRC, encoding="utf-8"))
LB_META = json.load(open(os.path.join(AQUI, "loteb_fichas.json"), encoding="utf-8"))
PUB = C.PUBLICADOS

BR = ZoneInfo("America/Sao_Paulo")
MESES = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
def quando(iso):
    t = dt.datetime.fromisoformat(iso).astimezone(BR)
    return t.strftime("%d/%m/%Y, %H:%M"), f"{t.day} {MESES[t.month-1]} {t.year}, {t:%H:%M}"

MOTIVO = {"RESPONDIDA_NO_ATO": ("respondida no próprio ato", "answered in the ruling itself"),
          "SEM_EFEITO": ("sem efeito no resultado", "no effect on the outcome")}

PSEUDO = C.PSEUDO
def pseudo(t):
    for a, b in PSEUDO.items(): t = t.replace(a, b)
    return t

# ---------------------------------------------------------------- prévia do foróptero
VAZIAS = set("a o e de da do das dos que em no na nos nas um uma para por com sem se ao aos à às ou como mais".split())
def norm(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
def palavras(s):
    return {w for w in re.findall(r"[a-z0-9]+", norm(s)) if len(w) > 3 and w not in VAZIAS}

FIM_FRACO = set("a o e de da do das dos que em no na nos nas um uma para por com sem se ao aos à às ou como pelo pela pelos pelas seu sua seus suas".split())
def frase(paragrafo, pergunta, limite=78):
    """Trecho curto e literal do parágrafo que mais se aproxima da pergunta."""
    partes = [p.strip(" \"“”'(") for p in re.split(r"(?<=[.;:!?])\s+|,\s+(?=[a-záéíóúâêôãõç])", paragrafo)]
    partes = [p for p in partes if len(p) > 24] or [paragrafo.strip()]
    alvo = palavras(pergunta)
    def nota(p):
        n = 2 * len(palavras(p) & alvo)
        if p[:1].isdigit() or sum(c.isupper() for c in p) > .5 * sum(c.isalpha() for c in p): n -= 3
        if len(p) < 34: n -= 1
        return (n, -abs(len(p) - 62))
    melhor = max(partes, key=nota)
    if len(melhor) > limite:
        corte = melhor[:limite]
        melhor = corte[:corte.rfind(" ")] if " " in corte else corte
    pal = melhor.rstrip(" ,;:.").split(" ")
    while len(pal) > 3 and norm(pal[-1]) in FIM_FRACO: pal.pop()
    melhor = " ".join(pal).rstrip(" ,;:.(")
    for a, b in (("(", ")"), ("“", "”")):
        if melhor.count(a) > melhor.count(b): melhor = melhor[:melhor.rfind(a)].rstrip(" ,;:")
    if melhor.count("”") > melhor.count("“"): melhor = melhor[:melhor.rfind("”")].rstrip(" ,;:")
    assert melhor and melhor in paragrafo, (melhor, paragrafo[:80])
    return melhor

def previa_auto(v, ordem):
    textos = {s["locator"]: pseudo(s["text"]) for s in v["segments"]}
    qs = v["entrega"]["perguntas"]
    seq = [qs[n - 1] for n in ordem] + [q for i, q in enumerate(qs, 1) if i not in ordem]
    out, vistos = [], set()
    for q in seq:
        if q["locus"] in vistos: continue
        vistos.add(q["locus"])
        out.append((q["locus"], frase(textos[q["locus"]], q["pergunta"])))
        if len(out) == 5: break
    return out

# ---------------------------------------------------------------- registro
def registro(k, v, cfg):
    ato = [{"id": s["locator"], "texto": pseudo(s["text"])} for s in v["segments"]]
    ids = {a["id"] for a in ato}
    verbos = collections.Counter(d["verbo"] for m in v["matriz"] for d in m["decisoes"])
    formadas = sum(verbos.values())
    assert formadas == sum(len(t["candidatos"]) for t in v["trechos"]), k
    perguntas = []
    for n, q in enumerate(v["entrega"]["perguntas"], 1):
        assert q["locus"] in ids
        perguntas.append({"n": n, "paragrafo": q["locus"], "texto": q["pergunta"], "trecho": pseudo(q["trecho"]),
                          "lentes": [e["lens_or_unit_id"] for e in q.get("eixos", [])]})
    dissolvidas = []
    for z in v["entrega"].get("dissolvidas") or []:
        mp, me = MOTIVO[z["motivo"]]
        dissolvidas.append({"paragrafo": z["locus"], "lente": z["nome"], "lente_en": C.LENTE_EN[z["nome"]],
                            "motivo": mp, "motivo_en": me, "razao": z["razao"]})
    rp, re_ = quando(v["inicio"])
    for p, t in cfg["previa"]:
        assert p in ids, (k, p)
    pe = cfg["pergunta_embargos"]
    assert pe is None or 1 <= pe <= len(perguntas), (k, pe)
    selo_pt, selo_en = C.SELO[cfg["selo"]] if cfg["selo"] else ("", "")
    pt = dict(cfg["pt"]); en = dict(cfg["en"])
    for d_, r_, s_ in ((pt, rp, selo_pt), (en, re_, selo_en)):
        d_.setdefault("outras", ""); d_.setdefault("nota", ""); d_.setdefault("data_embargos", "")
        d_["rodada"], d_["selo"], d_["visibilidade"] = r_, s_, ""
    return {
        "id": cfg["slug"], "versao": "CERNE 6.0.0.dev1", "episodio": v["episode_id"],
        "processo": cfg["processo"], "hash": "sha256 " + v["hash"].split(":")[-1],
        "ato": ato,
        "contagens": {"formadas": formadas, "mantidas": verbos.get("MANTEM", 0), "unidas": verbos.get("UNE", 0),
                      "dissolvidas": verbos.get("DISSOLVE", 0), "perguntas": len(perguntas)},
        "portal": cfg["portal"], "perguntas": perguntas, "dissolvidas": dissolvidas,
        "previa": [{"par": "§ " + p[1:], "texto": t} for p, t in cfg["previa"]],
        "conferencia": cfg["tipo"], "trecho_embargos": cfg["trecho"], "pergunta_embargos": pe,
        "pt": pt, "en": en,
    }

def n_lentes_pt(n): return C.NUM_PT.get(n, str(n))
def n_lentes_en(n): return C.NUM_EN.get(n, str(n))

CFG = {}  # k -> (cfg, origem)
# publicados (R01, R04, R09, V13, V14, 0012345)
for k, p in PUB.items():
    cfg = dict(slug=p["slug"], processo=p["processo"], portal=p["portal"], tipo=p["tipo"],
               trecho=p["trecho_embargos"], pergunta_embargos=p["pergunta_embargos"], previa=p["previa"],
               selo="c" if p["tipo"] else "", pt={x: y for x, y in p["pt"].items()}, en={x: y for x, y in p["en"].items()})
    if k in ("V13", "V14"):
        cfg["trecho"] = C.V_RISCO[k]
    CFG[k] = (cfg, "STF" if k.startswith("R") else ("V" if k.startswith("V") else "J"))

# fictícios
SLUG_F = dict(F01="ficticio-vinculo-28-meses", F02="ficticio-remuneracao-base-calculo", F03="ficticio-dobro-recurso-fornecedora",
    F04="ficticio-preliminar-pericia", F05="ficticio-credito-midia-paga", F06="ficticio-protecoes-sem-rol",
    F07="ficticio-execucao-afastada-mantida", F08="ficticio-imoveis-sem-fraude", F09="ficticio-torre-servico-restrito",
    F10="ficticio-multa-40-em-20", F11="ficticio-aviso-previo-fora-recurso", F12="ficticio-prescricao-seis-anos",
    F13="ficticio-dano-moral-afastado", F14="ficticio-advertencias-poder-disciplinar", F15="ficticio-honorarios-sem-advogado",
    F16="ficticio-grupo-economico-124", F17="ficticio-cessao-gratuita", F18="ficticio-reducao-20-desprovido")
for k, (base, vicio, ponto, alc, tpt, ten) in C.F.items():
    v = S[k]; qs = v["entrega"]["perguntas"]
    area_pt, area_en = C.AREA[base]
    pt = dict(titulo=tpt, especie="Caso fictício · " + area_pt, linha=C.LINHA_F[0])
    en = dict(titulo=ten, especie="Fictitious case · " + area_en, linha=C.LINHA_F[1])
    if alc:
        n = alc[0]; L = qs[n - 1]["numero_eixos"]
        uniu_pt = f", em que a matriz uniu {n_lentes_pt(L)} lentes," if L > 1 else ""
        uniu_en = f", where the matrix joined {n_lentes_en(L)} lenses," if L > 1 else ""
        tam_pt = (f"; a pergunta {alc[1]} chega ao mesmo ponto por outro trecho" if len(alc) > 1 else "")
        tam_en = (f"; question {alc[1]} reaches the same point from another passage" if len(alc) > 1 else "")
        pt["conferencia"] = f"Vício plantado: {vicio[0].lower() + vicio[1:]}. A pergunta {n}{uniu_pt} incide sobre ele{tam_pt}."
        en["conferencia"] = f"Planted flaw: {C.VICIO_EN[vicio]}. Question {n}{uniu_en} addresses it{tam_en}."
        resto = len(qs) - len(alc)
        if resto == 1:
            pt["outras"] = "A outra pergunta trata de outro ponto do voto."
            en["outras"] = "The other question deals with another point in the opinion."
        elif resto > 1:
            pt["outras"] = f"As outras {resto} perguntas tratam de outros pontos do voto."
            en["outras"] = f"The other {resto} questions deal with other points in the opinion."
        selo = "c"
    else:
        pt["conferencia"], en["conferencia"] = C.F18_TXT["conferencia"]
        pt["nota"], en["nota"] = C.F18_TXT["nota"]
        selo = "n"
    slug = SLUG_F[k]
    CFG[k] = (dict(slug=slug, processo="CERNE-" + k, portal=None, tipo="gabarito", trecho=ponto,
                   pergunta_embargos=alc[0] if alc else None, previa=previa_auto(v, alc), selo=selo, pt=pt, en=en), "F")

# votos sintéticos novos
for k, c in C.V.items():
    v = S[k]
    area_pt, area_en = C.AREA[c["area"]]
    pt = dict(c["pt"], especie="Voto sintético · " + area_pt, linha=C.LINHA_V[0])
    en = dict(c["en"], especie="Synthetic opinion · " + area_en, linha=C.LINHA_V[1])
    hits = [c["pe"]]
    CFG[k] = (dict(slug=c["slug"], processo=c["processo"], portal=None, tipo="gabarito", trecho=C.V_RISCO[k],
                   pergunta_embargos=c["pe"], previa=previa_auto(S[k], hits), selo="c", pt=pt, en=en), "V")

# STF novos
for k, c in C.R.items():
    pt = dict(c["pt"]); en = dict(c["en"])
    if c.get("regua"):
        pt["nota"], en["nota"] = C.NOTA_REGUA
    hits = [c["pe"]] if c["pe"] else []
    CFG[k] = (dict(slug=c["slug"], processo=c["processo"], portal=C.STF, tipo="embargos", trecho=c["trecho"],
                   pergunta_embargos=c["pe"], previa=previa_auto(S[k], hits), selo=c["selo"], pt=pt, en=en), "STF")

# Lote B
for k, c in C.LB.items():
    m = LB_META[k]
    pt = dict(titulo=m["pt"]["titulo"], especie=m["pt"]["especie"], linha=m["pt"]["linha"], data_embargos=m["pt"]["data"], **c["pt"])
    en = dict(titulo=m["en"]["titulo"], especie=m["en"]["especie"], linha=m["en"]["linha"], data_embargos=m["en"]["data"], **c["en"])
    hits = [c["pe"]] if c["pe"] else []
    CFG[k] = (dict(slug=c["slug"], processo=m["processo"], portal=c["portal"], tipo="embargos", trecho=m["trecho"],
                   pergunta_embargos=c["pe"], previa=previa_auto(S[k], hits), selo=c["selo"], pt=pt, en=en),
              "STJ" if k.startswith("S") else "TJPR")

# ---------------------------------------------------------------- gravação e índice
ORDEM = ([f"R{i:02d}" for i in range(1, 11)] + ["S01", "S02", "S03", "S05", "S06"] +
         ["P01", "P02", "P03", "P07", "P08", "P11", "P12"] + [f"F{i:02d}" for i in range(1, 19)] +
         [f"V{i:02d}" for i in range(1, 9)] + ["V13", "V14", "0012345"])
assert len(ORDEM) == 51 and set(ORDEM) == set(CFG), set(CFG) ^ set(ORDEM)
os.makedirs(OUT, exist_ok=True)
indice, slugs = [], set()
for k in ORDEM:
    cfg, origem = CFG[k]
    r = registro(k, S[k], cfg)
    assert r["id"] not in slugs, r["id"]; slugs.add(r["id"])
    json.dump(r, open(os.path.join(OUT, r["id"] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    indice.append({"k": k, "slug": r["id"], "origem": origem, "selo": cfg["selo"],
                   "titulo": [r["pt"]["titulo"], r["en"]["titulo"]], "perguntas": len(r["perguntas"]),
                   "dissolvidas": len(r["dissolvidas"]), "processo": r["processo"]})
    print(k, r["id"], r["contagens"], cfg["selo"], len(r["ato"]), [p["texto"] for p in r["previa"]][:2])
json.dump(indice, open(os.path.join(AQUI, "indice.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
