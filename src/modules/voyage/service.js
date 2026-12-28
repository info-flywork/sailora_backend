function createVoyageService(repository) {
  return {
    load: player => repository.get(player),
    async backup(player, save) {
      await repository.put(player,save);
      return repository.get(player);
    }
  };
}
module.exports = {createVoyageService};
