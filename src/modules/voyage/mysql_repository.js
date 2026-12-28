const table = `CREATE TABLE IF NOT EXISTS voyages (
  player CHAR(64) CHARACTER SET ascii NOT NULL PRIMARY KEY,
  revision BIGINT UNSIGNED NOT NULL,
  data TEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

// Assignments run from left to right, so the revision has to change last.
const write = `INSERT INTO voyages (player,revision,data) VALUES (?,?,?)
  ON DUPLICATE KEY UPDATE
    data=IF(VALUES(revision)>revision,VALUES(data),data),
    revision=GREATEST(revision,VALUES(revision))`;

const prepare = pool => pool.query(table);

function createMysqlVoyageRepository(pool) {
  return {
    async get(player) {
      const [rows] = await pool.query('SELECT data FROM voyages WHERE player=?',[player]);
      return JSON.parse(rows[0]?.data ?? 'null');
    },
    put: (player, save) => pool.query(write,[player,save.revision,JSON.stringify(save)])
  };
}
module.exports = {createMysqlVoyageRepository, prepare};
