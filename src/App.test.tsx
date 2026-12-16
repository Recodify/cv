import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('opens the static blog with a document link', () => {
  const scroll = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(<App />);
  scroll.mockRestore();
  expect(screen.getByRole('link', { name: /blog/i })).toHaveAttribute('href', '/blog');
});
