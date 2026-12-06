import { useSeo } from '../lib/seo';
import { SITE } from '../content/site';
import {
  AcademyTeaser,
  ClosingCta,
  FeaturedProcedures,
  Hero,
  Paths,
  SafetySection,
  TheranosticsFeature,
  TrustBar,
  UpdatesSection,
} from '../components/sections';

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
