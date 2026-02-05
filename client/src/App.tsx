import { useState, useEffect } from 'react';

interface RugbyGame {
  id: number;
  date: string;
  status: { long: string; timer: string | null };
  teams: {
    home: { name: string; logo: string };
    away: { name: string; logo: string };
  };
  scores: { home: number | null; away: number | null };
}

interface ServerResponse {
  isLive: boolean;
  games: RugbyGame[];
}

export default function App() {
  const [data, setData] = useState<ServerResponse>({ isLive: false, games: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const socket = new WebSocket('ws://localhost:8081');
    socket.onmessage = (event) => {
      setData(JSON.parse(event.data));
      setLoading(false);
    };
    return () => socket.close();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 font-sans">
      <div className="max-w-2xl mx-auto">
        <header className="flex justify-between items-end mb-10 border-b border-slate-800 pb-6">
          <h1 className="text-3xl font-black tracking-tighter italic">RUGBY.LIVE</h1>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">
            {data.isLive ? '🔴 Live Now' : '📅 Today\'s Schedule'}
          </span>
        </header>

        <div className="space-y-4">
          {loading ? (
            <p className="text-center text-slate-500">Syncing with satellites...</p>
          ) : data.games.length === 0 ? (
            <p className="text-center text-slate-500">No matches found for today.</p>
          ) : (
            data.games.map((game) => (
              <div key={game.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="grid grid-cols-3 items-center">
                  {/* Home */}
                  <div className="flex flex-col items-center text-center">
                    <img src={game.teams.home.logo} className="w-12 h-12 mb-2 object-contain" alt="" />
                    <span className="text-xs font-bold leading-tight">{game.teams.home.name}</span>
                  </div>

                  {/* Center Content */}
                  <div className="flex flex-col items-center">
                    {data.isLive ? (
                      <>
                        <div className="text-3xl font-black text-emerald-400">
                          {game.scores.home ?? 0}:{game.scores.away ?? 0}
                        </div>
                        <div className="text-[10px] bg-slate-800 px-2 py-0.5 rounded mt-2 text-emerald-500 animate-pulse">
                          {game.status.timer}'
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-xl font-black text-white">
                          {new Date(game.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest">
                          Kick Off
                        </div>
                      </>
                    )}
                  </div>

                  {/* Away */}
                  <div className="flex flex-col items-center text-center">
                    <img src={game.teams.away.logo} className="w-12 h-12 mb-2 object-contain" alt="" />
                    <span className="text-xs font-bold leading-tight">{game.teams.away.name}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}