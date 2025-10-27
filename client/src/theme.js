import { extendTheme } from '@chakra-ui/react';

const colors = {
  brand: {
    50: '#f5e9ff',
    100: '#dbc1ff',
    200: '#c199ff',
    300: '#a771ff',
    400: '#8d49ff',
    500: '#7421ff',
    600: '#5a19cc',
    700: '#411299',
    800: '#280b66',
    900: '#100433',
  },
};

const config = {
  initialColorMode: 'light',
  useSystemColorMode: false,
};

const theme = extendTheme({ 
  colors,
  config,
});

export default theme;