import { Reveal } from '../shared/Reveal';
import { Stat } from '../ui/Card';
import { TRUST_STATS } from '../../content/counts';

/* -------------------------------------------------------------- Trust bar */

export function TrustBar() {
  return (
    <section className="border-y border-ink-100 bg-white/60" aria-label="Platform in cijfers">
      <div className="wrap grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-x-6 gap-y-8 py-10 sm:grid-cols-4 sm:py-12">
        {TRUST_STATS.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 70}>
            <Stat value={stat.value} label={stat.label} detail={stat.detail} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
