<p align="center">
  <a href="https://dinox75.github.io/peca-viva-demo/">
    <img src="assets/marca.webp" width="230" alt="Peça Viva">
  </a>
</p>

# Peça Viva

**Da impressão à última pincelada.** A vitrine da Peça Viva apresenta decoração, colecionáveis e brinquedos em três mundos guiados por mascotes.

[**Abrir a vitrine oficial →**](https://dinox75.github.io/peca-viva-demo/) · [Ruiva Solar em 360°](https://dinox75.github.io/peca-viva-demo/#ruiva-solar) · [Galeria de decoração](https://dinox75.github.io/peca-viva-demo/#galeria) · [Demo da Bancada 3D](https://dinox75.github.io/peca-viva-demo/bancada/)

## Explore a vitrine

| Mundo | O que você encontra |
| --- | --- |
| **Astronauta** | Decorações e acessórios. Abra a galeria para ver os estudos em relevo e como ficam em diferentes ambientes. |
| **Aventureiro** | Action figures e colecionáveis. Role para girar a Ruiva Solar e acompanhar a passagem do PLA cru à pintura. |
| **Sapo** | Brinquedos e personagens lúdicos. |

O site também mostra como uma ideia vira peça, do primeiro contato ao acabamento. O formulário **simula** um orçamento: não envia nem armazena os dados, não cria pedidos e não cobra. Use dados fictícios. Os brasões de clubes são estudos visuais não oficiais, não são peças impressas e não estão à venda.

## Rodar e publicar

A vitrine é estática: HTML, CSS, JavaScript e GSAP. Sem instalação de dependências para abrir localmente:

```sh
python -m http.server 8000
```

Abra `http://localhost:8000/`. A publicação acontece no GitHub Pages a partir da raiz da branch `main`.

- `index.html`: vitrine, galeria, etapas do ateliê e orçamento simulado.
- `vitrine.*`, `movimento.js` e `refino.*`: layout, controles e animações. A experiência respeita a preferência por movimento reduzido.
- `assets/`: imagens e renders, quadros de animação e bibliotecas.
- `bancada/`: demo separada do painel operacional, com exemplos fictícios, sem integração com a vitrine.

Animações da vitrine inspiradas nas [demonstrações oficiais do GSAP](https://demos.gsap.com/).
