import { Box, Container } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';

import Navbar from './Navbar';

const Layout = () => (
  <Box minH="100vh" bgGradient="linear(to-b, gray.50, white)">
    <Navbar />
    <Container maxW="6xl" py={10}>
      <Outlet />
    </Container>
  </Box>
);

export default Layout;
