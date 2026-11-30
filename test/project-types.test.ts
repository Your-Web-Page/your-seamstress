import assert from 'node:assert/strict';
import test from 'node:test';
import { seedProjects, seedProjectTypes } from '@yourweb/core/payload/seed/collections';
import { PROJECT_TYPES, PROJECTS } from '@yourweb/core/payload/seed/projects';

test('project types are seeded before projects and projects reference their ids', async () => {
  const created: { args: any; doc: any }[] = [];
  const payload: any = {
    find: async () => ({ docs: [] }),
    create: async (args: any) => {
      const doc = { id: `${args.collection}-${created.length + 1}`, ...args.data };
      created.push({ args, doc });
      return doc;
    },
  };

  const types = await seedProjectTypes(payload);
  assert.equal(types.count, PROJECT_TYPES.length);
  assert.equal(types.ids.size, PROJECT_TYPES.length);
  for (const title of PROJECT_TYPES) assert.ok(types.ids.get(title), title);

  created.length = 0;
  const projectCount = await seedProjects(payload, types.ids);
  assert.equal(projectCount, PROJECTS.length);
  assert.equal(created.length, PROJECTS.length);
  assert.equal(created[0].args.collection, 'projects');
  assert.equal(created[0].args.data.type, types.ids.get(PROJECTS[0].type));
});
