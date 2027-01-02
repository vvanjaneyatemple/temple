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

const DEVI_APARADHA_TE = `న మంత్రం నో యంత్రం తదపి చ న జానే స్తుతిమహో
న చాహ్వానం ధ్యానం తదపి చ న జానే స్తుతికథాః ।
న జానే ముద్రాస్తే తదపి చ న జానే విలపనం
పరం జానే మాతస్త్వదనుసరణం క్లేశహరణమ్ ॥ 1 ॥

విధేరజ్ఞానేన ద్రవిణవిరహేణాలసతయా
విధేయాశక్యత్వాత్తవ చరణయోర్యా చ్యుతిరభూత్ ।
తదేతత్ క్షంతవ్యం జనని సకలోద్ధారిణి శివే
కుపుత్రో జాయేత క్వచిదపి కుమాతా న భవతి ॥ 2 ॥

పృథివ్యాం పుత్రాస్తే జనని బహవః సంతి సరళాః
పరం తేషాం మధ్యే విరళతరళోఽహం తవ సుతః ।
మదీయోఽయం త్యాగః సముచితమిదం నో తవ శివే
కుపుత్రో జాయేత క్వచిదపి కుమాతా న భవతి ॥ 3 ॥

జగన్మాతర్మాతస్తవ చరణసేవా న రచితా
న వా దత్తం దేవి ద్రవిణమపి భూయస్తవ మయా ।
తథాపి త్వం స్నేహం మయి నిరుపమం యత్ప్రకురుషే
కుపుత్రో జాయేత క్వచిదపి కుమాతా న భవతి ॥ 4 ॥

పరిత్యక్తా దేవా వివిధవిధిసేవాకులతయా
మయా పంచాశీతేరధికమపనీతే తు వయసి ।
ఇదానీం చేన్మాతస్తవ యది కృపా నాపి భవితా
నిరాలంబో లంబోదరజనని కం యామి శరణమ్ ॥ 5 ॥

శ్వపాకో జల్పాకో భవతి మధుపాకోపమగిరా
నిరాతంకో రంకో విహరతి చిరం కోటికనకైః ।
తవాపర్ణే కర్ణే విశతి మనువర్ణే ఫలమిదం
జనః కో జానీతే జనని జపనీయం జపవిధౌ ॥ 6 ॥

చితాభస్మాలేపో గరళమశనం దిక్పటధరో
జటాధారీ కంఠే భుజగపతిహారీ పశుపతిః ।
కపాలీ భూతేశో భజతి జగదీశైకపదవీం
భవాని త్వత్పాణిగ్రహణపరిపాటీఫలమిదమ్ ॥ 7 ॥

న మోక్షస్యాకాంక్షా భవవిభవవాంఛాపి చ న మే
న విజ్ఞానాపేక్షా శశిముఖి సుఖేచ్ఛాపి న పునః ।
అతస్త్వాం సంయాచే జనని జననం యాతు మమ వై
మృడానీ రుద్రాణీ శివ శివ భవానీతి జపతః ॥ 8 ॥

నారాధితాసి విధినా వివిధోపచారైః
కిం రుక్షచింతనపరైర్న కృతం వచోభిః ।
శ్యామే త్వమేవ యది కించన మయ్యనాథే
ధత్సే కృపాముచితమంబ పరం తవైవ ॥ 9 ॥

ఆపత్సు మగ్నః స్మరణం త్వదీయం
కరోమి దుర్గే కరుణార్ణవేశి ।
నైతచ్ఛఠత్వం మమ భావయేథాః
క్షుధాతృషార్తా జననీం స్మరంతి ॥ 10 ॥

జగదంబ విచిత్రమత్ర కిం
పరిపూర్ణా కరుణాస్తి చేన్మయి ।
అపరాధపరంపరాపరం
న హి మాతా సముపేక్షతే సుతమ్ ॥ 11 ॥

మత్సమః పాతకీ నాస్తి పాపఘ్నీ త్వత్సమా న హి ।
ఏవం జ్ఞాత్వా మహాదేవి యథాయోగ్యం తథా కురు ॥ 12 ॥`;

const DEVI_APARADHA_EN = `na mantraṃ no yantraṃ tadapi ca na jāne stutimaho
na cāhvānaṃ dhyānaṃ tadapi ca na jāne stutikathāḥ |
na jāne mudrāste tadapi ca na jāne vilapanaṃ
paraṃ jāne mātastvadanusaraṇaṃ kleśaharaṇam || 1 ||

vidherajñānena draviṇaviraheṇālasatayā
vidheyāśakyatvāttava caraṇayoryā cyutirabhūt |
tadetat kṣantavyaṃ janani sakaloddhāriṇi śive
kuputro jāyeta kvacidapi kumātā na bhavati || 2 ||

pṛthivyāṃ putrāste janani bahavaḥ santi saralāḥ
paraṃ teṣāṃ madhye viralataralo'haṃ tava sutaḥ |
madīyo'yaṃ tyāgaḥ samucitamidaṃ no tava śive
kuputro jāyeta kvacidapi kumātā na bhavati || 3 ||

jaganmātarmātastava caraṇasevā na racitā
na vā dattaṃ devi draviṇamapi bhūyastava mayā |
tathāpi tvaṃ snehaṃ mayi nirupamaṃ yatprakuruṣe
kuputro jāyeta kvacidapi kumātā na bhavati || 4 ||

parityaktā devā vividhavidhisevākulatayā
mayā pañcāśīteradhikamapanīte tu vayasi |
idānīṃ cenmātastava yadi kṛpā nāpi bhavitā
nirālambo lambodarajanani kaṃ yāmi śaraṇam || 5 ||

śvapāko jalpāko bhavati madhupākopamagirā
nirātaṅko raṅko viharati ciraṃ koṭikanakaiḥ |
tavāparṇe karṇe viśati manuvarṇe phalamidaṃ
janaḥ ko jānīte janani japanīyaṃ japavidhau || 6 ||

citābhasmālepo garalamaśanaṃ dikpaṭadharo
jaṭādhārī kaṇṭhe bhujagapatihārī paśupatiḥ |
kapālī bhūteśo bhajati jagadīśaikapadavīṃ
bhavāni tvatpāṇigrahaṇaparipāṭīphalamidam || 7 ||

na mokṣasyākāṅkṣā bhavavibhavavāñchāpi ca na me
na vijñānāpekṣā śaśimukhi sukhecchāpi na punaḥ |
atastvāṃ saṃyāce janani jananaṃ yātu mama vai
mṛḍānī rudrāṇī śiva śiva bhavānīti japataḥ || 8 ||

nārādhitāsi vidhinā vividhopacāraiḥ
kiṃ rukṣacintanaparairna kṛtaṃ vacobhiḥ |
śyāme tvameva yadi kiñcana mayyanāthe
dhatse kṛpāmucitamamba paraṃ tavaiva || 9 ||

āpatsu magnaḥ smaraṇaṃ tvadīyaṃ
karomi durge karuṇārṇaveśi |
naitacchaṭhatvaṃ mama bhāvayethāḥ
kṣudhātṛṣārtā jananīṃ smaranti || 10 ||

jagadamba vicitramatra kiṃ
paripūrṇā karuṇāsti cenmayi |
aparādhaparamparāparaṃ
na hi mātā samupekṣate sutam || 11 ||

matsamaḥ pātakī nāsti pāpaghnī tvatsamā na hi |
evaṃ jñātvā mahādevi yathāyogyaṃ tathā kuru || 12 ||`;

const SUBRAHMANYA_BHUJANGAM_TE = `సదా బాలరూపాపి విఘ్నాద్రిహంత్రీ మహాదంతివక్త్రాపి పంచాస్యమాన్యా ।
విధీంద్రాదిమృగ్యా గణేశాభిధా మే విధత్తాం శ్రియం కాపి కళ్యాణమూర్తిః ॥ 1 ॥

న జానామి శబ్దం న జానామి చార్థం న జానామి పద్యం న జానామి గద్యమ్ ।
చిదేకా షడాస్యా హృది ద్యోతతే మే ముఖాన్నిఃసరంతే గిరశ్చాపి చిత్రమ్ ॥ 2 ॥

మయూరాధిరూఢం మహావాక్యగూఢం మనోహారిదేహం మహచ్చిత్తగేహమ్ ।
మహీదేవదేవం మహావేదభావం మహాదేవబాలం భజే లోకపాలమ్ ॥ 3 ॥

యదా సన్నిధానం గతా మానవా మే భవాంభోధిపారం గతాస్తే తదైవ ।
ఇతి వ్యంజయన్ సింధుతీరే య ఆస్తే తమూడే పవిత్రం పరాశక్తిపుత్రమ్ ॥ 4 ॥

యథాబ్ధేస్తరంగా లయం యాంతి తుంగాస్తథైవాపదః సన్నిధౌ సేవతాం మే ।
ఇతీవోర్మిపంక్తీర్నృణాం దర్శయంతం సదా భావయే హృత్సరోజే గుహం తమ్ ॥ 5 ॥

గిరౌ మన్నివాసే నరా యేఽధిరూఢాస్తదా పర్వతే రాజతే తేఽధిరూఢాః ।
ఇతీవ బ్రువన్ గంధశైలాధిరూఢః స దేవో ముదే మే సదా షణ్ముఖోఽస్తు ॥ 6 ॥

మహాంభోధితీరే మహాపాపచోరే మునీంద్రానుకూలే సుగంధాఖ్యశైలే ।
గుహాయాం వసంతం స్వభాసా లసంతం జనార్తిం హరంతం శ్రయామో గుహం తమ్ ॥ 7 ॥

లసత్స్వర్ణగేహే నృణాం కామదోహే సుమస్తోమసంచ్ఛన్నమాణిక్యమంచే ।
సముద్యత్సహస్రార్కతుల్యప్రకాశం సదా భావయే కార్తికేయం సురేశమ్ ॥ 8 ॥

రణద్ధంసకే మంజులేఽత్యంతశోణే మనోహారిలావణ్యపీయూషపూర్ణే ।
మనఃషట్పదో మే భవక్లేశతప్తః సదా మోదతాం స్కంద తే పాదపద్మే ॥ 9 ॥

సువర్ణాభదివ్యాంబరైర్భాసమానాం క్వణత్కింకిణీమేఖలాశోభమానామ్ ।
లసద్ధేమపట్టేన విద్యోతమానాం కటిం భావయే స్కంద తే దీప్యమానామ్ ॥ 10 ॥

భుజంగాఖ్యవృత్తేన క్లృప్తం స్తవం యః పఠేద్భక్తియుక్తో గుహం సంప్రణమ్య ।
స పుత్రాన్ కళత్రం ధనం దీర్ఘమాయుర్లభేత్స్కందసాయుజ్యమంతే నరః సః ॥`;

const SUBRAHMANYA_BHUJANGAM_EN = `sadā bālarūpāpi vighnādrihantrī mahādantivaktrāpi pañcāsyamānyā |
vidhīndrādimṛgyā gaṇeśābhidhā me vidhattāṃ śriyaṃ kāpi kalyāṇamūrtiḥ || 1 ||

na jānāmi śabdaṃ na jānāmi cārthaṃ na jānāmi padyaṃ na jānāmi gadyam |
cidekā ṣaḍāsyā hṛdi dyotate me mukhānniḥsarante giraścāpi citram || 2 ||

mayūrādhirūḍhaṃ mahāvākyagūḍhaṃ manohāridehaṃ mahaccittageham |
mahīdevadevaṃ mahāvedabhāvaṃ mahādevabālaṃ bhaje lokapālam || 3 ||

yadā sannidhānaṃ gatā mānavā me bhavāmbhodhipāraṃ gatāste tadaiva |
iti vyañjayan sindhutīre ya āste tamīḍe pavitraṃ parāśaktiputram || 4 ||

yathābdhestaraṅgā layaṃ yānti tuṅgāstathaivāpadaḥ sannidhau sevatāṃ me |
itīvormipaṅktīrnṛṇāṃ darśayantaṃ sadā bhāvaye hṛtsaroje guhaṃ tam || 5 ||

girau mannivāse narā ye'dhirūḍhāstadā parvate rājate te'dhirūḍhāḥ |
itīva bruvan gandhaśailādhirūḍhaḥ sa devo mude me sadā ṣaṇmukho'stu || 6 ||

mahāmbhodhitīre mahāpāpacore munīndrānukūle sugandhākhyaśaile |
guhāyāṃ vasantaṃ svabhāsā lasantaṃ janārtiṃ harantaṃ śrayāmo guhaṃ tam || 7 ||

lasatsvarṇagehe nṛṇāṃ kāmadohe sumastomasañchannamāṇikyamañce |
samudyatsahasrārkatulyaprakāśaṃ sadā bhāvaye kārtikeyaṃ sureśam || 8 ||

raṇaddhaṃsake mañjule'tyantaśoṇe manohārilāvaṇyapīyūṣapūrṇe |
manaḥṣaṭpado me bhavakleśataptaḥ sadā modatāṃ skanda te pādapadme || 9 ||

suvarṇābhadivyāmbarairbhāsamānāṃ kvaṇatkiṅkiṇīmekhalāśobhamānām |
lasaddhemapaṭṭena vidyotamānāṃ kaṭiṃ bhāvaye skanda te dīpyamānām || 10 ||

bhujaṅgākhyavṛttena klṛptaṃ stavaṃ yaḥ paṭhedbhaktiyukto guhaṃ sampraṇamya |
sa putrān kalatraṃ dhanaṃ dīrghamāyurlabhetskandasāyujyamante naraḥ saḥ ||`;

const KANAKADHARA_TE = `అంగం హరేః పులకభూషణమాశ్రయంతీ భృంగాంగనేవ ముకుళాభరణం తమాలమ్ ।
అంగీకృతాఖిలవిభూతిరపాంగలీలా మాంగళ్యదాస్తు మమ మంగళదేవతాయాః ॥ 1 ॥

ముగ్ధా ముహుర్విదధతీ వదనే మురారేః ప్రేమత్రపాప్రణిహితాని గతాగతాని ।
మాలా దృశోర్మధుకరీవ మహోత్పలే యా సా మే శ్రియం దిశతు సాగరసంభవాయాః ॥ 2 ॥

ఆమీలితాక్షమధిగమ్య ముదా ముకుందమానందకందమనిమేషమనంగతంత్రమ్ ।
ఆకేకరస్థితకనీనికపక్ష్మనేత్రం భూత్యై భవేన్మమ భుజంగశయాంగనాయాః ॥ 3 ॥

బాహ్వంతరే మధుజితః శ్రితకౌస్తుభే యా హారావళీవ హరినీలమయీ విభాతి ।
కామప్రదా భగవతోఽపి కటాక్షమాలా కళ్యాణమావహతు మే కమలాలయాయాః ॥ 4 ॥

కాలాంబుదాళిలలితోరసి కైటభారేర్ధారాధరే స్ఫురతి యా తటిదంగనేవ ।
మాతుః సమస్తజగతాం మహనీయమూర్తిర్భద్రాణి మే దిశతు భార్గవనందనాయాః ॥ 5 ॥

ప్రాప్తం పదం ప్రథమతః ఖలు యత్ప్రభావాన్మాంగళ్యభాజి మధుమాథిని మన్మథేన ।
మయ్యాపతేత్తదిహ మంథరమీక్షణార్ధం మందాలసం చ మకరాలయకన్యకాయాః ॥ 6 ॥

విశ్వామరేంద్రపదవిభ్రమదానదక్షమానందహేతురధికం మురవిద్విషోఽపి ।
ఈషన్నిషీదతు మయి క్షణమీక్షణార్ధమిందీవరోదరసహోదరమిందిరాయాః ॥ 7 ॥

దద్యాద్దయానుపవనో ద్రవిణాంబుధారామస్మిన్నకించనవిహంగశిశౌ విషణ్ణే ।
దుష్కర్మఘర్మమపనీయ చిరాయ దూరం నారాయణప్రణయినీనయనాంబువాహః ॥ 8 ॥

నమోఽస్తు నాలీకనిభాననాయై నమోఽస్తు దుగ్ధోదధిజన్మభూమ్యై ।
నమోఽస్తు సోమామృతసోదరాయై నమోఽస్తు నారాయణవల్లభాయై ॥ 9 ॥

సంపత్కరాణి సకలేంద్రియనందనాని సామ్రాజ్యదానవిభవాని సరోరుహాక్షి ।
త్వద్వందనాని దురితోద్ధరణోద్యతాని మామేవ మాతరనిశం కలయంతు మాన్యే ॥ 10 ॥

కమలే కమలాక్షవల్లభే త్వం కరుణాపూరతరంగితైరపాంగైః ।
అవలోకయ మామకించనానాం ప్రథమం పాత్రమకృత్రిమం దయాయాః ॥ 11 ॥

స్తువంతి యే స్తుతిభిరమూభిరన్వహం త్రయీమయీం త్రిభువనమాతరం రమామ్ ।
గుణాధికా గురుతరభాగ్యభాగినో భవంతి తే భువి బుధభావితాశయాః ॥ 12 ॥`;

const KANAKADHARA_EN = `aṅgaṃ hareḥ pulakabhūṣaṇamāśrayantī bhṛṅgāṅganeva mukulābharaṇaṃ tamālam |
aṅgīkṛtākhilavibhūtirapāṅgalīlā māṅgalyadāstu mama maṅgaladevatāyāḥ || 1 ||

mugdhā muhurvidadhatī vadane murāreḥ prematrapāpraṇihitāni gatāgatāni |
mālā dṛśormadhukarīva mahotpale yā sā me śriyaṃ diśatu sāgarasambhavāyāḥ || 2 ||

āmīlitākṣamadhigamya mudā mukundamānandakandamanimeṣamanaṅgatantram |
ākekarasthitakanīnikapakṣmanetraṃ bhūtyai bhavenmama bhujaṅgaśayāṅganāyāḥ || 3 ||

bāhvantare madhujitaḥ śritakaustubhe yā hārāvalīva harinīlamayī vibhāti |
kāmapradā bhagavato'pi kaṭākṣamālā kalyāṇamāvahatu me kamalālayāyāḥ || 4 ||

kālāmbudālilalitorasi kaiṭabhārerdhārādhare sphurati yā taṭidaṅganeva |
mātuḥ samastajagatāṃ mahanīyamūrtirbhadrāṇi me diśatu bhārgavanandanāyāḥ || 5 ||

prāptaṃ padaṃ prathamataḥ khalu yatprabhāvānmāṅgalyabhāji madhumāthini manmathena |
mayyāpatettadiha mantharamīkṣaṇārdhaṃ mandālasaṃ ca makarālayakanyakāyāḥ || 6 ||

viśvāmarendrapadavibhramadānadakṣamānandaheturadhikaṃ muravidviṣo'pi |
īṣanniṣīdatu mayi kṣaṇamīkṣaṇārdhamindīvarodarasahodaramindirāyāḥ || 7 ||

dadyāddayānupavano draviṇāmbudhārāmasminnakiñcanavihaṅgaśiśau viṣaṇṇe |
duṣkarmagharmamapanīya cirāya dūraṃ nārāyaṇapraṇayinīnayanāmbuvāhaḥ || 8 ||

namo'stu nālīkanibhānanāyai namo'stu dugdhodadhijanmabhūmyai |
namo'stu somāmṛtasodarāyai namo'stu nārāyaṇavallabhāyai || 9 ||

sampatkarāṇi sakalendriyanandanāni sāmrājyadānavibhavāni saroruhākṣi |
tvadvandanāni duritoddharaṇodyatāni māmeva mātaranisaṃ kalayantu mānye || 10 ||

kamale kamalākṣavallabhe tvaṃ karuṇāpūrataraṅgitairapāṅgaiḥ |
avalokaya māmakiñcanānāṃ prathamaṃ pātramakṛtrimaṃ dayāyāḥ || 11 ||

stuvanti ye stutibhiramūbhiranvahaṃ trayīmayīṃ tribhuvanamātaraṃ ramām |
guṇādhikā gurutarabhāgyabhāgino bhavanti te bhuvi budhabhāvitāśayāḥ || 12 ||`;

const VISHNU_SAHASRANAMAM_TE = `శుక్లాంబరధరం విష్ణుం శశివర్ణం చతుర్భుజమ్ ।
ప్రసన్నవదనం ధ్యాయేత్ సర్వవిఘ్నోపశాంతయే ॥ 1 ॥

శాంతాకారం భుజగశయనం పద్మనాభం సురేశం
విశ్వాధారం గగనసదృశం మేఘవర్ణం శుభాంగమ్ ।
లక్ష్మీకాంతం కమలనయనం యోగిభిర్ధ్యానగమ్యం
వందే విష్ణుం భవభయహరం సర్వలోకైకనాథమ్ ॥ 2 ॥

మేఘశ్యామం పీతకౌశేయవాసం శ్రీవత్సాంకం కౌస్తుభోద్భాసితాంగమ్ ।
పుణ్యోపేతం పుండరీకాయతాక్షం విష్ణుం వందే సర్వలోకైకనాథమ్ ॥ 3 ॥

సశంఖచక్రం సకిరీటకుండలం సపీతవస్త్రం సరసీరుహేక్షణమ్ ।
సహారవక్షఃస్థలశోభికౌస్తుభం నమామి విష్ణుం శిరసా చతుర్భుజమ్ ॥ 4 ॥

విశ్వం విష్ణుర్వషట్కారో భూతభవ్యభవత్ప్రభుః ।
భూతకృద్భూతభృద్భావో భూతాత్మా భూతభావనః ॥ 5 ॥

పూతాత్మా పరమాత్మా చ ముక్తానాం పరమా గతిః ।
అవ్యయః పురుషః సాక్షీ క్షేత్రజ్ఞోఽక్షర ఏవ చ ॥ 6 ॥

యోగో యోగవిదాం నేతా ప్రధానపురుషేశ్వరః ।
నారసింహవపుః శ్రీమాన్ కేశవః పురుషోత్తమః ॥ 7 ॥

సర్వః శర్వః శివః స్థాణుర్భూతాదిర్నిధిరవ్యయః ।
సంభవో భావనో భర్తా ప్రభవః ప్రభురీశ్వరః ॥ 8 ॥

శ్రీరామ రామ రామేతి రమే రామే మనోరమే ।
సహస్రనామ తత్తుల్యం రామనామ వరాననే ॥ 9 ॥

కాయేన వాచా మనసేంద్రియైర్వా బుద్ధ్యాత్మనా వా ప్రకృతేః స్వభావాత్ ।
కరోమి యద్యత్సకలం పరస్మై నారాయణాయేతి సమర్పయామి ॥ 10 ॥`;

const VISHNU_SAHASRANAMAM_EN = `śuklāmbaradharaṃ viṣṇuṃ śaśivarṇaṃ caturbhujam |
prasannavadanaṃ dhyāyet sarvavighnopaśāntaye || 1 ||

śāntākāraṃ bhujagaśayanaṃ padmanābhaṃ sureśaṃ
viśvādhāraṃ gaganasadṛśaṃ meghavarṇaṃ śubhāṅgam |
lakṣmīkāntaṃ kamalanayanaṃ yogibhirdhyānagamyaṃ
vande viṣṇuṃ bhavabhayaharaṃ sarvalokaikanātham || 2 ||

meghaśyāmaṃ pītakauśeyavāsaṃ śrīvatsāṅkaṃ kaustubhodbhāsitāṅgam |
puṇyopetaṃ puṇḍarīkāyatākṣaṃ viṣṇuṃ vande sarvalokaikanātham || 3 ||

saśaṅkhacakraṃ sakirīṭakuṇḍalaṃ sapītavastraṃ sarasīruhekṣaṇam |
sahāravakṣaḥsthalaśobhikaustubhaṃ namāmi viṣṇuṃ śirasā caturbhujam || 4 ||

viśvaṃ viṣṇurvaṣaṭkāro bhūtabhavyabhavatprabhuḥ |
bhūtakṛdbhūtabhṛdbhāvo bhūtātmā bhūtabhāvanaḥ || 5 ||

pūtātmā paramātmā ca muktānāṃ paramā gatiḥ |
avyayaḥ puruṣaḥ sākṣī kṣetrajño'kṣara eva ca || 6 ||

yogo yogavidāṃ netā pradhānapuruṣeśvaraḥ |
nārasiṃhavapuḥ śrīmān keśavaḥ puruṣottamaḥ || 7 ||

sarvaḥ śarvaḥ śivaḥ sthāṇurbhūtādirnidhiravyayaḥ |
sambhavo bhāvano bhartā prabhavaḥ prabhurīśvaraḥ || 8 ||

śrīrāma rāma rāmeti rame rāme manorame |
sahasranāma tattulyaṃ rāmanāma varānane || 9 ||

kāyena vācā manasendriyairvā buddhyātmanā vā prakṛteḥ svabhāvāt |
karomi yadyatsakalaṃ parasmai nārāyaṇāyeti samarpayāmi || 10 ||`;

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
    text: { te: SUBRAHMANYA_BHUJANGAM_TE, en: SUBRAHMANYA_BHUJANGAM_EN },
  },
  "devi-aparadha-kshamapana": {
    id: "devi-aparadha-kshamapana",
    title: { te: "దేవీ అపరాధ క్షమాపణ స్తోత్రం", en: "Devi Aparadha Kshamapana Stotram" },
    author: SHANKARA,
    text: { te: DEVI_APARADHA_TE, en: DEVI_APARADHA_EN },
  },
  "kanaka-dhara-stotram": {
    id: "kanaka-dhara-stotram",
    title: { te: "శ్రీ కనకధారా స్తోత్రం", en: "Sri Kanaka Dhara Stotram" },
    author: SHANKARA,
    text: { te: KANAKADHARA_TE, en: KANAKADHARA_EN },
  },
  "vishnu-sahasranamam": {
    id: "vishnu-sahasranamam",
    title: { te: "విష్ణు సహస్రనామం", en: "Vishnu Sahasranamam" },
    author: {
      te: "మహర్షి వేదవ్యాసులు (భాష్యం: ఆది శంకరాచార్యులు)",
      en: "Maharshi Vedavyasa (Bhashya: Adi Shankaracharya)",
    },
    text: { te: VISHNU_SAHASRANAMAM_TE, en: VISHNU_SAHASRANAMAM_EN },
  },
};

export function getStotra(id: string | null | undefined): StotraInfo | null {
  if (!id) return null;
  return STOTRAS[id] ?? null;
}
