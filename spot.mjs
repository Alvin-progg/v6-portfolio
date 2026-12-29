

import { createInterface } from 'node:readline/promises';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

const code = await rl.question('Paste your fresh Spotify code: ');
rl.close();

const credentials = Buffer.from(
  `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
).toString('base64');

const response = await fetch(
  'https://accounts.spotify.com/api/token',
  {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: 'http://127.0.0.1:3000/callback',
    }),
  }
);

const data = await response.json();

if (!response.ok) {
  console.error('Error:', data);
  process.exit(1);
}

console.log('\nSPOTIFY_REFRESH_TOKEN=');
console.log(data.refresh_token);
