export default {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/Tests/setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|svg|webp)$': '<rootDir>/src/Tests/Mocks/fileMock.ts',
  },
  transform: { '^.+\\.[jt]sx?$': 'babel-jest' },
  testMatch: ['**/Tests/**/*.test.{js,jsx,ts,tsx}'],
  collectCoverageFrom: ['src/**/*.{js,jsx,ts,tsx}', '!src/main.tsx', '!src/Tests/**'],
};