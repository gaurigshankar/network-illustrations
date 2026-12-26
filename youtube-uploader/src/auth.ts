import { OAuth2Client, CodeChallengeMethod, type Credentials } from 'google-auth-library';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { readFile, chmod } from 'node:fs/promises';
import { save } from './state.js';

export const uploadScope = 'https://www.googleapis.com/auth/youtube.upload';
export const readonlyScope = 'https://www.googleapis.com/auth/youtube.readonly';
export const verifiedUploadScope = uploadScope + ' ' + readonlyScope;
export const manageScope = 'https://www.googleapis.com/auth/youtube.force-ssl';
export function sameScopes(actual: string | undefined, expected: string) {
  return (actual ?? '').split(/\s+/).sort().join(' ') === expected.split(/\s+/).sort().join(' ');
}
type Request = <T>(options: Parameters<OAuth2Client['request']>[0]) => Promise<{ data: T }>;
export async function verifyChannel(request: Request, expected: string) {
  const response = await request<{items?: {id:string;snippet:{title:string}}[]}>({
    url: 'https://www.googleapis.com/youtube/v3/channels',
    params: {part:'id,snippet',mine:true}, retry:false
  });
  const channels = response.data.items ?? [];
  if (channels.length !== 1 || channels[0].id !== expected) throw new Error('YouTube authorization does not match the configured channel.');
  console.log('Verified YouTube channel: ' + channels[0].snippet.title + ' (' + expected + ')');
  return channels[0];
}
export async function authorize(credentialsFile: string, tokenFile: string, interactive: boolean, scope: string, expectedChannel: string) {
  const { installed } = JSON.parse(await readFile(credentialsFile, 'utf8'));
  if (!installed?.client_id || !installed?.client_secret) throw new Error('Use downloaded Desktop app OAuth credentials JSON.');
  await chmod(credentialsFile, 0o600);
  const client = new OAuth2Client(installed.client_id, installed.client_secret);
  if (!interactive) {
    const tokens = JSON.parse(await readFile(tokenFile, 'utf8')) as Credentials;
    if (!tokens.refresh_token || !sameScopes(tokens.scope, scope)) throw new Error(scope === manageScope ? 'Run auth-manage for playlist and processing access.' : 'Run auth to obtain upload and channel-read permissions.');
    client.setCredentials(tokens);
    await verifyChannel(options => client.request(options), expectedChannel);
    return client;
  }
  const state = randomBytes(32).toString('hex');
  const pkce = await client.generateCodeVerifierAsync();
  let resolveCode!: (code: string) => void, rejectCode!: (error: Error) => void;
  const code = new Promise<string>((resolve, reject) => { resolveCode = resolve; rejectCode = reject; });
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) {
      res.writeHead(400).end('Invalid authorization response'); return;
    }
    const value = url.searchParams.get('code');
    if (!value || url.searchParams.has('error')) {
      res.writeHead(400).end('Authorization declined'); rejectCode(new Error('Authorization declined')); return;
    }
    res.end('Authorization received. Return to your terminal.');
    resolveCode(value);
  });
  await new Promise<void>((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Cannot start loopback server');
  const redirect_uri = `http://127.0.0.1:${address.port}/callback`;
  const url = client.generateAuthUrl({ access_type: 'offline', prompt: 'consent select_account', scope, state,
    redirect_uri, code_challenge: pkce.codeChallenge, code_challenge_method: CodeChallengeMethod.S256 });
  console.log('Select the intended YouTube channel (including Brand Account if applicable).\nOpen this URL if the browser does not open:\n' + url);
  const browser = spawn('xdg-open', [url], { stdio: 'ignore', detached: true });
  browser.on('error', () => console.log('Open the URL manually.'));
  browser.unref();
  const timer = setTimeout(() => rejectCode(new Error('Authorization timed out')), 300000);
  try {
    const result = await client.getToken({ code: await code, codeVerifier: pkce.codeVerifier, redirect_uri });
    if (!result.tokens.refresh_token || !sameScopes(result.tokens.scope, scope)) throw new Error('Expected the requested permission and offline refresh token.');
    client.setCredentials(result.tokens);
    await verifyChannel(options => client.request(options), expectedChannel);
    await save(tokenFile, result.tokens);
    return client;
  } finally { clearTimeout(timer); server.close(); }
}
