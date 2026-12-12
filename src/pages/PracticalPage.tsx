import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Backpack,
  Car,
  Clock,
  CreditCard,
  HeartHandshake,
  Languages,
  Shirt,
  Smartphone,
  Droplets,
  Users,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { useSeo } from '../lib/seo';

const ITEMS = [
  {
    icon: Car,
    title: 'Parkeren & bereikbaarheid',
    body: 'Meestal is er betaald parkeren bij het ziekenhuis. Kom bij voorkeur met het openbaar vervoer of laat u brengen; na sommige onderzoeken mag u niet direct rijden.',
  },
  {
    icon: Clock,
    title: 'Hoe lang duurt het?',
    body: 'Reken op 1,5 tot 4 uur in totaal. De camera zelf staat 20–40 minuten aan; de wachttijd tussen injectie en scan is vaak het langste deel.',
  },
  {
    icon: Shirt,
    title: 'Wat trek ik aan?',
    body: 'Comfortabele kleding zonder metaal. Ritsen, knopen en bh-beugels kunnen het beeld verstoren. Een vest of shirt dat uit kan is handig.',
  },
  {
    icon: Backpack,
    title: 'Wat neem ik mee?',
    body: 'Uw afspraakbrief, identiteitsbewijs, medicatielijst en verzekeringspas. Een boek of telefoon helpt tijdens de wachttijd, maar niet tijdens de scan.',
  },
  {
    icon: Droplets,
    title: 'Toilet en hygiëne',
    body: 'Ga vóór de injectie naar het toilet en plas ook vlak voor de scan. Een volle blaas kan het bekkenbeeld verstoren.',
  },
  {
    icon: Smartphone,
    title: 'Telefoon en apparaten',
    body: 'Tijdens de scan laat u telefoon en horloge achter in een kluisje. Draadloze oortjes zijn geen probleem, maar moeten uit.',
  },
  {
    icon: CreditCard,
    title: 'Kosten en vergoeding',
    body: 'Nucleair geneeskundige onderzoeken vallen onder de basisverzekering bij een medische indicatie. Eigen risico kan van toepassing zijn.',
  },
  {
    icon: Languages,
    title: 'Taal en begrip',
    body: 'Vraagt u om een tolk of eenvoudige uitleg? Dat kan meestal. Neem gerust iemand mee die u helpt bij het begrijpen van instructies.',
  },
];

export function PracticalPage() {
  useSeo({
    title: 'Praktische informatie',
    description:
      'Praktische zaken rond een nucleair geneeskundig onderzoek: duur, parkeren, kleding, kosten, tolken en wat u mee moet nemen.',
    path: '/praktisch',
  });

  return (
    <>
      <PageHeader
        eyebrow="Patiëntinformatie"
        title="Praktische"
        accent="informatie"
        breadcrumbs={[{ label: 'Praktische informatie' }]}
        description="Wat u kunt verwachten op de dag zelf: van parkeren tot kleding en van wachttijd tot wat u mee moet nemen."
        meta={
          <>
            <span className="chip-jade">dag van het onderzoek</span>
            <span className="chip">checklist</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-ink-100 bg-white p-5 transition-shadow hover:shadow-plate"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-global-wash text-ink-600">
                <item.icon size={16} />
              </span>
              <h2 className="mt-4 text-base font-display font-extrabold text-ink-950 tracking-tight">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-display font-extrabold text-ink-950 tracking-tight">
              <Users size={18} className="text-jade-600" /> Mag ik iemand meenemen?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
              Meestal wel, maar niet in de scankamer. Een begeleider kan wachten in de wachtruimte.
              Voor kinderen en patiënten met dementie gelden soms uitzonderingen; overleg dit
              vooraf. Zwangere begeleiders kunnen beter niet in de buurt van een therapeutische
              dosis blijven.
            </p>
          </div>

          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-display font-extrabold text-ink-950 tracking-tight">
              <HeartHandshake size={18} className="text-ember-500" /> Angst of claustrofobie
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-600">
              Een nucleaire camera is geen tunnel maar een open ring of een plaat. Toch kan het
              stil­liggen spannend zijn. Meld het vooraf: er is vaak meer tijd, extra begeleiding of
              een muziekje mogelijk. Bij PET/CT schuift u door een korte tunnel.
            </p>
          </div>
        </div>

        <Alert tone="info" title="Neem uw medicatielijst mee" className="mt-6">
          Zeker bij onderzoeken waarbij medicatie invloed heeft op de opname (schildklier, hart,
          nierfunctie) is een actueel overzicht essentieel. Een foto van de doosjes op uw telefoon
          is meestal voldoende.
        </Alert>

        <div className="mt-8 flex flex-wrap gap-3">
          {/* One page-level action, and it is the design's white pill: the
              checklist. A dark `btn-primary` beside it would be a second primary;
              the next steps are ghost links. */}
          <Link to="/voorbereiding" className="btn-hero">
            Naar de voorbereidingschecklist <ArrowRight size={14} />
          </Link>
          <Link to="/onderzoeken" className="btn-ghost">
            Onderzoeken van A–Z
          </Link>
          <Link to="/faq" className="btn-ghost">
            Veelgestelde vragen
          </Link>
        </div>
      </div>
    </>
  );
}
