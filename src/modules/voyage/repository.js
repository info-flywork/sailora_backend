function createVoyageRepository(db) {
  db.exec('CREATE TABLE IF NOT EXISTS voyages (player TEXT PRIMARY KEY, revision INTEGER, data TEXT)');
  const read = db.prepare('SELECT data FROM voyages WHERE player=?');
  const write = db.prepare(`INSERT INTO voyages VALUES (?,?,?)
    ON CONFLICT(player) DO UPDATE SET revision=excluded.revision, data=excluded.data
    WHERE excluded.revision > voyages.revision`);
  return {
    get: player => JSON.parse(read.get(player)?.data ?? 'null'),
    put: (player, save) => write.run(player,save.revision,JSON.stringify(save))
  };
}
module.exports = {createVoyageRepository};
