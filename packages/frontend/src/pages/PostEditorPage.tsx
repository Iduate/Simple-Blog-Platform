import { Box, Heading, SimpleGrid, Stack, Text, useToast } from '@chakra-ui/react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate, useParams } from 'react-router-dom';
import remarkGfm from 'remark-gfm';

import PostForm from '../components/PostForm';
import { useAuthGuard } from '../hooks/useAuthGuard';
import { postApi } from '../lib/api';
import type { Post } from '../types';

const PostEditorPage = () => {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const { token } = useAuthGuard(true);

  const isNew = id === 'new';

  const { data: post, isLoading } = useQuery({
    queryKey: ['authorPost', id],
    enabled: Boolean(token) && Boolean(id) && !isNew,
    queryFn: () => postApi.getAuthor(token ?? '', id ?? '')
  });
  const [previewContent, setPreviewContent] = useState('');

  useEffect(() => {
    if (post?.content) {
      setPreviewContent(post.content);
    }
  }, [post]);

  const mutation = useMutation({
    mutationFn: (payload: Partial<Post>) =>
      isNew
        ? postApi.create(token ?? '', payload)
        : postApi.update(token ?? '', id ?? '', payload),
    onSuccess: () => {
      toast({ title: 'Post saved', status: 'success' });
      navigate('/dashboard');
    },
    onError: (error: Error) => {
      toast({ title: 'Unable to save post', description: error.message, status: 'error' });
    }
  });

  if (!isNew && isLoading) {
    return <Text>Loading post...</Text>;
  }

  return (
    <Stack spacing={6}>
      <Heading fontSize="2xl">{isNew ? 'Create a new post' : 'Edit post'}</Heading>
      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6} alignItems="flex-start">
        <Box bg="white" p={6} borderRadius="xl" boxShadow="sm">
          <PostForm
            initialValues={post}
            onSubmit={(payload) => {
              mutation.mutate(payload);
            }}
            onChange={(payload) => setPreviewContent(payload.content)}
          />
        </Box>
        <Box bg="gray.900" color="white" p={6} borderRadius="xl" boxShadow="sm" minH="400px">
          <Text mb={4} fontWeight="600" letterSpacing="wide" color="gray.300">
            Live preview
          </Text>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {previewContent || post?.content || 'Start typing to see preview...'}
          </ReactMarkdown>
        </Box>
      </SimpleGrid>
    </Stack>
  );
};

export default PostEditorPage;
