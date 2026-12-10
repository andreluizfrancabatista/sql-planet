#!/usr/bin/env python3
"""
SQL Planet - limpa sprites recortados de um fundo claro.

Corrige três problemas comuns de recortes automáticos:
  1. pontinhos soltos ao redor do personagem;
  2. borda clara (sobra do fundo branco) em volta do contorno;
  3. borda serrilhada (alfa só 0 ou 255), que passa a ter uma transição suave.

Uso:
    pip install pillow numpy scipy
    python3 tools/limpar-sprites.py public/assets/sprites/personagens/*.png

Os arquivos são sobrescritos (o original continua no histórico do git).
Use --saida PASTA para gravar em outra pasta.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

# Partes separadas menores que isto (em pixels, ou fração da maior parte) são removidas.
# As partículas da ARIA têm mais de 30 px e sobrevivem.
MIN_PARTE_PX = 30
MIN_PARTE_FRACAO = 0.001


def limpar(caminho, saida):
    im = Image.open(caminho).convert('RGBA')
    a = np.array(im)
    rgb = a[..., :3].astype(np.int32)
    alfa = a[..., 3] > 0

    # 1) remove pontinhos soltos
    rotulos, n = ndimage.label(alfa, structure=np.ones((3, 3)))
    if n > 1:
        tamanhos = ndimage.sum(alfa, rotulos, range(1, n + 1))
        limite = max(MIN_PARTE_PX, tamanhos.max() * MIN_PARTE_FRACAO)
        manter = np.zeros(n + 1, dtype=bool)
        manter[1:] = tamanhos >= limite
        alfa = manter[rotulos]

    # 2) remove a franja clara junto à borda (até 3 px de distância do transparente)
    claro = (rgb.min(axis=2) > 170) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 45)
    for _ in range(3):
        borda = alfa & ndimage.binary_dilation(~alfa, structure=np.ones((3, 3)))
        alfa = alfa & ~(borda & claro)
    # afina 1 px o contorno externo, levando junto restos de cor misturada com o fundo
    alfa = ndimage.binary_erosion(alfa, iterations=1, border_value=0)

    # 3) suaviza a borda (antisserrilhado) sem aumentar o contorno
    suave = ndimage.gaussian_filter(alfa.astype(np.float32), sigma=0.8)
    alfa_final = np.minimum(alfa.astype(np.float32), np.clip(suave * 1.6, 0, 1))

    out = a.copy()
    out[..., 3] = (alfa_final * 255).round().astype(np.uint8)
    out[out[..., 3] == 0, :3] = 0

    # recorta o espaço vazio em volta, deixando 8 px de folga
    ys, xs = np.nonzero(out[..., 3])
    pad = 8
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, out.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, out.shape[1])
    out = out[y0:y1, x0:x1]
    # pés na borda de baixo: sem folga embaixo
    ys = np.nonzero(out[..., 3].any(axis=1))[0]
    out = out[: ys.max() + 1]

    destino = os.path.join(saida, os.path.basename(caminho)) if saida else caminho
    Image.fromarray(out).save(destino, optimize=True)
    print(f'{os.path.basename(caminho)}: {n - 1 if n else 0} parte(s) solta(s) analisada(s), salvo em {destino}')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('arquivos', nargs='+')
    ap.add_argument('--saida', help='pasta de saída (padrão: sobrescreve)')
    args = ap.parse_args()
    if args.saida:
        os.makedirs(args.saida, exist_ok=True)
    for f in args.arquivos:
        if f.lower().endswith('.png'):
            limpar(f, args.saida)
    return 0


if __name__ == '__main__':
    sys.exit(main())
