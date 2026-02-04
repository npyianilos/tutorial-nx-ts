const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { NxReactWebpackPlugin } = require('@nx/react/webpack-plugin');
const { join } = require('path');

module.exports = {
  output: {
    path: join(__dirname, 'dist'),
    clean: true,
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js'],
    alias: {
      '@monorepo-prototype/design-system': join(__dirname, '../../libs/design-system/src/index.ts'),
      '@monorepo-prototype/types': join(__dirname, '../../libs/types/src/index.ts'),
      '@monorepo-prototype/utils': join(__dirname, '../../libs/utils/src/index.ts'),
      '@monorepo-prototype/onboard': join(__dirname, '../onboard/src/app/app.tsx'),
      '@monorepo-prototype/create': join(__dirname, '../create/src/app/app.tsx'),
      '@monorepo-prototype/delivery': join(__dirname, '../delivery/src/app/app.tsx'),
      '@monorepo-prototype/reporting': join(__dirname, '../reporting/src/app/app.tsx'),
    },
  },
  devServer: {
    port: 4200,
    historyApiFallback: {
      index: '/index.html',
      disableDotRule: true,
      htmlAcceptHeaders: ['text/html', 'application/xhtml+xml'],
    },
  },
  plugins: [
    new NxAppWebpackPlugin({
      tsConfig: './tsconfig.app.json',
      compiler: 'babel',
      main: './src/main.tsx',
      index: './src/index.html',
      baseHref: '/',
      assets: ['./src/favicon.ico', './src/assets'],
      styles: ['./src/styles.css'],
      outputHashing: process.env['NODE_ENV'] === 'production' ? 'all' : 'none',
      optimization: process.env['NODE_ENV'] === 'production',
    }),
    new NxReactWebpackPlugin({
      // Uncomment this line if you don't want to use SVGR
      // See: https://react-svgr.com/
      // svgr: false
    }),
  ],
};
