import { Box, Button, Heading, HStack, Spinner, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import PostFilters from '../components/PostFilters';
import PostList from '../components/PostList';
import { postApi } from '../lib/api';

const PublicFeedPage = () => {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<{ search?: string; tag?: string; category?: string }>({});
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['publicPosts', page, filters],
    queryFn: () => postApi.listPublic({ page, pageSize: 6, ...filters })
  });

  const totalPages = data ? Math.ceil(data.total / data.pageSize) : 0;

  return (
    <Stack spacing={8}>
      <Box>
        <Heading fontSize="3xl" color="brand.700">
          Discover thoughtful writing
        </Heading>
        <Text color="gray.600">Browse curated posts from authors across design, tech, and lifestyle.</Text>
      </Box>
      <PostFilters
        onApply={(next) => {
          setPage(1);
          setFilters(next);
          refetch();
        }}
      />
      {isLoading && <Spinner />}
      {isError && <Text color="red.500">We could not load posts. Please try again.</Text>}
      {data && <PostList posts={data.posts} />}
      {totalPages > 1 && (
        <HStack spacing={3} justify="center">
          <Button onClick={() => setPage((p) => Math.max(1, p - 1))} isDisabled={page === 1}>
            Previous
          </Button>
          <Text>
            Page {page} of {totalPages}
          </Text>
          <Button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} isDisabled={page === totalPages}>
            Next
          </Button>
        </HStack>
      )}
    </Stack>
  );
};

export default PublicFeedPage;
