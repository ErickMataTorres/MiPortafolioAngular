import { accessSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const site = 'dist/MiPortafolioAngular/browser';
for (const page of ['index.html', 'en/index.html']) {
  accessSync(join(site, page));
}

// Angular also emits an empty CSR shell. Both public routes have complete HTML.
rmSync(join(site, 'index.csr.html'), { force: true });
