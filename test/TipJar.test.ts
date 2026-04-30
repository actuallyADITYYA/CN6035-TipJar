import { expect } from 'chai';
import { ethers } from 'hardhat';
import { loadFixture } from '@nomicfoundation/hardhat-network-helpers';

describe('TipJar', () => {
  async function deployTipJarFixture() {
    const [owner, tipper1, tipper2] = await ethers.getSigners();
    const TipJar = await ethers.getContractFactory('TipJar');
    const tipJar = await TipJar.deploy();
    await tipJar.deployed();
    return { tipJar, owner, tipper1, tipper2 };
  }

  describe('Deployment', () => {
    it('should set the deployer as owner', async () => {
      const { tipJar, owner } = await loadFixture(deployTipJarFixture);
      expect(await tipJar.owner()).to.equal(owner.address);
    });
  });

  describe('Sending Tips', () => {
    it('should accept a tip with a message', async () => {
      const { tipJar, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('0.1');

      await tipJar.connect(tipper1).sendTip('Great work!', { value: tipAmount });

      const tips = await tipJar.getTips();
      expect(tips.length).to.equal(1);
      expect(tips[0].sender).to.equal(tipper1.address);
      expect(tips[0].amount).to.equal(tipAmount);
      expect(tips[0].message).to.equal('Great work!');
    });

    it('should accept multiple tips', async () => {
      const { tipJar, tipper1, tipper2 } = await loadFixture(deployTipJarFixture);

      await tipJar.connect(tipper1).sendTip('Tip 1', { value: ethers.utils.parseEther('0.1') });
      await tipJar.connect(tipper2).sendTip('Tip 2', { value: ethers.utils.parseEther('0.2') });

      const tips = await tipJar.getTips();
      expect(tips.length).to.equal(2);
    });

    it('should reject a zero-value tip', async () => {
      const { tipJar, tipper1 } = await loadFixture(deployTipJarFixture);

      await expect(tipJar.connect(tipper1).sendTip('No money', { value: 0 })).to.be.revertedWith(
        'Tip must be greater than 0',
      );
    });

    it('should emit TipReceived event', async () => {
      const { tipJar, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('0.05');

      await expect(tipJar.connect(tipper1).sendTip('Hello!', { value: tipAmount })).to.emit(tipJar, 'TipReceived');
    });
  });

  describe('Getting Tips', () => {
    it('should return empty array when no tips', async () => {
      const { tipJar } = await loadFixture(deployTipJarFixture);
      const tips = await tipJar.getTips();
      expect(tips.length).to.equal(0);
    });

    it('should return correct tip data', async () => {
      const { tipJar, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('1.0');

      await tipJar.connect(tipper1).sendTip('Test message', { value: tipAmount });

      const tips = await tipJar.getTips();
      expect(tips[0].sender).to.equal(tipper1.address);
      expect(tips[0].amount).to.equal(tipAmount);
      expect(tips[0].message).to.equal('Test message');
      expect(tips[0].timestamp).to.be.gt(0);
    });
  });

  describe('Total Tips', () => {
    it('should return zero when no tips', async () => {
      const { tipJar } = await loadFixture(deployTipJarFixture);
      expect(await tipJar.getTotalTips()).to.equal(0);
    });

    it('should return correct total after tips', async () => {
      const { tipJar, tipper1, tipper2 } = await loadFixture(deployTipJarFixture);

      await tipJar.connect(tipper1).sendTip('Tip 1', { value: ethers.utils.parseEther('0.5') });
      await tipJar.connect(tipper2).sendTip('Tip 2', { value: ethers.utils.parseEther('0.3') });

      expect(await tipJar.getTotalTips()).to.equal(ethers.utils.parseEther('0.8'));
    });
  });

  describe('Withdrawal', () => {
    it('should allow owner to withdraw', async () => {
      const { tipJar, owner, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('1.0');

      await tipJar.connect(tipper1).sendTip('Big tip!', { value: tipAmount });

      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      const tx = await tipJar.connect(owner).withdraw();
      const receipt = await tx.wait();
      const gasUsed = receipt.gasUsed.mul(receipt.effectiveGasPrice);
      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);

      expect(ownerBalanceAfter).to.equal(ownerBalanceBefore.add(tipAmount).sub(gasUsed));
    });

    it('should reject withdrawal from non-owner', async () => {
      const { tipJar, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('0.5');

      await tipJar.connect(tipper1).sendTip('Tip', { value: tipAmount });

      await expect(tipJar.connect(tipper1).withdraw()).to.be.revertedWith('Only owner can call this function');
    });

    it('should reject withdrawal when no funds', async () => {
      const { tipJar, owner } = await loadFixture(deployTipJarFixture);

      await expect(tipJar.connect(owner).withdraw()).to.be.revertedWith('No funds to withdraw');
    });

    it('should emit Withdrawn event', async () => {
      const { tipJar, owner, tipper1 } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.utils.parseEther('0.5');

      await tipJar.connect(tipper1).sendTip('Tip', { value: tipAmount });

      await expect(tipJar.connect(owner).withdraw()).to.emit(tipJar, 'Withdrawn').withArgs(owner.address, tipAmount);
    });

    it('should reset contract balance after withdrawal', async () => {
      const { tipJar, owner, tipper1 } = await loadFixture(deployTipJarFixture);

      await tipJar.connect(tipper1).sendTip('Tip', { value: ethers.utils.parseEther('1.0') });
      await tipJar.connect(owner).withdraw();

      expect(await tipJar.getTotalTips()).to.equal(0);
    });
  });
});
