# Technické SEO Evoliq — audit 7. decembra 2026

Rozsah: 18 verejných stránok (hlavná stránka, služby, AI Control, prípadová štúdia, Labs, Unflatten W; cs/sk/en), robots.txt, sitemap, metadata, štruktúrované dáta a zdieľané obrázky. Verejný web používa `https://www.evoliq.cz`; holá doména presmerováva na www.

## Zistenia a opravy

| Potvrdený problém pred opravou | Oprava |
| --- | --- |
| Hlavné stránky a služby uvádzali canonical hlavnej nepreloženej URL; produkty canonical bez jazykového prefixu. | Každá lokalizovaná stránka uvádza vlastnú konečnú URL. |
| Canonical, sitemap a JSON-LD používali holú presmerovávanú doménu. | Jednotný zdroj URL v `lib/seo.ts` používa www. |
| Produkt a prípadová štúdia mali české metadata vo všetkých jazykoch, zdvojený názov značky a rozdielne opisy v SEO/OG/Twitter. Služby dedili metadata hlavnej stránky. | Samostatné lokalizované metadata pre každý typ stránky; zhodné názvy a opisy pri zdieľaní. |
| `/og-image.png` a `/logo.png` vracali 404. | Metadata používajú existujúci obrázok značky s overenými rozmermi 1024 × 1024. |
| robots.txt blokoval `/_next/`, teda aj JS/CSS potrebné na vykreslenie. Existovali dva zdroje robots.txt. | Jeden generovaný súbor, povolené renderovacie zdroje; API a admin ostávajú vylúčené z prehľadávania. |
| Sitemap obsahoval iba 15 URL, vynechával služby a pri každom zostavení vytváral nový lastmod. | Všetkých 18 URL, jazykové alternatívy; bez neudržiavaného dátumu zmeny. |
| HTML a automatické HTTP hlavičky používali odlišné jazykové signály; predvolená URL smerovala cez jazykové vyjednávanie. | Jednotné alternatívy v HTML a sitemap; x-default smeruje priamo na český variant tej istej stránky. |
| AI Control schema uvádzala cenu 0 CZK a starý predpredajný dátum bez podkladu v aktuálnom obsahu. | Opis funkcií v jazyku stránky bez neoverenej ponuky/ceny/dátumu uvedenia. |
| Všetky odpovede vrátane 404 dostávali globálnu hlavičku index, follow. | Indexovanie sa riadi metadata stránky; 404 má noindex od Next.js. |
| Služby odkazovali na chýbajúci preklad Services.type a prípadová štúdia zobrazovala kľúče CaseStudy.cta.*. | Preložené kontaktné tlačidlá a texty vo všetkých troch jazykoch. |
| Mobilná hlavná stránka mala šírku obsahu 424 px pri 390 px okne kvôli vysúvacím animáciám obrázkov. | Vodorovné orezanie v sekcii produktov drží animáciu v jej priestore. |

## Overenie

Po produkčnom zostavení spustiť server a testy:

```bash
npm run build
npm run start -- --hostname 127.0.0.1 --port 3107
LABS_TEST_BASE_URL=http://127.0.0.1:3107 SEO_TEST_BASE_URL=http://127.0.0.1:3107 node --test tests/*.test.mjs
```

Regresné testy overujú 18 stránok, jazykové a canonical URL, indexovateľnosť, H1, metadata, JSON-LD, existenciu obrázkov, sitemap, robots, 404 a pôvodné požiadavky vydania Unflatten. Pri nasadení sa tie isté testy spúšťajú proti `https://www.evoliq.cz`. Vizuálna kontrola dopĺňa overenie vykreslenia a prekladov; nenahrádza meranie prevádzkových Core Web Vitals.

## Hranice auditu

- Bez údajov z Google Search Console nemožno potvrdiť aktuálne pozície, počet indexovaných stránok, návštevnosť ani zmenu výkonu po oprave. Zmena kódu nezaručuje konkrétne poradie vo vyhľadávaní.
- Čísla na viditeľnej prípadovej štúdii (70 %, 94 hodín a ďalšie porovnania) nemajú v repozitári doložený výskumný podklad. SEO metadata preto obsahujú vecný opis bez výberu jedného z rozdielnych výsledkov. Obchodné výsledky v samotnej štúdii treba overiť podľa pôvodných zákazníckych podkladov.
- Cloudflare/Vercel spravujú presmerovanie holej domény na www. Aplikačné odkazy už smerujú priamo na konečné URL; tento audit nemení nastavenia účtov ani ochrany pred botmi.
- Sitemap možno v Search Console znovu odoslať a reprezentatívne opravené URL skontrolovať nástrojom URL Inspection. Nové indexovanie závisí od vyhľadávača.

## Podklady

- [Google: canonical a presmerovania](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: jazykové verzie a spätné hreflang odkazy](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google: renderovanie JavaScriptu a blokované zdroje](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: presnosť a aktuálnosť štruktúrovaných dát](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
