import snapshot from './youtube-views.json';

export const youtubeViews = snapshot;
export const youtubeViewsLabel = new Intl.NumberFormat('en-US').format(youtubeViews.views);
