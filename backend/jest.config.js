module.exports = {
  testEnvironment: 'node',
  testTimeout: 30000,
  forceExit: true,
  runInBand: true,
  setupFilesAfterEnv: ['./tests/setup.js'],
}