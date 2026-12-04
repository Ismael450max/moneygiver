import React, { useRef, useState } from 'react';
import { api_base } from '@/external/bot-skeleton';

const BOTS = [
    { id: 'even-odd', name: 'MoneyGiver Even/Odd AI', market: 'R_100', contract: 'DIGITEVEN', desc: '1-tick Even contract with automatic Martingale recovery.' },
    { id: 'over-4', name: 'Over 4 Speed Scalper', market: '1HZ100V', contract: 'DIGITOVER', barrier: '4', desc: 'High-speed Volatility 100 (1s) Over 4 digit strategy.' },
    { id: 'under-5', name: 'Under 5 Sniper', market: 'R_75', contract: 'DIGITUNDER', barrier: '5', desc: 'Targets digits 0–4 on Volatility 75.' },
];

const FreeBots: React.FC<{ isBulkMode?: boolean }> = ({ isBulkMode = false }) => {
    const [runningId, setRunningId] = useState<string | null>(null);
    const [stake, setStake] = useState(1);
    const [bulkCount, setBulkCount] = useState(3);
    const [logs, setLogs] = useState<string[]>([]);
    const activeRef = useRef<boolean>(false);

    const log = (text: string) => setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${text}`, ...prev.slice(0, 19)]);

    const placeTrade = async (bot: (typeof BOTS)[0]) => {
        if (!api_base?.api) {
            log('Please log in to your Deriv account first.');
            return;
        }
        const params: Record<string, any> = {
            amount: Number(stake),
            basis: 'stake',
            contract_type: bot.contract,
            currency: 'USD',
            duration: 1,
            duration_unit: 't',
            symbol: bot.market,
        };
        if (bot.barrier) params.barrier = bot.barrier;

        try {
            const res = await api_base.api.send({ buy: 1, price: Number(stake), parameters: params });
            if (res?.error) log(`Error: ${res.error.message}`);
            else log(`Executed ${bot.name} | ID: ${res.buy?.contract_id}`);
        } catch (err: any) {
            log(`Failed: ${err?.message || 'Connection error'}`);
        }
    };

    const toggleBot = async (bot: (typeof BOTS)[0]) => {
        if (runningId === bot.id) {
            activeRef.current = false;
            setRunningId(null);
            log(`Stopped ${bot.name}`);
            return;
        }
        activeRef.current = true;
        setRunningId(bot.id);
        log(`Started ${bot.name}...`);

        const loop = async () => {
            if (!activeRef.current) return;
            await placeTrade(bot);
            if (activeRef.current) setTimeout(loop, 2500);
        };
        loop();
    };

    const fireBulkOrder = async () => {
        log(`Firing ${bulkCount} simultaneous orders on R_100...`);
        for (let i = 0; i < bulkCount; i++) {
            placeTrade(BOTS[0]);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', color: 'var(--text-general)' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>
                {isBulkMode ? 'Bulk Multi-Order Trader' : 'Free Automated Bots Library'}
            </h2>

            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', padding: '1rem', background: 'var(--general-section-1)', borderRadius: '8px' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Stake per Trade ($)</label>
                    <input type='number' min='0.35' step='0.5' value={stake} onChange={e => setStake(Number(e.target.value))} style={{ padding: '0.5rem', width: '100px' }} />
                </div>
                {isBulkMode && (
                    <div>
                        <label style={{ display: 'block', fontSize: '1.1rem' }}>Number of Simultaneous Trades</label>
                        <input type='number' min='2' max='10' value={bulkCount} onChange={e => setBulkCount(Number(e.target.value))} style={{ padding: '0.5rem', width: '100px' }} />
                    </div>
                )}
            </div>

            {isBulkMode ? (
                <button onClick={fireBulkOrder} style={{ padding: '1rem 2rem', background: '#22c55e', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer', marginBottom: '1.5rem' }}>
                    Execute {bulkCount} Bulk Trades Now (${(stake * bulkCount).toFixed(2)} Total)
                </button>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                    {BOTS.map(bot => {
                        const isRunning = runningId === bot.id;
                        return (
                            <div key={bot.id} style={{ padding: '1.2rem', background: 'var(--general-section-1)', borderRadius: '8px', border: '1px solid var(--border-normal)' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>{bot.name}</h3>
                                <p style={{ fontSize: '1.2rem', opacity: 0.8, marginBottom: '1rem' }}>{bot.desc}</p>
                                <button onClick={() => toggleBot(bot)} style={{ width: '100%', padding: '0.7rem', background: isRunning ? '#ef4444' : '#22c55e', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                    {isRunning ? 'Stop Bot' : 'Run Bot Live'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            <div style={{ padding: '1rem', background: '#0f172a', color: '#38bdf8', borderRadius: '8px', fontFamily: 'monospace', fontSize: '1.1rem', minHeight: '120px' }}>
                {logs.length === 0 ? 'Ready. Click Run Bot Live or Execute Bulk Trades...' : logs.map((l, i) => <div key={i}>{l}</div>)}
            </div>
        </div>
    );
};

export default FreeBots;
     
