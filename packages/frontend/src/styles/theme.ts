import { extendTheme } from '@chakra-ui/react';

const colors = {
  brand: {
    50: '#e3f4ff',
    100: '#b3daff',
    200: '#81c0ff',
    300: '#4fa6ff',
    400: '#1d8cff',
    500: '#0372e6',
    600: '#0058b4',
    700: '#003f82',
    800: '#002551',
    900: '#000c23'
  }
};

export const theme = extendTheme({
  config: {
    initialColorMode: 'light',
    useSystemColorMode: false
  },
  colors,
  fonts: {
    heading: '"Space Grotesk", "Segoe UI", system-ui, sans-serif',
    body: '"Source Sans 3", "Segoe UI", system-ui, sans-serif'
  },
  styles: {
    global: {
      body: {
        bg: 'gray.50',
        color: 'gray.800'
      }
    }
  },
  components: {
    Button: {
      baseStyle: {
        borderRadius: 'md',
        fontWeight: '600'
      },
      variants: {
        solid: {
          bg: 'brand.500',
          color: 'white',
          _hover: { bg: 'brand.600' }
        }
      }
    }
  }
});
