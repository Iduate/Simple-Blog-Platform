import {
  Alert,
  AlertIcon,
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Select,
  Stack
} from '@chakra-ui/react';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { authApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'AUTHOR' | 'READER'>('AUTHOR');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => authApi.register({ email, password, displayName, role }),
    onSuccess: (data) => {
      login(data);
      navigate(role === 'AUTHOR' ? '/dashboard' : '/');
    }
  });

  return (
    <Box maxW="480px" mx="auto" bg="white" p={8} borderRadius="xl" boxShadow="sm">
      <Stack spacing={6}>
        <Heading fontSize="2xl">Create your account</Heading>
        {mutation.isError && (
          <Alert status="error">
            <AlertIcon /> Unable to register, please try again.
          </Alert>
        )}
        <FormControl isRequired>
          <FormLabel>Display name</FormLabel>
          <Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Email</FormLabel>
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormControl>
        <FormControl isRequired>
          <FormLabel>Password</FormLabel>
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel>Role</FormLabel>
          <Select value={role} onChange={(event) => setRole(event.target.value as 'AUTHOR' | 'READER')}>
            <option value="AUTHOR">Author</option>
            <option value="READER">Reader</option>
          </Select>
        </FormControl>
        <Button colorScheme="brand" onClick={() => mutation.mutate()} isLoading={mutation.isPending}>
          Sign up
        </Button>
      </Stack>
    </Box>
  );
};

export default RegisterPage;
