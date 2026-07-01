import { serve, sql } from "bun";
import index from "./index.html";
import { registerVote } from "./bot";

await sql`CREATE TABLE IF NOT EXISTS votes (
    id INTEGER PRIMARY KEY AUTO_INCREMENT,
    vote VARCHAR(10),
    created_at DATETIME DEFAULT NOW()
)`;

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/votes": {
      async GET() {
        try {
          const votes = await sql`
            SELECT vote, COUNT(*) AS count
            FROM votes
            GROUP BY vote
            ORDER BY count DESC`;
          return Response.json(votes);
        } catch (error) {
          return Response.json({ error: (error as Error).message }, { status: 500 });
        }
      },

      async POST(req) {
        try {
          const body = await req.json();
          await sql`INSERT INTO votes (vote) VALUES (${body.vote})`;
          const [newValue] = await sql`SELECT * FROM votes ORDER BY created_at DESC LIMIT 1`;
          console.log(newValue);
          return Response.json(newValue);
        } catch (error) {
          return Response.json({ error: (error as Error).message }, { status: 500 });
        }
      },
    },

    "/api/webhook": {
      async POST(req) {
        const body = await req.json();
        const newMessage = body.data.Message.conversation as string;
        console.log(`Nova mensagem`, newMessage);

        if (newMessage.startsWith("vote:")) {
          const start = Date.now();
          const vote = newMessage.replace("vote:", "");
          console.log(`Registrando`, vote);
          await registerVote(vote);
          const end = Date.now();
          const elapsed = (end - start) / 1000;
          console.log(`Voto registrado com sucesso em ${elapsed.toFixed(2)} segundos`, vote);
        }

        return new Response("ok");
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
