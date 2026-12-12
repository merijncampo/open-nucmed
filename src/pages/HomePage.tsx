import { useSeo } from '../lib/seo';
import { SITE } from '../content/site';
// Direct imports, no barrel: a barrel re-exports every section, so one import
// would pull all of them into the home chunk (and `UpdatesSection` pulls the whole
// library content module with it).
import { AcademyTeaser } from '../components/sections/AcademyTeaser';
import { BiodistributionTeaser } from '../components/sections/BiodistributionTeaser';
import { ClosingCta } from '../components/sections/ClosingCta';
import { FeaturedProcedures } from '../components/sections/FeaturedProcedures';
import { Hero } from '../components/sections/Hero';
import { Paths } from '../components/sections/Paths';
import { Philosophy } from '../components/sections/Philosophy';
import { SafetySection } from '../components/sections/SafetySection';
import { TheranosticsFeature } from '../components/sections/TheranosticsFeature';
import { TrustBar } from '../components/sections/TrustBar';
import { UpdatesSection } from '../components/sections/UpdatesSection';

export function HomePage() {
  useSeo({
    title: 'Helder uitgelegd',
    description: SITE.description,
    path: '/',
    schema: { kind: 'website' },
  });

  return (
    <>
      <Hero />
      {/* The design puts one plate straight under the hero and the numbers at the
          foot of the page. Ours does the same: the plate says what this is, the
          strip is the closing proof before the call to action. The strip sat
          directly under the hero before, where it repeated the three counts the
          plate already shows. */}
      <Philosophy />
      <Paths />
      <FeaturedProcedures />
      <TheranosticsFeature />
      <BiodistributionTeaser />
      <SafetySection />
      <AcademyTeaser />
      <UpdatesSection />
      <TrustBar />
      <ClosingCta />
    </>
  );
}
