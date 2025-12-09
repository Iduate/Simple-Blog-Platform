import { Box, Button, Flex, Heading, HStack, Spacer } from '@chakra-ui/react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';

const Navbar = () => {
  const { token, profile, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box as="header" bg="white" boxShadow="sm" px={6} py={4} position="sticky" top={0} zIndex={10}>
      <Flex align="center" gap={6}>
        <Heading as={RouterLink} to="/" fontSize="lg" color="brand.600">
          Simple Blog
        </Heading>
        <HStack spacing={4} fontWeight="600" color="gray.600">
          <RouterLink to="/">Public Feed</RouterLink>
          <RouterLink to="/authors">Authors</RouterLink>
          {profile?.role === 'AUTHOR' && <RouterLink to="/dashboard">Dashboard</RouterLink>}
        </HStack>
        <Spacer />
        {token ? (
          <HStack spacing={3}>
            <Box fontSize="sm" color="gray.600">
              {profile?.displayName}
            </Box>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              Sign out
            </Button>
          </HStack>
        ) : (
          <HStack spacing={3}>
            <Button as={RouterLink} to="/login" size="sm" variant="ghost">
              Login
            </Button>
            <Button as={RouterLink} to="/register" size="sm" colorScheme="brand">
              Join
            </Button>
          </HStack>
        )}
      </Flex>
    </Box>
  );
};

export default Navbar;
