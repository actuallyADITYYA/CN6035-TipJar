import React from 'react';
import { render, screen } from '@testing-library/react';

const mockUseAccount = jest.fn();

// Mock wagmi hooks
jest.mock('wagmi', () => ({
  useAccount: () => mockUseAccount(),
  useNetwork: () => ({ chain: { id: 11155111, name: 'Sepolia' } }),
  usePrepareContractWrite: () => ({ config: {}, error: null }),
  useContractWrite: () => ({ data: null, write: null, isLoading: false }),
  useWaitForTransaction: () => ({ isLoading: false, isSuccess: false }),
}));

jest.mock('../../constants/contracts', () => ({
  TIPJAR_CONTRACT_ADDRESS: '0x1111111111111111111111111111111111111111',
  TIPJAR_CHAIN_ID: 11155111,
}));

jest.mock('@chakra-ui/react', () => {
  const original = jest.requireActual('@chakra-ui/react');
  return {
    ...original,
    useToast: () => jest.fn(),
    useColorModeValue: (light: string) => light,
  };
});

import SendTipForm from '../../components/templates/tip/SendTipForm';

describe('SendTipForm', () => {
  beforeEach(() => {
    mockUseAccount.mockReturnValue({ address: '0x1234567890abcdef1234567890abcdef12345678', isConnected: true });
  });

  it('should render the Send a Tip heading', () => {
    render(<SendTipForm />);
    expect(screen.getByText('Send a Tip')).toBeInTheDocument();
  });

  it('should render form fields', () => {
    render(<SendTipForm />);
    expect(screen.getByPlaceholderText('0x... (defaults to contract owner)')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('0.01')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Great work! Keep it up!')).toBeInTheDocument();
  });

  it('should render the Send Tip button', () => {
    render(<SendTipForm />);
    expect(screen.getByText('Send Tip')).toBeInTheDocument();
  });

  it('should show warning when not connected', () => {
    mockUseAccount.mockReturnValue({ address: undefined, isConnected: false });
    render(<SendTipForm />);
    expect(screen.getByText('Please connect your wallet to send tips.')).toBeInTheDocument();
  });
});
