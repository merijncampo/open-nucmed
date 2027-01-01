import { ACADEMY_MODULES } from '../src/content/academy';
import { EDITORIAL_RECORDS } from '../src/content/editorial-records';
import { PROCEDURES } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { buildEditorialInventory } from '../src/lib/editorial-inventory';

// Explicit date makes the report reproducible and keeps expiry checks testable.
const [flag, asOf, ...extra] = process.argv.slice(2);
if (flag !== '--as-of' || !asOf || extra.length) {
  console.error('Gebruik: npm run report:quality -- --as-of JJJJ-MM-DD');
  process.exit(1);
}
try {
  const report = buildEditorialInventory(
    PROCEDURES,
    THERAPIES,
    ACADEMY_MODULES,
    EDITORIAL_RECORDS,
    asOf
  );
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
