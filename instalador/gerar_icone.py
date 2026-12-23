"""Gera instalador/entrenos.ico: o laço de duas linhas (a dela e a sua) sobre o verde.

Só para construir o instalador (precisa do Pillow; o app não usa). O .ico fica guardado no
projeto, então só é preciso rodar de novo para mudar o desenho:

    python instalador/gerar_icone.py [--previa ARQUIVO.png]

Tamanhos 16, 20, 24, 32, 40, 48, 64, 128 e 256. Cada um é desenhado grande e reduzido (bordas
suaves). Até 128 px as imagens vão como bitmap de 32 bits (com a máscara de transparência) e a
de 256 como PNG, o mesmo formato dos ícones do próprio Windows: funciona no Explorer, no menu
Iniciar, no PyInstaller e no Inno Setup.
"""
from __future__ import annotations

import argparse
import io
import math
import os
import struct

from PIL import Image, ImageDraw

FOLHA = (0x17, 0x40, 0x2F, 255)          # verde da interface (DESIGN.md, seção 16)
ROSA = (0xF2, 0x78, 0x9F, 255)           # a linha dela
AMARELO = (0xF4, 0xC6, 0x3D, 255)        # a sua linha
TAMANHOS = (16, 20, 24, 32, 40, 48, 64, 128, 256)
GRANDE = 1024                            # desenha nesta escala e reduz
PASTA = os.path.dirname(os.path.abspath(__file__))
DESTINO = os.path.join(PASTA, "entrenos.ico")


def _bezier(p0, p1, p2, p3, n: int = 90) -> list[tuple[float, float]]:
    return [tuple((1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
                  for a, b, c, d in zip(p0, p1, p2, p3)) for t in (i / n for i in range(n + 1))]


def _arco(cx: float, de: float, ate: float, n: int = 160) -> list[tuple[float, float]]:
    """Arco de raio 11 em (cx, 20), em graus (na tela o y cresce para baixo)."""
    angulos = (math.radians(de + (ate - de) * i / n) for i in range(n + 1))
    return [(cx + 11 * math.cos(a), 20 + 11 * math.sin(a)) for a in angulos]


# As duas linhas do laço, na mesma grade de 64 x 40 de web/icones/laco-claro.svg.
LINHA_DELA = (_bezier((4, 14), (11, 14), (15, 9), (25, 9)) + _arco(25, -90, 90)
              + _bezier((25, 31), (15, 31), (11, 26), (4, 26)))
LINHA_SUA = [(64 - x, y) for x, y in LINHA_DELA]


def desenhar(tamanho: int, *, fundo_inteiro: bool = False, largura_laco: float = 0.80) -> Image.Image:
    """O laço de duas linhas sobre o verde, em `tamanho` x `tamanho`. `fundo_inteiro`: sem cantos
    arredondados nem transparência (iPhone e ícones "maskable", que o sistema recorta)."""
    s = GRANDE
    imagem = Image.new("RGBA", (s, s), FOLHA if fundo_inteiro else (0, 0, 0, 0))
    d = ImageDraw.Draw(imagem)
    if not fundo_inteiro:
        d.rounded_rectangle((0, 0, s - 1, s - 1), radius=s * 0.23, fill=FOLHA)
    escala = s * largura_laco / 64
    grossura = 5.0 if tamanho >= 32 else 6.5             # pequeno: traço mais grosso, para não sumir

    def traco(pontos, cor, largura):
        raio = largura * escala / 2
        for x, y in pontos:
            cx, cy = s / 2 + (x - 32) * escala, s / 2 + (y - 20) * escala
            d.ellipse((cx - raio, cy - raio, cx + raio, cy + raio), fill=cor)

    traco(LINHA_DELA, ROSA, grossura)
    traco(_arco(39, 105, 165), FOLHA, grossura + 3)      # embaixo a sua passa por cima
    traco(LINHA_SUA, AMARELO, grossura)
    traco(_arco(25, -75, -15), FOLHA, grossura + 3)      # em cima a dela passa por cima
    traco(_arco(25, -90, 0), ROSA, grossura)
    return imagem.resize((tamanho, tamanho), Image.Resampling.LANCZOS)


def _dib(imagem: Image.Image) -> bytes:
    """Bitmap de ícone: cabeçalho com altura dobrada, BGRA de baixo para cima e máscara AND."""
    largura, altura = imagem.size
    invertida = imagem.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    cores = invertida.tobytes("raw", "BGRA")
    alfa = invertida.getchannel("A").tobytes()
    linha_mascara = ((largura + 31) // 32) * 4           # cada linha da máscara fecha em 4 bytes
    mascara = bytearray(linha_mascara * altura)
    for y in range(altura):
        for x in range(largura):
            if alfa[y * largura + x] == 0:                # 1 = transparente
                mascara[y * linha_mascara + x // 8] |= 0x80 >> (x % 8)
    cabecalho = struct.pack("<IiiHHIIiiII", 40, largura, altura * 2, 1, 32, 0,
                            len(cores) + len(mascara), 0, 0, 0, 0)
    return cabecalho + cores + bytes(mascara)


def _png(imagem: Image.Image) -> bytes:
    saida = io.BytesIO()
    imagem.save(saida, format="PNG", optimize=True)
    return saida.getvalue()


def montar_ico(imagens: dict[int, Image.Image]) -> bytes:
    """Um .ico com todas as imagens (bitmap até 128 px, PNG no de 256)."""
    partes = []
    for tamanho in sorted(imagens):
        imagem = imagens[tamanho]
        conteudo = _png(imagem) if tamanho >= 256 else _dib(imagem)
        lado = tamanho if tamanho < 256 else 0              # 0 quer dizer 256
        partes.append((struct.pack("<BBBBHH", lado, lado, 0, 0, 1, 32), conteudo))
    deslocamento = 6 + 16 * len(partes)
    diretorio, dados = b"", b""
    for inicio, conteudo in partes:
        diretorio += inicio + struct.pack("<II", len(conteudo), deslocamento + len(dados))
        dados += conteudo
    return struct.pack("<HHH", 0, 1, len(partes)) + diretorio + dados


def main() -> int:
    leitor = argparse.ArgumentParser(description="Gera o ícone do Entre Nós.")
    leitor.add_argument("--destino", default=DESTINO, help="onde gravar o .ico")
    leitor.add_argument("--previa", default=None, help="também grava um PNG com todos os tamanhos lado a lado")
    args = leitor.parse_args()

    imagens = {t: desenhar(t) for t in TAMANHOS}
    conteudo = montar_ico(imagens)
    with open(args.destino, "wb") as arquivo:
        arquivo.write(conteudo)
    print(f"{args.destino} ({len(conteudo)} bytes; tamanhos {', '.join(map(str, TAMANHOS))})")

    if args.previa:
        largura = sum(TAMANHOS) + 12 * (len(TAMANHOS) + 1)
        folha = Image.new("RGBA", (largura, 256 + 24), (0xF3, 0xF6, 0xF1, 255))   # fundo da interface
        x = 12
        for t in TAMANHOS:
            folha.alpha_composite(imagens[t], (x, 12 + (256 - t)))
            x += t + 12
        folha.save(args.previa)
        print(args.previa)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
