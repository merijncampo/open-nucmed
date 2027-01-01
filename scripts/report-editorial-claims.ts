import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_CLAIMS } from '../src/content/editorial-claims';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { assessEditorialClaims } from '../src/lib/editorial-claims';
import { editorialContentIndex } from '../src/lib/editorial-content-index';

const [flag, asOf, ...extra] = process.argv.slice(2);
if (flag !== '--as-of' || !asOf || extra.length) {
  console.error('Gebruik: npm run report:claims -- --as-of JJJJ-MM-DD');
  process.exit(1);
}
try {
  const contents = editorialContentIndex(PROCEDURES, THERAPIES, ACADEMY_MODULES);
  console.log(
    JSON.stringify(
      assessEditorialClaims(EDITORIAL_CLAIMS, EDITORIAL_RECORDS, contents, asOf),
      null,
      2
    )
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
