import { getEllipsisTxt } from '../../utils/format';

describe('getEllipsisTxt', () => {
  it('should truncate a long string with ellipsis', () => {
    const address = '0x1234567890abcdef1234567890abcdef12345678';
    const result = getEllipsisTxt(address);
    expect(result).toBe('0x1234...345678');
  });

  it('should use custom number of chars', () => {
    const address = '0x1234567890abcdef1234567890abcdef12345678';
    const result = getEllipsisTxt(address, 4);
    expect(result).toBe('0x12...5678');
  });

  it('should return empty string for undefined input', () => {
    const result = getEllipsisTxt(undefined);
    expect(result).toBe('');
  });

  it('should return empty string for empty string input', () => {
    const result = getEllipsisTxt('');
    expect(result).toBe('');
  });

  it('should handle short strings', () => {
    const result = getEllipsisTxt('abc', 2);
    expect(result).toBe('ab...bc');
  });
});
