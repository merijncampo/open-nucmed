import { useSeo } from '../lib/seo';
import { SITE } from '../content/site';
// Direct imports, no barrel: a barrel re-exports every section, so one import
// would pull all of them into the home chunk (and `UpdatesSection` pulls the whole
// library content module with it).
import { AcademyTeaser } from '../components/sections/AcademyTeaser';
import { ClosingCta } from '../components/sections/ClosingCta';
import { FeaturedProcedures } from '../components/sections/FeaturedProcedures';
import { Hero } from '../components/sections/Hero';
import { Paths } from '../components/sections/Paths';
import { SafetySection } from '../components/sections/SafetySection';
import { TheranosticsFeature } from '../components/sections/TheranosticsFeature';
import { TrustBar } from '../components/sections/TrustBar';
import { UpdatesSection } from '../components/sections/UpdatesSection';

export function HomePage() {
  useSeo({
    title: 'Nucleaire geneeskunde, helder uitgelegd',
    description: SITE.description,
    path: '/',
    jsonLd: {
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      inLanguage: 'nl-NL',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE.url}/zoeken?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  });

  return (
    <>
      <Hero />
      <TrustBar />
      <Paths />
      <FeaturedProcedures />
      <TheranosticsFeature />
      <SafetySection />
      <AcademyTeaser />
      <UpdatesSection />
      <ClosingCta />
    </>
  );
}
