import {
  Alert,
  AlertIcon,
  Box,
  Button,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Stack} from '@chakra-ui/react';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link as RouterLink,useNavigate } from 'react-router-dom';

import { authApi } from '../lib/api';
import { useAuthStore } from '../store/authStore';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: () => authApi.login({ email, password }),
    onSuccess: (data) => {
      login(data);
      navigate('/dashboard');
    }
  });

  return (
    <Box maxW="400px" mx="auto" bg="white" p={8} borderRadius="xl" boxShadow="sm">
      <Stack spacing={6}>
        <Heading fontSize="2xl">Welcome back</Heading>
        {mutation.isError && (
          <Alert status="error">
            <AlertIcon /> Invalid credentials
          </Alert>
        )}
        <FormControl>
          <FormLabel>Email</FormLabel>
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </FormControl>
        <FormControl>
          <FormLabel>Password</FormLabel>
          <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </FormControl>
        <Button colorScheme="brand" onClick={() => mutation.mutate()} isLoading={mutation.isPending}>
          Sign in
        </Button>
        <Button variant="link" as={RouterLink} to="/register">
          Need an account? Register
        </Button>
      </Stack>
    </Box>
  );
};

export default LoginPage;
