# Metabreez - Lightning Payment MiniApp

A Lightning Network payment application built as a MiniPay miniapp. Enable fast, low-cost Lightning payments alongside Celo blockchain functionality using Breeze SDK Spark.

## Overview

Metabreez is a Lightning payment wallet application designed for MiniPay integration. It provides a seamless way to send and receive Lightning payments with full wallet management, transaction history, and user settings.

### Features

- **Lightning Wallet Management**
  - Create new Lightning wallet or restore from seed phrase
  - Secure seed phrase backup and recovery
  - Wallet initialization and connection status

- **Payment Operations**
  - Send Lightning payments via BOLT11 invoices
  - Receive payments with QR code invoice generation
  - QR code scanning for easy invoice input
  - Real-time payment status updates

- **Transaction Management**
  - View transaction history (sent/received)
  - Transaction details with amounts, fees, and timestamps
  - Real-time balance updates

- **Settings & Configuration**
  - Deposit fee configuration (rate-based or fixed)
  - Sync interval customization
  - LNURL domain configuration
  - Preference for Spark over Lightning
  - Wallet backup and recovery options

- **Celo Integration**
  - Celo wallet connectivity via RainbowKit
  - View Celo token balances (CELO, cUSD, USDC, USDT)
  - Seamless integration with MiniPay

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Breeze API Key (for Lightning SDK)
- MiniPay wallet (for testing)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd my-celo-app
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   Create `.env.local` in `apps/web/`:
   ```bash
   NEXT_PUBLIC_BREEZ_API_KEY=your_breeze_api_key_here
   NEXT_PUBLIC_BREEZ_NETWORK=mainnet
   # Options: mainnet, regtest
   ```

4. Start the development server:
   ```bash
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
pnpm build
```

The built application will be in `apps/web/.next/`

## Project Structure

This is a monorepo managed by Turborepo:

```
my-celo-app/
├── apps/
│   ├── web/                    # Next.js Lightning payment app
│   │   ├── src/
│   │   │   ├── app/            # Next.js app router pages
│   │   │   │   ├── page.tsx           # Root (redirects)
│   │   │   │   ├── welcome/           # Welcome/onboarding
│   │   │   │   ├── create-wallet/     # Wallet creation flow
│   │   │   │   ├── restore-wallet/    # Wallet restoration
│   │   │   │   ├── dashboard/         # Main dashboard
│   │   │   │   ├── send/              # Send payment page
│   │   │   │   ├── receive/           # Receive payment page
│   │   │   │   └── settings/          # Settings page
│   │   │   ├── components/
│   │   │   │   ├── lightning-*.tsx    # Lightning UI components
│   │   │   │   ├── wallet-provider.tsx
│   │   │   │   └── ui/                # shadcn/ui components
│   │   │   ├── lib/
│   │   │   │   ├── breeze-sdk.ts      # Breeze SDK wrapper
│   │   │   │   └── settings.ts        # Settings management
│   │   │   └── hooks/
│   │   │       └── use-lightning.ts   # Lightning hooks
│   │   └── package.json
│   └── contracts/              # Smart contract development (Hardhat)
├── package.json
└── turbo.json                  # Turborepo configuration
```

## Application Flow

1. **First Launch**: User sees welcome screen with options to create or restore wallet
2. **Wallet Creation**: Generate seed phrase → Confirm backup → Initialize wallet
3. **Wallet Restoration**: Enter seed phrase → Validate → Initialize wallet
4. **Dashboard**: View balance, send/receive buttons, transaction list
5. **Send Payment**: Scan or paste invoice → Confirm → Send
6. **Receive Payment**: Enter amount → Generate invoice → Share QR code
7. **Settings**: Configure fees, sync intervals, wallet management

## Available Scripts

### Development
- `pnpm dev` - Start development servers
- `pnpm build` - Build all packages and apps
- `pnpm lint` - Lint all packages and apps
- `pnpm type-check` - Run TypeScript type checking
- `pnpm clean` - Clean all build artifacts

### Smart Contract Scripts
- `pnpm contracts:compile` - Compile smart contracts
- `pnpm contracts:test` - Run smart contract tests
- `pnpm contracts:deploy` - Deploy contracts to local network
- `pnpm contracts:deploy:alfajores` - Deploy to Celo Alfajores testnet
- `pnpm contracts:deploy:celo` - Deploy to Celo mainnet

## Tech Stack

### Frontend
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **State Management**: React Context API
- **Icons**: Lucide React

### Lightning Network
- **SDK**: Breeze SDK Spark (`@breeztech/breez-sdk-spark`)
- **Network**: Lightning Network (mainnet/regtest)
- **Features**: Nodeless implementation, WebAssembly-based

### Blockchain
- **Celo Integration**: RainbowKit + Wagmi + Viem
- **Wallet**: MiniPay support
- **Chains**: Celo Mainnet, Celo Alfajores

### Additional Libraries
- **QR Codes**: react-qr-code (display), qr-scanner (scanning)
- **Mnemonic**: bip39 for wallet seed phrase generation/validation
- **Monorepo**: Turborepo
- **Package Manager**: PNPM

## Configuration

### Environment Variables

Create `apps/web/.env.local`:

```bash
# Breeze SDK Configuration
NEXT_PUBLIC_BREEZ_API_KEY=your_api_key_here
NEXT_PUBLIC_BREEZ_NETWORK=mainnet  # or "regtest" for testing

# WalletConnect (for Celo)
NEXT_PUBLIC_WC_PROJECT_ID=your_walletconnect_project_id
```

### Settings

The app stores user settings in localStorage:
- Deposit max fee (rate or fixed)
- Sync interval
- LNURL domain
- Spark/Lightning preference

Access settings via the Settings page or programmatically using `getSettings()` and `saveSettings()` from `lib/settings.ts`.

## Security Considerations

⚠️ **Important Security Notes:**

- **Seed Phrase Storage**: Currently stored in localStorage (unencrypted). For production, implement encryption.
- **API Keys**: Never commit API keys to version control.
- **Private Keys**: The SDK handles private key management internally.
- **Backup**: Always backup your recovery phrase in a secure location.

### Recommended Security Improvements

- Encrypt seed phrases before storing in localStorage
- Implement password/biometric protection
- Use secure storage mechanisms (IndexedDB with encryption)
- Add session timeout features

## Development

### Adding New Features

1. **Lightning Features**: Extend `apps/web/src/lib/breeze-sdk.ts`
2. **UI Components**: Add to `apps/web/src/components/`
3. **Pages**: Create in `apps/web/src/app/`
4. **Hooks**: Add to `apps/web/src/hooks/`

### Testing in MiniPay

1. Enable Developer Mode in MiniPay
2. Use testnet for initial testing
3. Load your local URL (use ngrok for localhost testing)
4. Test wallet creation, payments, and settings

## Troubleshooting

### WASM Build Errors
- Ensure you're building on the client side only
- Check `next.config.js` for WASM configuration
- Clear `.next` folder and rebuild

### SDK Initialization Errors
- Verify BREEZ_API_KEY is set correctly
- Check network configuration (mainnet/regtest)
- Ensure wallet mnemonic is valid

### Balance Not Updating
- Check sync interval settings
- Verify SDK connection status
- Check browser console for errors

## Learn More

- [Breeze SDK Spark Documentation](https://sdk-doc.breez.technology/)
- [Lightning Network](https://lightning.network/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Celo Documentation](https://docs.celo.org/)
- [MiniPay Documentation](https://docs.minipay.xyz/)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)

## License

Private project - All rights reserved

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Breeze SDK documentation
3. Check browser console for error messages
