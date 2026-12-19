/**
 * Server-renders every route through the real router + layout and asserts that
 * expected content is present. Catches crashes and content regressions that
 * typechecking cannot see.  Run with: npm run smoke
 */
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter, Routes, Route } from 'react-router-dom';

import { Layout } from '../src/components/layout/Layout';
import { ROUTES } from '../src/routes';
import { PROCEDURES } from '../src/content/procedures';
import { CASES } from '../src/content/academy';
import { UPDATES } from '../src/content/library';

interface Target {
  url: string;
  pattern: string;
  element: () => Promise<{ default: React.ComponentType }>;
  expect: string[];
}

const targets: Target[] = [];

for (const route of ROUTES) {
  if (route.path === '*') continue;

  if (route.path === '') {
    targets.push({
      url: '/',
      pattern: '*',
      element: route.load,
      // The hero sets the title across three lines, so the rendered text has a
      // newline between the words. Match the first line and the lede instead.
      expect: ['Nucleaire', 'behandelingen'],
    });
  } else if (route.path === 'onderzoeken/:slug') {
    for (const p of PROCEDURES) {
      targets.push({
        url: `/onderzoeken/${p.slug}`,
        pattern: route.path,
        element: route.load,
        expect: [p.title, p.tracer.split(' ')[0]],
      });
    }
  } else if (route.path === 'academie/casussen/:id') {
    for (const c of CASES) {
      targets.push({
        url: `/academie/casussen/${c.id}`,
        pattern: route.path,
        element: route.load,
        expect: [c.title],
      });
    }
  } else if (route.path === 'updates/:id') {
    for (const u of UPDATES) {
      targets.push({
        url: `/updates/${u.id}`,
        pattern: route.path,
        element: route.load,
        expect: [u.title],
      });
    }
  } else {
    targets.push({
      url: `/${route.path}`,
      pattern: route.path,
      element: route.load,
      // Page titles are asserted by the prerender step (scripts/prerender.tsx);
      // here we only guard against empty or crashing renders.
      expect: [],
    });
  }
}

let failed = 0;

for (const target of targets) {
  try {
    const Page = (await target.element()).default;
    const html = renderToString(
      createElement(
        StaticRouter,
        { location: target.url },
        createElement(
          Routes,
          null,
          createElement(
            Route,
            { element: createElement(Layout) },
            createElement(Route, {
              path: target.pattern === '*' ? '*' : target.pattern,
              element: createElement(Page),
            })
          )
        )
      )
    );

    if (html.length < 5000) throw new Error(`suspiciously small render (${html.length} chars)`);
    if (html.includes('[object Object]') || html.includes('>undefined<')) {
      throw new Error('markup leaks object/undefined');
    }
    for (const needle of target.expect) {
      const decoded = needle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (!html.includes(needle) && !html.includes(decoded)) {
        throw new Error(`expected content missing: "${needle}"`);
      }
    }
    console.log(`ok   ${String(html.length).padStart(7)}  ${target.url}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${target.url}`);
    console.error(error instanceof Error ? error.message : error);
  }
}

console.log(`\n${targets.length - failed}/${targets.length} routes rendered`);
process.exit(failed === 0 ? 0 : 1);
