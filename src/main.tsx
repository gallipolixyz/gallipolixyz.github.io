import { getPageMeta } from './data/pages';
import { pagePath } from './data/routes';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

const pathname = window.location.pathname;
const metadata = getPageMeta(pathname);
if (metadata.canonical && !metadata.redirectTo) {
  const preferredPath = pagePath(pathname);
  if (preferredPath !== pathname) {
    window.history.replaceState(window.history.state, '', preferredPath + window.location.search + window.location.hash);
  }
}

function mount(initialArticle?: typeof import('./components/BlogDetails').default) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <App initialArticle={initialArticle} />
        </BrowserRouter>
      </MotionConfig>
    </StrictMode>
  );
}

if (metadata.kind === 'article' && document.getElementById('initial-article')) {
  void import('./components/BlogDetails').then(({ default: component }) => mount(component), () => mount());
} else {
  mount();
}
