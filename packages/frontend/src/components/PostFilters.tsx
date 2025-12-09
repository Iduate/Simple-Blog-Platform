import { Button, HStack, Input, Select } from '@chakra-ui/react';
import { useState } from 'react';

interface Props {
  onApply: (filters: { search?: string; tag?: string; category?: string }) => void;
}

const PostFilters = ({ onApply }: Props) => {
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState('');
  const [category, setCategory] = useState('');

  return (
    <HStack spacing={3} flexWrap="wrap">
      <Input placeholder="Search" value={search} onChange={(event) => setSearch(event.target.value)} maxW="240px" />
      <Input placeholder="Tag" value={tag} onChange={(event) => setTag(event.target.value)} maxW="180px" />
      <Select placeholder="Category" value={category} onChange={(event) => setCategory(event.target.value)} maxW="200px">
        <option value="tech">Tech</option>
        <option value="lifestyle">Lifestyle</option>
        <option value="design">Design</option>
      </Select>
      <Button onClick={() => onApply({ search, tag, category })} colorScheme="brand">
        Apply
      </Button>
    </HStack>
  );
};

export default PostFilters;
