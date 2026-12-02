/* The drawing algorithm. Pure logic, no DOM. */
SS.draw = {
  MAX_ATTEMPTS: 1000,

  /**
   * @param {string[]} names
   * @param {Array<[string,string]>} exclusions pairs that must not draw each other
   * @returns {Object|null} map giver -> receiver, or null if impossible
   */
  run(names, exclusions = []) {
    const blocked = new Set(exclusions.flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`]));

    for (let i = 0; i < this.MAX_ATTEMPTS; i++) {
      const receivers = SS.utils.shuffle(names);
      const valid = names.every((giver, idx) => {
        const receiver = receivers[idx];
        return giver !== receiver && !blocked.has(`${giver}|${receiver}`);
      });
      if (valid) return Object.fromEntries(names.map((giver, idx) => [giver, receivers[idx]]));
    }
    return null;
  }
};
