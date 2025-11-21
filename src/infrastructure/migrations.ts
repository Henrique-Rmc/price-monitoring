import { client } from "./pgDatabase.js";

export async function runMigrations() {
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

  await client.query(createTablePostsQuery);
  await client.query(createIndexNumberQuery);
  await client.query(createIndexChannelQuery);

  console.log("Tabelas verificadas/migradas!");
}
