import { Database } from "better-sqlite3";


const insertPostQuery = `
  INSERT INTO posts (number, text, channel) VALUES (?, ?, ?);
`;

class PostsRepository {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    async insertPost(post: Post) {
        const stmt = this.db.prepare(insertPostQuery);
        stmt.run(post.number, post.text, post.channel);
    }
}

export { PostsRepository };