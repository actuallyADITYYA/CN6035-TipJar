import { resolveIPFS } from '../../utils/resolveIPFS';

describe('resolveIPFS', () => {
  it('should resolve ipfs:// URLs to gateway URLs', () => {
    const url = 'ipfs://QmTest123/image.png';
    const result = resolveIPFS(url);
    expect(result).toBe('https://gateway.ipfs.io/ipfs/QmTest123/image.png');
  });

  it('should return non-IPFS URLs unchanged', () => {
    const url = 'https://example.com/image.png';
    const result = resolveIPFS(url);
    expect(result).toBe('https://example.com/image.png');
  });

  it('should return undefined for undefined input', () => {
    const result = resolveIPFS(undefined);
    expect(result).toBeUndefined();
  });

  it('should return empty string for empty string input', () => {
    const result = resolveIPFS('');
    expect(result).toBe('');
  });

  it('should handle URLs without ipfs:// prefix', () => {
    const url = 'https://ipfs.io/ipfs/QmTest123';
    const result = resolveIPFS(url);
    expect(result).toBe(url);
  });
});
