'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { buildDownloadUrls, normalizeRepositoryPath } = require('./install');
const { repository } = require('./package.json');

test('tries the shared release tag before the legacy CLI tag', () => {
  const repoPath = normalizeRepositoryPath(repository);
  const asset = 'nona-cli_4.1.0_linux-x64.tar.gz';

  assert.deepEqual(buildDownloadUrls(repoPath, '4.1.0', asset), [
    `https://github.com/Ryware/nona-config/releases/download/4.1.0/${asset}`,
    `https://github.com/Ryware/nona-config/releases/download/cli-v4.1.0/${asset}`,
  ]);
});
