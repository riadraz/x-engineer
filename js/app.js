// Tailwind config
function initTailwind() {
  tailwind.config = { content: [] };
}
initTailwind();

async function loadMarkdown(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to load');
    return await res.text();
  } catch (err) {
    console.error(err);
    return `# Error\n\nCould not load ${url}`;
  }
}

async function createTabs() {
  const posts = await (await fetch('docs/manifest.json')).json();
  const tabsContainer = document.getElementById('tabs');
  tabsContainer.innerHTML = '';

  posts.forEach((post, index) => {
    const tab = document.createElement('button');
    tab.className = `tab-button${index === 0 ? ' active' : ''}`;
    tab.textContent = post.title;
    tab.onclick = () => loadPost(post);
    tabsContainer.appendChild(tab);
  });

  loadPost(posts[0]);
}

async function loadPost(post) {
  const markdown = await loadMarkdown(post.file);
  const html = marked.parse(markdown);
  
  document.getElementById('content').innerHTML = html;
  
  hljs.highlightAll();
  addCopyButtons();

  document.querySelectorAll('.tab-button').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === post.title);
  });
}

// Initialize
// Tab creation is now handled by js/script.js for both JA and EN language sets.
// window.onload = createTabs;
