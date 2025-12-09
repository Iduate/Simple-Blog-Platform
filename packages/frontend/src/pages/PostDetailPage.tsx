import { Badge, Heading, Stack, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

import { postApi } from '../lib/api';

const PostDetailPage = () => {
  const { id } = useParams();
  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['post', id],
    enabled: Boolean(id),
    queryFn: () => postApi.getPublic(id ?? '')
  });

  if (isLoading) {
    return <Text>Loading...</Text>;
  }

  if (isError || !post) {
    return <Text color="red.500">Post not found.</Text>;
  }

  return (
    <Stack spacing={6} bg="white" p={8} borderRadius="xl" boxShadow="sm">
      <Stack spacing={2}>
        <Badge colorScheme={post.status === 'PUBLISHED' ? 'green' : 'orange'} width="fit-content">
          {post.status}
        </Badge>
        <Heading>{post.title}</Heading>
        <Text color="gray.500">Published {new Date(post.createdAt).toLocaleString()}</Text>
      </Stack>
      <ReactMarkdown remarkPlugins={[remarkGfm]} className="markdown-body">
        {post.content}
      </ReactMarkdown>
    </Stack>
  );
};

export default PostDetailPage;
