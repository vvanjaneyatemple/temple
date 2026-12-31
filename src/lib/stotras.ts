export interface StotraInfo {
  id: string;
  title: { te: string; en: string };
  author: { te: string; en: string };
  /** Full readable text (transliteration), verses separated by a blank line. */
  text?: string;
}

const SHANKARA = {
  te: "ఆది శంకరాచార్యులు",
  en: "Adi Shankaracharya",
};

const KALABHAIRAVA_TEXT = `devarājasevyamānapāvanāṅghripaṅkajaṃ vyālayajñasūtram induśekharaṃ kṛpākaram |
nāradādiyogivṛndavanditaṃ digambaraṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 1 ||

bhānukoṭibhāsvaraṃ bhavābdhitārakaṃ paraṃ nīlakaṇṭham īpsitārthadāyakaṃ trilocanam |
kālakālam ambujākṣam akṣaśūlam akṣaraṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 2 ||

śūlaṭaṅkapāśadaṇḍapāṇim ādikāraṇaṃ śyāmakāyam ādidevam akṣaraṃ nirāmayam |
bhīmavikramaṃ prabhuṃ vicitratāṇḍavapriyaṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 3 ||

bhuktimuktidāyakaṃ praśastacāruvigrahaṃ bhaktavatsalaṃ sthitaṃ samastalokavigraham |
vinikvaṇanmanojñahemakiṅkiṇīlasatkaṭiṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 4 ||

dharmasetupālakaṃ tvadharmamārganāśakaṃ karmapāśamocakaṃ suśarmadāyakaṃ vibhum |
svarṇavarṇaśeṣapāśaśobhitāṅgamaṇḍalaṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 5 ||

ratnapādukāprabhābhirāmapādayugmakaṃ nityam advitīyam iṣṭadaivataṃ nirañjanam |
mṛtyudarpanāśanaṃ karāladaṃṣṭramokṣaṇaṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 6 ||

aṭṭahāsabhinnapadmajāṇḍakośasantatiṃ dṛṣṭipātanāṣṭapāpajālam ugraśāsanam |
aṣṭasiddhidāyakaṃ kapālamālikādharaṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 7 ||

bhūtasaṅghanāyakaṃ viśālakīrtidāyakaṃ kāśivāsilokapuṇyapāpaśodhakaṃ vibhum |
nītimārgakovidaṃ purātanaṃ jagatpatiṃ kāśikāpurādhināthakālabhairavaṃ bhaje || 8 ||

kālabhairavāṣṭakaṃ paṭhanti ye manoharaṃ jñānamuktisādhakaṃ vicitrapuṇyavardhanam |
śokamohalobhadainyakopatāpanāśanaṃ te prayānti kālabhairavāṅghrisannidhiṃ dhruvam || 9 ||`;

export const STOTRAS: Record<string, StotraInfo> = {
  "kalabhairava-ashtakam": {
    id: "kalabhairava-ashtakam",
    title: { te: "శ్రీ కాలభైరవాష్టకం", en: "Sri Kalabhairavashtakam" },
    author: SHANKARA,
    text: KALABHAIRAVA_TEXT,
  },
  "linga-ashtakam": {
    id: "linga-ashtakam",
    title: { te: "శ్రీ లింగాష్టకం", en: "Sri Lingashtakam" },
    author: SHANKARA,
  },
  "ganesh-pancharatnam": {
    id: "ganesh-pancharatnam",
    title: { te: "శ్రీ గణేశ పంచరత్నం", en: "Sri Ganesh Pancharatnam" },
    author: SHANKARA,
  },
  "subrahmanya-bhujangam": {
    id: "subrahmanya-bhujangam",
    title: { te: "శ్రీ సుబ్రహ్మణ్య భుజంగం", en: "Sri Subrahmanya Bhujangam" },
    author: SHANKARA,
  },
  "devi-aparadha-kshamapana": {
    id: "devi-aparadha-kshamapana",
    title: { te: "దేవీ అపరాధ క్షమాపణ స్తోత్రం", en: "Devi Aparadha Kshamapana Stotram" },
    author: SHANKARA,
  },
  "kanaka-dhara-stotram": {
    id: "kanaka-dhara-stotram",
    title: { te: "శ్రీ కనకధారా స్తోత్రం", en: "Sri Kanaka Dhara Stotram" },
    author: SHANKARA,
  },
  "vishnu-sahasranamam": {
    id: "vishnu-sahasranamam",
    title: { te: "విష్ణు సహస్రనామం", en: "Vishnu Sahasranamam" },
    author: {
      te: "మహర్షి వేదవ్యాసులు (భాష్యం: ఆది శంకరాచార్యులు)",
      en: "Maharshi Vedavyasa (Bhashya: Adi Shankaracharya)",
    },
  },
};

export function getStotra(id: string | null | undefined): StotraInfo | null {
  if (!id) return null;
  return STOTRAS[id] ?? null;
}
