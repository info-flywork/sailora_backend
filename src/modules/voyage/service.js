function createVoyageService(repository) {
  return {
    load: player => repository.get(player),
    backup(player, save) {
      repository.put(player,save);
      return repository.get(player);
    }
  };
}
module.exports = {createVoyageService};
