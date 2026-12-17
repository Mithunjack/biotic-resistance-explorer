# Biotic resistance explorer

**Open the application: https://mithunjack.github.io/biotic-resistance-explorer/**

An interactive comparison of three freshwater studies linked to the same idea, the **biotic resistance hypothesis**: places with many native species are harder for foreign species to invade.

The studies reach three different verdicts. The application shows how each one interprets, measures and tests the hypothesis, and which differences come from measurement and which from meaning. Every statement about a study opens the exact words and location it is based on.

![Opening view: a river that shows what the hypothesis predicts, and the three verdicts](docs/overview.png)

## What you can do

- **Try the prediction**: change the number of native species in a river and see what the hypothesis expects.
- **See each result** as a chart drawn from numbers printed in the paper.
- **Compare** the studies by hypothesis, operationalization, context and evidence.
- **Trace** any statement to its quote, page, and figure or table.
- **See where each study looks**, by stage of invasion and size of area.
- **Sort the differences** into meaning, measurement and context.

| Source of a statement | Measurement or meaning |
|---|---|
| ![A statement with its quote and page](docs/source-panel.png) | ![Differences sorted by kind](docs/differences.png) |

![One study with its question, verdict and chart](docs/study.png)

![Grid of the studies by stage of invasion and size of area](docs/stage-and-scale.png)

## Main finding

Leprieur et al. contradict the hypothesis and Gu et al. support it, but they ask different questions. Leprieur et al. ask whether new species can *settle*. Gu et al. ask how well a species does *after* it has settled. Fernandes et al. find the expected pattern, but cannot tell whether natives held back the invader or the invader pushed out the natives.

The studies also differ in scale, so three studies cannot show whether stage or scale explains the disagreement.

## Methodology

1. **Hypothesis.** Biotic resistance was chosen from the [Hi Knowledge invasion biology network](https://v2020.hi-knowledge.org/invasion-biology/). In its expert-annotated sheet, the freshwater entries are evenly split between supported and questioned.
2. **Studies.** Three freshwater studies were chosen from that sheet. They have different expert labels, are openly licensed, and differ in organism, scale and design.
3. **Extraction.** For each study, statements were recorded under hypothesis, operationalization, context and evidence. Each has a plain summary, an exact quote, and a location.
4. **Checking.** A script confirms that each quote appears in the paper with the same numbers and signs, on the cited page where the source has pages. It checks the quotes, not whether the summaries interpret them well.
5. **Verdicts.** These follow the published rule of Jeschke et al. (2012, p. 6). Under it, finding no relationship counts against the hypothesis if the sample was large enough to detect one.
6. **Differences.** One question sorts them: if a study borrowed another study's method, would it still ask the same question? If yes, the difference is in measurement. If no, it is in meaning. If only the place or setup changes, it is in context. This step is a judgement.

**Limits.** Three studies illustrate the problem but do not test the hypothesis. Gu et al. print the species numbers of their five sites in an order that conflicts with their own Figure 3. `scripts/reanalysis.py` shows that the reverse order fits their reported result. Their conclusion is unaffected.

## Repository

| Path | Content |
|---|---|
| `data/papers/` | Extracted statements, one file per study |
| `data/charts.json` | Numbers behind the charts, tested against the quotes |
| `data/study_map.json` | Where each result sits by stage and scale |
| `data/differences.json` | The sorted differences, with references to the statements |
| `data/scoring_rule.json` | The experts' rule for verdicts |
| `scripts/check_quotes.py` | Checks every quote against the papers |
| `scripts/reanalysis.py` | Two small calculations behind the reading of the papers |
| `src/` | The application, in TypeScript without a framework |
| `tests/` | Tests for the data, the quote checker and the application in a browser |

## Run it yourself

You need Node.js 22 or newer.

```
npm install
npm run dev
```

The browser tests need Google Chrome.

```
npm run build
npm test
```

The data tests and the quote checker need Python 3.12 or newer.

```
pip install -r requirements.txt
python -m unittest discover tests
python scripts/reanalysis.py
python scripts/check_quotes.py path/to/papers
```

The papers are not included here. To run the quote checker, download them from the links below and name them `leprieur2008.pdf`, `gu2014.pdf`, `fernandes2013.html` (the saved web page) and `jeschke2012.pdf`.

## References

- Leprieur F, Beauchard O, Blanchet S, Oberdorff T, Brosse S (2008). Fish Invasions in the World's River Systems: When Natural Processes Are Blurred by Human Activities. *PLoS Biology* 6(2): e28. https://doi.org/10.1371/journal.pbio.0060028
- Gu DE, Luo D, Xu M, Ma GM, Mu XD, Luo JR, Hu YC (2014). Species diversity defends against the invasion of Nile tilapia (*Oreochromis niloticus*). *Knowledge and Management of Aquatic Ecosystems* 414: 07. https://doi.org/10.1051/kmae/2014018
- Fernandes LFG, Teixeira MC, Thomaz SM (2013). Diversity and biomass of native macrophytes are negatively related to dominance of an invasive Poaceae in Brazilian sub-tropical streams. *Acta Limnologica Brasiliensia* 25(2). https://doi.org/10.1590/S2179-975X2013000200011
- Jeschke JM, Gómez Aparicio L, Haider S, Heger T, Lortie CJ, Pyšek P, Strayer DL (2012). Support for major hypotheses in invasion biology is uneven and declining. *NeoBiota* 14: 1-20. https://doi.org/10.3897/neobiota.14.3435

## Licence

The code is under the [MIT licence](LICENSE). The original text and data are under [CC BY 4.0](LICENSE-DATA.md). The quotes keep the licences of their papers. To cite this work, see `CITATION.cff`.

## AI-assisted tools

This project is joint work between me and Claude Code (Anthropic).

- **Claude Code** helped me find and compare candidate studies and pick out the important passages. It also drafted the extracted statements, the sorting of differences and the text, and wrote the code.
- **I** chose the direction of the project, fact-checked the content against the papers, and reviewed and agreed with the verdicts and the sorting of differences. I am responsible for the result.
- **A script** checks that every quote appears in its source, as described under Methodology.
