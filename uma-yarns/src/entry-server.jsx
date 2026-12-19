import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

export function renderApp(route) {
  return renderToString(<App initialRoute={route} />);
}
