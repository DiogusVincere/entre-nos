"""Quem a pessoa quer conhecer: "ela" (o padrão) ou "ele" (ajuste "genero" do diário).

As regras, a busca, os lembretes e as travas da IA procuram por "ela". Num diário sobre ele, o núcleo
troca os pronomes na entrada (`para_dentro`) e desfaz na saída (`para_fora`): por dentro, a pessoa do
diário é sempre "ela", e o resto do app não precisa saber de nada.

A volta é exata, para o texto da pessoa nunca mudar: o "ela" que ela escreveu (a mãe dele, uma amiga)
vira "ḙle" por dentro, um "ele" com uma letra marcada que `plano` e `normalizar` leem como "ele". Um
"ele" sem marca que as próprias telas escrevem ("o diário... ele") passa sem troca.
Por isso, texto do app que diz "ela" de uma COISA ("a anotação... ela") viraria "ele": escreva sem o
pronome. O teste `test_genero.py` confere.
"""
from __future__ import annotations

import re
from contextvars import ContextVar
from typing import Any

ELA, ELE = "ela", "ele"
GENEROS = (ELA, ELE)

_atual: ContextVar[str] = ContextVar("genero", default=ELA)

# Concordâncias que só o app escreve (perguntas e sugestões prontas): feminino -> masculino.
_FRASES = (
    ("ela mesma", "ele mesmo"), ("Ela mesma", "Ele mesmo"),
    ("você a apoiou", "você o apoiou"), ("o que a deixa feliz", "o que o deixa feliz"),
    ("do que a deixa feliz", "do que o deixa feliz"),
    ("costuma ajudá-la nesses dias", "costuma ajudá-lo nesses dias"),
    ("orgulho de si mesma?", "orgulho de si mesmo?"), ("cobra mais de si mesma do que", "cobra mais de si mesmo do que"),
    ("mais como você mesma?", "mais como você mesmo?"), ("realmente compreendida?", "realmente compreendido?"),
    ("te deixasse realizada?", "te deixasse realizado?"), ("te fez se sentir cuidada", "te fez se sentir cuidado"),
    ("se sente mais amada por mim", "se sente mais amado por mim"),
)
# "meu namorado" -> "minha namorada", com as letras marcadas: cada palavra volta sozinha, mesmo num trecho cortado.
_NAMORO = {"namorado": "namoradạ", "noivo": "noivạ", "marido": "esposạ"}
# "cansado" -> "cansadạ" (lido como "cansada"): vários padrões das regras só conhecem o feminino.
_ADJETIVOS = """abalado animado ansioso apaixonado apegado arrasado assustado batalhador bobo bravo calado cansado
carinhoso chateado chocado corajoso decepcionado dedicado desanimado doido emocionado empolgado encantado
engraçado entediado esforçado esgotado estressado exausto frustrado generoso gripado incomodado inseguro irritado
louco magoado maravilhado nervoso novo pequeno preocupado quieto sentido sobrecarregado sozinho tarado tenso
tranquilo viciado""".split()
_PRONOMES = [("ela", "ele", "ḙle"), ("dela", "dele", "dḙle"), ("nela", "nele", "nḙle")]


def _formas(p: str) -> list[str]:
    return [p, p[0].upper() + p[1:], p.upper()]


_DENTRO: dict[str, str] = {}
_FORA: dict[str, str] = dict(_FRASES)
for _ela, _ele in _FRASES:
    # Escrita pela pessoa (a pergunta pronta copiada em Registrar), cada palavra também volta sozinha.
    _palavras = []
    for _a, _b in zip(_ela.rstrip("?").split(), _ele.rstrip("?").split()):
        if _a != _b and _a.lower() != "ela":
            _a = _a[:-1] + "ạ"
            _FORA[_a] = _b
        _palavras.append(_a)
    _DENTRO[_ele.rstrip("?")] = " ".join(_palavras)
for _ela, _ele, _marcado in _PRONOMES:
    for _a, _b, _c in zip(_formas(_ela), _formas(_ele), _formas(_marcado)):
        _DENTRO[_b], _DENTRO[_a] = _a, _c
        _FORA[_a], _FORA[_c] = _b, _a

for _ele, _marcado in _NAMORO.items():
    for _meu, _minha in (("meu", "mịnha"), ("Meu", "Mịnha")):
        _DENTRO[f"{_meu} {_ele}"] = f"{_minha} {_marcado}"
        _FORA[_minha] = _meu
    _FORA[_marcado] = _ele

for _adjetivo in _ADJETIVOS:
    for _escrito in (_adjetivo, _adjetivo.capitalize()):
        _marcado = _escrito + "ạ" if _escrito.endswith("r") else _escrito[:-1] + "ạ"
        _DENTRO[_escrito], _FORA[_marcado] = _marcado, _escrito


def _padrao(trocas: dict[str, str]) -> re.Pattern[str]:
    # "#ela/pessoas" é endereço de tela, não palavra.
    return re.compile(r"(?<![\w#])(?:" + "|".join(map(re.escape, sorted(trocas, key=len, reverse=True))) + r")(?!\w)")


_RE_DENTRO, _RE_FORA = _padrao(_DENTRO), _padrao(_FORA)


def _trocar(valor: Any, padrao: re.Pattern[str], trocas: dict[str, str]) -> Any:
    if isinstance(valor, str):
        # "ela" sozinho é código ({"quem": "ela"}), igual nos dois jeitos.
        return valor if valor in GENEROS else padrao.sub(lambda m: trocas[m.group()], valor)
    if isinstance(valor, dict):
        return {k: _trocar(v, padrao, trocas) for k, v in valor.items()}
    if isinstance(valor, (list, tuple)):
        return [_trocar(v, padrao, trocas) for v in valor]
    return valor


def para_dentro(valor: Any, genero: str = ELE) -> Any:
    """O texto (ou JSON) como a pessoa escreve -> como o app guarda. Chaves de dict não mudam."""
    return _trocar(valor, _RE_DENTRO, _DENTRO) if genero == ELE else valor


def para_fora(valor: Any, genero: str = ELE) -> Any:
    """O contrário de `para_dentro`: o que o app guarda ou escreve -> o que a pessoa lê."""
    return _trocar(valor, _RE_FORA, _FORA) if genero == ELE else valor


def do_banco(banco: Any) -> str:
    return banco.config().get("genero") or ELA if banco is not None else ELA


def usar(genero: str):
    """Marca o gênero do pedido de agora; devolve a ficha para `voltar`."""
    return _atual.set(genero)


def voltar(ficha: Any) -> None:
    _atual.reset(ficha)


def sobre_ele() -> bool:
    """O pedido de agora é de um diário sobre ele? (Para o pouco que muda além dos pronomes.)"""
    return _atual.get() == ELE
