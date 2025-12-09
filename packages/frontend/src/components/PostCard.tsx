import { Badge, Box, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';

import type { Post } from '../types';

interface Props {
  post: Post;
}

const PostCard = ({ post }: Props) => (
  <Box bg="white" p={6} borderRadius="lg" boxShadow="xs" border="1px solid" borderColor="gray.100">
    <Stack spacing={3}>
      <HStack spacing={2}>
        <Badge colorScheme={post.status === 'PUBLISHED' ? 'green' : 'orange'}>{post.status}</Badge>
        <Text fontSize="sm" color="gray.500">
          {new Date(post.createdAt).toLocaleDateString()}
        </Text>
      </HStack>
      <Heading as={RouterLink} to={`/posts/${post.id}`} fontSize="xl" color="brand.700">
        {post.title}
      </Heading>
      <Text color="gray.600" noOfLines={3}>
        {post.content}
      </Text>
      <HStack spacing={2} flexWrap="wrap">
        {post.tags.map((tag) => (
          <Badge key={tag} colorScheme="purple" variant="subtle">
            #{tag}
          </Badge>
        ))}
      </HStack>
    </Stack>
  </Box>
);

export default PostCard;
