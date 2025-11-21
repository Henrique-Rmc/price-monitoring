import { client } from "../infrastructure/pgDatabase.js";

export class PostsRepository {
    async insertPost(post: Post){
        const query =`
            INSERT INTO posts (number, channel, text)
            VALUES ($1, $2, $3)
            ON CONFLICT (number, channel) 
            DO UPDATE SET text = EXCLUDED.text
            RETURNING *;
      `
    
    const values = [post.number, post.channel, post.text];

    const result = await client.query(query, values);
    return result.rows[0];
}
}