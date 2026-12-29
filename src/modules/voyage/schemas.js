const {z} = require('zod');

const revision = z.int().positive();
const helm = {
  heading: z.int().min(0).max(359),
  sail: z.int().min(0).max(100).multipleOf(25),
  anchored: z.boolean()
};
const position = {x:z.number(), z:z.number(), time:z.number().nonnegative(), speed:z.number().min(0).max(16)};

// Version 1: flat saves from the first prototype. Still accepted from older apps.
const legacy = z.strictObject({
  ...helm, revision,
  fish: z.int().min(0).max(4),
  gold: z.int().nonnegative()
});

const id = z.string().regex(/^[a-zA-Z]{1,24}$/);

// Places in the hold of each boat with every upgrade.
const room = {raft:10, skiff:18, cabin:26, trawler:34};

// Version 2: sailing state and lasting progress are separate.
const progress = z.looseObject({
  // Loose, so a newer app can add progress fields without losing its backup.
  gold: z.int().nonnegative(),
  provisions: z.int().nonnegative().optional(),
  salvaged: z.array(z.string().regex(/^\d{1,16}:-?\d{1,9}:-?\d{1,9}$/)).optional(),
  bait: z.int().min(0).max(40).optional(),
  cargo: z.record(id, z.int().min(1)),
  // Older apps know only the raft and send no boat.
  boat: z.enum(Object.keys(room)).optional(),
  upgrades: z.record(id, z.int().min(0).max(3)),
  lighthouse: z.int().min(0).max(3),
  jobsDone: z.int().nonnegative(),
  trip: z.int().nonnegative().optional(),
  harbour: id.optional(),
  sold: z.record(id, z.int().positive()).optional(),
  job: z.looseObject({
    kind: id, to: id, fish: id.optional(),
    reward: z.int().nonnegative(),
    count: z.int().min(0),
    story: id.optional()
  }).optional(),
  stories: z.record(id, z.int().min(1).max(99)).optional(),
  built: z.array(id).max(99).optional(),
  caught: z.record(z.string().regex(/^-?\d{1,9}:-?\d{1,9}$/), z.int().min(1).max(3)).optional()
}).refine(({boat='raft',cargo,job})=>
  Object.values(cargo).reduce((sum,n)=>sum+n,0)<=room[boat] && (job?.count ?? 0)<=room[boat]);

const save = z.union([
  z.strictObject({version:z.literal(2), revision, voyage:z.strictObject({...helm,...position,target:id.optional()}), progress}),
  legacy.extend(position),
  legacy.extend({meters:z.number().min(0).max(840)})
]);
module.exports = {save};
