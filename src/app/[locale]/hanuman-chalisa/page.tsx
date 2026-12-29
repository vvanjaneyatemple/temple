import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { PageContainer, PageHeader } from "@/components/page-shell";

const DOHA_START = {
  te: [
    "శ్రీ గురు చరణ సరోజ రజ నిజమన ముకుర సుధారి ।",
    "వరణౌ రఘువర విమలయశ జో దాయక ఫలచారి ॥",
    "బుద్ధిహీన తనుజానికై సుమిరౌ పవన కుమార ।",
    "బల బుద్ధి విద్యా దేహు మోహి హరహు కలేశ వికార ॥",
  ],
  en: [
    "Shri Guru Charan Saroj Raj, Nij Manu Mukuru Sudhari |",
    "Baranau Raghubar Bimal Jasu, Jo Dayaku Phala Chari ||",
    "Budhiheen Tanu Janike, Sumirau Pavan Kumar |",
    "Bal Budhi Vidya Dehu Mohi, Harahu Kalesh Bikar ||",
  ],
};

const CHAUPAIS = {
  te: [
    "జయ హనుమాన జ్ఞాన గుణ సాగర । జయ కపీశ తిహు లోక ఉజాగర ॥ 1 ॥",
    "రామదూత అతులిత బలధామా । అంజని పుత్ర పవనసుత నామా ॥ 2 ॥",
    "మహావీర విక్రమ బజరంగీ । కుమతి నివార సుమతి కే సంగీ ॥ 3 ॥",
    "కంచన వరణ విరాజ సువేశా । కానన కుండల కుంచిత కేశా ॥ 4 ॥",
    "హాథవజ్ర ఔ ధ్వజా విరాజై । కాంథే మూంజ జనేవూ సాజై ॥ 5 ॥",
    "శంకర సువన కేసరీ నందన । తేజ ప్రతాప మహాజగ వందన ॥ 6 ॥",
    "విద్యావాన గుణీ అతి చాతుర । రామ కాజ కరిబే కో ఆతుర ॥ 7 ॥",
    "ప్రభు చరిత్ర సునిబే కో రసియా । రామలఖన సీతా మన బసియా ॥ 8 ॥",
    "సూక్ష్మ రూపధరి సియహి దిఖావా । వికట రూపధరి లంక జరావా ॥ 9 ॥",
    "భీమ రూపధరి అసుర సంహారే । రామచంద్ర కే కాజ సంవారే ॥ 10 ॥",
    "లాయ సజీవన లఖన జియాయే । శ్రీ రఘువీర హరషి ఉర లాయే ॥ 11 ॥",
    "రఘుపతి కీన్హీ బహుత బడాయీ । తుమ మమ ప్రియ భరతహి సమ భాయీ ॥ 12 ॥",
    "సహస బదన తుమ్హరో యశ గావై । అస కహి శ్రీపతి కంఠ లగావై ॥ 13 ॥",
    "సనకాదిక బ్రహ్మాది మునీశా । నారద శారద సహిత అహీశా ॥ 14 ॥",
    "యమ కుబేర దిగపాల జహాం తే । కవి కోవిద కహి సకే కహాం తే ॥ 15 ॥",
    "తుమ ఉపకార సుగ్రీవహి కీన్హా । రామ మిలాయ రాజపద దీన్హా ॥ 16 ॥",
    "తుమ్హరో మంత్ర విభీషణ మానా । లంకేశ్వర భయే సబ జగ జానా ॥ 17 ॥",
    "యుగ సహస్ర యోజన పర భానూ । లీల్యో తాహి మధుర ఫల జానూ ॥ 18 ॥",
    "ప్రభు ముద్రికా మేలి ముఖ మాహీ । జలధి లాంఘి గయే అచరజ నాహీ ॥ 19 ॥",
    "దుర్గమ కాజ జగత కే జేతే । సుగమ అనుగ్రహ తుమ్హరే తేతే ॥ 20 ॥",
    "రామ దుఆరే తుమ రఖవారే । హోత న ఆజ్ఞా బిను పైసారే ॥ 21 ॥",
    "సబ సుఖ లహై తుమ్హారీ శరణా । తుమ రక్షక కాహూ కో డర నా ॥ 22 ॥",
    "ఆపన తేజ సమ్హారో ఆపై । తీనోం లోక హాంక తే కాంపై ॥ 23 ॥",
    "భూత పిశాచ నికట నహి ఆవై । మహావీర జబ నామ సునావై ॥ 24 ॥",
    "నాసై రోగ హరై సబ పీరా । జపత నిరంతర హనుమత వీరా ॥ 25 ॥",
    "సంకట తే హనుమాన ఛుడావై । మన క్రమ వచన ధ్యాన జో లావై ॥ 26 ॥",
    "సబ పర రామ తపస్వీ రాజా । తినకే కాజ సకల తుమ సాజా ॥ 27 ॥",
    "ఔర మనోరథ జో కోయి లావై । సోయి అమిత జీవన ఫల పావై ॥ 28 ॥",
    "చారోం యుగ ప్రతాప తుమ్హారా । హై ప్రసిద్ధ జగత ఉజియారా ॥ 29 ॥",
    "సాధు సంత కే తుమ రఖవారే । అసుర నికందన రామ దులారే ॥ 30 ॥",
    "అష్టసిద్ధి నవ నిధి కే దాతా । అస వర దీన జానకీ మాతా ॥ 31 ॥",
    "రామ రసాయన తుమ్హరే పాసా । సదా రహో రఘుపతి కే దాసా ॥ 32 ॥",
    "తుమ్హరే భజన రామ కో పావై । జనమ జనమ కే దుఖ బిసరావై ॥ 33 ॥",
    "అంతకాల రఘువర పుర జాయీ । జహాం జన్మ హరిభక్త కహాయీ ॥ 34 ॥",
    "ఔర దేవతా చిత్త న ధరయీ । హనుమత సేయి సర్వ సుఖ కరయీ ॥ 35 ॥",
    "సంకట కటై మిటై సబ పీరా । జో సుమిరై హనుమత బలవీరా ॥ 36 ॥",
    "జై జై జై హనుమాన గోసాయీ । కృపా కరహు గురుదేవ కీ నాయీ ॥ 37 ॥",
    "జో శత వార పాఠ కర కోయీ । ఛూటహి బంది మహా సుఖ హోయీ ॥ 38 ॥",
    "జో యహ పఢై హనుమాన చాలీసా । హోయ సిద్ధి సాఖీ గౌరీశా ॥ 39 ॥",
    "తులసీదాస సదా హరి చేరా । కీజై నాథ హృదయ మహ డేరా ॥ 40 ॥",
  ],
  en: [
    "Jaya Hanuman Gyan Gun Sagar | Jaya Kapis Tihun Lok Ujagar || 1 ||",
    "Ram Doot Atulit Bal Dhama | Anjani-Putra Pavan Sut Nama || 2 ||",
    "Mahabir Vikram Bajrangi | Kumati Nivar Sumati Ke Sangi || 3 ||",
    "Kanchan Varan Viraj Subesa | Kanan Kundal Kunchit Kesa || 4 ||",
    "Hath Vajra Aur Dhwaja Viraje | Kandhe Moonj Janeu Saje || 5 ||",
    "Shankar Suvan Kesari Nandan | Tej Pratap Maha Jag Vandan || 6 ||",
    "Vidyavan Guni Ati Chatur | Ram Kaj Karibe Ko Aatur || 7 ||",
    "Prabhu Charitra Sunibe Ko Rasiya | Ram Lakhan Sita Man Basiya || 8 ||",
    "Sukshma Roop Dhari Siyahi Dikhava | Vikat Roop Dhari Lank Jarava || 9 ||",
    "Bhim Roop Dhari Asur Sanhare | Ramachandra Ke Kaj Sanvare || 10 ||",
    "Laye Sanjivan Lakhan Jiyaye | Shri Raghuvir Harashi Ur Laye || 11 ||",
    "Raghupati Kinhi Bahut Badai | Tum Mama Priya Bharat Hi Sam Bhai || 12 ||",
    "Sahas Badan Tumharo Yash Gave | As Kahi Shripati Kanth Lagave || 13 ||",
    "Sanakadik Brahmadi Munisa | Narad Sarad Sahit Ahisa || 14 ||",
    "Yam Kuber Digpal Jahan Te | Kavi Kovid Kahi Sake Kahan Te || 15 ||",
    "Tum Upkar Sugrivahi Kinha | Ram Milaye Rajpad Dinha || 16 ||",
    "Tumharo Mantra Vibhishan Mana | Lankeshwar Bhaye Sab Jag Jana || 17 ||",
    "Yug Sahasra Yojan Par Bhanu | Lilyo Tahi Madhur Phal Janu || 18 ||",
    "Prabhu Mudrika Meli Mukh Mahi | Jaladhi Langhi Gaye Acharaj Nahi || 19 ||",
    "Durgam Kaj Jagat Ke Jete | Sugam Anugraha Tumhare Tete || 20 ||",
    "Ram Duare Tum Rakhvare | Hot Na Agya Binu Paisare || 21 ||",
    "Sab Sukh Lahe Tumhari Sarna | Tum Rakshak Kahu Ko Dar Na || 22 ||",
    "Aapan Tej Samharo Aapai | Tinon Lok Hank Te Kampai || 23 ||",
    "Bhoot Pisach Nikat Nahi Aave | Mahabir Jab Naam Sunave || 24 ||",
    "Nase Rog Hare Sab Pira | Japat Nirantar Hanumat Bira || 25 ||",
    "Sankat Te Hanuman Chhudave | Man Kram Vachan Dhyan Jo Lave || 26 ||",
    "Sab Par Ram Tapasvi Raja | Tin Ke Kaj Sakal Tum Saja || 27 ||",
    "Aur Manorath Jo Koi Lave | Soi Amit Jeevan Phal Pave || 28 ||",
    "Charon Yug Pratap Tumhara | Hai Prasiddh Jagat Ujiyara || 29 ||",
    "Sadhu Sant Ke Tum Rakhvare | Asur Nikandan Ram Dulare || 30 ||",
    "Ashta Siddhi Nau Nidhi Ke Data | As Var Deen Janaki Mata || 31 ||",
    "Ram Rasayan Tumhare Pasa | Sada Raho Raghupati Ke Dasa || 32 ||",
    "Tumhare Bhajan Ram Ko Pave | Janam Janam Ke Dukh Bisrave || 33 ||",
    "Anta Kal Raghuvar Pur Jayi | Jahan Janma Hari-Bhakt Kahayi || 34 ||",
    "Aur Devta Chitt Na Dharayi | Hanumat Sei Sarva Sukh Karayi || 35 ||",
    "Sankat Kate Mite Sab Pira | Jo Sumire Hanumat Balbira || 36 ||",
    "Jai Jai Jai Hanuman Gosain | Kripa Karahu Gurudev Ki Nain || 37 ||",
    "Jo Sat Bar Path Kar Koi | Chhutahi Bandi Maha Sukh Hoi || 38 ||",
    "Jo Yah Padhe Hanuman Chalisa | Hoye Siddhi Sakhi Gaurisa || 39 ||",
    "Tulsidas Sada Hari Chera | Kijai Nath Hriday Mah Dera || 40 ||",
  ],
};

const DOHA_END = {
  te: [
    "పవన తనయ సంకట హరణ మంగళ మూర్తి రూప ।",
    "రామ లఖన సీతా సహిత హృదయ బసహు సురభూప ॥",
  ],
  en: [
    "Pavan Tanay Sankat Haran, Mangal Murati Roop |",
    "Ram Lakhan Sita Sahit, Hriday Basahu Sur Bhoop ||",
  ],
};

export default async function HanumanChalisaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;

  return (
    <>
      <PageHeader
        title={locale === "te" ? "శ్రీ హనుమాన్ చాలీసా" : "Sri Hanuman Chalisa"}
        subtitle={
          locale === "te"
            ? "గోస్వామి తులసీదాస్ విరచిత శ్రీ హనుమాన్ చాలీసా"
            : "Composed by Goswami Tulsidas"
        }
      />
      <PageContainer>
        <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-sand bg-white p-6 shadow-sm sm:p-8">
          <section className="rounded-xl bg-ivory p-4 text-center">
            <h2 className="font-serif text-sm font-bold uppercase tracking-wide text-maroon">
              {locale === "te" ? "దోహా" : "Doha"}
            </h2>
            <div className="mt-2 space-y-1 font-serif text-sm leading-relaxed text-stone-800 sm:text-base">
              {DOHA_START[locale].map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>

          <section className="space-y-2.5 text-center font-serif text-sm leading-relaxed text-stone-900 sm:text-base">
            <h2 className="text-sm font-bold uppercase tracking-wide text-maroon">
              {locale === "te" ? "చౌపాయి" : "Chaupai"}
            </h2>
            {CHAUPAIS[locale].map((line, i) => (
              <p key={i} className="border-b border-sand/50 pb-2 last:border-b-0">
                {line}
              </p>
            ))}
          </section>

          <section className="rounded-xl bg-ivory p-4 text-center">
            <h2 className="font-serif text-sm font-bold uppercase tracking-wide text-maroon">
              {locale === "te" ? "దోహా" : "Doha"}
            </h2>
            <div className="mt-2 space-y-1 font-serif text-sm leading-relaxed text-stone-800 sm:text-base">
              {DOHA_END[locale].map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        </article>
      </PageContainer>
    </>
  );
}
