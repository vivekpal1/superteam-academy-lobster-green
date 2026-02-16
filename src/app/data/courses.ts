export interface Quiz {
  question: string;
  options: string[];
  correct: number; // index of correct answer
}

export interface Lesson {
  id: number;
  title: string;
  duration: string;
  content: string;
  quiz?: Quiz;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  duration: string;
  category: string;
  xpPerLesson: number;
}

export const courses: Record<string, Course> = {
  'solana-basics': {
    id: 'solana-basics',
    title: 'Solana Development Basics',
    description: 'Learn the fundamentals of building on Solana blockchain. Covers the account model, transactions, programs, and deployment.',
    duration: '3.5 hours',
    category: 'Beginner',
    xpPerLesson: 50,
    lessons: [
      {
        id: 1,
        title: 'Introduction to Solana',
        duration: '15 min',
        content: `Solana is a high-performance blockchain supporting builders creating crypto apps. With 65,000 TPS and sub-second finality, it offers an exceptional developer experience.

Key concepts:
- Proof of History (PoH) — a cryptographic clock that orders transactions before consensus
- Sealevel — parallel smart contract runtime processing thousands of contracts simultaneously
- Tower BFT — optimized PBFT consensus leveraging PoH as a clock
- Gulf Stream — mempool-less transaction forwarding protocol
- Turbine — block propagation protocol inspired by BitTorrent

Solana's architecture enables mainstream-scale applications with fast transaction times (~400ms) and minimal fees (~$0.00025 per transaction).`,
        quiz: {
          question: 'What is Solana\'s approximate transaction throughput?',
          options: ['1,000 TPS', '10,000 TPS', '65,000 TPS', '1,000,000 TPS'],
          correct: 2
        }
      },
      {
        id: 2,
        title: 'Setting Up Your Development Environment',
        duration: '20 min',
        content: `Install Rust, Anchor, and Solana CLI to start building.

Required tools:
- Rust & Cargo — install via rustup.rs
- Solana CLI — sh -c "$(curl -sSfL https://release.anza.xyz/stable/install)"
- Anchor framework — cargo install --git https://github.com/coral-xyz/anchor avm
- Node.js & npm — for client-side testing

Quick start:
1. solana-keygen new — generate a keypair
2. solana config set --url devnet — point to devnet
3. solana airdrop 2 — get test SOL
4. anchor init my_project — scaffold a new project

Use solana-test-validator for local development and deploy to devnet for testing before mainnet.`,
        quiz: {
          question: 'Which command creates a new Solana keypair?',
          options: ['solana new-key', 'solana-keygen new', 'anchor keygen', 'solana create-wallet'],
          correct: 1
        }
      },
      {
        id: 3,
        title: 'Understanding the Account Model',
        duration: '30 min',
        content: `Everything on Solana is an account. This is fundamentally different from Ethereum's contract model.

Account types:
- Data accounts — store arbitrary data (state)
- Program accounts — contain executable BPF bytecode
- Native accounts — special system programs (System, Token, etc.)

Key rules:
- Accounts have an owner (a program that can modify them)
- Only the owner program can modify an account's data
- Anyone can credit lamports, only owner can debit
- Accounts must be rent-exempt (hold minimum balance) or pay rent

Program Derived Addresses (PDAs):
- Deterministic addresses derived from seeds + program ID
- No private key — only the program can sign for them
- Used for program-controlled state and cross-program invocations
- Found using: PublicKey.findProgramAddressSync([seeds], programId)`,
        quiz: {
          question: 'Who can modify an account\'s data on Solana?',
          options: ['Anyone with SOL', 'The account holder', 'Only the owner program', 'Any validator'],
          correct: 2
        }
      },
      {
        id: 4,
        title: 'Transactions and Instructions',
        duration: '25 min',
        content: `Transactions are atomic operations containing one or more instructions.

Transaction structure:
1. Signatures — ed25519 signatures from required signers
2. Message header — number of signers, read-only accounts
3. Account addresses — all accounts referenced
4. Recent blockhash — prevents replay attacks (expires ~60s)
5. Instructions — the actual operations to execute

Each instruction specifies:
- Program ID — which program to invoke
- Account metas — accounts to pass (with signer/writable flags)
- Data — serialized instruction arguments

Transaction limits:
- Max 1232 bytes total size
- Max 64 account addresses
- Compute budget: 200,000 CU default (can request up to 1.4M)

Versioned transactions (v0) support Address Lookup Tables for more accounts.`,
        quiz: {
          question: 'What prevents transaction replay on Solana?',
          options: ['Nonce counter', 'Recent blockhash', 'Transaction ID', 'Gas price'],
          correct: 1
        }
      },
      {
        id: 5,
        title: 'Writing Your First Program',
        duration: '35 min',
        content: `Create a program using Anchor framework. Anchor handles serialization, account validation, and error handling.

\`\`\`rust
use anchor_lang::prelude::*;

declare_id!("YOUR_PROGRAM_ID");

#[program]
pub mod hello_world {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, data: String) -> Result<()> {
        let greeting = &mut ctx.accounts.greeting;
        greeting.message = data;
        greeting.author = ctx.accounts.user.key();
        msg!("Greeting created: {}", greeting.message);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(init, payer = user, space = 8 + 256 + 32)]
    pub greeting: Account<'info, GreetingAccount>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct GreetingAccount {
    pub message: String,
    pub author: Pubkey,
}
\`\`\`

Key concepts:
- #[program] macro defines entry points
- #[derive(Accounts)] validates account constraints
- #[account] serializes data with Borsh
- Space = 8 (discriminator) + field sizes`,
        quiz: {
          question: 'What does the 8-byte discriminator in Anchor accounts represent?',
          options: ['Account balance', 'Program version', 'Account type identifier (hash of account name)', 'Rent payment'],
          correct: 2
        }
      },
      {
        id: 6,
        title: 'Testing and Deployment',
        duration: '30 min',
        content: `Write tests using Anchor's TypeScript framework and deploy to devnet.

Testing with Anchor:
\`\`\`typescript
import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { HelloWorld } from "../target/types/hello_world";

describe("hello_world", () => {
  anchor.setProvider(anchor.AnchorProvider.env());
  const program = anchor.workspace.HelloWorld as Program<HelloWorld>;

  it("Creates a greeting", async () => {
    const greeting = anchor.web3.Keypair.generate();
    await program.methods
      .initialize("Hello Solana!")
      .accounts({ greeting: greeting.publicKey })
      .signers([greeting])
      .rpc();

    const account = await program.account.greetingAccount.fetch(greeting.publicKey);
    assert.equal(account.message, "Hello Solana!");
  });
});
\`\`\`

Deployment:
1. anchor build — compile to BPF bytecode
2. anchor deploy — deploy to configured cluster
3. anchor verify — verify on-chain code matches local

Always test on devnet before mainnet. Use solana logs to monitor program execution.`,
        quiz: {
          question: 'Which command compiles an Anchor program to BPF bytecode?',
          options: ['anchor compile', 'anchor build', 'cargo build-bpf', 'solana program build'],
          correct: 1
        }
      },
      {
        id: 7,
        title: 'Error Handling',
        duration: '20 min',
        content: `Anchor provides a robust error system for programs.

Custom errors:
\`\`\`rust
#[error_code]
pub enum ErrorCode {
    #[msg("The message is too long (max 256 chars)")]
    MessageTooLong,
    #[msg("Unauthorized: not the greeting author")]
    Unauthorized,
}
\`\`\`

Using errors in instructions:
\`\`\`rust
pub fn update(ctx: Context<Update>, new_message: String) -> Result<()> {
    require!(new_message.len() <= 256, ErrorCode::MessageTooLong);
    require_keys_eq!(
        ctx.accounts.greeting.author,
        ctx.accounts.user.key(),
        ErrorCode::Unauthorized
    );
    ctx.accounts.greeting.message = new_message;
    Ok(())
}
\`\`\`

Client-side error handling:
- Anchor errors have numeric codes starting at 6000
- Use try/catch and check error.error.errorCode
- System program errors (insufficient SOL, etc.) have different codes`,
        quiz: {
          question: 'What numeric code range do custom Anchor errors start at?',
          options: ['0', '100', '1000', '6000'],
          correct: 3
        }
      },
      {
        id: 8,
        title: 'Security Best Practices',
        duration: '25 min',
        content: `Essential security patterns for Solana programs:

1. Account validation:
   - Always check account ownership
   - Use Anchor constraints: has_one, constraint, seeds
   - Verify PDA derivation with canonical bumps

2. Signer checks:
   - Ensure critical operations require proper signers
   - Use Signer<'info> type in Anchor
   - Never trust unsigned account data

3. Arithmetic safety:
   - Use checked_add, checked_sub, checked_mul
   - Or use anchor's require! with overflow checks
   - Never use unchecked arithmetic with user inputs

4. Reentrancy:
   - Apply checks-effects-interactions pattern
   - Update state BEFORE making external calls (CPIs)
   - Use reentrancy guards for complex flows

5. Rent:
   - Ensure accounts are rent-exempt
   - Calculate correct space for account data
   - Account for discriminator (8 bytes) in Anchor

Common vulnerability: Missing owner check — always verify the program owns accounts it reads.`,
        quiz: {
          question: 'What pattern prevents reentrancy attacks?',
          options: ['Effects-checks-interactions', 'Interactions-checks-effects', 'Checks-effects-interactions', 'Checks-interactions-effects'],
          correct: 2
        }
      }
    ]
  },
  'smart-contracts': {
    id: 'smart-contracts',
    title: 'Smart Contract Development',
    description: 'Write Anchor programs and deploy to mainnet. Master Rust-based smart contract development on Solana.',
    duration: '3 hours',
    category: 'Intermediate',
    xpPerLesson: 75,
    lessons: [
      {
        id: 1,
        title: 'Introduction to Anchor',
        duration: '20 min',
        content: `Anchor is the most popular framework for Solana program development. It abstracts away boilerplate and provides safety guarantees.

Why Anchor:
- Automatic account serialization/deserialization (Borsh)
- Declarative account validation with constraints
- IDL generation for TypeScript clients
- Built-in testing framework
- CPI helpers

Project structure:
\`\`\`
my_project/
├── programs/my_project/src/lib.rs  — program logic
├── tests/my_project.ts             — TypeScript tests
├── migrations/deploy.ts            — deployment script
├── Anchor.toml                     — project configuration
└── Cargo.toml                      — Rust dependencies
\`\`\`

Anchor.toml configures:
- Cluster (localnet/devnet/mainnet)
- Program IDs
- Wallet path
- Test configuration`,
        quiz: {
          question: 'What serialization format does Anchor use by default?',
          options: ['JSON', 'MessagePack', 'Borsh', 'Protobuf'],
          correct: 2
        }
      },
      {
        id: 2,
        title: 'Anchor Framework Deep Dive',
        duration: '25 min',
        content: `Master Anchor's key macros and patterns.

Account constraints:
\`\`\`rust
#[derive(Accounts)]
#[instruction(bump: u8)]
pub struct CreateVault<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Vault::INIT_SPACE,
        seeds = [b"vault", authority.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, Vault>,

    #[account(mut)]
    pub authority: Signer<'info>,

    #[account(address = system_program::ID)]
    pub system_program: Program<'info, System>,
}
\`\`\`

Common constraints:
- init — create and initialize account
- mut — account is writable
- seeds + bump — PDA derivation
- has_one — verify account field matches
- constraint — custom boolean check
- close — close account, return lamports to target`,
        quiz: {
          question: 'Which constraint creates and initializes an Anchor account?',
          options: ['create', 'new', 'init', 'setup'],
          correct: 2
        }
      },
      {
        id: 3,
        title: 'Working with PDAs',
        duration: '40 min',
        content: `Program Derived Addresses are the backbone of Solana state management.

PDA Creation:
\`\`\`rust
#[account(
    init,
    payer = user,
    space = 8 + UserProfile::INIT_SPACE,
    seeds = [b"profile", user.key().as_ref()],
    bump
)]
pub profile: Account<'info, UserProfile>,
\`\`\`

Client-side PDA derivation:
\`\`\`typescript
const [profilePDA] = PublicKey.findProgramAddressSync(
  [Buffer.from("profile"), user.publicKey.toBuffer()],
  programId
);
\`\`\`

PDA use cases:
1. User profiles — seeds: ["profile", user_pubkey]
2. Token vaults — seeds: ["vault", mint_pubkey]
3. Config/settings — seeds: ["config"]
4. Counters — seeds: ["counter", category]

Important: Store the bump seed in the account to save compute on verification.

Signing with PDAs (for CPIs):
\`\`\`rust
let seeds = &[b"vault", &[ctx.bumps.vault]];
let signer = &[&seeds[..]];
// Use signer in CPI call
\`\`\``,
        quiz: {
          question: 'Why should you store the PDA bump seed in the account?',
          options: ['For security', 'To save compute units on re-derivation', 'It\'s required by Anchor', 'To prevent duplicates'],
          correct: 1
        }
      },
      {
        id: 4,
        title: 'Token Program Integration',
        duration: '45 min',
        content: `Integrate with SPL Token program for fungible and non-fungible tokens.

Creating a mint:
\`\`\`rust
#[account(
    init,
    payer = authority,
    mint::decimals = 9,
    mint::authority = authority,
)]
pub mint: Account<'info, Mint>,
\`\`\`

Token transfers via CPI:
\`\`\`rust
use anchor_spl::token::{self, Transfer, Token};

pub fn transfer_tokens(ctx: Context<TransferTokens>, amount: u64) -> Result<()> {
    let cpi_accounts = Transfer {
        from: ctx.accounts.from_ata.to_account_info(),
        to: ctx.accounts.to_ata.to_account_info(),
        authority: ctx.accounts.signer.to_account_info(),
    };
    let cpi_program = ctx.accounts.token_program.to_account_info();
    token::transfer(CpiContext::new(cpi_program, cpi_accounts), amount)?;
    Ok(())
}
\`\`\`

Token-2022 (Token Extensions):
- Transfer fees — automatic fee on transfers
- Interest-bearing tokens — built-in interest calculation
- Non-transferable tokens — soulbound tokens
- Confidential transfers — encrypted amounts`,
        quiz: {
          question: 'What is the standard decimal precision for SOL-denominated SPL tokens?',
          options: ['6', '8', '9', '18'],
          correct: 2
        }
      },
      {
        id: 5,
        title: 'Cross-Program Invocation',
        duration: '35 min',
        content: `CPI allows programs to call other programs, composing functionality.

Basic CPI:
\`\`\`rust
use anchor_lang::solana_program::program::invoke;
use anchor_lang::solana_program::system_instruction;

// Transfer SOL via system program
invoke(
    &system_instruction::transfer(from, to, lamports),
    &[from_info, to_info, system_info],
)?;
\`\`\`

CPI with PDA signer:
\`\`\`rust
use anchor_lang::solana_program::program::invoke_signed;

let seeds = &[b"vault", authority.as_ref(), &[bump]];
invoke_signed(
    &instruction,
    &accounts,
    &[seeds],
)?;
\`\`\`

Anchor CPI helpers:
\`\`\`rust
// Using CpiContext for cleaner code
let cpi_ctx = CpiContext::new_with_signer(
    program.to_account_info(),
    cpi_accounts,
    signer_seeds,
);
token::transfer(cpi_ctx, amount)?;
\`\`\`

Security considerations:
- CPI depth limit: 4 levels
- Account privileges extend to CPIs (signer/writable)
- Always validate the program ID being called
- Be cautious of reentrancy through CPIs`,
        quiz: {
          question: 'What is the maximum CPI depth on Solana?',
          options: ['2 levels', '4 levels', '8 levels', 'Unlimited'],
          correct: 1
        }
      }
    ]
  },
  'defi-protocols': {
    id: 'defi-protocols',
    title: 'DeFi Protocol Design',
    description: 'Understand AMMs, lending protocols, and tokenomics. Build your own DeFi primitives on Solana.',
    duration: '5 hours',
    category: 'Advanced',
    xpPerLesson: 100,
    lessons: [
      {
        id: 1,
        title: 'AMM Fundamentals',
        duration: '40 min',
        content: `Automated Market Makers enable permissionless token trading without order books.

Constant Product Formula: x * y = k
- x, y = token reserves
- k = constant (increases with fees)
- Price = y/x (marginal price)

Slippage: Larger trades move price more. For a trade of dx:
- dy = (y * dx) / (x + dx)
- Price impact = 1 - (dy/dx) / (y/x)

Concentrated Liquidity (Uniswap v3 style):
- LPs provide liquidity within price ranges
- Higher capital efficiency (up to 4000x)
- More complex position management

Solana AMMs:
- Raydium — hybrid AMM + order book
- Orca — concentrated liquidity (Whirlpools)
- Meteora — dynamic fee AMM
- Phoenix — on-chain CLOB`,
        quiz: {
          question: 'In a constant product AMM, what formula determines the invariant?',
          options: ['x + y = k', 'x * y = k', 'x^2 + y^2 = k', 'x / y = k'],
          correct: 1
        }
      },
      {
        id: 2,
        title: 'Lending Protocol Architecture',
        duration: '45 min',
        content: `Lending protocols enable borrowing against collateral with variable interest rates.

Core mechanics:
1. Supply — deposit tokens, receive interest-bearing receipt tokens
2. Borrow — lock collateral, borrow up to LTV ratio
3. Liquidation — if health factor < 1, collateral is seized

Interest rate models:
- Utilization rate = borrows / (deposits + borrows)
- Base rate + slope * utilization (linear model)
- Kinked model: gentle slope below optimal, steep above

Solana lending protocols:
- Kamino — concentrated liquidity + lending
- Marginfi — risk-adjusted lending
- Solend — algorithmic lending

Key parameters:
- LTV (Loan-to-Value): max borrow ratio (e.g., 75%)
- Liquidation threshold: health factor trigger (e.g., 80%)
- Liquidation bonus: incentive for liquidators (e.g., 5%)`,
        quiz: {
          question: 'What happens when a borrower\'s health factor drops below 1?',
          options: ['Nothing', 'Interest rate increases', 'Collateral is liquidated', 'Account is frozen'],
          correct: 2
        }
      },
      {
        id: 3,
        title: 'Tokenomics Design',
        duration: '35 min',
        content: `Design sustainable token models for your protocol.

Token utility categories:
1. Governance — vote on protocol parameters
2. Staking — stake for rewards/revenue share
3. Fee discount — reduced fees for holders
4. Access — gate features behind token holding

Supply dynamics:
- Fixed supply — Bitcoin model, deflationary pressure
- Inflationary — staking rewards, decreasing rate
- Burn mechanics — fee burns, buyback-and-burn
- Ve-tokenomics — vote-escrowed tokens (lock for power)

Vesting schedules:
- Team: 4-year vesting, 1-year cliff
- Investors: 2-year vesting, 6-month cliff
- Community: liquid or milestone-based

Red flags:
- >30% team allocation
- No lockup period
- Unclear utility
- Excessive inflation without demand`,
        quiz: {
          question: 'What does "ve" stand for in ve-tokenomics?',
          options: ['Value enhanced', 'Vote escrowed', 'Variable emission', 'Verified exchange'],
          correct: 1
        }
      }
    ]
  },
  'web3-security': {
    id: 'web3-security',
    title: 'Web3 Security Essentials',
    description: 'Audit smart contracts and prevent common vulnerabilities. Learn to think like a security researcher.',
    duration: '4 hours',
    category: 'Intermediate',
    xpPerLesson: 75,
    lessons: [
      {
        id: 1,
        title: 'Common Solana Vulnerabilities',
        duration: '35 min',
        content: `The most frequent security issues in Solana programs:

1. Missing owner check:
   - Not verifying account.owner == expected_program_id
   - Attacker creates fake account with same data layout
   - Fix: Use Anchor's Account<'info, T> type

2. Missing signer check:
   - Not requiring authorization for sensitive operations
   - Anyone can call the instruction
   - Fix: Use Signer<'info> in account struct

3. Arithmetic overflow/underflow:
   - u64 wrapping on overflow
   - Fix: Use checked_* methods or require! macro

4. PDA substitution:
   - Not validating PDA seeds/bump
   - Attacker passes different PDA
   - Fix: Use seeds constraint in Anchor

5. Closing accounts incorrectly:
   - Not zeroing data before closing
   - Stale references to closed accounts
   - Fix: Use Anchor's close constraint`,
        quiz: {
          question: 'What is the most common vulnerability in Solana programs?',
          options: ['Reentrancy', 'Missing owner check', 'Integer overflow', 'Front-running'],
          correct: 1
        }
      },
      {
        id: 2,
        title: 'Auditing Methodology',
        duration: '40 min',
        content: `Systematic approach to auditing Solana programs:

Phase 1: Understanding
- Read all documentation and specs
- Map out account relationships
- Identify trust boundaries
- List all instructions and their effects

Phase 2: Static Analysis
- Check all account validations
- Verify signer/owner checks
- Review arithmetic operations
- Check PDA derivations
- Look for unvalidated account data

Phase 3: Dynamic Analysis
- Write exploit PoCs
- Test edge cases (zero amounts, max values)
- Test with malicious accounts
- Verify access control

Phase 4: Report
- Severity: Critical/High/Medium/Low/Info
- Clear PoC for each finding
- Recommended fix
- Verification of fix

Tools:
- anchor test — built-in testing
- solana-verify — on-chain verification
- Sec3 X-ray — automated scanner
- Soteria — static analysis`,
        quiz: {
          question: 'What is the first phase of a security audit?',
          options: ['Writing exploits', 'Static analysis', 'Understanding the codebase', 'Report writing'],
          correct: 2
        }
      }
    ]
  },
  'token-economics': {
    id: 'token-economics',
    title: 'Token Economics 101',
    description: 'Design sustainable token models for your project. Understand supply, demand, and incentive alignment.',
    duration: '2.5 hours',
    category: 'Beginner',
    xpPerLesson: 50,
    lessons: [
      {
        id: 1,
        title: 'What Are Tokens?',
        duration: '20 min',
        content: `Tokens are digital assets on a blockchain representing value, access, or governance rights.

Token types on Solana:
1. Fungible (SPL Token) — interchangeable, divisible (USDC, SOL)
2. Non-Fungible (NFTs) — unique, indivisible (art, PFPs, memberships)
3. Semi-Fungible — editions with quantity (game items)
4. Compressed NFTs — state compression for cheap minting

SPL Token basics:
- Mint — defines the token (supply, decimals, authority)
- Token Account — holds tokens for a specific owner
- Associated Token Account (ATA) — deterministic address per wallet+mint

Token-2022 extensions:
- Transfer fees — built-in fee on every transfer
- Interest-bearing — automatic interest calculation
- Non-transferable — soulbound tokens
- Permanent delegate — admin can burn/transfer any amount`,
        quiz: {
          question: 'What determines the address of an Associated Token Account?',
          options: ['Random generation', 'User choice', 'Wallet + Mint combination (deterministic)', 'Transaction order'],
          correct: 2
        }
      },
      {
        id: 2,
        title: 'Supply and Demand Dynamics',
        duration: '25 min',
        content: `Understanding what drives token value.

Supply side:
- Total supply — maximum tokens that will exist
- Circulating supply — tokens currently tradeable
- Emission schedule — how new tokens enter circulation
- Burn rate — tokens permanently removed

Demand drivers:
- Utility — what can you DO with the token?
- Staking rewards — incentive to hold
- Fee revenue — protocol earns real yield
- Speculation — future value expectations
- Network effects — more users = more value

Metrics to track:
- Market cap = price * circulating supply
- FDV = price * total supply
- TVL = total value locked in protocol
- Revenue = fees earned by protocol
- P/E ratio = FDV / annualized revenue

Healthy token economics: Real utility + revenue > Emissions`,
        quiz: {
          question: 'What is FDV (Fully Diluted Valuation)?',
          options: ['Price * circulating supply', 'Price * total supply', 'TVL * price', 'Revenue * multiplier'],
          correct: 1
        }
      }
    ]
  },
  'nft-mastery': {
    id: 'nft-mastery',
    title: 'NFT Development on Solana',
    description: 'Build NFT collections, marketplaces, and understand Metaplex standards.',
    duration: '4 hours',
    category: 'Advanced',
    xpPerLesson: 100,
    lessons: [
      {
        id: 1,
        title: 'Metaplex Standards',
        duration: '30 min',
        content: `Metaplex provides the NFT standard on Solana.

Token Metadata:
- Metadata account stores name, symbol, URI, creators
- URI points to off-chain JSON with image, attributes
- Creator verification — creators must sign to be verified

Metaplex Core (latest standard):
- Single account per asset (vs 3+ in legacy)
- Plugin system for royalties, attributes, etc.
- ~10x cheaper to mint than legacy
- Built-in collection management

Compressed NFTs (cNFTs):
- Use state compression (Merkle trees)
- Up to 1 million NFTs for ~5 SOL
- Trade-off: reads require RPC indexer
- Supported by major marketplaces

Candy Machine:
- Managed minting program
- Configurable: price, start date, whitelist
- Guards: token gate, NFT gate, address gate, etc.`,
        quiz: {
          question: 'What makes Metaplex Core cheaper than legacy NFTs?',
          options: ['Lower fees', 'Single account per asset', 'Off-chain storage', 'No royalties'],
          correct: 1
        }
      },
      {
        id: 2,
        title: 'Building an NFT Marketplace',
        duration: '45 min',
        content: `Architecture for a Solana NFT marketplace:

Listing flow:
1. Seller lists NFT → transfer to escrow PDA
2. Store listing data: price, seller, mint, expiry
3. Buyer purchases → transfer SOL to seller, NFT to buyer
4. Distribute royalties to creators

Program accounts:
\`\`\`
Marketplace (PDA) — fee settings, authority
├── Listing (PDA: [mint, seller]) — price, active, expiry
└── Offer (PDA: [mint, buyer]) — amount, expiry
\`\`\`

Key considerations:
- Escrow vs approval model (escrow is safer)
- Royalty enforcement (creator royalties)
- Fee structure (marketplace fee %)
- Offer/auction mechanics
- Collection-level offers

Existing infrastructure:
- Tensor — trading and analytics
- Magic Eden — largest marketplace
- Metaplex Auction House — open-source listing program`,
        quiz: {
          question: 'In an escrow marketplace, where is the NFT held during listing?',
          options: ['Seller wallet', 'Buyer wallet', 'Program-owned PDA', 'Marketplace wallet'],
          correct: 2
        }
      }
    ]
  }
};

export function getCourseList() {
  return Object.values(courses).map(c => ({
    id: c.id,
    title: c.title,
    description: c.description,
    lessons: c.lessons.length,
    duration: c.duration,
    category: c.category,
    xpPerLesson: c.xpPerLesson,
  }));
}
