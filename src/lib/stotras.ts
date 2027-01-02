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

const SUBRAHMANYA_ASHTAKAM_TE = `హే స్వామినాథ కరుణాకర దీనబంధో
శ్రీపార్వతీశముఖపంకజపద్మబంధో ।
శ్రీశాదిదేవగణపూజితపాదపద్మ
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 1 ॥

దేవాదిదేవనుత దేవగణాధినాథ
దేవేంద్రవంద్య మృదుపంకజమంజుపాద ।
దేవర్షినారదమునీంద్రసుగీతకీర్తే
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 2 ॥

నిత్యాన్నదాననిరతాఖిలలోకనాథ
నిత్యాదిదేవనుత నిర్మలచిత్తరూప ।
నిత్యోత్సవప్రద నిరంతరభక్తపోష
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 3 ॥

క్రౌంచాసురేంద్రపరిఖండన శక్తిశూల
చాపాదిశస్త్రపరిమండితదివ్యపాణే ।
శ్రీకుండలీశ ధృతతుండ శిఖీంద్రవాహ
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 4 ॥

దేవాదిదేవరథమండలమధ్యవేద్య
దేవేంద్రపీఠనగరం దృఢచాపహస్తమ్ ।
శూరం నిహత్య సురకోటిభిరీడ్యమాన
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 5 ॥

హీరాదిరత్నవరయుక్తకిరీటహార
కేయూరకుండలలసత్కవచాభిరామ ।
హే వీర తారకజయాఽమరబృందవంద్య
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 6 ॥

పంచాక్షరాదిమనుమంత్రితగాంగతోయైః
పంచామృతైః ప్రముదితేంద్రముఖైర్మునీంద్రైః ।
పట్టాభిషిక్త హరియుక్త పరాసనాథ
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 7 ॥

శ్రీకార్తికేయ కరుణామృతపూర్ణదృష్ట్యా
కామాదిరోగకలుషీకృతదుష్టచిత్తమ్ ।
సిక్త్వా తు మామవ కళాధర కాంతికాంత్యా
వల్లీశనాథ మమ దేహి కరావలంబమ్ ॥ 8 ॥

సుబ్రహ్మణ్యాష్టకం పుణ్యం యే పఠంతి ద్విజోత్తమాః ।
తే సర్వే ముక్తిమాయాంతి సుబ్రహ్మణ్యప్రసాదతః ॥ 9 ॥`;

const SUBRAHMANYA_ASHTAKAM_EN = `he svāminātha karuṇākara dīnabandho
śrīpārvatīśamukhapaṅkajapadmabandho |
śrīśādidevagaṇapūjitapādapadma
vallīśanātha mama dehi karāvalambam || 1 ||

devādidevanuta devagaṇādhinātha
devendravandya mṛdupaṅkajamañjupāda |
devarṣināradamunīndrasugītakīrte
vallīśanātha mama dehi karāvalambam || 2 ||

nityānnadānaniratākhilalokanātha
nityādidevanuta nirmalacittarūpa |
nityotsavaprada nirantarabhaktapoṣa
vallīśanātha mama dehi karāvalambam || 3 ||

krauñcāsurendraparikhaṇḍana śaktiśūla
cāpādiśastraparimaṇḍitadivyapāṇe |
śrīkuṇḍalīśa dhṛtatuṇḍa śikhīndravāha
vallīśanātha mama dehi karāvalambam || 4 ||

devādidevarathamaṇḍalamadhyavedya
devendrapīṭhanagaraṃ dṛḍhacāpahastam |
śūraṃ nihatya surakoṭibhirīḍyamāna
vallīśanātha mama dehi karāvalambam || 5 ||

hīrādiratnavarayuktakirīṭahāra
keyūrakuṇḍalalasatkavacābhirāma |
he vīra tārakajayā'maravṛndavandya
vallīśanātha mama dehi karāvalambam || 6 ||

pañcākṣarādimanumantritagāṅgatoyaiḥ
pañcāmṛtaiḥ pramuditendramukhairmunīndraiḥ |
paṭṭābhiṣikta hariyukta parāsanātha
vallīśanātha mama dehi karāvalambam || 7 ||

śrīkārtikeya karuṇāmṛtapūrṇadṛṣṭyā
kāmādirogakaluṣīkṛtaduṣṭacittam |
siktvā tu māmava kalādhara kāntikāntyā
vallīśanātha mama dehi karāvalambam || 8 ||

subrahmaṇyāṣṭakaṃ puṇyaṃ ye paṭhanti dvijottamāḥ |
te sarve muktimāyānti subrahmaṇyaprasādataḥ || 9 ||`;

const MAHALAKSHMI_ASHTAKAM_TE = `నమస్తేఽస్తు మహామాయే శ్రీపీఠే సురపూజితే ।
శంఖచక్రగదాహస్తే మహాలక్ష్మి నమోఽస్తు తే ॥ 1 ॥

నమస్తే గరుడారూఢే కోలాసురభయంకరి ।
సర్వపాపహరే దేవి మహాలక్ష్మి నమోఽస్తు తే ॥ 2 ॥

సర్వజ్ఞే సర్వవరదే సర్వదుష్టభయంకరి ।
సర్వదుఃఖహరే దేవి మహాలక్ష్మి నమోఽస్తు తే ॥ 3 ॥

సిద్ధిబుద్ధిప్రదే దేవి భుక్తిముక్తిప్రదాయిని ।
మంత్రమూర్తే సదా దేవి మహాలక్ష్మి నమోఽస్తు తే ॥ 4 ॥

ఆద్యంతరహితే దేవి ఆద్యశక్తి మహేశ్వరి ।
యోగజే యోగసంభూతే మహాలక్ష్మి నమోఽస్తు తే ॥ 5 ॥

స్థూలసూక్ష్మమహారౌద్రే మహాశక్తి మహోదరే ।
మహాపాపహరే దేవి మహాలక్ష్మి నమోఽస్తు తే ॥ 6 ॥

పద్మాసనస్థితే దేవి పరబ్రహ్మస్వరూపిణి ।
పరమేశి జగన్మాతర్మహాలక్ష్మి నమోఽస్తు తే ॥ 7 ॥

శ్వేతాంబరధరే దేవి నానాలంకారభూషితే ।
జగత్స్థితే జగన్మాతర్మహాలక్ష్మి నమోఽస్తు తే ॥ 8 ॥

మహాలక్ష్మ్యష్టకం స్తోత్రం యః పఠేద్భక్తిమాన్నరః ।
సర్వసిద్ధిమవాప్నోతి రాజ్యం ప్రాప్నోతి సర్వదా ॥ 9 ॥

ఏకకాలే పఠేన్నిత్యం మహాపాపవినాశనమ్ ।
ద్వికాలం యః పఠేన్నిత్యం ధనధాన్యసమన్వితః ॥ 10 ॥

త్రికాలం యః పఠేన్నిత్యం మహాశత్రువినాశనమ్ ।
మహాలక్ష్మీర్భవేన్నిత్యం ప్రసన్నా వరదా శుభా ॥ 11 ॥`;

const MAHALAKSHMI_ASHTAKAM_EN = `namaste'stu mahāmāye śrīpīṭhe surapūjite |
śaṅkhacakragadāhaste mahālakṣmi namo'stu te || 1 ||

namaste garuḍārūḍhe kolāsurabhayaṅkari |
sarvapāpahare devi mahālakṣmi namo'stu te || 2 ||

sarvajñe sarvavarade sarvaduṣṭabhayaṅkari |
sarvaduḥkhahare devi mahālakṣmi namo'stu te || 3 ||

siddhibuddhiprade devi bhuktimuktipradāyini |
mantramūrte sadā devi mahālakṣmi namo'stu te || 4 ||

ādyantarahite devi ādyaśakti maheśvari |
yogaje yogasambhūte mahālakṣmi namo'stu te || 5 ||

sthūlasūkṣmamahāraudre mahāśakti mahodare |
mahāpāpahare devi mahālakṣmi namo'stu te || 6 ||

padmāsanasthite devi parabrahmasvarūpiṇi |
parameśi jaganmātarmahālakṣmi namo'stu te || 7 ||

śvetāmbaradhare devi nānālaṅkārabhūṣite |
jagatsthite jaganmātarmahālakṣmi namo'stu te || 8 ||

mahālakṣmyaṣṭakaṃ stotraṃ yaḥ paṭhedbhaktimānnaraḥ |
sarvasiddhimavāpnoti rājyaṃ prāpnoti sarvadā || 9 ||

ekakāle paṭhennityaṃ mahāpāpavināśanam |
dvikālaṃ yaḥ paṭhennityaṃ dhanadhānyasamanvitaḥ || 10 ||

trikālaṃ yaḥ paṭhennityaṃ mahāśatruvināśanam |
mahālakṣmīrbhavennityaṃ prasannā varadā śubhā || 11 ||`;

const ACHYUTA_ASHTAKAM_TE = `అచ్యుతం కేశవం రామనారాయణం కృష్ణదామోదరం వాసుదేవం హరిమ్ ।
శ్రీధరం మాధవం గోపికావల్లభం జానకీనాయకం రామచంద్రం భజే ॥ 1 ॥

అచ్యుతం కేశవం సత్యభామాధవం మాధవం శ్రీధరం రాధికారాధితమ్ ।
ఇందిరామందిరం చేతసా సుందరం దేవకీనందనం నందజం సందధే ॥ 2 ॥

విష్ణవే జిష్ణవే శంఖినే చక్రిణే రుక్మిణీరాగిణే జానకీజానయే ।
వల్లవీవల్లభాయార్చితాయాత్మనే కంసవిధ్వంసినే వంశినే తే నమః ॥ 3 ॥

కృష్ణ గోవింద హే రామ నారాయణ శ్రీపతే వాసుదేవాజిత శ్రీనిధే ।
అచ్యుతానంత హే మాధవాధోక్షజ ద్వారకానాయక ద్రౌపదీరక్షక ॥ 4 ॥

రాక్షసక్షోభితః సీతయా శోభితో దండకారణ్యభూపుణ్యతాకారణః ।
లక్ష్మణేనాన్వితో వానరైః సేవితోఽగస్త్యసంపూజితో రాఘవః పాతు మామ్ ॥ 5 ॥

ధేనుకారిష్టకానిష్టకృద్ద్వేషిణాం కేశిహా కంసహృద్వంశికావాదకః ।
పూతనాకోపకః సూరజాఖేలనో బాలగోపాలకః పాతు మాం సర్వదా ॥ 6 ॥

విద్యుదుద్యోతవత్ప్రస్ఫురద్వాససం ప్రావృడంభోదవత్ప్రోల్లసద్విగ్రహమ్ ।
వన్యయా మాలయా శోభితోరఃస్థలం లోహితాంఘ్రిద్వయం వారిజాక్షం భజే ॥ 7 ॥

కుంచితైః కుంతలైర్భ్రాజమానాననం రత్నమౌళిం లసత్కుండలం గండయోః ।
హారకేయూరకం కంకణప్రోజ్జ్వలం కింకిణీమంజులం శ్యామలం తం భజే ॥ 8 ॥

అచ్యుతస్యాష్టకం యః పఠేదిష్టదం ప్రేమతః ప్రత్యహం పూరుషః సస్పృహమ్ ।
వృత్తతః సుందరం కర్తృవిశ్వంభరం తస్య వశ్యో హరిర్జాయతే సత్వరమ్ ॥ 9 ॥`;

const ACHYUTA_ASHTAKAM_EN = `acyutaṃ keśavaṃ rāmanārāyaṇaṃ kṛṣṇadāmodaraṃ vāsudevaṃ harim |
śrīdharaṃ mādhavaṃ gopikāvallabhaṃ jānakīnāyakaṃ rāmacandraṃ bhaje || 1 ||

acyutaṃ keśavaṃ satyabhāmādhavaṃ mādhavaṃ śrīdharaṃ rādhikārādhitam |
indirāmandiraṃ cetasā sundaraṃ devakīnandanaṃ nandajaṃ sandadhe || 2 ||

viṣṇave jiṣṇave śaṅkhine cakriṇe rukmiṇīrāgiṇe jānakījānaye |
vallavīvallabhāyārcitāyātmane kaṃsavidhvaṃsine vaṃśine te namaḥ || 3 ||

kṛṣṇa govinda he rāma nārāyaṇa śrīpate vāsudevājita śrīnidhe |
acyutānanta he mādhavādhokṣaja dvārakānāyaka draupadīrakṣaka || 4 ||

rākṣasakṣobhitaḥ sītayā śobhito daṇḍakāraṇyabhūpuṇyatākāraṇaḥ |
lakṣmaṇenānvito vānaraiḥ sevito'gastyasampūjito rāghavaḥ pātu mām || 5 ||

dhenukāriṣṭakāniṣṭakṛddveṣiṇāṃ keśihā kaṃsahṛdvaṃśikāvādakaḥ |
pūtanākopakaḥ sūrajākhelano bālagopālakaḥ pātu māṃ sarvadā || 6 ||

vidyududyotavatprasphuradvāsasaṃ prāvṛḍambhodavatprollasadvigraham |
vanyayā mālayā śobhitoraḥsthalaṃ lohitāṅghridvayaṃ vārijākṣaṃ bhaje || 7 ||

kuñcitaiḥ kuntalairbhrājamānānanaṃ ratnamauliṃ lasatkuṇḍalaṃ gaṇḍayoḥ |
hārakeyūrakaṃ kaṅkaṇaprojjvalaṃ kiṅkiṇīmañjulaṃ śyāmalaṃ taṃ bhaje || 8 ||

acyutasyāṣṭakaṃ yaḥ paṭhediṣṭadaṃ premataḥ pratyahaṃ pūruṣaḥ saspṛham |
vṛttataḥ sundaraṃ kartṛviśvambharaṃ tasya vaśyo harirjāyate satvaram || 9 ||`;

const SURYA_ASHTAKAM_TE = `ఆదిదేవ నమస్తుభ్యం ప్రసీద మమ భాస్కర ।
దివాకర నమస్తుభ్యం ప్రభాకర నమోఽస్తు తే ॥ 1 ॥

సప్తాశ్వరథమారూఢం ప్రచండం కశ్యపాత్మజమ్ ।
శ్వేతపద్మధరం దేవం తం సూర్యం ప్రణమామ్యహమ్ ॥ 2 ॥

లోహితం రథమారూఢం సర్వలోకపితామహమ్ ।
మహాపాపహరం దేవం తం సూర్యం ప్రణమామ్యహమ్ ॥ 3 ॥

త్రైగుణ్యం చ మహాశూరం బ్రహ్మవిష్ణుమహేశ్వరమ్ ।
మహాపాపహరం దేవం తం సూర్యం ప్రణమామ్యహమ్ ॥ 4 ॥

బృంహితం తేజసాం పుంజం వాయుమాకాశమేవ చ ।
ప్రభుం చ సర్వలోకానాం తం సూర్యం ప్రణమామ్యహమ్ ॥ 5 ॥

బంధూకపుష్పసంకాశం హారకుండలభూషితమ్ ।
ఏకచక్రధరం దేవం తం సూర్యం ప్రణమామ్యహమ్ ॥ 6 ॥

తం సూర్యం జగతాం నాథం జ్ఞానవిజ్ఞానమోక్షదమ్ ।
మహాపాపహరం దేవం తం సూర్యం ప్రణమామ్యహమ్ ॥ 7 ॥

సూర్యాష్టకం పఠేన్నిత్యం గ్రహపీడాప్రణాశనమ్ ।
అపుత్రో లభతే పుత్రం దరిద్రో ధనవాన్ భవేత్ ॥ 8 ॥

ఆమిషం మధుపానం చ యః కరోతి రవేర్దినే ।
సప్తజన్మ భవేద్రోగీ ప్రతిజన్మ దరిద్రతా ॥ 9 ॥`;

const SURYA_ASHTAKAM_EN = `ādideva namastubhyaṃ prasīda mama bhāskara |
divākara namastubhyaṃ prabhākara namo'stu te || 1 ||

saptāśvarathamārūḍhaṃ pracaṇḍaṃ kaśyapātmajam |
śvetapadmadharaṃ devaṃ taṃ sūryaṃ praṇamāmyaham || 2 ||

lohitaṃ rathamārūḍhaṃ sarvalokapitāmaham |
mahāpāpaharaṃ devaṃ taṃ sūryaṃ praṇamāmyaham || 3 ||

traiguṇyaṃ ca mahāśūraṃ brahmaviṣṇumaheśvaram |
mahāpāpaharaṃ devaṃ taṃ sūryaṃ praṇamāmyaham || 4 ||

bṛṃhitaṃ tejasāṃ puñjaṃ vāyumākāśameva ca |
prabhuṃ ca sarvalokānāṃ taṃ sūryaṃ praṇamāmyaham || 5 ||

bandhūkapuṣpasaṅkāśaṃ hārakuṇḍalabhūṣitam |
ekacakradharaṃ devaṃ taṃ sūryaṃ praṇamāmyaham || 6 ||

taṃ sūryaṃ jagatāṃ nāthaṃ jñānavijñānamokṣadam |
mahāpāpaharaṃ devaṃ taṃ sūryaṃ praṇamāmyaham || 7 ||

sūryāṣṭakaṃ paṭhennityaṃ grahapīḍāpraṇāśanam |
aputro labhate putraṃ daridro dhanavān bhavet || 8 ||

āmiṣaṃ madhupānaṃ ca yaḥ karoti raverdine |
saptajanma bhavedrogī pratijanma daridratā || 9 ||`;

const SHIVA_PANCHAKSHARA_TE = `నాగేంద్రహారాయ త్రిలోచనాయ భస్మాంగరాగాయ మహేశ్వరాయ ।
నిత్యాయ శుద్ధాయ దిగంబరాయ తస్మై నకారాయ నమః శివాయ ॥ 1 ॥

మందాకినీసలిలచందనచర్చితాయ నందీశ్వరప్రమథనాథమహేశ్వరాయ ।
మందారపుష్పబహుపుష్పసుపూజితాయ తస్మై మకారాయ నమః శివాయ ॥ 2 ॥

శివాయ గౌరీవదనాబ్జబృందసూర్యాయ దక్షాధ్వరనాశకాయ ।
శ్రీనీలకంఠాయ వృషధ్వజాయ తస్మై శికారాయ నమః శివాయ ॥ 3 ॥

వసిష్ఠకుంభోద్భవగౌతమార్యమునీంద్రదేవార్చితశేఖరాయ ।
చంద్రార్కవైశ్వానరలోచనాయ తస్మై వకారాయ నమః శివాయ ॥ 4 ॥

యజ్ఞస్వరూపాయ జటాధరాయ పినాకహస్తాయ సనాతనాయ ।
దివ్యాయ దేవాయ దిగంబరాయ తస్మై యకారాయ నమః శివాయ ॥ 5 ॥

పంచాక్షరమిదం పుణ్యం యః పఠేచ్ఛివసన్నిధౌ ।
శివలోకమవాప్నోతి శివేన సహ మోదతే ॥ 6 ॥`;

const SHIVA_PANCHAKSHARA_EN = `nāgendrahārāya trilocanāya bhasmāṅgarāgāya maheśvarāya |
nityāya śuddhāya digambarāya tasmai nakārāya namaḥ śivāya || 1 ||

mandākinīsalilacandanacarcitāya nandīśvarapramathanāthamaheśvarāya |
mandārapuṣpabahupuṣpasupūjitāya tasmai makārāya namaḥ śivāya || 2 ||

śivāya gaurīvadanābjabṛndasūryāya dakṣādhvaranāśakāya |
śrīnīlakaṇṭhāya vṛṣadhvajāya tasmai śikārāya namaḥ śivāya || 3 ||

vasiṣṭhakumbhodbhavagautamāryamunīndradevārcitaśekharāya |
candrārkavaiśvānaralocanāya tasmai vakārāya namaḥ śivāya || 4 ||

yajñasvarūpāya jaṭādharāya pinākahastāya sanātanāya |
divyāya devāya digambarāya tasmai yakārāya namaḥ śivāya || 5 ||

pañcākṣaramidaṃ puṇyaṃ yaḥ paṭhecchivasannidhau |
śivalokamavāpnoti śivena saha modate || 6 ||`;

const HANUMAN_PANCHARATNAM_TE = `వీతాఖిలవిషయేచ్ఛం జాతానందాశ్రుపులకమత్యచ్ఛమ్ ।
సీతాపతిదూతాద్యం వాతాత్మజమద్య భావయే హృద్యమ్ ॥ 1 ॥

తరుణారుణముఖకమలం కరుణారసపూరపూరితాపాంగమ్ ।
సంజీవనమాశాసే మంజులమహిమానమంజనాభాగ్యమ్ ॥ 2 ॥

శంబరవైరిశరాతిగమంబుజదళవిపులలోచనోదారమ్ ।
కంబుగళమనిలదిష్టం బింబజ్వలితోష్ఠమేకమవలంబే ॥ 3 ॥

దూరీకృతసీతార్తిః ప్రకటీకృతరామవైభవస్ఫూర్తిః ।
దారితదశముఖకీర్తిః పురతో మమ భాతు హనుమతో మూర్తిః ॥ 4 ॥

వానరనికరధ్యక్షం దానవకుల కుముదరవికరసదృశమ్ ।
దీనజనావనదీక్షం పవనతపఃపాకపుంజమద్రాక్షమ్ ॥ 5 ॥

ఏతత్పవనసుతస్య స్తోత్రం యః పఠతి పంచరత్నాఖ్యమ్ ।
చిరమిహ నిఖిలాన్ భోగాన్ భుంక్త్వా శ్రీరామభక్తిభాగ్భవతి ॥ 6 ॥`;

const HANUMAN_PANCHARATNAM_EN = `vītākhilaviṣayecchaṃ jātānandāśrupulakamatyaccham |
sītāpatidūtādyaṃ vātātmajamadya bhāvaye hṛdyam || 1 ||

taruṇāruṇamukhakamalaṃ karuṇārasapūrapūritāpāṅgam |
sañjīvanamāśāse mañjulamahimānamañjanābhāgyam || 2 ||

śambaravairiśarātigamambujadalavipulalocanodāram |
kambugalamaniladiṣṭaṃ bimbajvalitoṣṭhamekamavalambe || 3 ||

dūrīkṛtasītārtiḥ prakaṭīkṛtarāmavaibhavasphūrtiḥ |
dāritadaśamukhakīrtiḥ purato mama bhātu hanumato mūrtiḥ || 4 ||

vānaranikarādhyakṣaṃ dānavakulakumudaravikarasadṛśam |
dīnajanāvanadīkṣaṃ pavanatapaḥpākapuñjamadrākṣam || 5 ||

etatpavanasutasya stotraṃ yaḥ paṭhati pañcaratnākhyam |
ciramiha nikhilān bhogān bhuṅktvā śrīrāmabhaktibhāgbhavati || 6 ||`;

const GURU_ASHTAKAM_TE = `శరీరం సురూపం తథా వా కళత్రం యశశ్చారు చిత్రం ధనం మేరుతుల్యమ్ ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 1 ॥

కళత్రం ధనం పుత్రపౌత్రాది సర్వం గృహం బాంధవాః సర్వమేతద్ధి జాతమ్ ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 2 ॥

షడంగాదివేదో ముఖే శాస్త్రవిద్యా కవిత్వాది గద్యం సుపద్యం కరోతి ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 3 ॥

విదేశేషు మాన్యః స్వదేశేషు ధన్యః సదాచారవృత్తేషు మత్తో న చాన్యః ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 4 ॥

క్షమామండలే భూపభూపాలబృందైః సదా సేవితం యస్య పాదారవిందమ్ ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 5 ॥

యశో మే గతం దిక్షు దానప్రతాపాజ్జగద్వస్తు సర్వం కరే యత్ప్రసాదాత్ ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 6 ॥

న భోగే న యోగే న వా వాజిరాజౌ న కాంతాముఖే నైవ విత్తేషు చిత్తమ్ ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 7 ॥

అరణ్యే న వా స్వస్య గేహే న కార్యే న దేహే మనో వర్తతే మే త్వనర్ఘ్యే ।
మనశ్చేన్న లగ్నం గురోరంఘ్రిపద్మే తతః కిం తతః కిం తతః కిం తతః కిమ్ ॥ 8 ॥

గురోరష్టకం యః పఠేత్పుణ్యదేహీ యతిర్భూపతిర్బ్రహ్మచారీ చ గేహీ ।
లభేద్వాంఛితార్థం పదం బ్రహ్మసంజ్ఞం గురోరుక్తవాక్యే మనో యస్య లగ్నమ్ ॥ 9 ॥`;

const GURU_ASHTAKAM_EN = `śarīraṃ surūpaṃ tathā vā kalatraṃ yaśaścāru citraṃ dhanaṃ merutulyam |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 1 ||

kalatraṃ dhanaṃ putrapautrādi sarvaṃ gṛhaṃ bāndhavāḥ sarvametaddhi jātam |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 2 ||

ṣaḍaṅgādivedo mukhe śāstravidyā kavitvādi gadyaṃ supadyaṃ karoti |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 3 ||

videśeṣu mānyaḥ svadeśeṣu dhanyaḥ sadācāravṛtteṣu matto na cānyaḥ |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 4 ||

kṣamāmaṇḍale bhūpabhūpālabṛndaiḥ sadā sevitaṃ yasya pādāravindam |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 5 ||

yaśo me gataṃ dikṣu dānapratāpājjagadvastu sarvaṃ kare yatprasādāt |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 6 ||

na bhoge na yoge na vā vājirājau na kāntāmukhe naiva vitteṣu cittam |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 7 ||

araṇye na vā svasya gehe na kārye na dehe mano vartate me tvanarghye |
manaścenna lagnaṃ guroraṅghripadme tataḥ kiṃ tataḥ kiṃ tataḥ kiṃ tataḥ kim || 8 ||

guroraṣṭakaṃ yaḥ paṭhetpuṇyadehī yatirbhūpatirbrahmacārī ca gehī |
labhedvāñchitārthaṃ padaṃ brahmasaṃjñaṃ guroruktavākye mano yasya lagnam || 9 ||`;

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
  "subrahmanya-ashtakam": {
    id: "subrahmanya-ashtakam",
    title: { te: "శ్రీ సుబ్రహ్మణ్యాష్టకం (కరావలంబ స్తోత్రం)", en: "Sri Subrahmanyashtakam (Karavalamba Stotram)" },
    author: SHANKARA,
    text: { te: SUBRAHMANYA_ASHTAKAM_TE, en: SUBRAHMANYA_ASHTAKAM_EN },
  },
  "devi-aparadha-kshamapana": {
    id: "devi-aparadha-kshamapana",
    title: { te: "దేవీ అపరాధ క్షమాపణ స్తోత్రం", en: "Devi Aparadha Kshamapana Stotram" },
    author: SHANKARA,
    text: { te: DEVI_APARADHA_TE, en: DEVI_APARADHA_EN },
  },
  "mahalakshmi-ashtakam": {
    id: "mahalakshmi-ashtakam",
    title: { te: "శ్రీ మహాలక్ష్మ్యష్టకం", en: "Sri Mahalakshmi Ashtakam" },
    author: { te: "ఇంద్ర కృతం (పద్మ పురాణం)", en: "Indra Krutam (Padma Puranam)" },
    text: { te: MAHALAKSHMI_ASHTAKAM_TE, en: MAHALAKSHMI_ASHTAKAM_EN },
  },
  "achyuta-ashtakam": {
    id: "achyuta-ashtakam",
    title: { te: "శ్రీ అచ్యుతాష్టకం", en: "Sri Achyutashtakam" },
    author: SHANKARA,
    text: { te: ACHYUTA_ASHTAKAM_TE, en: ACHYUTA_ASHTAKAM_EN },
  },
  "surya-ashtakam": {
    id: "surya-ashtakam",
    title: { te: "శ్రీ సూర్యాష్టకం", en: "Sri Suryashtakam" },
    author: { te: "సాంబ కృతం", en: "Samba Krutam" },
    text: { te: SURYA_ASHTAKAM_TE, en: SURYA_ASHTAKAM_EN },
  },
  "shiva-panchakshara": {
    id: "shiva-panchakshara",
    title: { te: "శ్రీ శివ పంచాక్షర స్తోత్రం", en: "Sri Shiva Panchakshara Stotram" },
    author: SHANKARA,
    text: { te: SHIVA_PANCHAKSHARA_TE, en: SHIVA_PANCHAKSHARA_EN },
  },
  "hanuman-pancharatnam": {
    id: "hanuman-pancharatnam",
    title: { te: "శ్రీ హనుమత్ పంచరత్నం", en: "Sri Hanumat Pancharatnam" },
    author: SHANKARA,
    text: { te: HANUMAN_PANCHARATNAM_TE, en: HANUMAN_PANCHARATNAM_EN },
  },
  "guru-ashtakam": {
    id: "guru-ashtakam",
    title: { te: "శ్రీ గురు అష్టకం", en: "Sri Guru Ashtakam" },
    author: SHANKARA,
    text: { te: GURU_ASHTAKAM_TE, en: GURU_ASHTAKAM_EN },
  },
};

/**
 * Day-of-week (0 = Sunday .. 6 = Saturday) stotra recommendations.
 * Multiple stotras per weekday are supported; every stotram is 100% complete.
 */
export const WEEKDAY_STOTRA_IDS: Record<number, string[]> = {
  0: ["surya-ashtakam"], // Sunday — Surya
  1: ["shiva-panchakshara", "linga-ashtakam"], // Monday — Shiva
  2: ["hanuman-pancharatnam", "subrahmanya-ashtakam"], // Tuesday — Hanuman & Subrahmanya
  3: ["ganesh-pancharatnam"], // Wednesday — Ganapathi
  4: ["guru-ashtakam"], // Thursday — Guru / Dakshinamurthy
  5: ["mahalakshmi-ashtakam", "devi-aparadha-kshamapana"], // Friday — Devi / Lakshmi
  6: ["hanuman-pancharatnam", "achyuta-ashtakam"], // Saturday — Hanuman & Vishnu
};

export function getStotra(id: string | null | undefined): StotraInfo | null {
  if (!id) return null;
  return STOTRAS[id] ?? null;
}

export function getWeekdayStotras(weekday: number): StotraInfo[] {
  const ids = WEEKDAY_STOTRA_IDS[weekday] ?? [];
  return ids.map((id) => STOTRAS[id]).filter((s): s is StotraInfo => Boolean(s));
}
