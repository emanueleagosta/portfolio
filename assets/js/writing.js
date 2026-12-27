document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('articles-container');
  if (!container) return;

  // --- Dynamic Articles from Create with Swift ---
  // Ghost Content API: public, CORS-enabled, JSON, single request — no proxies needed
  const GHOST_API = 'https://create-with-swift.ghost.io/ghost/api/content/posts/';
  const GHOST_KEY = 'b69d3c353eb5dc4c23659ee250';

  // Cached articles keep the list available while Ghost responds.
  const FALLBACK_ARTICLES = [
  {
    "title": "Exploring a new visual language: Liquid Glass",
    "url": "https://www.createwithswift.com/exploring-a-new-visual-language-liquid-glass/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2025/06/createwithswift.com-exploring-a-new-visual-language-liquid-glass-01.png",
    "category": "App Design",
    "subtitle": "Understand Apple’s new design language and learn how to use it."
  },
  {
    "title": "WWDC 2025: What's new for the Apple community?",
    "url": "https://www.createwithswift.com/wwdc-2025-whats-new-for-the-apple-community/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2025/06/createwithswift.com-wwdc-2025-whats-new-for-the-apple-community.jpg",
    "category": "WWDC",
    "subtitle": "This article covers the most inspiring new releases from WWDC 2025 and showcases some of our highlights from the developer conference."
  },
  {
    "title": "Discovering Camera Control",
    "url": "https://www.createwithswift.com/discovering-camera-control/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/09/createwithswift.com-discovering-camera-control-01.png",
    "category": "UX Design",
    "subtitle": "Understanding the shift in user interaction dynamics."
  },
  {
    "title": "Creating advanced hover effects in visionOS",
    "url": "https://www.createwithswift.com/creating-advanced-hover-effects-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/06/createwithswift.com-creating-advanced-hover-effects-in-visionOS01.gif",
    "category": "visionOS",
    "subtitle": "Learn how to create great hover effect experiences for visionOS applications."
  },
  {
    "title": "WWDC24: What's new in the Human Interface Guidelines",
    "url": "https://www.createwithswift.com/wwdc24-whats-new-in-the-human-interface-guidelines/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/06/createwithswift.com-wwdc24-whats-new-in-the-human-interface-guidelines.png",
    "category": "WWDC",
    "subtitle": "Discover and navigate the WWDC24 updates to the Human Interface Guidelines."
  },
  {
    "title": "Creating custom buttons and hover effects in visionOS",
    "url": "https://www.createwithswift.com/creating-custom-buttons-and-hover-effects-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/05/createwithswift.com-creating-custom-buttons-and-hover-effects-in-visionOS.gif",
    "category": "visionOS",
    "subtitle": "Use hover effects and visual feedback to enhance your app’s interactivity with system and custom buttons."
  },
  {
    "title": "Understanding typography in visionOS",
    "url": "https://www.createwithswift.com/understanding-typography-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/05/createwithswift.com-understanding-typography-in-visionOS-01.png",
    "category": "visionOS",
    "subtitle": "Optimize text readability in visionOS leveraging font, color, and vibrancy"
  },
  {
    "title": "Exploring immersive spaces in visionOS",
    "url": "https://www.createwithswift.com/exploring-immersive-spaces-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/05/createwithswift.com-exploring-immersive-spaces-in-visionOS-01.png",
    "category": "Spatial Computing",
    "subtitle": "Learn how to create immersive spaces with SwiftUI for a visionOS app"
  },
  {
    "title": "Understanding real-world sizes for visionOS",
    "url": "https://www.createwithswift.com/understanding-real-world-sizes-for-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/03/createwithswift.com-understanding-real-world-sizes-for-visionos-01-8.gif",
    "category": "visionOS",
    "subtitle": "Learn how to convert meters and inches to points when designing for visionOS."
  },
  {
    "title": "Ensuring interface legibility and contrast in visionOS",
    "url": "https://www.createwithswift.com/ensuring-interface-legibility-and-contrast-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/02/createwithswift.com-ensuring-interface-legibility-and-contrast-in-visionOS.png",
    "category": "visionOS",
    "subtitle": "Use materials to craft spatial user interfaces, ensuring legibility and contrast."
  },
  {
    "title": "Embedding 3D objects into visionOS windows",
    "url": "https://www.createwithswift.com/embedding-3d-objects-into-visionos-windows/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/01/createwithswift.com-embedding-3D-objects-into-visionOS-windows.png",
    "category": "visionOS",
    "subtitle": "Enhance your visionOS app experience by seamlessly integrating 3D objects in a window."
  },
  {
    "title": "Implementing volumes in visionOS",
    "url": "https://www.createwithswift.com/implementing-volumes-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/01/createwithswift.com-implementing-volumes-in-visionOS-1.png",
    "category": "visionOS",
    "subtitle": "Learn how to embrace volumes for immersive 3D experiences in visionOS."
  },
  {
    "title": "Implementing windows in visionOS",
    "url": "https://www.createwithswift.com/implementing-windows-in-visionos/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/01/createwithswift.com-implementing-windows-in-visionOS.png",
    "category": "visionOS",
    "subtitle": "Learn the fundamentals of using windows in a visionOS application."
  },
  {
    "title": "Understanding spatial awareness: immersive experiences",
    "url": "https://www.createwithswift.com/understanding-spatial-awareness-immersive-experience/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2023/11/createwithswift.com-understanding-spatial-awareness-immersive-experience-001-1.png",
    "category": "Spatial Computing",
    "subtitle": "Exploring immersion spectrum, dimming, passthrough, and transitions"
  },
  {
    "title": "Understanding spatial awareness: dimension",
    "url": "https://www.createwithswift.com/understanding-spatial-awareness-dimension/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2023/11/createwithswift.com-understanding-spatial-awareness-dimension-001.png",
    "category": "Spatial Computing",
    "subtitle": "Learn the core principles of space, depth and scale in visionOS."
  },
  {
    "title": "Designing for spatial computing: from iOS and iPadOS to visionOS",
    "url": "https://www.createwithswift.com/designing-for-visionos-shifting-from-ios-and-ipados/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2024/05/createwithswift.com-designing-for-spatial-computing-from-iOS-iPadOS-to-visionOS-01.png",
    "category": "Spatial Computing",
    "subtitle": "Understand the core elements that compose a visionOS application."
  },
  {
    "title": "Designing Micro-interactions to Create Seamless User Experiences",
    "url": "https://www.createwithswift.com/designing-micro-interactions-to-create-seamless-user-experiences/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2023/03/createwithswift.com-designing-micro-interactions-to-create-seamless-user-experiences-01-1.gif",
    "category": "UX Design",
    "subtitle": "Explore how animation and motion impact the UX and learn how to use micro-interactions for seamless user experiences"
  },
  {
    "title": "Applying Gestalt Principles in UI/UX App Design",
    "url": "https://www.createwithswift.com/applying-gestalt-principles-in-ui-ux-app-design/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2023/02/createwithswift.com-applying-gestalt-principles-in-ui-ux-app-design.png",
    "category": "UX Design",
    "subtitle": "Discover how the foundational principles of visual perception can be applied to enhance the user experience in your app."
  },
  {
    "title": "Creating App Prototypes from Low to High-Fidelity",
    "url": "https://www.createwithswift.com/creating-app-prototypes-from-low-to-high-fidelity/",
    "image": "https://storage.ghost.io/c/74/1b/741b667e-bca4-4d4a-a324-2feaee7a1038/content/images/2023/01/createwithswift.com-app-design-process-from-low-fidelity-to-high-fidelity-1.png",
    "category": "UX Design",
    "subtitle": "Dive deeper into the app design process and understand how to create an intuitive user experience with low and high-fidelity prototypes."
  }
];

  const editorialTitles = {
    'designing-micro-interactions-to-create-seamless-user-experiences': 'Designing micro-interactions to create seamless user experiences',
    'applying-gestalt-principles-in-ui-ux-app-design': 'Applying Gestalt principles in UI/UX app design',
    'creating-app-prototypes-from-low-to-high-fidelity': 'Creating app prototypes from low to high fidelity'
  };

  const articleUrl = url => new URL(url).pathname.replace(/\/$/, '');

  function renderArticles(articles) {
    const previousCards = new Map([...container.children].map(card => [articleUrl(card.href), card]));
    for (const card of document.querySelectorAll('.selected-writing-card')) {
      const article = articles.find(item => articleUrl(item.url) === articleUrl(card.href));
      if (article?.subtitle) card.querySelector('.selected-writing-description').textContent = article.subtitle;
    }
    const selectedUrls = new Set(
      [...document.querySelectorAll('.selected-writing-card')].map(link => articleUrl(link.href))
    );
    const cards = articles.filter(article => {
      const path = articleUrl(article.url);
      if (selectedUrls.has(path)) return false;
      selectedUrls.add(path);
      return true;
    }).map(article => {
      const path = articleUrl(article.url);
      const card = document.createElement('a');
      card.href = article.url;
      card.target = '_blank';
      card.rel = 'noopener';
      card.className = 'article-card portfolio-list-link';

      if (article.image) {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'article-media';

        const image = document.createElement('img');
        image.src = article.image;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        if (/\.gif(?:[?#]|$)/i.test(article.image)) image.classList.add('article-image-animated');
        image.addEventListener('error', () => thumbnail.remove(), { once: true });

        thumbnail.append(image);
        card.append(thumbnail);
      }

      const info = document.createElement('div');
      info.className = 'article-copy';
      if (article.category) {
        const category = document.createElement('p');
        category.className = 'archive-meta';
        category.textContent = article.category;
        info.append(category);
      }

      const title = document.createElement('h3');
      const slug = path.split('/').pop();
      title.textContent = editorialTitles[slug] || article.title;
      info.append(title);

      if (article.subtitle) {
        const description = document.createElement('p');
        description.className = 'article-description';
        description.textContent = article.subtitle;
        info.append(description);
      }

      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '↗';

      arrow.className = 'article-arrow';
      card.append(info, arrow);

      const previous = previousCards.get(path);
      if (!previous) return card;

      // Keep the row's in-progress entrance animation during a feed refresh.
      previousCards.delete(path);
      previous.href = card.href;
      if (previous.innerHTML !== card.innerHTML) previous.replaceChildren(...card.childNodes);
      return previous;
    });

    container.replaceChildren(...cards);
    container.dispatchEvent(new CustomEvent('articlesrendered', { detail: { removedCards: [...previousCards.values()] } }));
  }

  async function loadArticles() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      // Single fast JSON request — no CORS proxies, no HTML scraping
      const apiUrl = `${GHOST_API}?key=${GHOST_KEY}&filter=authors:emanueleagosta&fields=title,url,feature_image,excerpt,custom_excerpt&include=tags&limit=all`;
      const response = await fetch(apiUrl, { signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      const articles = data.posts.map(post => ({
        title: post.title,
        url: post.url,
        image: post.feature_image || '',
        category: (post.tags && post.tags.length > 0) ? post.tags[0].name : '',
        subtitle: post.custom_excerpt || post.excerpt || ''
      }));

      if (articles.length && !container.contains(document.activeElement)) {
        renderArticles(articles);
      }
    } catch (error) {
      console.warn('Ghost API unavailable, using cached articles:', error);
    } finally {
      clearTimeout(timeout);
    }
  }

  renderArticles(FALLBACK_ARTICLES);
  loadArticles();
});
