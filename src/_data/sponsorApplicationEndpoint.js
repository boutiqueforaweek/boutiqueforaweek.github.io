const endpoint = process.env.BFAW_SPONSOR_APPLICATION_ENDPOINT || '';
if (process.env.BFAW_REQUIRE_LIVE_SPONSORSHIP === '1' && (!/^https:\/\/[^/]+\/application$/.test(endpoint) || endpoint.includes('example.invalid'))) {
  throw new Error('A verified live sponsorship application endpoint is required for release');
}
export default endpoint;
