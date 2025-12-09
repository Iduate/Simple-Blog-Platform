import {
  Button,
  FormControl,
  FormLabel,
  Input,
  Select,
  Stack,
  Textarea,
  VStack
} from '@chakra-ui/react';
import { type ChangeEvent, type FormEvent,useEffect, useState } from 'react';

import type { Post } from '../types';

interface PostFormValues {
  title: string;
  content: string;
  tags: string;
  categories: string;
  status: 'DRAFT' | 'PUBLISHED';
}

interface NormalizedPayload {
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  status: 'DRAFT' | 'PUBLISHED';
}

interface Props {
  initialValues?: Post;
  onSubmit: (payload: NormalizedPayload) => void;
  onChange?: (payload: NormalizedPayload) => void;
}

const toFormState = (post?: Post): PostFormValues => ({
  title: post?.title ?? '',
  content: post?.content ?? '',
  tags: post?.tags.join(', ') ?? '',
  categories: post?.categories.join(', ') ?? '',
  status: post?.status ?? 'DRAFT'
});

const normalize = (form: PostFormValues): NormalizedPayload => ({
  title: form.title,
  content: form.content,
  tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
  categories: form.categories.split(',').map((item) => item.trim()).filter(Boolean),
  status: form.status
});

const PostForm = ({ initialValues, onSubmit, onChange }: Props) => {
  const [values, setValues] = useState<PostFormValues>(toFormState(initialValues));

  useEffect(() => {
    if (initialValues) {
      const next = toFormState(initialValues);
      setValues(next);
      onChange?.(normalize(next));
    }
  }, [initialValues, onChange]);

  const updateField = (field: keyof PostFormValues) => (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const next = { ...values, [field]: event.target.value };
    setValues(next);
    onChange?.(normalize(next));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit(normalize(values));
  };

  return (
    <VStack as="form" spacing={4} align="stretch" onSubmit={handleSubmit}>
      <FormControl isRequired>
        <FormLabel>Title</FormLabel>
        <Input value={values.title} onChange={updateField('title')} placeholder="Post title" />
      </FormControl>
      <FormControl isRequired>
        <FormLabel>Content</FormLabel>
        <Textarea value={values.content} onChange={updateField('content')} rows={8} placeholder="Write something inspiring" />
      </FormControl>
      <Stack direction={{ base: 'column', md: 'row' }} spacing={4}>
        <FormControl>
          <FormLabel>Tags (comma separated)</FormLabel>
          <Input value={values.tags} onChange={updateField('tags')} placeholder="react, design" />
        </FormControl>
        <FormControl>
          <FormLabel>Categories (comma separated)</FormLabel>
          <Input value={values.categories} onChange={updateField('categories')} placeholder="tech, ux" />
        </FormControl>
      </Stack>
      <FormControl>
        <FormLabel>Status</FormLabel>
        <Select value={values.status} onChange={updateField('status')}>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </Select>
      </FormControl>
      <Button type="submit" colorScheme="brand" alignSelf="flex-end">
        Save Post
      </Button>
    </VStack>
  );
};

export default PostForm;
