# Biotic resistance explorer

https://mithunjack.github.io/biotic-resistance-explorer/

The biotic resistance hypothesis says that places with many native species are harder for foreign species to invade. Three freshwater studies looked at this and came to three different answers: one supports it, one contradicts it, and one is undecided.

This application puts the three studies side by side to show why. They measure different things, and they also mean different things by "resisting an invasion". Click any statement about a study to see the sentence or table row it comes from.

![Start page with a river and the verdicts of the three studies](docs/overview.png)

## What the comparison shows

Leprieur et al. contradict the hypothesis and Gu et al. support it, but both can be right, because they ask about different moments of an invasion. Leprieur et al. count how many foreign fish species have settled in a river basin. Gu et al. take a fish that has already settled, the Nile tilapia, and ask how well it does when more species live around it.

Fernandes et al. find few or no native plants where an invasive grass dominates. That fits the hypothesis, but it would look the same if the grass had pushed the natives out. The authors think the second is more likely, but say their design cannot separate the two.

There is a catch. The only study about settling in is also the only one that looks at whole river basins. With three studies there is no way to tell whether the stage of the invasion or the size of the area explains the disagreement.

## Extracted material

This is a summary. The full set is in [`data/papers/`](data/papers), one file per study, with a quote and location for each statement.

| | Leprieur et al. 2008 | Gu et al. 2014 | Fernandes et al. 2013 |
|---|---|---|---|
| Hypothesis | Basins with more native fish species have fewer foreign ones | Tilapia does worse where there are more fish species | Patches dominated by the grass have fewer native plants. Biotic resistance is one possible reason. |
| Operationalization | Number of native and of established foreign fish species per basin, rank correlation | Number of fish species against tilapia's share of the catch, total weight, and growth in tanks | Native plant types and biomass in dominated and other patches, paired t-tests |
| Context | 597 river basins worldwide, observational | 16 surveys at five river sites in South China, plus a tank experiment | 16 patches in eight Brazilian streams, observational |
| Evidence | No relationship (rs = -0.034, p = 0.400) | Share of the catch falls (R2 = 0.798, P < 0.001), and so does growth in tanks (R2 = 0.673, P < 0.001) | Fewer native plant types (t = -7.87, p < 0.001), none at all in seven of eight dominated patches |
| Verdict | Contradicts | Supports | Neutral |

## Using the application

The slider on the start page shows what the hypothesis predicts. It is an illustration and uses no study data. Below it, each study has a chart drawn from numbers printed in the paper.

![One study with its question, verdict and chart](docs/study.png)

The Compare section follows the four rows of the table above. Selecting a statement opens its source:

![A statement with its quote and page](docs/source-panel.png)

A grid shows which stage of invasion and which size of area each study covers.

![Grid of the studies by stage of invasion and size of area](docs/stage-and-scale.png)

The last comparison sorts eight differences between the studies into meaning, measurement and context.

![Differences sorted by kind](docs/differences.png)

## Methodology

The hypothesis and the studies come from the [Hi Knowledge invasion biology network](https://v2020.hi-knowledge.org/invasion-biology/), where experts have labelled studies as supporting, questioning or undecided about each hypothesis. For biotic resistance, as many freshwater entries support it as question it (eight each). The three studies were picked because their labels differ, they are free to read, and they cover different organisms, scales and designs.

Each study was broken down into statements under hypothesis, operationalization, context and evidence. A statement has a short summary, an exact quote and a location. `scripts/check_quotes.py` looks up every quote in the paper, including its numbers and signs, and checks the page number. Fernandes et al. was read as a web page, so it has section names instead of pages. The script cannot tell whether a summary reads its quote correctly, so Claude Code also compared each summary with the surrounding text in the paper.

The verdicts start from the rule published by Jeschke et al. (2012, p. 6). Under this rule, a study that finds no relationship counts against the hypothesis if its sample was large enough to detect one. This is why Leprieur et al. is marked "contradicts" and not "neutral". Fernandes et al. is an exception. Its negative result is significant, so the rule read literally would count it as support. It is marked "neutral" because the same pattern could be harm done by the invader. All three verdicts agree with the Hi Knowledge labels.

One question separates measurement from meaning: if a study borrowed another study's method, would it still be asking the same thing? If it would, the difference is one of measurement. If it would not, the studies mean different things. Differences in place or setup are listed as context. This sorting is a judgement, and someone else might place a few of them differently.

One problem turned up in Gu et al. The text lists the species numbers of the five sites in an order that does not match their own Figure 3. Reading the list backwards gives almost the R2 they report (0.991 against 0.988), while the printed order gives a trend in the wrong direction. The calculation is in `scripts/reanalysis.py`. It does not change their conclusion.

## Running it locally

With Node.js 22 or newer:

```
npm install
npm run dev
```

`npm run build` followed by `npm test` runs the browser tests, which need Google Chrome.

The data tests and the quote checker need Python 3.12 or newer:

```
pip install -r requirements.txt
python -m unittest discover tests
python scripts/reanalysis.py
python scripts/check_quotes.py path/to/papers
```

The papers are not in this repository. For the quote checker, download them from the links below and save them as `leprieur2008.pdf`, `gu2014.pdf`, `jeschke2012.pdf` and `fernandes2013.html` (the saved web page).

The application is in `src/`, written in TypeScript without a framework. The other files in `data/` hold the chart numbers, the grid, the differences, the verdict rule and further references. GitHub runs the tests on each push and publishes the site only if they pass.

## References

- Leprieur F, Beauchard O, Blanchet S, Oberdorff T, Brosse S (2008). Fish Invasions in the World's River Systems: When Natural Processes Are Blurred by Human Activities. *PLoS Biology* 6(2): e28. https://doi.org/10.1371/journal.pbio.0060028
- Gu DE, Luo D, Xu M, Ma GM, Mu XD, Luo JR, Hu YC (2014). Species diversity defends against the invasion of Nile tilapia (*Oreochromis niloticus*). *Knowledge and Management of Aquatic Ecosystems* 414: 07. https://doi.org/10.1051/kmae/2014018
- Fernandes LFG, Teixeira MC, Thomaz SM (2013). Diversity and biomass of native macrophytes are negatively related to dominance of an invasive Poaceae in Brazilian sub-tropical streams. *Acta Limnologica Brasiliensia* 25(2). https://doi.org/10.1590/S2179-975X2013000200011
- Jeschke JM, Gómez Aparicio L, Haider S, Heger T, Lortie CJ, Pyšek P, Strayer DL (2012). Support for major hypotheses in invasion biology is uneven and declining. *NeoBiota* 14: 1-20. https://doi.org/10.3897/neobiota.14.3435
- Hi Knowledge, version 3.0 (2024). The hypothesis network and expert labels used here are from the 2020 version. https://v2020.hi-knowledge.org/invasion-biology/
- Enders M, Havemann F, Ruland F, et al. (2020). A conceptual map of invasion biology: Integrating hypotheses into a consensus network. Global Ecology and Biogeography 29(6): 978-991. https://doi.org/10.1111/geb.13082
- Jeschke JM, Heger T (eds) (2018). Invasion Biology: Hypotheses and Evidence. CABI, Wallingford. https://doi.org/10.1079/9781780647647.0000
- Fieller EC, Hartley HO, Pearson ES (1957). Tests for rank correlation coefficients. I. Biometrika 44(3-4): 470-481. Used for the interval in the Leprieur chart. https://doi.org/10.1093/biomet/44.3-4.470

## AI-assisted tools

I made this together with Claude Code (Anthropic). It helped me find and compare candidate studies and pick out the important passages. It drafted the extracted statements, the sorting of the differences and the text, including this README, and it wrote the code. It also checked the statements against the papers, with the script described above and by reading each quote in its context.

I chose the direction of the project and the technology, reviewed the application section by section, and asked for changes, including a full redesign. I checked the main result of each study against the paper, and I agree with the verdicts and the sorting of the differences. I am responsible for the result.

## Licence

Code: [MIT](LICENSE). My text and data: [CC BY 4.0](LICENSE-DATA.md). The quotes keep the licences of their papers. `CITATION.cff` has the citation details.
