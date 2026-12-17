module.exports = {
  preset: 'jest-preset-angular',
  /* Las pruebas de api-local usan el ejecutor de Node (npm run test:api). */
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  collectCoverageFrom: ['src/app/**/*.ts', '!src/app/**/*.spec.ts', '!src/app/**/index.ts'],
  /* Repite los alias de tsconfig.json, que Jest no lee por sí solo. */
  moduleNameMapper: {
    '^@application/(.*)$': '<rootDir>/src/app/application/$1/index.ts',
    '^@(domain|application|infrastructure)$': '<rootDir>/src/app/$1/index.ts',
  },
  coverageThreshold: {
    global: { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
};
