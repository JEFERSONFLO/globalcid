import { existsSync } from 'node:fs';
import { join } from 'node:path';

describe('context folder structure', () => {
  const layers = [
    'aplication/dtos',
    'aplication/interfaces',
    'aplication/use-cases',
    'domain/repositories',
    'infrastructure/persistence/prisma',
  ];

  const contexts = ['admin', 'app', 'panelbus'];

  it.each(layers)(
    'exposes admin, app, and panelbus as first-level folders in src/%s',
    (layer) => {
      for (const context of contexts) {
        expect(existsSync(join(__dirname, layer, context))).toBe(true);
      }
    },
  );
});
