import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { encodeQueryComponent, buildGetQueryUrl } from '../library/query-encode.mjs';

describe('encodeQueryComponent', () => {
  it('encodes Chinese characters', () => {
    assert.equal(encodeQueryComponent('你好'), '%E4%BD%A0%E5%A5%BD');
  });

  it('encodes reserved query characters', () => {
    assert.equal(encodeQueryComponent('a/b&c=d'), 'a%2Fb%26c%3Dd');
  });

  it('encodes spaces', () => {
    assert.equal(encodeQueryComponent('hello world'), 'hello%20world');
  });

  it('does not double-encode already-encoded Chinese', () => {
    assert.equal(encodeQueryComponent('%E4%BD%A0%E5%A5%BD'), '%E4%BD%A0%E5%A5%BD');
  });

  it('does not double-encode already-encoded reserved characters', () => {
    assert.equal(encodeQueryComponent('a%2Fb'), 'a%2Fb');
  });

  it('does not double-encode already-encoded spaces', () => {
    assert.equal(encodeQueryComponent('hello%20world'), 'hello%20world');
  });

  it('encodes a bare percent that is not a valid escape', () => {
    assert.equal(encodeQueryComponent('100%'), '100%25');
  });

  it('leaves unreserved ASCII unchanged', () => {
    assert.equal(encodeQueryComponent('abc-123_~'), 'abc-123_~');
  });

  it('normalizes mixed raw and encoded fragments without double-encoding', () => {
    assert.equal(encodeQueryComponent('你好%20world'), '%E4%BD%A0%E5%A5%BD%20world');
  });
});

describe('buildGetQueryUrl', () => {
  const base = 'https://example.com/search';

  it('auto-encodes Chinese setParams values by default (1.1.4)', () => {
    assert.equal(
      buildGetQueryUrl(base, { q: '你好' }),
      'https://example.com/search?q=%E4%BD%A0%E5%A5%BD'
    );
  });

  it('auto-encodes reserved characters in setParams values', () => {
    assert.equal(
      buildGetQueryUrl(base, { q: 'a/b&c=d' }),
      'https://example.com/search?q=a%2Fb%26c%3Dd'
    );
  });

  it('does not double-encode values that are already encoded', () => {
    assert.equal(
      buildGetQueryUrl(base, { q: '%E4%BD%A0%E5%A5%BD' }),
      'https://example.com/search?q=%E4%BD%A0%E5%A5%BD'
    );
  });

  it('can opt out of encoding (setEncodeParams(false))', () => {
    assert.equal(
      buildGetQueryUrl(base, { q: '你好' }, false),
      'https://example.com/search?q=你好'
    );
  });

  it('does not append params when the URL already has a query', () => {
    assert.equal(
      buildGetQueryUrl('https://example.com/search?x=1', { q: '你好' }),
      'https://example.com/search?x=1'
    );
  });

  it('does not change the URL when params are empty', () => {
    assert.equal(buildGetQueryUrl(base, {}), base);
  });

  it('joins multiple params and encodes each value', () => {
    assert.equal(
      buildGetQueryUrl(base, { city: '北京', page: 1 }),
      'https://example.com/search?city=%E5%8C%97%E4%BA%AC&page=1'
    );
  });
});
