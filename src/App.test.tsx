import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('links directly to the static blog and research pages', () => {
  const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(<App />);
  scroll.mockRestore();
  expect(screen.getByRole('link', { name: /blog/i })).toHaveAttribute('href', '/blog');
  expect(screen.getByRole('link', { name: /research/i })).toHaveAttribute('href', '/research');
});
