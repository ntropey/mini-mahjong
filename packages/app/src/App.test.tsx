import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App';

describe('App render smoke test', () => {
  it('renders the shell and board without throwing', () => {
    const html = renderToString(<App />);
    expect(html).toContain('Mahjong');
    expect(html).toContain('tile');
    expect(html).toContain('New');
  });
});
