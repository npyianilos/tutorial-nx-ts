/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
    '../../libs/design-system/src/**/*.{js,jsx,ts,tsx}',
    '../onboard/src/**/*.{js,jsx,ts,tsx}',
    '../create/src/**/*.{js,jsx,ts,tsx}',
    '../delivery/src/**/*.{js,jsx,ts,tsx}',
    '../reporting/src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
