import { ethers } from 'hardhat';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const signers = await ethers.getSigners();
  if (signers.length === 0) {
    throw new Error('No signers available. Set DEPLOYER_PRIVATE_KEY in .env.local');
  }
  const deployer = signers[0];
  console.log('Deploying TipJar with account:', deployer.address);
  console.log('Account balance:', (await deployer.getBalance()).toString());

  const TipJar = await ethers.getContractFactory('TipJar');
  const tipJar = await TipJar.deploy();
  await tipJar.deployed();

  console.log('TipJar deployed to:', tipJar.address);

  // Save ABI
  const artifact = await ethers.getContractFactory('TipJar');
  const abi = artifact.interface.format(ethers.utils.FormatTypes.json);
  const abiDir = path.join(__dirname, '..', 'src', 'abi');
  if (!fs.existsSync(abiDir)) {
    fs.mkdirSync(abiDir, { recursive: true });
  }
  fs.writeFileSync(path.join(abiDir, 'TipJar.json'), JSON.stringify(JSON.parse(abi as string), null, 2));
  console.log('ABI saved to src/abi/TipJar.json');

  // Update constants file
  const constantsDir = path.join(__dirname, '..', 'src', 'constants');
  if (!fs.existsSync(constantsDir)) {
    fs.mkdirSync(constantsDir, { recursive: true });
  }
  const constantsContent = `// Auto-generated after deployment — update if redeployed
export const TIPJAR_CONTRACT_ADDRESS = "${tipJar.address}";
// Sepolia testnet
export const TIPJAR_CHAIN_ID = 11155111;
`;
  fs.writeFileSync(path.join(constantsDir, 'contracts.ts'), constantsContent);
  console.log('Constants saved to src/constants/contracts.ts');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
