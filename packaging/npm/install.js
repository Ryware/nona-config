'use strict';

const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { pipeline } = require('stream/promises');

const { version, repository } = require('./package.json');

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECTS = 5;

const TARGETS = {
  'win32-x64':    { rid: 'win-x64',    ext: 'zip',    bin: 'nona.exe' },
  'win32-arm64':  { rid: 'win-arm64',  ext: 'zip',    bin: 'nona.exe' },
  'linux-x64':    { rid: 'linux-x64',  ext: 'tar.gz', bin: 'nona'     },
  'linux-arm64':  { rid: 'linux-arm64',ext: 'tar.gz', bin: 'nona'     },
  'darwin-x64':   { rid: 'osx-x64',    ext: 'tar.gz', bin: 'nona'     },
  'darwin-arm64': { rid: 'osx-arm64',  ext: 'tar.gz', bin: 'nona'     },
};

function getRepositoryUrl(repo) {
  if (typeof repo === 'string') {
    return repo;
  }

  if (repo && typeof repo.url === 'string') {
    return repo.url;
  }

  throw new Error('nona-cli: package.json is missing a GitHub repository URL.');
}

function normalizeRepositoryPath(repo) {
  const repoUrl = getRepositoryUrl(repo).trim().replace(/^git\+/, '').replace(/\.git$/i, '');

  if (repoUrl.startsWith('github:')) {
    return repoUrl.slice('github:'.length);
  }

  if (repoUrl.startsWith('git@github.com:')) {
    return repoUrl.slice('git@github.com:'.length);
  }

  const parsed = new URL(repoUrl);
  if (parsed.hostname !== 'github.com') {
    throw new Error(`nona-cli: expected a GitHub repository, found ${repoUrl}.`);
  }

  return parsed.pathname.replace(/^\/+/, '');
}

function buildDownloadUrls(repoPath, version, assetName) {
  const baseUrl = `https://github.com/${repoPath}/releases/download`;
  return [
    `${baseUrl}/${version}/${assetName}`,
    `${baseUrl}/cli-v${version}/${assetName}`,
  ];
}

async function getDownloadResponse(url, attemptedUrls) {
  let requestUrl = new URL(url);
  for (let redirects = 0; ; redirects += 1) {
    // Release asset redirects can include credentials in the query string.
    attemptedUrls.push(`${requestUrl.origin}${requestUrl.pathname}${requestUrl.search ? '?[redacted]' : ''}`);
    const response = await new Promise((resolve, reject) => {
      https.get(requestUrl, resolve).once('error', reject);
    });
    if (!REDIRECT_STATUSES.has(response.statusCode)) {
      return response;
    }

    response.destroy();
    if (!response.headers.location) {
      throw new Error(`HTTP ${response.statusCode} redirect is missing a Location header`);
    }
    if (redirects === MAX_REDIRECTS) {
      throw new Error(`Exceeded ${MAX_REDIRECTS} download redirects`);
    }
    requestUrl = new URL(response.headers.location, requestUrl);
  }
}

async function download(urls, dest) {
  const attemptedUrls = [];
  try {
    for (const url of urls) {
      const response = await getDownloadResponse(url, attemptedUrls);
      if (response.statusCode === 200) {
        try {
          await pipeline(response, fs.createWriteStream(dest));
        } catch (err) {
          await fs.promises.unlink(dest).catch(() => {});
          throw err;
        }
        return;
      }

      response.destroy();
      if (response.statusCode !== 404) {
        throw new Error(`HTTP ${response.statusCode}`);
      }
    }
    throw new Error('HTTP 404');
  } catch (err) {
    throw new Error(`${err.message}\nAttempted URLs:\n${attemptedUrls.join('\n')}`, { cause: err });
  }
}

async function main() {
  const repoPath = normalizeRepositoryPath(repository);
  const key = `${process.platform}-${process.arch}`;
  const target = TARGETS[key];

  if (!target) {
    console.error(`nona-cli: unsupported platform ${key}.`);
    console.error(`Install manually from https://github.com/${repoPath}/releases`);
    process.exitCode = 1;
    return;
  }

  const { rid, ext, bin } = target;
  const assetName = `nona-cli_${version}_${rid}.${ext}`;
  const downloadUrls = buildDownloadUrls(repoPath, version, assetName);
  const binDir = path.join(__dirname, 'bin');
  const archivePath = path.join(binDir, assetName);

  fs.mkdirSync(binDir, { recursive: true });

  process.stdout.write(`Downloading nona-cli ${version} for ${key}...\n`);

  await download(downloadUrls, archivePath);

  try {
    if (ext === 'zip') {
      execSync(
        `powershell -Command "Expand-Archive -Path '${archivePath}' -DestinationPath '${binDir}' -Force"`,
        { stdio: 'pipe' }
      );
    } else {
      execSync(`tar -xzf "${archivePath}" -C "${binDir}"`, { stdio: 'pipe' });
    }

    fs.unlinkSync(archivePath);

    const binaryPath = path.join(binDir, bin);
    if (process.platform !== 'win32') {
      fs.chmodSync(binaryPath, 0o755);
    }

    process.stdout.write(`nona-cli ready at ${binaryPath}\n`);
  } catch (err) {
    console.error(`nona-cli extraction failed: ${err.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`nona-cli install failed: ${err.message}`);
    process.exitCode = 1;
  });
}

module.exports = {
  buildDownloadUrls,
  normalizeRepositoryPath,
};
