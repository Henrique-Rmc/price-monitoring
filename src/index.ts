import { runMigrations } from "./infrastructure/migrations.js";
import { connectPostgres } from "./infrastructure/pgDatabase.js";
import { FetchPosts } from "./usecases/FetchPosts.js";

async function main() {
    await connectPostgres();
    await runMigrations();
    await FetchPosts();
}
main().catch(err => console.error(err));








