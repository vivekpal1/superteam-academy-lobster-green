'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';

export default function WalletButton() {
  const { publicKey, disconnect, connected } = useWallet();
  const { setVisible } = useWalletModal();

  if (connected && publicKey) {
    const addr = publicKey.toBase58();
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span style={{
          fontSize: '0.8rem',
          color: 'var(--primary)',
          background: 'rgba(0,156,59,0.1)',
          padding: '0.35rem 0.75rem',
          borderRadius: '6px',
          fontFamily: 'monospace'
        }}>
          {addr.slice(0, 4)}...{addr.slice(-4)}
        </span>
        <button
          onClick={() => disconnect()}
          style={{
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            padding: '0.35rem 0.75rem',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.8rem'
          }}
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setVisible(true)}
      className="cta-button"
      style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}
    >
      Connect Wallet
    </button>
  );
}
