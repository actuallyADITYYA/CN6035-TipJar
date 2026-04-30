import { useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Textarea,
  VStack,
  useToast,
  Text,
  Link,
  Alert,
  AlertIcon,
  useColorModeValue,
  Spinner,
} from '@chakra-ui/react';
import { ethers } from 'ethers';
import {
  useAccount,
  useContractWrite,
  useNetwork,
  usePrepareContractWrite,
  useSwitchNetwork,
  useWaitForTransaction,
} from 'wagmi';
import TipJarABI from '../../../abi/TipJar.json';
import { TIPJAR_CONTRACT_ADDRESS, TIPJAR_CHAIN_ID } from '../../../constants/contracts';

const isContractDeployed = (TIPJAR_CONTRACT_ADDRESS as string) !== '0x0000000000000000000000000000000000000000';

function StatusAlert({ message }: { message: string }) {
  return (
    <Box>
      <Heading size="lg" marginBottom={6}>
        Send a Tip
      </Heading>
      <Alert status="warning" borderRadius="md">
        <AlertIcon />
        {message}
      </Alert>
    </Box>
  );
}

function useTipTransaction(amount: string, message: string) {
  const tipValue = amount && !isNaN(Number(amount)) && Number(amount) > 0 ? ethers.utils.parseEther(amount) : undefined;

  const { config, error: prepareError } = usePrepareContractWrite({
    address: TIPJAR_CONTRACT_ADDRESS as `0x${string}`,
    abi: TipJarABI,
    functionName: 'sendTip',
    args: [message || ''],
    overrides: tipValue ? { value: tipValue } : undefined,
    enabled: !!tipValue && isContractDeployed,
  });

  const { data: writeData, write, isLoading: isWriteLoading } = useContractWrite(config);

  return { writeData, write, isWriteLoading, prepareError };
}

interface TxStatusProps {
  isConfirming: boolean;
  isSuccess: boolean;
  txHash: string | undefined;
  prepareError: Error | null;
  amount: string;
}

function TransactionStatus({ isConfirming, isSuccess, txHash, prepareError, amount }: TxStatusProps) {
  return (
    <>
      {isConfirming && (
        <Alert status="info" borderRadius="md">
          <Spinner size="sm" mr={2} />
          Waiting for transaction confirmation...
        </Alert>
      )}

      {isSuccess && (
        <Alert status="success" borderRadius="md">
          <AlertIcon />
          <Text>
            {'Tip sent! '}
            <Link href={`https://sepolia.etherscan.io/tx/${txHash}`} isExternal color="blue.300">
              View on Etherscan
            </Link>
          </Text>
        </Alert>
      )}

      {prepareError && amount && (
        <Alert status="error" borderRadius="md">
          <AlertIcon />
          <Text fontSize="sm">{prepareError.message.slice(0, 100)}</Text>
        </Alert>
      )}
    </>
  );
}

function TipFormContent() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const toast = useToast();
  const { address } = useAccount();
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const { writeData, write, isWriteLoading, prepareError } = useTipTransaction(amount, message);

  const { isLoading: isConfirming, isSuccess } = useWaitForTransaction({
    hash: writeData?.hash,
    onSuccess: () => {
      toast({
        title: 'Tip sent successfully!',
        status: 'success',
        duration: 10000,
        isClosable: true,
        position: 'top-right',
      });

      // Record tip in database (fire and forget)
      if (writeData?.hash && address) {
        fetch('/api/tips/record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            senderAddress: address,
            recipientAddress: recipient || TIPJAR_CONTRACT_ADDRESS,
            amount,
            message: message || undefined,
            txHash: writeData.hash,
          }),
        }).catch(() => undefined);
      }

      setAmount('');
      setMessage('');
    },
  });

  const handleSendTip = () => {
    if (write) {
      write();
    }
  };

  return (
    <Box>
      <Heading size="lg" marginBottom={6}>
        Send a Tip
      </Heading>
      <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px" maxW="500px">
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Recipient Address (optional)</FormLabel>
            <Input
              placeholder="0x... (defaults to contract owner)"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel>Tip Amount (ETH)</FormLabel>
            <Input
              type="number"
              step="0.001"
              min="0"
              placeholder="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </FormControl>

          <FormControl>
            <FormLabel>Message (optional)</FormLabel>
            <Textarea
              placeholder="Great work! Keep it up!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
            />
          </FormControl>

          <Button
            colorScheme="blue"
            size="lg"
            onClick={handleSendTip}
            isDisabled={!write || isWriteLoading || isConfirming || !amount}
            isLoading={isWriteLoading || isConfirming}
            loadingText={isWriteLoading ? 'Confirm in wallet...' : 'Confirming on-chain...'}
          >
            Send Tip
          </Button>

          <TransactionStatus
            isConfirming={isConfirming}
            isSuccess={isSuccess}
            txHash={writeData?.hash}
            prepareError={prepareError}
            amount={amount}
          />
        </VStack>
      </Box>
    </Box>
  );
}

const SendTipForm = () => {
  const { isConnected } = useAccount();
  const { chain } = useNetwork();
  const { switchNetwork } = useSwitchNetwork();

  if (!isConnected) {
    return <StatusAlert message="Please connect your wallet to send tips." />;
  }

  if (chain && chain.id !== TIPJAR_CHAIN_ID) {
    return (
      <Box>
        <Heading size="lg" marginBottom={6}>
          Send a Tip
        </Heading>
        <Alert status="warning" borderRadius="md">
          <AlertIcon />
          <Box>
            <Text>Please switch to the Sepolia test network to send tips.</Text>
            <Text fontSize="sm" color="gray.500">
              Currently connected to: {chain.name} (Chain ID: {chain.id})
            </Text>
            {switchNetwork && (
              <Button size="sm" colorScheme="blue" marginTop={2} onClick={() => switchNetwork(TIPJAR_CHAIN_ID)}>
                Switch to Sepolia
              </Button>
            )}
          </Box>
        </Alert>
      </Box>
    );
  }

  if (!isContractDeployed) {
    return (
      <StatusAlert message="TipJar contract not yet deployed. Run: npx hardhat run scripts/deploy.ts --network sepolia" />
    );
  }

  return <TipFormContent />;
};

export default SendTipForm;
