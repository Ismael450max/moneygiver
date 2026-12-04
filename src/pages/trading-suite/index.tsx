import React, { useState } from 'react';
import { api_base } from '@/external/bot-skeleton';

const TradingSuite: React.FC<{ view: 'dtrader' | 'tradingview' }> = ({ view }) => {
    const [symbol, setSymbol] = useState('R_100');
    const [stake, setStake] = useState(1);
    const [duration, setDuration] = useState(1);
    const [barrier, setBarrier] = useState('4');
    const [status, setStatus] = useState('');

    const placeManualTrade = async (contractType: string, useBarrier = false) => {
        if (!api_base?.api) {
            setStatus('Please log in to your Deriv account first.');
            return;
        }
        setStatus(`Placing ${contractType} trade...`);
        const parameters: Record<string, any> = {
            amount: Number(stake),
            basis: 'stake',
            contract_type: contractType,
            currency: 'USD',
            duration: Number(duration),
            duration_unit: 't',
            symbol,
        };
        if (useBarrier) parameters.barrier = barrier;

        try {
            const res = await api_base.api.send({ buy: 1, price: Number(stake), parameters });
            if (res?.error) setStatus(`Error: ${res.error.message}`);
            else setStatus(`Contract Purchased! ID: ${res.buy?.contract_id}`);
        } catch (err: any) {
            setStatus(`Failed: ${err?.message || 'Connection error'}`);
        }
    };

    if (view === 'tradingview') {
        return (
            <div style={{ padding: '1rem', height: '80vh', width: '100%' }}>
                <iframe
                    title='TradingView Chart'
                    src='https://tradingview.com'
                    style={{ width: '100%', height: '100%', border: 'none', borderRadius: '8px' }}
                />
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto', color: 'var(--text-general)' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>MoneyGiver Quick DTrader</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', padding: '1.2rem', background: 'var(--general-section-1)', borderRadius: '8px', marginBottom: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Market</label>
                    <select value={symbol} onChange={e => setSymbol(e.target.value)} style={{ width: '100%', padding: '0.6rem' }}>
                        <option value='R_10'>Volatility 10</option>
                        <option value='R_25'>Volatility 25</option>
                        <option value='R_50'>Volatility 50</option>
                        <option value='R_75'>Volatility 75</option>
                        <option value='R_100'>Volatility 100</option>
                        <option value='1HZ100V'>Volatility 100 (1s)</option>
                    </select>
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Stake ($)</label>
                    <input type='number' min='0.35' step='0.5' value={stake} onChange={e => setStake(Number(e.target.value))} style={{ width: '100%', padding: '0.6rem' }} />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Ticks</label>
                    <input type='number' min='1' max='10' value={duration} onChange={e => setDuration(Number(e.target.value))} style={{ width: '100%', padding: '0.6rem' }} />
                </div>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Barrier / Digit (0–9)</label>
                    <input type='number' min='0' max='9' value={barrier} onChange={e => setBarrier(e.target.value)} style={{ width: '100%', padding: '0.6rem' }} />
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <button onClick={() => placeManualTrade('CALL')} style={{ padding: '1rem', background: '#16a34a', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>RISE (Call)</button>
                <button onClick={() => placeManualTrade('PUT')} style={{ padding: '1rem', background: '#dc2626', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>FALL (Put)</button>
                <button onClick={() => placeManualTrade('DIGITEVEN')} style={{ padding: '1rem', background: '#2563eb', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>EVEN</button>
                <button onClick={() => placeManualTrade('DIGITODD')} style={{ padding: '1rem', background: '#7c3aed', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>ODD</button>
                <button onClick={() => placeManualTrade('DIGITOVER', true)} style={{ padding: '1rem', background: '#0891b2', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>OVER {barrier}</button>
                <button onClick={() => placeManualTrade('DIGITUNDER', true)} style={{ padding: '1rem', background: '#d97706', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>UNDER {barrier}</button>
            </div>
            {status && <div style={{ marginTop: '1.2rem', padding: '0.8rem', background: '#0f172a', color: '#38bdf8', borderRadius: '6px' }}>{status}</div>}
        </div>
    );
};

export default TradingSuite;
