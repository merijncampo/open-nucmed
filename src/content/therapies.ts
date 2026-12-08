import type { Therapy } from '../lib/types';

export const THERAPIES: Therapy[] = [
  {
    slug: 'radioactief-jodium',
    title: 'Radioactief jodium (131I)',
    subtitle: 'Schildklierkanker en hyperthyreoïdie',
    intent: 'Beide',
    radionuclide: 'Jodium-131',
    product: '131I-natriumjodide (capsule of drank)',
    route: 'Oraal',
    admission: 'Meestal ambulant; opname bij hoge activiteit of kwetsbaarheid',
    mechanism:
      'Schildkliercellen nemen jodium selectief op. De bèta-straling van 131I beschadigt lokaal het schildklierweefsel, terwijl de gammastraling beeldvorming mogelijk maakt.',
    indications: [
      'Restablatie na thyroidectomie bij gedifferentieerd schildkliercarcinoom',
      'Behandeling van de ziekte van Graves of toxisch multinodulair struma',
      'Palliatie bij gemetastaseerde schildklierkanker',
    ],
    safetyRules: [
      'Drink 2–3 liter per dag en plas frequent, ook ’s nachts.',
      'Houd 2–7 dagen 1–2 meter afstand tot zwangeren en kinderen onder 12 jaar.',
      'Slaap de eerste nachten alleen; vermijd langdurig knuffelen.',
      'Gebruik eigen bestek, handdoeken en toilet; spoel twee keer door.',
      'Was kleding en beddengoed apart op een heet programma.',
    ],
    sideEffects: [
      'Droge mond en smaakverandering door speekselklierbelasting',
      'Misselijkheid in de eerste 24–48 uur',
      'Tijdelijke zwelling en pijn in de hals',
      'Vermoeidheid; zelden beenmergdepressie',
    ],
    followUp: [
      'Controle van TSH en thyreoglobuline na 4–8 weken',
      'Diagnostische whole-body scan na 6–12 maanden',
      'Levenslang schildklierhormoonsubstitutie',
    ],
  },
  {
    slug: 'lu-psma',
    title: '177Lu-PSMA-radioligandtherapie',
    subtitle: 'Gemetastaseerd prostaatcarcinoom',
    intent: 'Palliatief',
    radionuclide: 'Lutetium-177',
    product: '177Lu-PSMA-617 / -I&T',
    route: 'Intraveneus, 4–6 cycli van 6–8 weken',
    admission: 'Kortdurend klinisch of dagbehandeling, afhankelijk van centrum',
    mechanism:
      'PSMA bindt aan een eiwit op prostaatkankercellen. Het gekoppelde 177Lu zendt bèta-straling uit over enkele millimeters weefsel, waardoor tumorcellen plaatselijk worden beschadigd.',
    indications: [
      'Progressief gemetastaseerd castratieresistent prostaatcarcinoom',
      'Na eerdere ARPI en taxaanchemotherapie',
      'PSMA-avide ziekte op PET/CT',
    ],
    safetyRules: [
      'Drink ruim en plas vaak in de eerste 48 uur.',
      'Beperk nauw contact met kinderen en zwangeren gedurende 3–7 dagen.',
      'Gebruik condooms bij seksueel contact in de eerste week.',
      'Uw afdeling meet de straling bij ontslag en geeft een persoonlijk advies.',
    ],
    sideEffects: [
      'Droge mond en verminderde speekselproductie',
      'Vermoeidheid en misselijkheid',
      'Beenmergonderdrukking (anemie, leukopenie, trombocytopenie)',
      'Zelden nierfunctieverlies',
    ],
    followUp: [
      'Bloedbeeld en nierfunctie vóór elke cyclus',
      'PSA-verloop na 2–3 cycli',
      'Responsevaluatie met PSMA PET/CT na 3–4 cycli',
    ],
  },
  {
    slug: 'prrt',
    title: 'PRRT (177Lu-DOTATATE)',
    subtitle: 'Gemetastaseerde neuro-endocriene tumoren',
    intent: 'Palliatief',
    radionuclide: 'Lutetium-177',
    product: '177Lu-DOTATATE (Lutathera)',
    route: 'Intraveneus met aminozuurinfusie, 4 cycli',
    admission: 'Dagbehandeling of korte opname',
    mechanism:
      'DOTATATE bindt aan somatostatine-receptoren op neuro-endocriene tumorcellen. Het gekoppelde 177Lu levert gerichte bèta-straling af.',
    indications: [
      'Gemetastaseerde gastro-enteropancreatische NET (GEP-NET)',
      'Somatostatine-receptor-positieve bronchiale NET',
      'Progressie ondanks somatostatine-analoog',
    ],
    safetyRules: [
      'Ruim drinken en frequent plassen, vooral in de eerste 48 uur.',
      'Beperk nauw contact met zwangeren en jonge kinderen enkele dagen.',
      'Meld klachten van misselijkheid of braken direct.',
    ],
    sideEffects: [
      'Misselijkheid en braken tijdens de aminozuurinfusie',
      'Vermoeidheid',
      'Tijdelijke leverenzymstijging',
      'Late nierfunctiedaling en beenmergdepressie',
    ],
    followUp: [
      'Nierfunctie, bloedbeeld en leverwaarden per cyclus',
      'MRI/CT en DOTATATE PET/CT na 4 cycli',
      'Langdurige opvolging van nierfunctie en bloedbeeld',
    ],
  },
  {
    slug: 'ra-223',
    title: 'Radium-223-dichloride',
    subtitle: 'Botmetastasen bij prostaatkanker',
    intent: 'Palliatief',
    radionuclide: 'Radium-223',
    product: '223Ra-dichloride (Xofigo)',
    route: 'Intraveneus, 6 injecties om de 4 weken',
    admission: 'Poliklinisch',
    mechanism:
      'Radium gedraagt zich chemisch als calcium en nestelt zich in actieve botombouw rond metastasen, waar alfastraling lokaal tumorcellen beschadigt met minimale beenmergbelasting.',
    indications: [
      'Symptomatische botmetastasen bij gemetastaseerd prostaatcarcinoom',
      'Patiënten zonder viscerale metastasen',
      'Na of in plaats van andere botgerichte therapie',
    ],
    safetyRules: [
      'Ontlasting kan radioactief zijn: toilet na gebruik twee keer doorspoelen.',
      'Was handen na toiletbezoek en na verschonen van incontinentiemateriaal.',
      'Beperk nauw contact met jonge kinderen en zwangeren gedurende enkele dagen.',
    ],
    sideEffects: [
      'Beenmergdepressie, vooral anemie en trombocytopenie',
      'Misselijkheid en diarree',
      'Botpijn kan tijdelijk toenemen (flare)',
    ],
    followUp: [
      'Bloedbeeld vóór elke injectie',
      'ALP en PSA-monitoring',
      'Botscan of PSMA PET/CT bij progressieverdenking',
    ],
  },
  {
    slug: 'yttrium-90-sirt',
    title: 'SIRT (90Y-microsferen)',
    subtitle: 'Levermetastasen en hepatocellulair carcinoom',
    intent: 'Palliatief',
    radionuclide: 'Yttrium-90',
    product: '90Y-microsferen (resin of glas)',
    route: 'Intra-arterieel via katheter',
    admission: 'Dagopname of kort klinisch traject',
    mechanism:
      'Microsferen worden via de leverslagader in de tumorvasculatuur gebracht. De bèta-straling doodt tumorcellen lokaal; de lever behoudt zijn portale bloedvoorziening.',
    indications: [
      'Onbehandelbare levermetastasen bij colorectaal carcinoom',
      'Hepatocellulair carcinoom binnen transplantatiecriteria',
      'Bridging naar leverchirurgie of transplantatie',
    ],
    safetyRules: [
      'Vermijd langdurig nauw contact met jonge kinderen gedurende een week.',
      'Afhankelijk van het product zijn er beperkingen voor reizen en vliegen.',
      'De nucleair geneeskundige beoordeelt vooraf de longshunt met een MAA-scan.',
    ],
    sideEffects: [
      'Post-embolisatiesyndroom: koorts, pijn, misselijkheid',
      'Vermoeidheid en leverenzymstijging',
      'Zelden maag- of duodenumulcera',
    ],
    followUp: [
      'CT/MRI na 4–8 weken voor respons',
      'Leverfunctie en tumormarkers',
      'Beoordeling in het lever-MDO',
    ],
  },
  {
    slug: 'yttrium-90-radioembolisatie-micro',
    title: 'Radio-embolisatie bij NET',
    subtitle: 'Levermetastasen van neuro-endocriene tumoren',
    intent: 'Palliatief',
    radionuclide: 'Yttrium-90',
    product: '90Y-microsferen',
    route: 'Intra-arterieel',
    admission: 'Dagopname',
    mechanism:
      'Gerichte leverperfusie met radioactieve microsferen om dominante levermetastasen te verkleinen en hormoonklachten te verminderen.',
    indications: [
      'Progressieve levermetastasen bij NET',
      'Pijn of hormoonoverproductie door levermetastasen',
    ],
    safetyRules: [
      'Volg de persoonlijke stralingsadviezen van de afdeling.',
      'Houd de eerste dagen meer afstand tot zwangeren en jonge kinderen.',
      'Meld koorts of hevige pijn direct.',
    ],
    sideEffects: ['Post-embolisatiesyndroom', 'Vermoeidheid', 'Tijdelijke leverschade'],
    followUp: ['CT/MRI na 3 maanden', 'Chromogranine A en 5-HIAA'],
  },
  {
    slug: 'i-131-mibg',
    title: '131I-MIBG-therapie',
    subtitle: 'Feochromocytoom en neuroblastoom',
    intent: 'Palliatief',
    radionuclide: 'Jodium-131',
    product: '131I-meta-iodobenzylguanidine',
    route: 'Intraveneus over enkele uren',
    admission: 'Klinisch, met stralingsisolatie',
    mechanism:
      'MIBG lijkt op noradrenaline en wordt door neuro-endocriene tumorcellen opgenomen. 131I levert daar gerichte bestraling af.',
    indications: [
      'Gemetastaseerd feochromocytoom of paraganglioom',
      'Refractair neuroblastoom bij kinderen',
    ],
    safetyRules: [
      'Schildklierbescherming met jodiumtabletten is verplicht.',
      'Stralingsisolatie in het ziekenhuis; bezoek volgens afdelingsbeleid.',
      'Na ontslag enkele dagen afstand tot zwangeren en kinderen.',
    ],
    sideEffects: ['Beenmergdepressie', 'Misselijkheid', 'Tijdelijke bloeddrukstijging'],
    followUp: ['Bloedbeeld na 4 en 8 weken', 'MIBG-scan voor respons'],
  },
  {
    slug: 'samarium-153',
    title: 'Samarium-153-lexidronam',
    subtitle: 'Botpijn bij gemetastaseerde ziekte',
    intent: 'Palliatief',
    radionuclide: 'Samarium-153',
    product: '153Sm-lexidronam (Quadramet)',
    route: 'Intraveneus',
    admission: 'Poliklinisch',
    mechanism:
      'Lexidronam hecht aan actieve botombouw; de bèta-straling vermindert pijn door botmetastasen.',
    indications: [
      'Pijnlijke botmetastasen bij prostaat- of borstkanker',
      'Onvoldoende pijnstilling met analgetica',
    ],
    safetyRules: [
      'Drink extra en plas frequent in de eerste 24 uur.',
      'Beperk nauw contact enkele dagen.',
      'Uw afdeling meet zo nodig de straling bij ontslag en geeft persoonlijke leefregels mee.',
    ],
    sideEffects: ['Tijdelijke beenmergdepressie', 'Flare van botpijn', 'Misselijkheid'],
    followUp: ['Bloedbeeld na 3–4 weken', 'Pijnscore en analgeticagebruik'],
  },
];

export const THERAPY_INTENT_STYLES: Record<Therapy['intent'], { chip: string; dot: string }> = {
  Curatief: { chip: 'chip-jade', dot: 'bg-jade-500' },
  Palliatief: { chip: 'chip-ember', dot: 'bg-ember-500' },
  Beide: { chip: 'chip-cobalt', dot: 'bg-cobalt-500' },
};
