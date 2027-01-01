import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_CLAIMS } from '../src/content/editorial-claims';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { editorialContentIndex } from '../src/lib/editorial-content-index';
import { buildFieldInventory } from '../src/lib/editorial-field-inventory';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';
import { editorialReadiness } from '../src/lib/editorial-readiness';

const [flag, asOf, ...extra] = process.argv.slice(2);
if (flag !== '--as-of' || !asOf || extra.length) {
  console.error('Gebruik: npm run check:editorial-readiness -- --as-of JJJJ-MM-DD');
  process.exit(1);
}
try {
  const inventory = buildEditorialInventory(
    PROCEDURES,
    THERAPIES,
    ACADEMY_MODULES,
    EDITORIAL_RECORDS,
    asOf
  );
  const contents = editorialContentIndex(PROCEDURES, THERAPIES, ACADEMY_MODULES);
  const fields = buildFieldInventory(contents, EDITORIAL_CLAIMS, EDITORIAL_RECORDS, asOf);
  const result = editorialReadiness(inventory, fields);
  console.log(JSON.stringify(result, null, 2));
  if (!result.gereed) process.exitCode = 1;
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
