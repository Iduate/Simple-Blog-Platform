import { SimpleGrid, Text } from '@chakra-ui/react';

import type { Post } from '../types';
import PostCard from './PostCard';

interface Props {
  posts: Post[];
}

const PostList = ({ posts }: Props) => {
  if (posts.length === 0) {
    return <Text color="gray.500">No posts yet.</Text>;
  }
  return (
    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </SimpleGrid>
  );
};

export default PostList;
