"""Diário sobre ele (entrenos/genero.py): mesma análise, textos da pessoa intactos, telas no masculino."""
from __future__ import annotations

import ast
import json
import re
import tempfile
import unittest
from datetime import date
from pathlib import Path

from entrenos import genero
from entrenos.nucleo import Nucleo

RAIZ = Path(__file__).resolve().parent.parent
PIN = "girassol na janela"
HOJE = date(2026, 10, 8)


class TestTroca(unittest.TestCase):
    def test_ida_e_volta_exata(self):
        for texto in ("Ele disse que adora a mãe dele, e ela gosta dele.", "ELE e ELA. Dele, dela, nele, nela.",
                      "Meu namorado está cansado; minha namorada, não.", "O marido dela e o meu marido",
                      "ela mesma, ele mesmo, a gata dela", "Ele se sente mais amado por mim, o que o deixa feliz", "#ela/pessoas e daquele jeito", "namorado novo, Exausto"):
            dentro = genero.para_dentro(texto)
            self.assertEqual(genero.para_fora(dentro), texto)
            # Um trecho cortado em qualquer espaço também volta igual (o trecho precisa estar no texto).
            for m in re.finditer(r" ", dentro):
                self.assertIn(genero.para_fora(dentro[m.end():]), texto)

    def test_sobre_ela_nada_muda(self):
        self.assertEqual(genero.para_dentro("ele e ela", "ela"), "ele e ela")
        self.assertEqual(genero.para_fora("ele e ela", "ela"), "ele e ela")

    def test_textos_do_app_nao_chamam_coisas_de_ela(self):
        """"Não encontrei a anotação. Talvez ela..." viraria "ele" num diário sobre ele."""
        coisa = re.compile(r"(?:anotação|promessa|ideia|cópia|chave|senha|IA)\b[^.]*\. (?:Talvez|Confira se|Se) (?:ela|dela)\b")
        for arquivo in (RAIZ / "entrenos").rglob("*.py"):
            for no in ast.walk(ast.parse(arquivo.read_text(encoding="utf-8"))):
                if isinstance(no, ast.Call):
                    for a in no.args:
                        if isinstance(a, ast.Constant) and isinstance(a.value, str) and "|" not in a.value:
                            self.assertIsNone(coisa.search(a.value), f"{arquivo.name}:{a.lineno}: {a.value}")


class TestDiarioSobreEle(unittest.TestCase):
    def setUp(self):
        pasta = tempfile.TemporaryDirectory()
        self.addCleanup(pasta.cleanup)
        self.n = Nucleo(pasta.name, atraso_pin=0, hoje=lambda: HOJE)
        self.addCleanup(self.n.encerrar)
        self.token = None

    def api(self, metodo, caminho, corpo=None, status=200, **consulta):
        r = self.n.tratar(metodo, "/api/" + caminho, corpo=json.dumps(corpo or {}).encode() if metodo != "GET" else None,
                          token=self.token, consulta=consulta)
        self.assertEqual(r.status, status, r.dados)
        return r.dados

    def criar(self, quem="ele"):
        self.token = self.api("POST", "configurar", {"pin": PIN, "genero": quem, "nome_dela": "Rafael"})["token"]

    def guardar(self, texto):
        p = self.api("POST", "analisar", {"texto": texto})
        self.assertEqual(p["texto"], texto)
        for i in p["itens"]:
            self.assertIn(i["trecho"], texto)
        return p, self.api("POST", "registros", {k: p[k] for k in ("texto", "itens", "pessoas", "extras")})["id"]

    def test_do_registro_a_busca(self):
        self.criar()
        self.assertEqual(self.api("GET", "config")["genero"], "ele")
        texto = "Ele me contou que adora tulipas e que é viciado em café. A mãe dele, a Sandra, disse que ela odeia rosas."
        p, rid = self.guardar(texto)
        gosto = next(i for i in p["itens"] if i["alvo"] == "tulipas")
        self.assertEqual((gosto["tipo"], gosto["certeza"], gosto["pessoa"]), ("preferencia", "confirmado", None))
        self.assertTrue(any(i["alvo"] == "café" and i["tipo"] == "preferencia" for i in p["itens"]))
        self.assertEqual([(x["nome"], x["relacao"]) for x in p["pessoas"]], [("Sandra", "mãe")])
        self.assertEqual(self.api("GET", f"registros/{rid}")["texto"], texto)
        r = self.api("GET", "busca", q="do que ele gosta?")
        self.assertIn("tulipas", json.dumps(r, ensure_ascii=False))
        for caminho in ("hoje", "perfil", "datas", "exportar", "perguntas", "presentes", "lugares", "eu", "semana"):
            r = self.n.tratar("GET", "/api/" + caminho, token=self.token)
            self.assertNotRegex(json.dumps(r.dados, ensure_ascii=False), "[ḙạị]", caminho)

    def test_ela_do_texto_e_a_outra_mulher(self):
        self.criar()
        p, _ = self.guardar("A mãe dele chegou. Ela está doente.")
        self.assertEqual([(i["resumo"], i["pessoa"]) for i in p["itens"] if i["tipo"] == "estado"], [("Mãe: está doente", "mãe")])

    def test_ciclo_nunca_e_dele(self):
        self.criar()
        p = self.api("POST", "analisar", {"texto": "Menstruei ontem e ele ajudou."})
        self.assertTrue(all(e["de_quem"] == "outra" for e in p["extras"].get("ciclo", [])))

    def test_trocar_so_sem_textos(self):
        self.criar("ela")
        self.api("PATCH", "config", {"genero": "ele"})
        self.guardar("Ele adora tulipas.")
        self.api("PATCH", "config", {"genero": "ela"}, status=409)
        self.api("PATCH", "config", {"genero": "outro"}, status=400)
        self.api("PATCH", "config", {"genero": "ele", "nome_dela": "Rafa"})

    def test_exportar_e_importar(self):
        self.criar()
        texto = "Ele adora tulipas. A irmã dele disse que ela casa em maio."
        self.guardar(texto)
        exportado = self.api("GET", "exportar")
        self.assertEqual(exportado["registros"][0]["texto"], texto)
        self.setUp()
        self.criar()
        self.api("POST", "importar", {"json": json.dumps(exportado), "confirmar": True})
        self.assertEqual(self.api("GET", "exportar")["registros"][0]["texto"], texto)


class TestTelas(unittest.TestCase):
    def test_marcas_conhecidas(self):
        for arquivo in [RAIZ / "web" / "app.js", RAIZ / "web" / "index.html", *(RAIZ / "web" / "telas").glob("*.js")]:
            for m in re.finditer(r"(?<!\$)\{([A-Za-z]{1,5})\}", arquivo.read_text(encoding="utf-8")):
                if m.group(1).lower().endswith("ela") or m.group(1) in ("a", "A"):
                    self.assertIn(m.group(1), ("ela", "Ela", "dela", "nela", "a"), arquivo.name)


if __name__ == "__main__":
    unittest.main()
