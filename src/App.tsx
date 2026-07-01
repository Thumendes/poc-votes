import { useEffect, useState } from "react";
import { Vote as VoteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import "./index.css";

type VoteCount = {
  vote: string;
  count: number;
};

export function App() {
  const [votes, setVotes] = useState<VoteCount[]>([]);
  const [vote, setVote] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadVotes() {
    const res = await fetch("/api/votes");
    setVotes(await res.json());
  }

  useEffect(() => {
    loadVotes();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vote.trim() || loading) return;

    setLoading(true);
    try {
      await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vote: vote.trim() }),
      });
      setVote("");
      await loadVotes();
    } finally {
      setLoading(false);
    }
  }

  const total = votes.reduce((sum, v) => sum + Number(v.count), 0);
  const max = votes.reduce((m, v) => Math.max(m, Number(v.count)), 0);

  return (
    <main className="w-screen max-w-lg px-4 py-10">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <VoteIcon className="size-6" />
            Votação
          </CardTitle>
          <CardDescription>
            {total} {total === 1 ? "voto registrado" : "votos registrados"}
          </CardDescription>

          <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
            <Input
              value={vote}
              onChange={(e) => setVote(e.target.value)}
              placeholder="Digite seu voto"
              maxLength={10}
              autoFocus
              id="vote"
            />
            <Button type="submit" disabled={loading || !vote.trim()}>
              Votar
            </Button>
          </form>
        </CardHeader>

        <CardContent>
          {votes.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Nenhum voto ainda. Seja o primeiro!</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {votes.map((v) => (
                <li key={v.vote} className="flex flex-col gap-1">
                  <div className="flex items-baseline justify-between">
                    <span className="font-medium">{v.vote}</span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {v.count} {Number(v.count) === 1 ? "voto" : "votos"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${max ? (Number(v.count) / max) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

export default App;
