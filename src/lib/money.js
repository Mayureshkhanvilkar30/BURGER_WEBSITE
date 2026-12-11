import site from '../data/site.js';
export const money = (n) => site.currency + n.toLocaleString('en-IN');
