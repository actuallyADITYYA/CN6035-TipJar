import React, { useEffect, useState } from 'react';
import {
  Box,
  Heading,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
  useColorModeValue,
  Skeleton,
  Alert,
  AlertIcon,
  Link,
} from '@chakra-ui/react';
import { useAccount, useBalance, useContractRead, useNetwork } from 'wagmi';
import { ethers } from 'ethers';
import { getEllipsisTxt } from 'utils/format';
import TipJarABI from '../../../abi/TipJar.json';
import { TIPJAR_CONTRACT_ADDRESS, TIPJAR_CHAIN_ID } from '../../../constants/contracts';

const isContractDeployed = (TIPJAR_CONTRACT_ADDRESS as string) !== '0x0000000000000000000000000000000000000000';

interface TipRecord {
  id: string;
  senderAddress: string;
  recipientAddress: string;
  amount: string;
  message: string | null;
  txHash: string;
  createdAt: string;
}

interface Stats {
  totalTips: number;
  totalEth: string;
  topTippers: { address: string; count: number }[];
  recentTips: TipRecord[];
}

function formatBalance(value: ethers.BigNumberish) {
  return `${parseFloat(ethers.utils.formatEther(value)).toFixed(4)} ETH`;
}

function truncateMessage(msg: string | null) {
  if (!msg) {
    return '-';
  }
  return msg.length > 30 ? `${msg.slice(0, 30)}...` : msg;
}

function StatCard({ label, children, borderColor }: { label: string; children: React.ReactNode; borderColor: string }) {
  return (
    <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px">
      <Stat>
        <StatLabel>{label}</StatLabel>
        {children}
      </Stat>
    </Box>
  );
}

function TipHistoryRow({
  tip,
  address,
  hoverColor,
}: {
  tip: TipRecord;
  address: string | undefined;
  hoverColor: string;
}) {
  const isSent = tip.senderAddress.toLowerCase() === address?.toLowerCase();
  return (
    <Tr _hover={{ bgColor: hoverColor }}>
      <Td color={isSent ? 'red.400' : 'green.400'}>{isSent ? 'Sent' : 'Received'}</Td>
      <Td>{getEllipsisTxt(isSent ? tip.recipientAddress : tip.senderAddress)}</Td>
      <Td>{`${tip.amount} ETH`}</Td>
      <Td>{truncateMessage(tip.message)}</Td>
      <Td>
        <Link href={`https://sepolia.etherscan.io/tx/${tip.txHash}`} isExternal color="blue.300">
          {getEllipsisTxt(tip.txHash)}
        </Link>
      </Td>
      <Td>{new Date(tip.createdAt).toLocaleDateString()}</Td>
    </Tr>
  );
}

function TipHistorySection({
  loading,
  tipHistory,
  address,
  borderColor,
  hoverTrColor,
}: {
  loading: boolean;
  tipHistory: TipRecord[];
  address: string | undefined;
  borderColor: string;
  hoverTrColor: string;
}) {
  if (loading) {
    return <Skeleton height="200px" borderRadius="xl" />;
  }

  if (tipHistory.length === 0) {
    return (
      <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px">
        <Text>No tips found yet. Send your first tip!</Text>
      </Box>
    );
  }

  return (
    <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px">
      <TableContainer>
        <Table>
          <Thead>
            <Tr>
              <Th>Type</Th>
              <Th>Address</Th>
              <Th>Amount</Th>
              <Th>Message</Th>
              <Th>Tx Hash</Th>
              <Th>Date</Th>
            </Tr>
          </Thead>
          <Tbody>
            {tipHistory.map((tip) => (
              <TipHistoryRow key={tip.id} tip={tip} address={address} hoverColor={hoverTrColor} />
            ))}
          </Tbody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function StatsCards({
  walletBalance,
  contractBalance,
  chainId,
  stats,
  loading,
  borderColor,
}: {
  walletBalance: { value: ethers.BigNumberish } | undefined;
  contractBalance: unknown;
  chainId: number | undefined;
  stats: Stats | null;
  loading: boolean;
  borderColor: string;
}) {
  return (
    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} marginBottom={8}>
      <StatCard label="Wallet Balance" borderColor={borderColor}>
        <Skeleton isLoaded={!!walletBalance}>
          <StatNumber>{walletBalance ? formatBalance(walletBalance.value) : '---'}</StatNumber>
        </Skeleton>
      </StatCard>

      <StatCard label="Contract Balance" borderColor={borderColor}>
        <Skeleton isLoaded={contractBalance !== undefined || (chainId !== undefined && chainId !== TIPJAR_CHAIN_ID)}>
          <StatNumber>{contractBalance ? formatBalance(contractBalance as ethers.BigNumberish) : '0 ETH'}</StatNumber>
        </Skeleton>
      </StatCard>

      <StatCard label="Total Tips (All Users)" borderColor={borderColor}>
        <Skeleton isLoaded={!loading}>
          <StatNumber>{stats?.totalTips ?? 0}</StatNumber>
          <Text fontSize="sm" color="gray.500">
            {stats?.totalEth ?? '0.0000'} ETH
          </Text>
        </Skeleton>
      </StatCard>
    </SimpleGrid>
  );
}

function DashboardContent() {
  const { address } = useAccount();
  const { chain } = useNetwork();
  const hoverTrColor = useColorModeValue('gray.100', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const [stats, setStats] = useState<Stats | null>(null);
  const [tipHistory, setTipHistory] = useState<TipRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const { data: walletBalance } = useBalance({ address });

  const { data: contractBalance } = useContractRead({
    address: TIPJAR_CONTRACT_ADDRESS as `0x${string}`,
    abi: TipJarABI,
    functionName: 'getTotalTips',
    enabled: (!chain || chain.id === TIPJAR_CHAIN_ID) && isContractDeployed,
  });

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [statsRes, historyRes] = await Promise.all([
          fetch('/api/tips/stats'),
          address ? fetch(`/api/tips/history?address=${address}`) : Promise.resolve(null),
        ]);

        if (statsRes.ok) {
          setStats(await statsRes.json());
        }
        if (historyRes?.ok) {
          setTipHistory(await historyRes.json());
        }
      } catch {
        // Non-critical
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [address]);

  return (
    <Box>
      <Heading size="lg" marginBottom={6}>
        Dashboard
      </Heading>

      <StatsCards
        walletBalance={walletBalance}
        contractBalance={contractBalance}
        chainId={chain?.id}
        stats={stats}
        loading={loading}
        borderColor={borderColor}
      />

      <Heading size="md" marginBottom={4}>
        Your Tip History
      </Heading>

      <TipHistorySection
        loading={loading}
        tipHistory={tipHistory}
        address={address}
        borderColor={borderColor}
        hoverTrColor={hoverTrColor}
      />

      {stats?.topTippers && stats.topTippers.length > 0 && (
        <>
          <Heading size="md" marginTop={8} marginBottom={4}>
            Top Tippers
          </Heading>
          <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px">
            <TableContainer>
              <Table size="sm">
                <Thead>
                  <Tr>
                    <Th>#</Th>
                    <Th>Address</Th>
                    <Th isNumeric>Tips Sent</Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {stats.topTippers.map((tipper, index) => (
                    <Tr key={tipper.address} _hover={{ bgColor: hoverTrColor }}>
                      <Td>{index + 1}</Td>
                      <Td>{getEllipsisTxt(tipper.address)}</Td>
                      <Td isNumeric>{tipper.count}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </TableContainer>
          </Box>
        </>
      )}
    </Box>
  );
}

const Dashboard = () => {
  const { isConnected } = useAccount();

  if (!isConnected) {
    return (
      <Box>
        <Heading size="lg" marginBottom={6}>
          Dashboard
        </Heading>
        <Alert status="warning" borderRadius="md">
          <AlertIcon />
          Please connect your wallet to view your dashboard.
        </Alert>
      </Box>
    );
  }

  return <DashboardContent />;
};

export default Dashboard;
