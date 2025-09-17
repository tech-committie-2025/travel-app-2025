import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [health, setHealth] = useState<string>('checking...');
  const [results, setResults] = useState<any[]>([]);
  const base = import.meta.env.VITE_API_BASE ?? 'http://localhost:3001';

  useEffect(() => {
    axios.get(`${base}/health`).then(res => setHealth(JSON.stringify(res.data)));
  }, [base]);

  const search = async (hours?: number, yen?: number) => {
    const params: any = {};
    if (hours !== undefined) params.maxHours = hours;
    if (yen !== undefined) params.maxYen = yen;
    const r = await axios.get(`${base}/suggest`, { params });
    setResults(r.data.results ?? []);
  };

  return (
    <div style={{ padding: 24, fontFamily: 'system-ui' }}>
      <h1>Travel Spark (Local)</h1>
      <p>Backend Health: {health}</p>

      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <button onClick={() => search(1.0, undefined)}>1時間以内</button>
        <button onClick={() => search(undefined, 1500)}>¥1500以内</button>
        <button onClick={() => search(1.2, 2000)}>1.2時間＆¥2000以内</button>
        <button onClick={() => search(undefined, undefined)}>全件</button>
      </div>

      <ul style={{ marginTop: 16 }}>
        {results.map((p) => (
          <li key={p.id}>
            {p.name}（{p.city}） - 約{p.hours}h / ¥{p.priceYen}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;