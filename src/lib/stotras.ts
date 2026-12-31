export interface StotraInfo {
  id: string;
  title: { te: string; en: string };
  author: { te: string; en: string };
  /** Full readable text in Telugu script and English (IAST), verses separated by a blank line. */
  text?: { te: string; en: string };
}

const SHANKARA = {
  te: "ఆది శంకరాచార్యులు",
  en: "Adi Shankaracharya",
};

const KALABHAIRAVA_TE = `దేవరాజసేవ్యమానపావనాంఘ్రిపంకజం వ్యాలయజ్ఞసూత్రమిందుశేఖరం కృపాకరమ్ ।
నారదాదియోగిబృందవందితం దిగంబరం కాశికాపురాధినాథకాలభైరవం భజే ॥ 1 ॥

భానుకోటిభాస్వరం భవాబ్ధితారకం పరం నీలకంఠమీప్సితార్థదాయకం త్రిలోచనమ్ ।
కాలకాలమంబుజాక్షమక్షశూలమక్షరం కాశికాపురాధినాథకాలభైరవం భజే ॥ 2 ॥

శూలటంకపాశదండపాణిమాదికారణం శ్యామకాయమాదిదేవమక్షరం నిరామయమ్ ।
భీమవిక్రమం ప్రభుం విచిత్రతాండవప్రియం కాశికాపురాధినాథకాలభైరవం భజే ॥ 3 ॥

భుక్తిముక్తిదాయకం ప్రశస్తచారువిగ్రహం భక్తవత్సలం స్థితం సమస్తలోకవిగ్రహమ్ ।
వినిక్వణన్మనోజ్ఞహేమకింకిణీలసత్కటిం కాశికాపురాధినాథకాలభైరవం భజే ॥ 4 ॥

ధర్మసేతుపాలకం త్వధర్మమార్గనాశకం కర్మపాశమోచకం సుశర్మదాయకం విభుమ్ ।
స్వర్ణవర్ణశేషపాశశోభితాంగమండలం కాశికాపురాధినాథకాలభైరవం భజే ॥ 5 ॥

రత్నపాదుకాప్రభాభిరామపాదయుగ్మకం నిత్యమద్వితీయమిష్టదైవతం నిరంజనమ్ ।
మృత్యుదర్పనాశనం కరాలదంష్ట్రమోక్షణం కాశికాపురాధినాథకాలభైరవం భజే ॥ 6 ॥

అట్టహాసభిన్నపద్మజాండకోశసంతతిం దృష్టిపాతనష్టపాపజాలముగ్రశాసనమ్ ।
అష్టసిద్ధిదాయకం కపాలమాలికాధరం కాశికాపురాధినాథకాలభైరవం భజే ॥ 7 ॥

భూతసంఘనాయకం విశాలకీర్తిదాయకం కాశివాసిలోకపుణ్యపాపశోధకం విభుమ్ ।
నీతిమార్గకోవిదం పురాతనం జగత్పతిం కాశికాపురాధినాథకాలభైరవం భజే ॥ 8 ॥

కాలభైరవాష్టకం పఠంతి యే మనోహరం జ్ఞానముక్తిసాధనం విచిత్రపుణ్యవర్ధనమ్ ।
శోకమోహలోభదైన్యకోపతాపనాశనం తే ప్రయాంతి కాలభైరవాంఘ్రిసన్నిధిం ధ్రువమ్ ॥ 9 ॥`;

const KALABHAIRAVA_EN = `devarājasevyamānapāvanāṅghripaṅkajaṃ vyālayajñasūtram induśekharaṃ kṛpākaram |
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

const LINGASHTAKAM_TE = `బ్రహ్మమురారిసురార్చితలింగం నిర్మలభాసితశోభితలింగమ్ ।
జన్మజదుఃఖవినాశకలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 1 ॥

దేవమునిప్రవరార్చితలింగం కామదహనకరుణాకరలింగమ్ ।
రావణదర్పవినాశనలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 2 ॥

సర్వసుగంధసులేపితలింగం బుద్ధివివర్ధనకారణలింగమ్ ।
సిద్ధసురాసురవందితలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 3 ॥

కనకమహామణిభూషితలింగం ఫణిపతివేష్టితశోభితలింగమ్ ।
దక్షసుయజ్ఞవినాశనలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 4 ॥

కుంకుమచందనలేపితలింగం పంకజహారసుశోభితలింగమ్ ।
సంచితపాపవినాశనలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 5 ॥

దేవగణార్చితసేవితలింగం భావైర్భక్తిభిరేవ చ లింగమ్ ।
దినకరకోటిప్రభాకరలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 6 ॥

అష్టదళోపరివేష్టితలింగం సర్వసముద్భవకారణలింగమ్ ।
అష్టదరిద్రవినాశనలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 7 ॥

సురగురుసురవరపూజితలింగం సురవనపుష్పసదార్చితలింగమ్ ।
పరాత్పరం పరమాత్మకలింగం తత్ప్రణమామి సదాశివలింగమ్ ॥ 8 ॥

లింగాష్టకమిదం పుణ్యం యః పఠేచ్ఛివసన్నిధౌ ।
శివలోకమవాప్నోతి శివేన సహ మోదతే ॥`;

const LINGASHTAKAM_EN = `brahmamurārisurārcitaliṅgaṃ nirmalabhāsitaśobhitaliṅgam |
janmajaduḥkhavināśakaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 1 ||

devamunipravarārcitaliṅgaṃ kāmadahanakaruṇākaraliṅgam |
rāvaṇadarpavināśanaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 2 ||

sarvasugandhasulepitaliṅgaṃ buddhivivardhanakāraṇaliṅgam |
siddhasurāsuravanditaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 3 ||

kanakamahāmaṇibhūṣitaliṅgaṃ phaṇipativeṣṭitaśobhitaliṅgam |
dakṣasuyajñavināśanaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 4 ||

kuṅkumacandanalepitaliṅgaṃ paṅkajahārasuśobhitaliṅgam |
sañcitapāpavināśanaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 5 ||

devagaṇārcitasevitaliṅgaṃ bhāvairbhaktibhireva ca liṅgam |
dinakarakoṭiprabhākaraliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 6 ||

aṣṭadalopariveṣṭitaliṅgaṃ sarvasamudbhavakāraṇaliṅgam |
aṣṭadaridravināśanaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 7 ||

suragurusuravarapūjitaliṅgaṃ suravanapuṣpasadārcitaliṅgam |
parātparaṃ paramātmakaliṅgaṃ tatpraṇamāmi sadāśivaliṅgam || 8 ||

liṅgāṣṭakamidaṃ puṇyaṃ yaḥ paṭhecchivasannidhau |
śivalokamavāpnoti śivena saha modate ||`;

const GANESH_PANCHARATNAM_TE = `ముదాకరాత్తమోదకం సదా విముక్తిసాధకం కళాధరావతంసకం విలాసిలోకరక్షకమ్ ।
అనాయకైకనాయకం వినాశితేభదైత్యకం నతాశుభాశునాశకం నమామి తం వినాయకమ్ ॥ 1 ॥

నతేతరాతిభీకరం నవోదితార్కభాస్వరం నమత్సురారినిర్జరం నతాధికాపదుద్ధరమ్ ।
సురేశ్వరం నిధీశ్వరం గజేశ్వరం గణేశ్వరం మహేశ్వరం తమాశ్రయే పరాత్పరం నిరంతరమ్ ॥ 2 ॥

సమస్తలోకశంకరం నిరస్తదైత్యకుంజరం దరేతరోదరం వరం వరేభవక్త్రమక్షరమ్ ।
కృపాకరం క్షమాకరం ముదాకరం యశస్కరం మనస్కరం నమస్కృతాం నమస్కరోమి భాస్వరమ్ ॥ 3 ॥

అకించనార్తిమార్జనం చిరంతనోక్తిభాజనం పురారిపూర్వనందనం సురారిగర్వచర్వణమ్ ।
ప్రపంచనాశభీషణం ధనంజయాదిభూషణం కపోలదానవారణం భజే పురాణవారణమ్ ॥ 4 ॥

నితాంతకాంతదంతకాంతిమంతకాంతకాత్మజం అచింత్యరూపమంతహీనమంతరాయకృంతనమ్ ।
హృదంతరే నిరంతరం వసంతమేవ యోగినాం తమేకదంతమేవ తం విచింతయామి సంతతమ్ ॥ 5 ॥

మహాగణేశపంచరత్నమాదరేణ యోఽన్వహం ప్రజల్పతి ప్రభాతకే హృది స్మరన్ గణేశ్వరమ్ ।
అరోగతామదోషతాం సుసాహితీం సుపుత్రతాం సమాహితాయురష్టభూతిమభ్యుపైతి సోఽచిరాత్ ॥`;

const GANESH_PANCHARATNAM_EN = `mudākarāttamodakaṃ sadā vimuktisādhakaṃ kalādharāvataṃsakaṃ vilāsilokarakṣakam |
anāyakaikanāyakaṃ vināśitebhadaityakaṃ natāśubhāśunāśakaṃ namāmi taṃ vināyakam || 1 ||

natetarātibhīkaraṃ navoditārkabhāsvaraṃ namatsurārinirjaraṃ natādhikāpaduddharam |
sureśvaraṃ nidhīśvaraṃ gajeśvaraṃ gaṇeśvaraṃ maheśvaraṃ tamāśraye parātparaṃ nirantaram || 2 ||

samastalokaśaṅkaraṃ nirastadaityakuñjaraṃ daretarodaraṃ varaṃ varebhavaktramakṣaram |
kṛpākaraṃ kṣamākaraṃ mudākaraṃ yaśaskaraṃ manaskaraṃ namaskṛtāṃ namaskaromi bhāsvaram || 3 ||

akiñcanārtimārjanaṃ cirantanoktibhājanaṃ purāripūrvanandanaṃ surārigarvacarvaṇam |
prapañcanāśabhīṣaṇaṃ dhanañjayādibhūṣaṇaṃ kapoladānavāraṇaṃ bhaje purāṇavāraṇam || 4 ||

nitāntakāntadantakāntimantakāntakātmajaṃ acintyarūpamantahīnamantarāyakṛntanam |
hṛdantare nirantaraṃ vasantameva yogināṃ tamekadantameva taṃ vicintayāmi santatam || 5 ||

mahāgaṇeśapañcaratnamādareṇa yo'nvahaṃ prajalpati prabhātake hṛdi smaran gaṇeśvaram |
arogatāmadoṣatāṃ susāhitīṃ suputratāṃ samāhitāyuraṣṭabhūtimabhyupaiti so'cirāt ||`;

export const STOTRAS: Record<string, StotraInfo> = {
  "kalabhairava-ashtakam": {
    id: "kalabhairava-ashtakam",
    title: { te: "శ్రీ కాలభైరవాష్టకం", en: "Sri Kalabhairavashtakam" },
    author: SHANKARA,
    text: { te: KALABHAIRAVA_TE, en: KALABHAIRAVA_EN },
  },
  "linga-ashtakam": {
    id: "linga-ashtakam",
    title: { te: "శ్రీ లింగాష్టకం", en: "Sri Lingashtakam" },
    author: SHANKARA,
    text: { te: LINGASHTAKAM_TE, en: LINGASHTAKAM_EN },
  },
  "ganesh-pancharatnam": {
    id: "ganesh-pancharatnam",
    title: { te: "శ్రీ గణేశ పంచరత్నం", en: "Sri Ganesh Pancharatnam" },
    author: SHANKARA,
    text: { te: GANESH_PANCHARATNAM_TE, en: GANESH_PANCHARATNAM_EN },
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
