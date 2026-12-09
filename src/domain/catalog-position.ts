/** How deep in the catalogue a visit may start. Past the end of a small catalogue, the search wraps to 0. */
const START_RANGE = 500;

/** Where a visit starts reading the catalogue, so two evenings do not open on the same tracks. */
export const pickStartOffset = (random: () => number): number => Math.floor(random() * START_RANGE);
