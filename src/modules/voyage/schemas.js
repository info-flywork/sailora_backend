const {z} = require('zod');

const base = z.strictObject({
  heading: z.int().min(0).max(359),
  sail: z.int().min(0).max(100).multipleOf(25),

  fish: z.int().min(0).max(4),
  gold: z.int().nonnegative(),
  anchored: z.boolean(),
  revision: z.int().positive()
});
const save = z.union([
  base.extend({x:z.number(), z:z.number(), time:z.number().nonnegative(), speed:z.number().min(0).max(12)}),
  base.extend({meters:z.number().min(0).max(840)})
]);
module.exports = {save};
