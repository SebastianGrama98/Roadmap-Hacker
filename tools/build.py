"""Build dell'Accademia: genera i dati JSON, l'indice di ricerca e il service worker,
e controlla che contenuti, collegamenti e tempi siano coerenti.

Uso (dalla cartella del progetto):  python tools/build.py
Esce con codice 1 se trova errori.
"""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import sys
import unicodedata
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

import curriculum as C  # noqa: E402
import resources as R  # noqa: E402
import projects as PJ  # noqa: E402
import glossary as GL  # noqa: E402
import quizzes as QZ  # noqa: E402
import flashcards as FC  # noqa: E402
import schedule_src as S  # noqa: E402

VERSION = "1.0.0"
errors: list[str] = []
warnings: list[str] = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


# ------------------------------------------------------------------ utilità
def slugify(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = re.sub(r"[̀-ͯ]", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:64]
    return s or "sezione"


def d(iso: str) -> date:
    return date.fromisoformat(iso)


def chunk(total: int, max_size: int) -> list[int]:
    if total <= 0:
        return []
    n = math.ceil(total / max_size)
    base = total // n
    sizes = [base] * n
    for i in range(total - base * n):
        sizes[i] += 1
    # arrotonda a multipli di 5 minuti
    sizes = [max(5, int(round(x / 5.0) * 5)) for x in sizes]
    return sizes


# ------------------------------------------------------------------ lezioni
FENCE_OPEN = re.compile(r"^```\s*([\w+-]*)\s*$")
FENCE_CLOSE = re.compile(r"^```\s*$")
CONTAINER = re.compile(r"^:::\s*([a-zA-Z]+)\s*(.*)$")
HEADING = re.compile(r"^(#{1,4})\s+(.*)$")
FINE = re.compile(r"^:::\s*fine\s*$", re.I)


def parse_front_matter(text: str, path: Path):
    if not text.startswith("---"):
        err(f"{path}: manca il front matter")
        return {}, text
    end = text.index("\n---", 3)
    meta = {}
    for line in text[3:end].strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    body = text[text.index("\n", end + 1) + 1:]
    return meta, body


def plain(md: str) -> str:
    s = re.sub(r"`([^`]+)`", r"\1", md)
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    s = re.sub(r"[*#>|]", " ", s)
    s = re.sub(r"^:::.*$", " ", s, flags=re.M)
    return re.sub(r"\s+", " ", s).strip()


def analyse_lesson(body: str):
    """Titoli (con gli stessi id del lettore JS), sezioni per la ricerca, parole, verifiche e link interni."""
    used = set()
    headings, sections = [], []
    lines = body.split("\n")
    in_code = False
    depth = 0
    cur = {"at": None, "section": None, "lines": []}
    words = 0
    code_lines = 0
    quizzes, links, exercises = [], [], []
    for line in lines:
        if in_code:
            if FENCE_CLOSE.match(line):
                in_code = False
            else:
                code_lines += 1
                cur["lines"].append(line)
            continue
        if FENCE_OPEN.match(line):
            in_code = True
            continue
        if re.match(r"^:::\s*$", line):
            depth = max(0, depth - 1)
            continue
        m = CONTAINER.match(line)
        if m:
            t = m.group(1).lower()
            if t == "quiz":
                quizzes.append(m.group(2).strip())
            elif t == "fine":
                depth = max(0, depth - 1)
            elif t in ("suggerimento", "soluzione"):
                pass
            else:
                depth += 1
                if t == "esercizio":
                    exercises.append(m.group(2).split("|")[0].strip())
            continue
        m = HEADING.match(line)
        if m:
            text = m.group(2).strip()
            base = slugify(text)
            hid, n = base, 2
            while hid in used:
                hid = f"{base}-{n}"
                n += 1
            used.add(hid)
            lvl = len(m.group(1))
            if depth == 0 and lvl in (2, 3):
                headings.append({"id": hid, "text": text, "level": lvl})
                if cur["lines"]:
                    sections.append(cur)
                cur = {"at": hid, "section": text, "lines": []}
            continue
        links += re.findall(r"\]\((#/[^)\s]+)\)", line)
        words += len(re.findall(r"\w+", line))
        cur["lines"].append(line)
    if cur["lines"]:
        sections.append(cur)
    return headings, sections, words, code_lines, quizzes, links, exercises


def load_lessons():
    lessons = []
    for path in sorted((ROOT / "lessons").rglob("*.md")):
        meta, body = parse_front_matter(path.read_text(encoding="utf-8"), path)
        headings, sections, words, code_lines, quizzes, links, exercises = analyse_lesson(body)
        rel = path.relative_to(ROOT).as_posix()
        lessons.append(dict(
            id=meta.get("id"), title=meta.get("title"), category=meta.get("category"),
            topics=[t.strip() for t in meta.get("topics", "").split(",") if t.strip()],
            level=int(meta.get("level", 1)), minutes=int(meta.get("minutes", 150)),
            order=int(meta.get("order", 99)),
            objectives=[o.strip() for o in meta.get("objectives", "").split("|") if o.strip()],
            readMinutes=max(5, round(words / 170 + code_lines / 12)), words=words, file=rel,
            headings=headings, _sections=sections, _quizzes=quizzes, _links=links, _exercises=exercises,
        ))
    lessons.sort(key=lambda x: x["order"])
    return lessons


# ------------------------------------------------------------------ calendario
def build_weekends():
    start, end = d(C.START), d(C.END)
    weekends = []
    sat = start
    i = 1
    rec = set(S.RECOVERY_WEEKS)
    k = S.RECOVERY_WEEKS[-1]
    while True:
        k += S.RECOVERY_EVERY
        rec.add(k)
        if k > 400:
            break
    while sat <= end:
        iso = sat.isoformat()
        ph = next(p["id"] for p in C.PHASES if iso >= p["start"] and (p["end"] is None or iso <= p["end"]))
        mmdd = iso[5:]
        summer = S.SUMMER[0] <= mmdd <= S.SUMMER[1] and ph != "f5"
        weekends.append(dict(i=i, sat=iso, phase=ph, kind="recovery" if i in rec else "study", summer=summer, maturita=iso >= S.MATURITA_FROM))
        sat += timedelta(days=7)
        i += 1
    return weekends


CAP = dict(sat=150, sun=60, eve=120, matSat=90, matSun=0)


def pack(weekends, satq, sunq):
    """Stesso algoritmo del calendario nell'app (js/schedule.js), senza attività completate."""
    placed = {}
    si = ui = 0
    for w, wk in enumerate(weekends):
        if wk["kind"] != "study":
            continue
        cap_sat = CAP["matSat"] if wk["maturita"] else CAP["sat"]
        cap_sun = CAP["matSun"] if wk["maturita"] else CAP["sun"]

        def fill(q, idx, cap):
            used = 0
            first = True
            while idx < len(q):
                it = q[idx]
                if used + it["min"] > cap:
                    if first and cap > 0 and it["min"] > cap:
                        placed[it["key"]] = w
                        idx += 1
                    break
                placed[it["key"]] = w
                used += it["min"]
                idx += 1
                first = False
            return idx

        if wk["summer"] and not wk["maturita"]:
            si = fill(satq, si, CAP["eve"])
        si = fill(satq, si, cap_sat)
        ui = fill(sunq, ui, cap_sun)
    return placed


# ------------------------------------------------------------------ principale
def main():
    lessons = load_lessons()
    lesson_by_id = {l["id"]: l for l in lessons}
    topics = C.TOPICS
    topic_by_id = {}
    for t in topics:
        if t["id"] in topic_by_id:
            err(f"Argomento duplicato: {t['id']}")
        topic_by_id[t["id"]] = t
    phase_ids = [p["id"] for p in C.PHASES]
    cat_ids = [c["id"] for c in C.CATEGORIES]
    res_by_id = {r["id"]: r for r in R.RESOURCES}
    if len(res_by_id) != len(R.RESOURCES):
        err("Risorse con id duplicato")
    track_ids = [t["id"] for t in C.TRACKS]

    # --- lezioni: controlli
    seen = set()
    for l in lessons:
        if not l["id"] or l["id"] in seen:
            err(f"Lezione senza id o duplicata: {l['file']}")
        seen.add(l["id"])
        if l["category"] not in cat_ids:
            err(f"{l['id']}: categoria sconosciuta {l['category']}")
        for t in l["topics"]:
            if t not in topic_by_id:
                err(f"{l['id']}: argomento sconosciuto {t}")
        if l["words"] < 600 and l["id"] != "l00":
            err(f"{l['id']}: lezione troppo corta ({l['words']} parole)")
        exs = l["_exercises"]
        if len(exs) != len(set(exs)):
            err(f"{l['id']}: esercizi con id duplicato")

    # --- argomenti: lezioni, ore, verifiche, risorse
    cat_res = {c: [r["id"] for r in R.RESOURCES if c in r["cats"]][:3] for c in cat_ids}
    for t in topics:
        t["cat"] = t["id"][0]
        if t["cat"] not in cat_ids:
            err(f"{t['id']}: categoria non valida")
        if t["phase"] not in phase_ids:
            err(f"{t['id']}: fase non valida {t['phase']}")
        if t["track"] and t["track"] not in track_ids:
            err(f"{t['id']}: percorso non valido")
        if t["track"] and t["phase"] != "f5":
            err(f"{t['id']}: un percorso specialistico è ammesso solo in Fase 5")
        if t["phase"] == "f5" and not t["track"] and t["id"] not in C.STUDY_ORDER["f5_start"] + C.STUDY_ORDER["f5_end"]:
            err(f"{t['id']}: argomento di Fase 5 senza percorso")
        t["lessons"] = [l["id"] for l in lessons if t["id"] in l["topics"]]
        ideal = t.pop("ideal")
        mn = t.pop("min") or max(0.25, round(ideal * 0.6 * 4) / 4)
        t["hours"] = {"ideal": ideal, "min": mn}
        if not t["check"]:
            t["check"] = "Spiegalo a voce in due minuti senza appunti, poi risolvi un esercizio pratico collegato senza guardare la soluzione."
        for r in t["resources"]:
            if r not in res_by_id:
                err(f"{t['id']}: risorsa sconosciuta {r}")
        if not t["resources"]:
            t["resources"] = cat_res[t["cat"]]
        if t["skipQuiz"] and t["skipQuiz"] not in {q["id"] for q in QZ.QUIZZES}:
            err(f"{t['id']}: verifica di salto inesistente")
        for p in t["prereq"]:
            if p not in topic_by_id:
                err(f"{t['id']}: prerequisito inesistente {p}")
            elif phase_ids.index(topic_by_id[p]["phase"]) > phase_ids.index(t["phase"]):
                err(f"{t['id']}: il prerequisito {p} è in una fase successiva")

    # --- quiz
    quiz_ids = set()
    for q in QZ.QUIZZES:
        if q["id"] in quiz_ids:
            err(f"Verifica duplicata: {q['id']}")
        quiz_ids.add(q["id"])
        if q.get("lesson") and q["lesson"] not in lesson_by_id:
            err(f"{q['id']}: lezione inesistente")
        if q.get("lesson") and not q.get("topics"):
            q["topics"] = lesson_by_id[q["lesson"]]["topics"]
        for t in q.get("topics", []) + q.get("consolidateOnPass", []):
            if t not in topic_by_id:
                err(f"{q['id']}: argomento inesistente {t}")
        if len(q["questions"]) < 3:
            err(f"{q['id']}: troppo poche domande")
        for i, qq in enumerate(q["questions"]):
            typ = qq["type"]
            if not qq.get("explanation") and typ != "open":
                err(f"{q['id']}#{i + 1}: manca la spiegazione")
            if typ == "mc" and not (0 <= qq["answer"] < len(qq["options"])):
                err(f"{q['id']}#{i + 1}: risposta fuori intervallo")
            if typ == "multi" and any(a >= len(qq["options"]) for a in qq["answer"]):
                err(f"{q['id']}#{i + 1}: risposta fuori intervallo")
            if typ == "text" and not qq.get("answers"):
                err(f"{q['id']}#{i + 1}: mancano le risposte accettate")
            if typ == "order" and len(qq["items"]) < 3:
                err(f"{q['id']}#{i + 1}: ordine con meno di 3 elementi")
            if typ == "open" and not qq.get("model"):
                err(f"{q['id']}#{i + 1}: manca la risposta modello")
    for l in lessons:
        for qid in l["_quizzes"]:
            if qid not in quiz_ids:
                err(f"{l['id']}: verifica incorporata inesistente {qid}")
        if l["id"] != "l00" and not any(q.get("lesson") == l["id"] and q["kind"] == "lezione" for q in QZ.QUIZZES):
            err(f"{l['id']}: manca la verifica della lezione")

    # --- schede di ripasso
    card_ids = set()
    for lid, cards in FC.FLASHCARDS.items():
        if lid not in lesson_by_id:
            err(f"Schede per lezione inesistente: {lid}")
        for c in cards:
            if c["id"] in card_ids:
                err(f"Scheda duplicata {c['id']}")
            card_ids.add(c["id"])

    # --- progetti e glossario
    for p in PJ.PROJECTS:
        for t in p["topics"]:
            if t not in topic_by_id:
                err(f"{p['id']}: argomento inesistente {t}")
        if p["phase"] not in phase_ids:
            err(f"{p['id']}: fase non valida")
    project_by_id = {p["id"]: p for p in PJ.PROJECTS}
    for g in GL.GLOSSARY:
        if g["lesson"] and g["lesson"] not in lesson_by_id:
            err(f"Glossario {g['id']}: lezione inesistente {g['lesson']}")
        if g["topic"] and g["topic"] not in topic_by_id:
            err(f"Glossario {g['id']}: argomento inesistente {g['topic']}")

    # --- link interni nelle lezioni
    valid_prefix = {"lesson": lesson_by_id, "topic": topic_by_id, "quiz": {q["id"]: 1 for q in QZ.QUIZZES}, "project": project_by_id}
    simple_routes = {"", "roadmap", "calendar", "review", "quiz", "notes", "bookmarks", "projects", "glossary", "resources", "stats", "settings", "guide", "search"}
    for l in lessons:
        for link in l["_links"]:
            path = link[2:].split("?")[0]
            parts = [p for p in path.split("/") if p]
            if not parts:
                continue
            if parts[0] in valid_prefix and len(parts) > 1:
                if parts[1] not in valid_prefix[parts[0]]:
                    err(f"{l['id']}: link interno rotto {link}")
            elif parts[0] not in simple_routes:
                err(f"{l['id']}: link interno sconosciuto {link}")

    # ------------------------------------------------------------ code del calendario
    covered = {t for l in lessons for t in l["topics"]}
    weekends = build_weekends()
    sat_items, sun_items = [], []

    def item(key, typ, title, minutes, phase, ref=None, at=None, detail=None, url=None):
        it = dict(key=key, type=typ, title=title, min=minutes, phase=phase)
        if ref:
            it["ref"] = ref
        if at:
            it["at"] = at
        if detail:
            it["detail"] = detail
        if url:
            it["url"] = url
        return it

    for w in S.DETAILED:
        wk = weekends[w["week"] - 1]
        if wk["kind"] != "study":
            err(f"Il weekend dettagliato {w['week']} cade in un weekend di recupero")
        l = lesson_by_id.get(w["lesson"])
        if not l:
            err(f"Weekend {w['week']}: lezione {w['lesson']} inesistente")
            continue
        ph = wk["phase"]
        sat_items.append(item(f"w{w['week']:02d}-lez", "lesson", w["lesson_title"], 60, ph, f"lesson:{l['id']}", detail="Leggi la lezione e fai gli esercizi guidati."))
        if w["lab_at"] not in {h["id"] for h in l["headings"]}:
            err(f"{l['id']}: ancora del laboratorio inesistente {w['lab_at']}")
        sat_items.append(item(f"w{w['week']:02d}-lab", "lab", w["lab_title"], 90, ph, f"lesson:{l['id']}", at=w["lab_at"], detail="Esercizi autonomi e laboratorio pratico."))
        s = w["sun"]
        if s["ref"].startswith("lesson:") and s.get("at") not in {h["id"] for h in lesson_by_id[s["ref"][7:]]["headings"]}:
            err(f"Weekend {w['week']}: ancora domenicale inesistente {s.get('at')}")
        if s["ref"].startswith("quiz:") and s["ref"][5:] not in quiz_ids:
            err(f"Weekend {w['week']}: verifica inesistente {s['ref']}")
        sun_items.append(item(f"w{w['week']:02d}-dom", s["type"], s["title"], 60, ph, s["ref"], s.get("at"), s.get("detail")))

    def topic_items(tid, phase, prefix=""):
        if tid.startswith("VERIFY-"):
            ph = tid.split("-")[1]
            v = C.VERIFY[ph]
            return [item(f"verify-{ph}", v["type"], v["title"], 60, phase, v.get("ref"), None, v["detail"], v.get("url"))]
        if tid.startswith("L:"):
            # una lezione interna al posto dei suoi argomenti: lezione (60 min) + esercizi e laboratorio
            l = lesson_by_id.get(tid[2:])
            if not l:
                err(f"Ordine di studio: lezione inesistente {tid}")
                return []
            for x in l["topics"]:
                if topic_by_id[x]["phase"] != phase:
                    err(f"{l['id']}: l'argomento {x} è in {topic_by_id[x]['phase']}, la lezione è pianificata in {phase}")
            total = max(60, int(round(sum(topic_by_id[x]["hours"]["ideal"] for x in l["topics"]) * 60)))
            heads = {h["id"] for h in l["headings"]}
            for a in ("laboratorio", "esercizi-autonomi"):
                if a not in heads:
                    err(f"{l['id']}: manca la sezione {a}")
            out = [item(f"L-{l['id']}-lez", "lesson", f"Lezione {l['order']} · {l['title']}", 60, phase, f"lesson:{l['id']}",
                        detail="Leggi la lezione e fai gli esercizi guidati.")]
            rest = chunk(total - 60, 90) if total > 60 else []
            for k, m in enumerate(rest):
                at = "laboratorio" if k == len(rest) - 1 else "esercizi-autonomi"
                ttl = "Laboratorio" if at == "laboratorio" else "Esercizi autonomi"
                out.append(item(f"L-{l['id']}-lab{k + 1}", "lab", f"{ttl} · Lezione {l['order']}", m, phase, f"lesson:{l['id']}", at=at,
                                detail="Esercizi autonomi e laboratorio pratico."))
            return out
        t = topic_by_id.get(tid)
        if not t:
            err(f"Ordine di studio: argomento inesistente {tid}")
            return []
        if tid in covered:
            err(f"Ordine di studio: {tid} è già coperto da una lezione")
            return []
        if t["phase"] != phase:
            err(f"Ordine di studio: {tid} è in {t['phase']}, non in {phase}")
        sizes = chunk(int(round(t["hours"]["ideal"] * 60)), 75)
        out = []
        for k, m in enumerate(sizes):
            title = f"Studia: {t['name']}" + (f" (parte {k + 1} di {len(sizes)})" if len(sizes) > 1 else "")
            out.append(item(f"t-{tid}-{k + 1}", "topic", title, m, phase, f"topic:{tid}", detail=t["objective"]))
        return out

    def practice_items(pid, phase):
        if pid in project_by_id:
            p = project_by_id[pid]
            sizes = [60] * int(round(p["hours"]))
            return [item(f"p-{pid}-{k + 1}", "project", f"Progetto {pid} · {p['title']}" + (f" ({k + 1} di {len(sizes)})" if len(sizes) > 1 else ""), m, phase, f"project:{pid}", detail=p["objective"]) for k, m in enumerate(sizes)]
        if pid in C.PRACTICE:
            p = C.PRACTICE[pid]
            sizes = [60] * int(round(p["hours"]))
            return [item(f"{pid}-{k + 1}", "practice", p["title"] + (f" ({k + 1} di {len(sizes)})" if len(sizes) > 1 else ""), m, phase, p["ref"], p.get("at"), detail=p["detail"]) for k, m in enumerate(sizes)]
        err(f"Pratica inesistente: {pid}")
        return []

    for ph in ["f1", "f2", "f3", "f4"]:
        for tid in C.STUDY_ORDER[ph]:
            sat_items += topic_items(tid, ph)
        for pid in C.PRACTICE_ORDER[ph]:
            sun_items += practice_items(pid, ph)
    f5 = dict(satStart=[], satEnd=[], sunStart=[], sunEnd=[])
    for tid in C.STUDY_ORDER["f5_start"]:
        f5["satStart"] += topic_items(tid, "f5")
    for tid in C.STUDY_ORDER["f5_end"]:
        f5["satEnd"] += topic_items(tid, "f5")
    tracks = {}
    for tr in track_ids:
        tracks[tr] = dict(sat=[x for tid in C.STUDY_ORDER["tracks"][tr] for x in topic_items(tid, "f5")],
                          sun=[x for pid in C.PRACTICE_ORDER["tracks"][tr] for x in practice_items(pid, "f5")])
        for tid in C.STUDY_ORDER["tracks"][tr]:
            if topic_by_id[tid]["track"] != tr:
                err(f"{tid} è nel percorso {tr} ma è assegnato a {topic_by_id[tid]['track']}")
    decision = item("decision-track", "decision", "Scegli la specializzazione della Fase 5", 60, "f5", None, None,
                    "Rileggi appunti e risultati dei 4 moduli esplorativi e scegli nella Roadmap: il calendario fino a giugno 2029 si completa da solo.",
                    "#/roadmap?tab=fasi&phase=f5")

    # ogni argomento non coperto da lezioni deve comparire una volta sola nelle code
    queued = [k for k in [x["key"] for x in sat_items + f5["satStart"] + f5["satEnd"]] + [x["key"] for t in tracks.values() for x in t["sat"]]]
    if len(queued) != len(set(queued)):
        err("Chiavi duplicate nelle code del sabato")
    in_queue = {x["ref"][6:] for x in sat_items + f5["satStart"] + f5["satEnd"] + [x for t in tracks.values() for x in t["sat"]] if x.get("ref", "").startswith("topic:")}
    for t in topics:
        if t["phase"] == "f6":
            continue
        if t["id"] not in covered and t["id"] not in in_queue:
            err(f"Argomento {t['id']} ({t['phase']}) non pianificato né coperto da lezioni")

    # prerequisiti nell'ordine giusto
    position = {}
    for idx, it in enumerate(sat_items):
        ref = it.get("ref", "")
        if ref.startswith("topic:"):
            position.setdefault(ref[6:], idx)
        if ref.startswith("lesson:"):
            for tid in lesson_by_id[ref[7:]]["topics"]:
                position.setdefault(tid, idx)
    base = len(sat_items)
    for k, it in enumerate(f5["satStart"]):
        position.setdefault(it["ref"][6:], base + k)
    for tr, tq in tracks.items():
        pos_tr = dict(position)
        for k, it in enumerate(tq["sat"] + f5["satEnd"]):
            pos_tr.setdefault(it["ref"][6:] if it.get("ref", "").startswith("topic:") else it["key"], base + 100 + k)
        for tid in C.STUDY_ORDER["tracks"][tr]:
            for p in topic_by_id[tid]["prereq"]:
                if p in pos_tr and pos_tr[p] > pos_tr[tid]:
                    err(f"Percorso {tr}: {tid} viene prima del suo prerequisito {p}")
                if p not in pos_tr and topic_by_id[p]["phase"] != "f6":
                    err(f"Percorso {tr}: prerequisito {p} di {tid} non studiato")
    for t in topics:
        if t["id"] not in position:
            continue
        for p in t["prereq"]:
            if p in position and position[p] > position[t["id"]]:
                err(f"{t['id']} è pianificato prima del suo prerequisito {p}")

    # ------------------------------------------------------------ bilancio ore e simulazione
    def simulate(track):
        sq = sat_items + f5["satStart"] + (tracks[track]["sat"] + f5["satEnd"] if track else [decision])
        uq = sun_items + f5["sunStart"] + (tracks[track]["sun"] + f5["sunEnd"] if track else [])
        return pack(weekends, sq, uq), sq, uq

    budget_phases = []
    for ph in [p["id"] for p in C.PHASES if p["id"] != "f6"]:
        wks = [w for w in weekends if w["phase"] == ph]
        study = [w for w in wks if w["kind"] == "study"]
        sat_cap = sum(CAP["matSat"] if w["maturita"] else CAP["sat"] for w in study)
        eve_cap = sum(CAP["eve"] for w in study if w["summer"] and not w["maturita"])
        sun_cap = sum(CAP["matSun"] if w["maturita"] else CAP["sun"] for w in study)
        if ph == "f5":
            common = f5["satStart"] + f5["satEnd"]
            heavy = max(track_ids, key=lambda tr: sum(x["min"] for x in tracks[tr]["sat"]))
            sat_plan = sum(x["min"] for x in common + tracks[heavy]["sat"])
            sun_plan = max(sum(x["min"] for x in tracks[tr]["sun"]) for tr in track_ids)
            ph_topics = [t for t in topics if t["phase"] == ph and (not t["track"] or t["track"] == heavy)]
        else:
            sat_plan = sum(x["min"] for x in sat_items if x["phase"] == ph)
            sun_plan = sum(x["min"] for x in sun_items if x["phase"] == ph)
            ph_topics = [t for t in topics if t["phase"] == ph]
        min_plan = sum(int(t["hours"]["min"] * 60) for t in ph_topics if t["id"] not in covered) + sum(x["min"] for x in sat_items if x["phase"] == ph and x["type"] in ("lesson", "lab"))
        usage = (sat_plan + sun_plan) / max(1, sat_cap + eve_cap + sun_cap)
        # f0 è fatta solo di weekend dettagliati, dimensionati a mano; il margine è il weekend di recupero W4
        if usage > float(os.environ.get("ACC_MAXLOAD", "0.92")) and ph != "f0":
            err(f"{ph}: carico al {usage:.0%} della capacità (massimo 92%)")
        budget_phases.append(dict(id=ph, studyWeekends=len(study), recoveryWeekends=len(wks) - len(study), satCapMin=sat_cap, eveCapMin=eve_cap,
                                  sunCapMin=sun_cap, satPlanMin=sat_plan, sunPlanMin=sun_plan, minPlanMin=min_plan))
    budget_tracks = {tr: dict(satPlanMin=sum(x["min"] for x in tracks[tr]["sat"]), sunPlanMin=sum(x["min"] for x in tracks[tr]["sun"])) for tr in track_ids}

    # nessuna fase deve "sforare" nella successiva nel piano originale
    for tr in [None] + track_ids:
        placed, sq, uq = simulate(tr)
        for it in sq + uq:
            if it["key"] not in placed:
                err(f"[{tr or 'nessun percorso'}] attività non pianificabile entro giugno 2029: {it['key']}")
                continue
            wk = weekends[placed[it["key"]]]
            if phase_ids.index(wk["phase"]) > phase_ids.index(it["phase"]):
                warn(f"[{tr or 'nessun percorso'}] {it['key']} ({it['phase']}) finisce in {wk['phase']} ({wk['sat']})")
    study_w = [w for w in weekends if w["kind"] == "study"]
    available = sum((CAP["matSat"] + 30 + 30) if w["maturita"] else (CAP["sat"] + 30 + CAP["sun"] + 60) for w in study_w) + sum(CAP["eve"] for w in study_w if w["summer"] and not w["maturita"])
    planned = sum(b["satPlanMin"] + b["sunPlanMin"] for b in budget_phases)
    budget = dict(phases=budget_phases, tracks=budget_tracks,
                  totals=dict(availableMin=available, plannedMin=planned, studyWeekends=len(study_w), recoveryWeekends=len(weekends) - len(study_w)))

    # ------------------------------------------------------------ indice di ricerca
    search = []
    for l in lessons:
        for s in l["_sections"]:
            txt = plain("\n".join(s["lines"]))
            if txt:
                search.append(dict(id=l["id"], title=l["title"], at=s["at"], section=s["section"], text=txt[:1800]))

    # ------------------------------------------------------------ scrittura
    out = ROOT / "data"
    out.mkdir(exist_ok=True)
    (ROOT / ".nojekyll").touch()  # GitHub Pages: servi i file così come sono (niente Jekyll sulle lezioni .md)
    pub_lessons = []
    for i, l in enumerate(lessons):
        pub_lessons.append({k: v for k, v in l.items() if not k.startswith("_")})
    built = datetime.now().strftime("%Y-%m-%d")
    curriculum = dict(meta=dict(version=VERSION, built=built, start=C.START, end=C.END), phases=C.PHASES, categories=C.CATEGORIES,
                      tracks=C.TRACKS, topics=topics, budget=budget)
    schedule = dict(weekends=weekends, queues=dict(sat=sat_items, sun=sun_items), f5=f5, tracks=tracks, decision=decision, caps=CAP)

    files = {
        "curriculum.json": curriculum, "lessons.json": pub_lessons, "quizzes.json": QZ.QUIZZES, "flashcards.json": FC.FLASHCARDS,
        "glossary.json": GL.GLOSSARY, "resources.json": R.RESOURCES, "projects.json": PJ.PROJECTS, "schedule.json": schedule,
        "search-index.json": search,
    }
    if errors:
        print("\nERRORI:")
        for e in errors:
            print("  -", e)
        print(f"\n{len(errors)} errori. Nessun file scritto.")
        sys.exit(1)
    for name, data in files.items():
        (out / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # ------------------------------------------------------------ service worker
    pre = ["./", "./index.html", "./manifest.json"]
    for folder in ["css", "js", "data", "lessons", "assets"]:
        for p in sorted((ROOT / folder).rglob("*")):
            if p.is_file():
                pre.append("./" + p.relative_to(ROOT).as_posix())
    tpl = (ROOT / "tools" / "sw-template.js").read_text(encoding="utf-8")
    h = hashlib.sha256(tpl.encode("utf-8"))  # cambia versione anche quando cambia solo il service worker
    for p in pre[1:]:
        h.update((ROOT / p[2:]).read_bytes())
    version = f"{VERSION}-{h.hexdigest()[:10]}"
    sw = tpl.replace("'__VERSION__'", json.dumps(version)).replace("__PRECACHE__", json.dumps(pre, indent=2))
    (ROOT / "service-worker.js").write_text(sw, encoding="utf-8")

    # ------------------------------------------------------------ resoconto
    print(f"Accademia {version}")
    print(f"  Lezioni: {len(lessons)} ({sum(l['words'] for l in lessons)} parole)")
    print(f"  Argomenti: {len(topics)} · Verifiche: {len(QZ.QUIZZES)} ({sum(len(q['questions']) for q in QZ.QUIZZES)} domande) · Schede: {len(card_ids)}")
    print(f"  Glossario: {len(GL.GLOSSARY)} · Risorse: {len(R.RESOURCES)} · Progetti: {len(PJ.PROJECTS)}")
    print(f"  Weekend: {len(weekends)} ({len(study_w)} di studio) · Attività sabato: {len(sat_items)} · domenica: {len(sun_items)}")
    print("  Bilancio per fase (studio+pratica / capacità):")
    for b in budget_phases:
        cap = b["satCapMin"] + b["eveCapMin"] + b["sunCapMin"]
        print(f"    {b['id']}: {(b['satPlanMin'] + b['sunPlanMin']) / 60:6.1f} h / {cap / 60:6.1f} h = {(b['satPlanMin'] + b['sunPlanMin']) / cap:5.0%}")
    print(f"  Totale disponibile: {available / 60:.0f} h · pianificato: {planned / 60:.0f} h")
    print(f"  File precache: {len(pre)}")
    if warnings:
        print(f"\nAVVISI ({len(warnings)}):")
        for w in warnings[:40]:
            print("  -", w)


if __name__ == "__main__":
    main()
