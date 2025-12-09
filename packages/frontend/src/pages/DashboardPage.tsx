import { Box, Button, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import PostList from '../components/PostList';
import { useAuthGuard } from '../hooks/useAuthGuard';
import { postApi } from '../lib/api';

const DashboardPage = () => {
  const { token } = useAuthGuard(true);

  const { data: posts, refetch, isLoading } = useQuery({
    queryKey: ['authorPosts'],
    enabled: Boolean(token),
    queryFn: () => postApi.listAuthor(token ?? '')
  });

  return (
    <Stack spacing={6}>
      <HStack justify="space-between">
        <Box>
          <Heading fontSize="2xl">Your workspace</Heading>
          <Text color="gray.500">Draft, publish, and iterate quickly.</Text>
        </Box>
        <Button as={RouterLink} to="/editor/new" colorScheme="brand">
          New Post
        </Button>
      </HStack>
      {isLoading && <Text>Loading posts...</Text>}
      {posts && posts.length === 0 && <Text>No posts yet. Start by creating your first draft.</Text>}
      {posts && posts.length > 0 && <PostList posts={posts} />}
      <Button variant="ghost" onClick={() => refetch()} alignSelf="flex-start">
        Refresh
      </Button>
    </Stack>
  );
};

export default DashboardPage;
