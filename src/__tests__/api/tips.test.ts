import { walletAddressSchema, txHashSchema, tipAmountSchema, recordTipSchema } from '../../lib/validation';

describe('Validation Schemas', () => {
  describe('walletAddressSchema', () => {
    it('should accept a valid Ethereum address', () => {
      const result = walletAddressSchema.safeParse('0x1234567890abcdef1234567890abcdef12345678');
      expect(result.success).toBe(true);
    });

    it('should reject an address without 0x prefix', () => {
      const result = walletAddressSchema.safeParse('1234567890abcdef1234567890abcdef12345678');
      expect(result.success).toBe(false);
    });

    it('should reject an address with wrong length', () => {
      const result = walletAddressSchema.safeParse('0x1234');
      expect(result.success).toBe(false);
    });

    it('should reject non-hex characters', () => {
      const result = walletAddressSchema.safeParse('0xGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG');
      expect(result.success).toBe(false);
    });
  });

  describe('txHashSchema', () => {
    it('should accept a valid transaction hash', () => {
      const hash = `0x${'a'.repeat(64)}`;
      const result = txHashSchema.safeParse(hash);
      expect(result.success).toBe(true);
    });

    it('should reject a hash with wrong length', () => {
      const result = txHashSchema.safeParse('0x1234');
      expect(result.success).toBe(false);
    });
  });

  describe('tipAmountSchema', () => {
    it('should accept a valid positive amount', () => {
      const result = tipAmountSchema.safeParse('0.1');
      expect(result.success).toBe(true);
    });

    it('should reject zero amount', () => {
      const result = tipAmountSchema.safeParse('0');
      expect(result.success).toBe(false);
    });

    it('should reject negative amount', () => {
      const result = tipAmountSchema.safeParse('-1');
      expect(result.success).toBe(false);
    });

    it('should reject non-numeric strings', () => {
      const result = tipAmountSchema.safeParse('abc');
      expect(result.success).toBe(false);
    });
  });

  describe('recordTipSchema', () => {
    it('should accept a valid tip record', () => {
      const result = recordTipSchema.safeParse({
        senderAddress: '0x1234567890abcdef1234567890abcdef12345678',
        recipientAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
        amount: '0.5',
        message: 'Great job!',
        txHash: `0x${'b'.repeat(64)}`,
      });
      expect(result.success).toBe(true);
    });

    it('should accept a tip without a message', () => {
      const result = recordTipSchema.safeParse({
        senderAddress: '0x1234567890abcdef1234567890abcdef12345678',
        recipientAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
        amount: '0.5',
        txHash: `0x${'c'.repeat(64)}`,
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid sender address', () => {
      const result = recordTipSchema.safeParse({
        senderAddress: 'invalid',
        recipientAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
        amount: '0.5',
        txHash: `0x${'d'.repeat(64)}`,
      });
      expect(result.success).toBe(false);
    });
  });
});
