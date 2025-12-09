import { Avatar, Box, SimpleGrid, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';

import { authorApi } from '../lib/api';

const AuthorsPage = () => {
  const { data: authors, isLoading } = useQuery({
    queryKey: ['authors'],
    queryFn: () => authorApi.list()
  });

  if (isLoading) {
    return <Text>Loading authors...</Text>;
  }

  if (!authors || authors.length === 0) {
    return <Text>No authors yet.</Text>;
  }

  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
      {authors.map((author) => (
        <Box key={author.id} bg="white" p={6} borderRadius="lg" boxShadow="xs">
          <Stack direction="row" spacing={4} align="center">
            <Avatar name={author.displayName} bg="brand.500" color="white" />
            <Box>
              <Text fontWeight="700">{author.displayName}</Text>
              <Text fontSize="sm" color="gray.500">
                Member since {new Date(author.createdAt).toLocaleDateString()}
              </Text>
            </Box>
          </Stack>
        </Box>
      ))}
    </SimpleGrid>
  );
};

export default AuthorsPage;
