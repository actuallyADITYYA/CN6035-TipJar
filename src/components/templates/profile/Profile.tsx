import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  VStack,
  useToast,
  Text,
  Alert,
  AlertIcon,
  useColorModeValue,
  Skeleton,
  Badge,
} from '@chakra-ui/react';
import { useAccount, useNetwork } from 'wagmi';

const Profile = () => {
  const { address, isConnected } = useAccount();
  const { chain } = useNetwork();
  const toast = useToast();
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const inputBg = useColorModeValue('gray.50', 'gray.800');

  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!address) {
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/user/profile?address=${address}`);
        if (res.ok) {
          const data = await res.json();
          setDisplayName(data.displayName || '');
        }
      } catch {
        // Profile may not exist yet
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [address]);

  const handleSave = async () => {
    if (!address) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          walletAddress: address,
          displayName: displayName || undefined,
        }),
      });

      if (res.ok) {
        toast({
          title: 'Profile saved!',
          status: 'success',
          isClosable: true,
          position: 'top-right',
        });
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }
    } catch (e) {
      toast({
        title: 'Error saving profile',
        description: (e as Error).message,
        status: 'error',
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!isConnected || !address) {
    return (
      <Box>
        <Heading size="lg" marginBottom={6}>
          Profile
        </Heading>
        <Alert status="warning" borderRadius="md">
          <AlertIcon />
          Please connect your wallet to view your profile.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Heading size="lg" marginBottom={6}>
        Profile
      </Heading>

      <Box border="2px" borderColor={borderColor} borderRadius="xl" padding="24px 18px" maxW="500px">
        <VStack spacing={4} align="stretch">
          <FormControl>
            <FormLabel>Wallet Address</FormLabel>
            <Input value={address || ''} isReadOnly bg={inputBg} />
          </FormControl>

          <FormControl>
            <FormLabel>Display Name</FormLabel>
            <Skeleton isLoaded={!loading}>
              <Input
                placeholder="Enter a display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
              />
            </Skeleton>
          </FormControl>

          <FormControl>
            <FormLabel>Network</FormLabel>
            <Box>
              <Badge colorScheme={chain ? 'green' : 'red'} fontSize="md" px={3} py={1}>
                {chain?.name || 'Not connected'}
              </Badge>
              {chain && (
                <Text fontSize="sm" color="gray.500" mt={1}>
                  Chain ID: {chain.id}
                </Text>
              )}
            </Box>
          </FormControl>

          <Button colorScheme="blue" onClick={handleSave} isLoading={saving} loadingText="Saving...">
            Save Profile
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default Profile;
