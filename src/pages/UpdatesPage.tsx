import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, ExternalLink, PenLine, Rss } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
// One map for the chip, shared with the home page's update block: two copies is
// how "Klinisch" ends up cobalt on one page and sand on the other.
import { CATEGORY_STYLE } from '../components/sections/UpdatesSection';
import { EmptyState } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { UPDATES } from '../content/library';
import { formatDate } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import type { TrailCrumb } from '../lib/schema';
import { cn } from '../lib/utils';

export function UpdatesPage() {
  useSeo({
    title: 'Redactionele updates',
    description:
      'Wijzigingen in richtlijnen, veiligheidsadviezen en platformreleases — met datum, bron en auteur.',
    path: '/updates',
  });

  return (
    <>
      <PageHeader
        eyebrow="Redactioneel"
        title="Updates &"
        accent="wijzigingen"
        breadcrumbs={[{ label: 'Updates' }]}
        description="Transparantie hoort bij medische voorlichting. Hier ziet u wat er verandert, waarom, en wie het beoordeelde."
        meta={
          <>
            <span className="chip-jade">{UPDATES.length} updates</span>
            <span className="chip">met datum</span>
            {/* A reader who wants to know when a dose changes should not have to
                poll the page; the feed is generated from the same list. */}
            <a
              href={`${import.meta.env.BASE_URL}updates.xml`}
              className="chip hover:border-ink-300 hover:text-ink-800"
            >
              <Rss size={11} /> volg via Atom
            </a>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <ol className="space-y-3">
          {UPDATES.map((update) => (
            <li key={update.id}>
              <Link
                to={`/updates/${update.id}`}
                className="group flex flex-col gap-3 rounded-3xl border border-ink-100 bg-white p-6 shadow-plate transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-plate-hover sm:flex-row sm:items-start sm:gap-6"
              >
                <div className="flex shrink-0 items-center gap-3 sm:w-44 sm:flex-col sm:items-start sm:gap-1.5">
                  <span
                    className={cn(
                      'rounded-md px-2 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.12em]',
                      CATEGORY_STYLE[update.category] ?? CATEGORY_STYLE.Platform
                    )}
                  >
                    {update.category}
                  </span>
                  <span className="font-display text-2xs font-extrabold tracking-wide text-ink-400">
                    {formatDate(update.date)}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-display font-extrabold text-ink-950 tracking-tight group-hover:text-jade-800">
                    {update.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{update.summary}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
                    <PenLine size={11} /> {update.author}
                  </p>
                </div>
                <ArrowRight
                  size={16}
                  className="hidden shrink-0 self-center text-ink-250 transition-all group-hover:translate-x-1 group-hover:text-ink-600 sm:block"
                />
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

export function UpdateDetailPage() {
  const { id = '' } = useParams();
  const update = UPDATES.find((u) => u.id === id);

  const trail: TrailCrumb[] = [{ name: 'Updates', path: '/updates' }];

  useSeo({
    title: update ? update.title : 'Update niet gevonden',
    description: update?.summary ?? 'Deze update bestaat niet.',
    path: `/updates/${id}`,
    type: 'article',
    noindex: !update,
    schema: {
      kind: 'article',
      article: update
        ? { headline: update.title, date: update.date, author: update.author }
        : undefined,
    },
  });

  if (!update) {
    return (
      <div className="wrap py-24">
        <EmptyState
          title="Update niet gevonden"
          description="Deze update bestaat niet of is verplaatst."
          action={<ButtonLink to="/updates">Naar alle updates</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`Update · ${update.category}`}
        title={update.title}
        breadcrumbs={[...trail, { name: update.title }]}
        description={update.summary}
        meta={
          <>
            <span className="chip">
              <CalendarDays size={11} /> {formatDate(update.date)}
            </span>
            <span className="chip">
              <PenLine size={11} /> {update.author}
            </span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <article className="mx-auto max-w-2xl">
          <p className="prose-clinical text-[1.0625rem]">{update.body}</p>

          <div className="mt-8 rounded-2xl border border-ink-100 bg-white p-5">
            <p className="text-xs leading-relaxed text-ink-500">
              Deze update is onderdeel van ons redactionele proces. Bij inhoudelijke correcties
              vermelden we altijd de datum en de verantwoordelijke redacteur. Ziet u een fout? Meld
              het via de contactpagina.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-6">
            <Link to="/updates" className="btn-ghost -ml-3">
              <ArrowLeft size={14} /> Alle updates
            </Link>
            <Link to="/contact" className="btn-hero">
              Correctie melden <ExternalLink size={13} />
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
