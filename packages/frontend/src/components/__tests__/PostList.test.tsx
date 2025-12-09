import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { theme } from '../../styles/theme';
import type { Post } from '../../types';
import PostList from '../PostList';

const renderWithProviders = (ui: ReactNode) =>
  render(
    <ChakraProvider theme={theme}>
      <MemoryRouter>{ui}</MemoryRouter>
    </ChakraProvider>
  );

describe('PostList', () => {
  it('renders a message when empty', () => {
    renderWithProviders(<PostList posts={[]} />);
    expect(screen.getByText(/No posts yet/i)).toBeInTheDocument();
  });

  it('renders provided posts', () => {
    const posts: Post[] = [
      {
        id: '1',
        authorId: 'author',
        title: 'Hello world',
        content: 'Content',
        tags: ['react'],
        categories: ['tech'],
        status: 'PUBLISHED',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];
    renderWithProviders(<PostList posts={posts} />);
    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });
});
