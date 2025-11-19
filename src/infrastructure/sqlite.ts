import Database, { Database as BetterSqlite3Database } from "better-sqlite3";

const db: BetterSqlite3Database = new Database("price-monitoring.sqlite");

const createTablePostsQuery = `
  CREATE TABLE IF NOT EXISTS posts (
    number INTEGER,
    text TEXT,
    channel TEXT,
    PRIMARY KEY (number, channel)
  );
`;

const createIndexNumberQuery = `
  CREATE INDEX IF NOT EXISTS idx_posts_number ON posts(number);
`;

const createIndexChannelQuery = `
  CREATE INDEX IF NOT EXISTS idx_posts_channel ON posts(channel);
`;

db.prepare(createTablePostsQuery).run();
db.prepare(createIndexNumberQuery).run();
db.prepare(createIndexChannelQuery).run();

export { db };