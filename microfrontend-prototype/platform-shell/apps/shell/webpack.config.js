const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');
const { ModuleFederationPlugin } = require('webpack').container;

// Environment configuration for MFE URLs
const DEPLOY_ENV = process.env.DEPLOY_ENV || 'local';

const remoteUrls = {
  local: {
    onboard: 'http://localhost:3001',
    create: 'http://localhost:3002',
    delivery: 'http://localhost:3003',
    reporting: 'http://localhost:3004',
  },
  int: {
    onboard: process.env.ONBOARD_URL || 'https://onboard.int.mycompany.com',
    create: process.env.CREATE_URL || 'https://create.int.mycompany.com',
    delivery: process.env.DELIVERY_URL || 'https://delivery.int.mycompany.com',
    reporting: process.env.REPORTING_URL || 'https://reporting.int.mycompany.com',
  },
  qa: {
    onboard: process.env.ONBOARD_URL || 'https://onboard.qa.mycompany.com',
    create: process.env.CREATE_URL || 'https://create.qa.mycompany.com',
    delivery: process.env.DELIVERY_URL || 'https://delivery.qa.mycompany.com',
    reporting: process.env.REPORTING_URL || 'https://reporting.qa.mycompany.com',
  },
  staging: {
    onboard: process.env.ONBOARD_URL || 'https://onboard.staging.mycompany.com',
    create: process.env.CREATE_URL || 'https://create.staging.mycompany.com',
    delivery: process.env.DELIVERY_URL || 'https://delivery.staging.mycompany.com',
    reporting: process.env.REPORTING_URL || 'https://reporting.staging.mycompany.com',
  },
  prod: {
    onboard: process.env.ONBOARD_URL || 'https://onboard.mycompany.com',
    create: process.env.CREATE_URL || 'https://create.mycompany.com',
    delivery: process.env.DELIVERY_URL || 'https://delivery.mycompany.com',
    reporting: process.env.REPORTING_URL || 'https://reporting.mycompany.com',
  },
};

const urls = remoteUrls[DEPLOY_ENV] || remoteUrls.local;

console.log(`Building shell for environment: ${DEPLOY_ENV}`);
console.log('Remote URLs:', urls);

module.exports = {
  entry: './src/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    publicPath: 'auto',
    clean: true,
    crossOriginLoading: 'anonymous',
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-env',
              ['@babel/preset-react', { runtime: 'automatic' }],
              '@babel/preset-typescript',
            ],
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        onboard: `onboard@${urls.onboard}/remoteEntry.js`,
        create: `create@${urls.create}/remoteEntry.js`,
        delivery: `delivery@${urls.delivery}/remoteEntry.js`,
        reporting: `reporting@${urls.reporting}/remoteEntry.js`,
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^18.2.0',
          eager: false,
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0',
          eager: false,
        },
        'react-router-dom': {
          singleton: true,
          requiredVersion: '^6.22.0',
          eager: false,
        },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),
    new webpack.DefinePlugin({
      'process.env.DEPLOY_ENV': JSON.stringify(DEPLOY_ENV),
    }),
  ],
  devServer: {
    port: 3000,
    historyApiFallback: true,
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
};
