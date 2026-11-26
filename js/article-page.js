(async function() {
  BlogApp.initComments();
  const articleId = document.body.dataset.articleId;
  const header = document.getElementById('article-header');
  const content = document.getElementById('article-content');
  const navigation = document.getElementById('article-nav');
  const previousLink = document.getElementById('prev-article');
  const nextLink = document.getElementById('next-article');

  const articles = await BlogApp.loadData('articles');
  const sortedArticles = [...articles].sort((a, b) => new Date(b.date) - new Date(a.date));
  const currentIndex = sortedArticles.findIndex(article => article.id === articleId);
  const article = sortedArticles[currentIndex];

  if (!article) {
    header.innerHTML = '<h1 class="article-header-title">文章未找到</h1>';
    content.innerHTML = '<div class="empty-state"><p class="empty-state-text">请返回文章列表重新选择。</p><p><a href="/articles.html">返回文章列表 →</a></p></div>';
    return;
  }

  document.title = `${article.title} - 人间浊物 琅上清书`;
  document.querySelector('meta[name="description"]').content = article.excerpt || article.title;

  const title = document.createElement('h1');
  title.className = 'article-header-title';
  title.textContent = article.title;

  const meta = document.createElement('div');
  meta.className = 'article-meta';
  const publishedDate = document.createElement('time');
  publishedDate.dateTime = article.date || '';
  publishedDate.textContent = `发表于 ${BlogApp.formatDate(article.date)}`;
  const category = document.createElement('span');
  category.textContent = `分类 ${article.category || '未分类'}`;
  const tags = document.createElement('span');
  tags.textContent = `标签 ${(article.tags || []).join('、') || '无标签'}`;
  const readingTime = document.createElement('span');
  readingTime.textContent = `阅读约 ${BlogApp.readingTime(article.content)} 分钟`;
  meta.append(publishedDate, category, tags, readingTime);

  const tools = document.createElement('div');
  tools.className = 'article-tools';
  const copyButton = document.createElement('button');
  copyButton.className = 'article-tool';
  copyButton.type = 'button';
  copyButton.textContent = '复制文章链接';
  copyButton.addEventListener('click', async () => {
    const originalText = copyButton.textContent;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const input = document.createElement('textarea');
        input.value = window.location.href;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
      }
      copyButton.textContent = '链接已复制';
    } catch (_) {
      copyButton.textContent = '复制失败，请手动复制';
    }
    window.setTimeout(() => { copyButton.textContent = originalText; }, 1800);
  });
  tools.appendChild(copyButton);

  header.replaceChildren(title, meta, tools);
  content.innerHTML = Markdown.parse(article.content);
  navigation.hidden = false;

  if (currentIndex > 0) {
    const previousArticle = sortedArticles[currentIndex - 1];
    previousLink.href = BlogApp.articleUrl(previousArticle);
    previousLink.querySelector('.article-nav-title').textContent = previousArticle.title;
  } else {
    previousLink.hidden = true;
  }

  if (currentIndex < sortedArticles.length - 1) {
    const nextArticle = sortedArticles[currentIndex + 1];
    nextLink.href = BlogApp.articleUrl(nextArticle);
    nextLink.querySelector('.article-nav-title').textContent = nextArticle.title;
  } else {
    nextLink.hidden = true;
  }

})();
