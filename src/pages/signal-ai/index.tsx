import React, { useEffect, useRef, useState } from 'react';
import { api_base } from '@/external/bot-skeleton';

const MARKETS = [
    { symbol: 'R_10', name: 'Volatility 10 Index' },
    { symbol: 'R_25', name: 'Volatility 25 Index' },
    { symbol: 'R_50', name: 'Volatility 50 Index' },
    { symbol: 'R_75', name: 'Volatility 75 Index' },
    { symbol: 'R_100', name: 'Volatility 100 Index' },
    { symbol: '1HZ10V', name: 'Volatility 10 (1s) Index' },
    { symbol: '1HZ100V', name: 'Volatility 100 (1s) Index' },
];

type TSignal = {
    contractType: string;
    label: string;
    confidence: number;
    barrier?: string;
};

const SignalAI: React.FC<{ mode?: 'signal' | 'analysis' }> = ({ mode = 'signal' }) => {
    const [symbol, setSymbol] = useState('R_100');
    const [ticks, setTicks] = useState<{ quote: string; digit: number }[]>([]);
    const [stake, setStake] = useState(1);
    const [autoTrade, setAutoTrade] = useState(false);
    const [activeSignal, setActiveSignal] = useState<TSignal | null>(null);
    const [countdown, setCountdown] = useState(0);
    const [statusMsg, setStatusMsg] = useState('');

    const signalLockRef = useRef(false);
    const autoTradeRef = useRef(autoTrade);
    const stakeRef = useRef(stake);

    useEffect(() => {
        autoTradeRef.current = autoTrade;
        stakeRef.current = stake;
    }, [autoTrade, stake]);

    useEffect(() => {
        setTicks([]);
        setActiveSignal(null);
        setCountdown(0);
        signalLockRef.current = false;

        let subscription: { unsubscribe: () => void } | null = null;

        const startStream = async () => {
            if (!api_base?.api) {
                setStatusMsg('Connecting to Deriv stream...');
                return;
            }
            try {
                await api_base.api.forgetAll('ticks');
                const obs = api_base.api.onMessage();
                subscription = obs.subscribe(({ data }: { data: any }) => {
                    if (data.msg_type === 'tick' && data.tick?.symbol === symbol) {
                        const pipSize = data.tick.pip_size || 2;
                        const formatted = Number(data.tick.quote).toFixed(pipSize);
                        const lastDigit = Number(formatted.slice(-1));

                        setTicks(prev => {
                            const updated = [...prev.slice(-49), { quote: formatted, digit: lastDigit }];
                            scanForSignal(updated);
                            return updated;
                        });
                    }
                });
                await api_base.api.send({ ticks: symbol, subscribe: 1 });
            } catch (err: any) {
                setStatusMsg(`Stream error: ${err?.message || 'Check connection'}`);
            }
        };

        startStream();
        return () => {
            subscription?.unsubscribe();
        };
    }, [symbol]);

    const scanForSignal = (buffer: { quote: string; digit: number }[]) => {
        if (buffer.length < 15 || signalLockRef.current) return;
        const recent = buffer.slice(-25);
        const total = recent.length;

        const evenPct = Math.round((recent.filter(t => t.digit % 2 === 0).length / total) * 100);
        const oddPct = 100 - evenPct;
        const overPct = Math.round((recent.filter(t => t.digit > 4).length / total) * 100);
        const underPct = 100 - overPct;

        let found: TSignal | null = null;
        if (evenPct >= 68) found = { contractType: 'DIGITEVEN', label: 'EVEN', confidence: evenPct };
        else if (oddPct >= 68) found = { contractType: 'DIGITODD', label: 'ODD', confidence: oddPct };
        else if (overPct >= 68) found = { contractType: 'DIGITOVER', label: 'OVER 4', confidence: overPct, barrier: '4' };
        else if (underPct >= 68) found = { contractType: 'DIGITUNDER', label: 'UNDER 5', confidence: underPct, barrier: '5' };

        if (found) {
            signalLockRef.current = true;
            setActiveSignal(found);
            let timer = 3;
            setCountdown(timer);

            const interval = setInterval(() => {
                timer -= 1;
                setCountdown(timer);
                if (timer <= 0) {
                    clearInterval(interval);
                    if (autoTradeRef.current) {
                        executeTrade(found!);
                    }
                    setTimeout(() => {
                        setActiveSignal(null);
                        signalLockRef.current = false;
                    }, 4000);
                }
            }, 1000);
        }
    };

    const executeTrade = async (signal: TSignal) => {
        if (!api_base?.api) return;
        setStatusMsg(`Executing ${signal.label}...`);
        try {
            const parameters: Record<string, any> = {
                amount: Number(stakeRef.current),
                basis: 'stake',
                contract_type: signal.contractType,
                currency: 'USD',
                duration: 1,
                duration_unit: 't',
                symbol,
            };
            if (signal.barrier) parameters.barrier = signal.barrier;

            const res = await api_base.api.send({
                buy: 1,
                price: Number(stakeRef.current),
                parameters,
            });
            if (res?.error) {
                setStatusMsg(`Trade failed: ${res.error.message}`);
            } else {
                setStatusMsg(`Trade placed! ID: ${res.buy?.contract_id}`);
            }
        } catch (err: any) {
            setStatusMsg(`Execution error: ${err?.message || 'Please log in first'}`);
        }
    };

    const digitCounts = Array(10).fill(0);
    ticks.forEach(t => (digitCounts[t.digit] += 1));
    const totalTicks = ticks.length || 1;
    const maxCount = Math.max(...digitCounts);
    const minCount = Math.min(...digitCounts);
    const latest = ticks[ticks.length - 1];

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', color: 'var(--text-general)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '1rem', background: 'var(--general-section-1)', borderRadius: '8px' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '1.2rem', marginBottom: '0.4rem' }}>Market</label>
                    <select value={symbol} onChange={e => setSymbol(e.target.value)} style={{ padding: '0.6rem', borderRadius: '4px' }}>
                        {MARKETS.map(m => (
                            <option key={m.symbol} value={m.symbol}>{m.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '1.2rem', marginBottom: '0.4rem' }}>Stake ($)</label>
                    <input type='number' min='0.35' step='0.5' value={stake} onChange={e => setStake(Number(e.target.value))} style={{ padding: '0.6rem', width: '90px', borderRadius: '4px' }} />
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.3rem', fontWeight: 'bold' }}>
                    <input type='checkbox' checked={autoTrade} onChange={e => setAutoTrade(e.target.checked)} />
                    Auto-Execute AI
                </label>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem' }}>Live Quote</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#22c55e' }}>{latest ? latest.quote : 'Loading...'}</div>
                </div>
            </div>

            {mode === 'signal' && (
                <div style={{ padding: '1.5rem', marginBottom: '1.5rem', background: 'var(--general-section-1)', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-normal)' }}>
                    <h2 style={{ fontSize: '1.6rem', marginBottom: '0.8rem' }}>Signal AI Scanner (3-Second Rule)</h2>
                    {activeSignal ? (
                        <div>
                            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#22c55e', margin: '0.5rem 0' }}>
                                {activeSignal.label} — {activeSignal.confidence}% Confidence
                            </div>
                            {countdown > 0 ? (
                                <div style={{ fontSize: '1.4rem', color: '#eab308' }}>Confirming in {countdown}s...</div>
                            ) : (
                                <button onClick={() => executeTrade(activeSignal)} style={{ padding: '0.8rem 1.6rem', background: '#22c55e', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                    Execute {activeSignal.label} (${stake})
                                </button>
                            )}
                        </div>
                    ) : (
                        <div style={{ fontSize: '1.3rem', opacity: 0.8 }}>Scanning {ticks.length}/50 ticks for ≥68% bias...</div>
                    )}
                    {statusMsg && <div style={{ marginTop: '0.8rem', fontSize: '1.2rem', color: '#38bdf8' }}>{statusMsg}</div>}
                </div>
            )}

            <div style={{ padding: '1.5rem', background: 'var(--general-section-1)', borderRadius: '8px', border: '1px solid var(--border-normal)' }}>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Digit Frequency Heatmap (Last {ticks.length} Ticks)</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '0.6rem', alignItems: 'end', height: '160px' }}>
                    {digitCounts.map((count, d) => {
                        const pct = Math.round((count / totalTicks) * 100);
