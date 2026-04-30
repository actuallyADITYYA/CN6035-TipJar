import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock dependencies
jest.mock('wagmi', () => ({
  useConnect: () => ({ connectAsync: jest.fn() }),
  useDisconnect: () => ({ disconnectAsync: jest.fn() }),
  useAccount: () => ({ isConnected: false }),
  useSignMessage: () => ({ signMessageAsync: jest.fn() }),
}));

jest.mock('wagmi/connectors/injected', () => ({
  InjectedConnector: jest.fn(),
}));

jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
  signOut: jest.fn(),
  useSession: () => ({ data: null }),
}));

jest.mock('@moralisweb3/next', () => ({
  useAuthRequestChallengeEvm: () => ({ requestChallengeAsync: jest.fn() }),
}));

jest.mock('@chakra-ui/react', () => {
  const original = jest.requireActual('@chakra-ui/react');
  return {
    ...original,
    useToast: () => jest.fn(),
  };
});

import ConnectButton from '../../components/modules/ConnectButton/ConnectButton';

describe('ConnectButton', () => {
  it('should render Connect Wallet button when not connected', () => {
    render(<ConnectButton />);
    expect(screen.getByText('Connect Wallet')).toBeInTheDocument();
  });

  it('should render as a button element', () => {
    render(<ConnectButton />);
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
  });
});
