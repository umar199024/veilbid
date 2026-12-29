# VeilBid

**Sealed contractor quotes and confidential payouts with Zama FHE on BNB Smart Chain Testnet.**

Inspired by telecom field operations, VeilBid demonstrates how a buyer can fund a fiber repair job and select a contractor without publishing sensitive quote or budget amounts.

## Try VeilBid

- [Updated combined demo (3 minutes)](https://youtu.be/_ye2kCpH-5M)
- [Original recorded demo](https://youtu.be/TfpgpoWo4Xc)
- [Live application](https://umar199024.github.io/veilbid/)
- [HackQuest submission](https://www.hackquest.io/projects/VeilBid-Buuhi1)
- [Updated X announcement](https://x.com/azrarm/status/2138020816768102849)
- [Original X thread](https://x.com/azrarm/status/2135331666185117792)
- [Source archive](./VeilBid-source.zip)

## Demonstration modes

**Guided sandbox:** Open the live app, choose Guided sandbox, seal the three fictional quotes (270, 240 and 315 against a 300 budget), close and compare, and approve the simulated payout. This is a local educational simulation, not encryption or an on-chain transaction. No wallet required.

**BNB Smart Chain Testnet:** Use a dedicated testnet wallet, chain ID 97, test BNB and mock cUSDC only. Load a matching VeilBid contract or deploy a fresh test instance.

1. Buyer invites 2–5 other test wallets and selects a budget and deadline. Grant the contract temporary escrow permission, then choose Encrypt & fund job.
2. Invited contractors submit one encrypted quote each using Seal quote.
3. After the deadline, choose Close & compute. The contract computes the eligible winning quote with FHE.
4. Verify winner proof to publicly decrypt and verify the winning slot only.
5. The buyer chooses Approve work & pay to complete the confidential payout and remainder transfer. The contract also handles a refund path if no quote qualifies.

## Privacy model

- The Zama relayer SDK creates encrypted 64-bit amounts and input proofs. Budget and bid amounts are encrypted in the on-chain workflow.
- Only the winning slot is publicly decrypted and verified; the winner is public and individual quote amounts are not published by the application.
- The configured mock confidential token is used for payout. Buyer, invited wallet addresses, title, deadline, bid count and other transaction metadata remain public. VeilBid is designed for amount confidentiality, not wallet anonymity.

## Recorded testnet run

- Network: BNB Smart Chain Testnet (97)
- Contract: [`0x5e4C2dC9Ba305B3ED767552E915847f9c5005045`](https://testnet.bscscan.com/address/0x5e4C2dC9Ba305B3ED767552E915847f9c5005045)
- Mock confidential token: [`0xbD875FBC6048461f703691793049Da082CeF9e78`](https://testnet.bscscan.com/address/0xbD875FBC6048461f703691793049Da082CeF9e78)
- Job #1: Demo fiber repair, 300 mock cUSDC budget, 15-minute bidding window.

The original recorded run followed one accepted quote (270 mock cUSDC) through encrypted funding, sealed bidding, winner verification and payout. A second attempted quote was not recorded in Job #1. Job #2 subsequently demonstrates two accepted sealed bids on testnet, as documented below. Testnet token amounts are not real funds.

### On-chain evidence

| Step | BNB testnet receipt |
| --- | --- |
| 1. Deployment | [Receipt](https://testnet.bscscan.com/tx/0x6676a78a406724ceec71ab572e6f9135ef059654ac18e7a2bc2f1697151b46ac) |
| 2. Mint mock USDC | [Receipt](https://testnet.bscscan.com/tx/0xfba448962bedd08b796d4b52f85e2e48afcc849421daa12a512ee7ba83c17718) |
| 3. Approve wrapping | [Receipt](https://testnet.bscscan.com/tx/0x699861675581cd02d2fe674312e09b85e55a2cb5d2ca04dc83137a125cf6cca5) |
| 4. Wrap mock cUSDC | [Receipt](https://testnet.bscscan.com/tx/0xe13e8cd1fcc0df92048678092660b132305a319de1557cd21d6845275866f7c5) |
| 5. Fund encrypted job | [Receipt](https://testnet.bscscan.com/tx/0xc4d39158a6faa766b305da2450385d80b4d1096f5c4f50456dfaf1899c22a600) |
| 6. Seal quote | [Receipt](https://testnet.bscscan.com/tx/0x825b214216cab31430e8610e68fb962250ca673561558149feada248bc0103ff) |
| 7. Close and compute | [Receipt](https://testnet.bscscan.com/tx/0x1572159dbaf1c1872d41fe37efeaa4ba624d631bdccfe1b9edf95fe629f5445c) |
| 8. Verify winner proof | [Receipt](https://testnet.bscscan.com/tx/0x90e6d187adc3ff8186997c39391936df66871d7490b27c9507fd6176a76aa2a4) |
| 9. Approve and pay | [Receipt](https://testnet.bscscan.com/tx/0xdc03d5f65d908cd0165e31cb7e0abbf19bcbf7bffa4297443dabac0c0c0b6259) |

## Multi-contractor testnet run — Job #2

On 29 December 2026 UTC (30 December UAE time), a second testnet job, **VeilBid multi-contractor fiber repair**, ran on the same contract. Two distinct invited contractors successfully submitted sealed quotes; the contract requested an FHE decision, verified the public winning-slot proof, recorded the winning wallet ending `a62FF`, and completed the mock cUSDC payout. The `Paid` event identifies the same winning wallet as `AwardRecorded`. No plaintext Job #2 quote amounts or budget are included in this proof section.

All seven transactions returned successful receipts (status `0x1`) from BNB Smart Chain Testnet RPC. The last six emitted matching VeilBid events for job ID 2; the initial operator permission was granted on the mock confidential token. This establishes a real two-contractor testnet run, not just a sandbox demonstration. The separate no-qualifying-bid refund path has not yet been demonstrated.

| Step | BNB testnet receipt |
| --- | --- |
| 1. Temporary escrow permission (`setOperator`) | [Receipt](https://testnet.bscscan.com/tx/0x28848b56cf4173e93dc6bc81959dec24075ea9502ee247ae836bbb45286dc69e) |
| 2. Encrypted job funding (`JobCreated`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0x1e25fbb5cf765139b792140ef7423d06810fd3e86ca13afa1a4857ac20736470) |
| 3. Contractor 1 (`BidSealed`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0x4079bd5c059c09123e51401c8d75465c439134a64b9fd2141dc0dcdd0e888910) |
| 4. Contractor 2 (`BidSealed`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0xfbed29cf36fbf0502e2443f35a50d6cc62d9366b7657b866ee026adf1c79da25) |
| 5. Close and compute (`DecisionRequested`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0x5455e4b89680195669b64b1b294280d392cbdadd37a78f3842e1da4ce0f19f49) |
| 6. Winner proof (`PublicDecryptionVerified`, `AwardRecorded`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0xce0de5dc1f84594b4dad2c35aabe9ec2de0e6789ed09ee697e7e0a1711dc65c5) |
| 7. Confidential payout (`Paid`, ID 2) | [Receipt](https://testnet.bscscan.com/tx/0x4f465de6c8337000d14ddf12923091f7bf4041c621a09300297c0a9b8306faf4) |

## Repository guide

- [index.html](./index.html): sandbox and testnet interface
- [scenario.mjs](./scenario.mjs): simulated quote comparison
- [ui.mjs](./ui.mjs): rendering and mode selection
- [chain.mjs](./chain.mjs): testnet wallet, encryption and contract calls
- [build.mjs](./build.mjs): compiled ABI and bytecode
- [style.css](./style.css): styling
- [VeilBid-source.zip](./VeilBid-source.zip): source archive

Run the static interface locally:

```bash
git clone https://github.com/umar199024/veilbid.git
cd veilbid
python3 -m http.server 8000
```

Open `http://localhost:8000`. The sandbox works without a wallet. Testnet mode requires a compatible wallet and configured testnet services.

## Scope

This is an early-stage hackathon and research prototype, not audited production software. Future testing should cover the separate no-qualifying-bid refund path, additional failure cases, and security review. Never send mainnet funds or ignore a wallet security warning.

Built for the [Zama Developer Program Season 6](https://www.zama.org/post/zama-developer-program-mainnet-season-6-build-confidential-finance-on-bnb-chain).

Maintainer: [Umar Sharif](https://github.com/umar199024).
