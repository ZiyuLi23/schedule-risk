// Shared footer: links the five projects and the homepage.
export const PROJECTS = [
  { slug: 'evm-dashboard', name: 'Earned Value', icon: 'gauge' },
  { slug: 'schedule-risk', name: 'Schedule Risk', icon: 'dice' },
  { slug: 'variance-notes', name: 'Variance Notes', icon: 'pen' },
  { slug: 'kitchen-table-finance', name: 'Kitchen-Table Finance', icon: 'home' },
  { slug: 'hydrogen-lcoh', name: 'Cost of Hydrogen', icon: 'drop' },
];
export function mountFooter(current) {
  const f = document.querySelector('footer');
  if (!f) return;
  f.innerHTML = `
    <div class="family">${PROJECTS.map(p => `
      <a href="https://ziyuli23.github.io/${p.slug}/"${p.slug === current ? ' aria-current="page"' : ''}>
        <svg class="i"><use href="assets/icons.svg#${p.icon}"/></svg>${p.name}</a>`).join('')}
    </div>
    <div>Built by <a href="https://ziyuli23.github.io/">Zoe Li</a> · MIT License · All sample data is synthetic.</div>`;
}
