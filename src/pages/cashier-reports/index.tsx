import React, { useEffect, useState } from 'react';
import { api_base } from '@/external/bot-skeleton';

const CashierReports: React.FC<{ view: 'hedging' | 'deposit' }> = ({ view }) => {
    const [trades, setTrades] = useState<any[]>([]);
    const [hedgeStake, setHedgeStake] = useState(2);
    const [hedgeStatus, setHedgeStatus] = useState('');

    useEffect(() => {
        if (view !== 'hedging' || !api_base?.api) return;
        api_base.api.send({ profit_table: 1, description: 1, limit: 15 }).then((res: any) => {
            if (res?.profit_table?.transactions) {
                setTrades(res.profit_table.transactions);
            }
        });
    }, [view]);

    const fireHedgePair = async () => {
        if (!api_base?.api) {
            setHedgeStatus('Please log in to your Deriv account first.');
            return;
        }
        setHedgeStatus('Executing simultaneous Even + Odd / Over + Under hedge...');
        try {
            await Promise.all([
                api_base.api.send({
                    buy: 1,
                    price: Number(hedgeStake),
                    parameters: { amount: Number(hedgeStake), basis: 'stake', contract_type: 'DIGITOVER', barrier: '4', currency: 'USD', duration: 1, duration_unit: 't', symbol: 'R_100' },
                }),
                api_base.api.send({
                    buy: 1,
                    price: Number(hedgeStake),
                    parameters: { amount: Number(hedgeStake), basis: 'stake', contract_type: 'DIGITUNDER', barrier: '5', currency: 'USD', duration: 1, duration_unit: 't', symbol: 'R_100' },
                }),
            ]);
            setHedgeStatus('Hedge pair executed on R_100 (Over 4 + Under 5)!');
        } catch (err: any) {
            setHedgeStatus(`Hedge error: ${err?.message || 'Check balance'}`);
        }
    };

    if (view === 'deposit') {
        return (
            <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', color: 'var(--text-general)' }}>
                <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Deposit & Withdrawal Cashier</h2>
                <p style={{ fontSize: '1.3rem', marginBottom: '1.5rem', opacity: 0.85 }}>
                    Fund your Deriv account safely via M-Pesa (Payment Agents), Visa/Mastercard, Skrill, or Crypto (USDT/BTC).
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                    <a
                        href='https://deriv.com'
                        target='_blank'
                        rel='noopener noreferrer'
                        style={{ padding: '1.5rem', background: '#16a34a', color: '#fff', borderRadius: '8px', textDecoration: 'none', textAlign: 'center', fontWeight: 'bold', fontSize: '1.4rem' }}
                    >
                        Official Deriv Cashier (Deposit / Withdraw)
                    </a>
                    <a
                        href='https://wa.me'
                        target='_blank'
                        rel='noopener noreferrer'
                        style={{ padding: '1.5rem', background: '#25D366', color: '#fff', borderRadius: '8px', textDecoration: 'none', textAlign: 'center', fontWeight: 'bold', fontSize: '1.4rem' }}
                    >
                        M-Pesa / Local Support (WhatsApp)
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', color: 'var(--text-general)' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1rem' }}>Hedging Tool & Live Trade Reports</h2>

            <div style={{ padding: '1.2rem', background: 'var(--general-section-1)', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
                <div>
                    <label style={{ display: 'block', fontSize: '1.1rem' }}>Hedge Stake per Side ($)</label>
                    <input type='number' min='0.35' step='0.5' value={hedgeStake} onChange={e => setHedgeStake(Number(e.target.value))} style={{ padding: '0.5rem', width: '110px' }} />
                </div>
                <button onClick={fireHedgePair} style={{ padding: '0.8rem 1.5rem', background: '#2563eb', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                    Execute Dual Hedge (Over 4 + Under 5)
                </button>
                {hedgeStatus && <span style={{ color: '#38bdf8', fontSize: '1.2rem' }}>{hedgeStatus}</span>}
            </div>

            <div style={{ background: 'var(--general-section-1)', padding: '1.2rem', borderRadius: '8px', overflowX: 'auto' }}>
                <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>Recent Account Statement (Last 15 Trades)</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1.2rem' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-normal)', textAlign: 'left' }}>
                            <th style={{ padding: '0.6rem' }}>Contract ID</th>
                            <th style={{ padding: '0.6rem' }}>Buy Price</th>
                            <th style={{ padding: '0.6rem' }}>Payout</th>
                            <th style={{ padding: '0.6rem' }}>Profit / Loss</th>
                        </tr>
                    </thead>
                    <tbody>
                        {trades.length === 0 ? (
                            <tr><td colSpan={4} style={{ padding: '1rem', opacity: 0.7 }}>No recent trades loaded (log in to view statement).</td></tr>
                        ) : (
                            trades.map((t: any) => {
                                const pnl = Number(t.sell_price) - Number(t.buy_price);
                                return (
                                    <tr key={t.transaction_id} style={{ borderBottom: '1px solid var(--border-normal)' }}>
                                        <td style={{ padding: '0.6rem' }}>{t.contract_id}</td>
                                        <td style={{ padding: '0.6rem' }}>${Number(t.buy_price).toFixed(2)}</td>
                                        <td style={{ padding: '0.6rem' }}>${Number(t.sell_price).toFixed(2)}</td>
                                        <td style={{ padding: '0.6rem', color: pnl >= 0 ? '#22c55e' : '#ef4444', fontWeight: 'bold' }}>
                                            {pnl >= 0 ? `+$${pnl.toFixed(2)}` : `-$${Math.abs(pnl).toFixed(2)}`}
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CashierReports;
