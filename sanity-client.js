/* ════════════════════════════════════════
   AARAMBHA — Sanity CMS Client
   Fetches content from Sanity.io headless CMS
   ════════════════════════════════════════ */

/**
 * Configuration
 * ⚠️ REPLACE 'YOUR_PROJECT_ID' with your actual Sanity project ID.
 *    Get it from: https://www.sanity.io/manage
 */
const SANITY_CONFIG = {
  projectId: 'g5v9jgiv',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true, // Use CDN for faster reads (cached, eventually consistent)
};

/**
 * Build the Sanity API URL for a GROQ query
 */
function buildQueryUrl(query, params = {}) {
  const base = `https://${SANITY_CONFIG.projectId}.api.sanity.io/v${SANITY_CONFIG.apiVersion}/data/query/${SANITY_CONFIG.dataset}`;
  const url = new URL(base);
  url.searchParams.set('query', query);

  // Add any query parameters (e.g., $category, $limit)
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(`$${key}`, JSON.stringify(value));
  });

  return url.toString();
}

/**
 * Execute a GROQ query against the Sanity API
 */
async function sanityFetch(query, params = {}) {
  const url = buildQueryUrl(query, params);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Sanity API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.result;
}

/**
 * Build an image URL from a Sanity image reference
 * Sanity image refs look like: "image-abc123-1200x800-jpg"
 */
function sanityImageUrl(imageRef, options = {}) {
  if (!imageRef || !imageRef.asset) return '';

  // Extract the image ID from the reference
  const ref = imageRef.asset._ref || imageRef.asset._id || '';
  // ref format: "image-{id}-{width}x{height}-{format}"
  const parts = ref.replace('image-', '').split('-');
  if (parts.length < 3) return '';

  const id = parts[0];
  const dimensions = parts[1];
  const format = parts[2];

  let url = `https://cdn.sanity.io/images/${SANITY_CONFIG.projectId}/${SANITY_CONFIG.dataset}/${id}-${dimensions}.${format}`;

  // Add optional transformations
  const queryParams = [];
  if (options.width) queryParams.push(`w=${options.width}`);
  if (options.height) queryParams.push(`h=${options.height}`);
  if (options.quality) queryParams.push(`q=${options.quality}`);
  if (options.fit) queryParams.push(`fit=${options.fit}`);
  if (options.auto) queryParams.push(`auto=${options.auto}`);

  if (queryParams.length > 0) {
    url += '?' + queryParams.join('&');
  }

  return url;
}

// ═══════════════════════════════════════════
// GROQ Queries for each content type
// ═══════════════════════════════════════════

/**
 * Fetch all published blog posts, ordered by date (newest first)
 */
async function fetchBlogPosts(category = null) {
  let query = `*[_type == "blogPost"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    excerpt,
    coverImage,
    category,
    categoryLabel,
    readTime,
    publishedAt,
    "authorName": author->name
  }`;

  if (category && category !== 'all') {
    query = `*[_type == "blogPost" && category == $category] | order(publishedAt desc) {
      _id,
      title,
      slug,
      excerpt,
      coverImage,
      category,
      categoryLabel,
      readTime,
      publishedAt,
      "authorName": author->name
    }`;
    return sanityFetch(query, { category });
  }

  return sanityFetch(query);
}

/**
 * Fetch all team members, ordered by display order
 */
async function fetchTeamMembers(category = null) {
  let query = `*[_type == "teamMember"] | order(order asc) {
    _id,
    name,
    role,
    qualifications,
    category,
    photo,
    bio
  }`;

  if (category && category !== 'all') {
    query = `*[_type == "teamMember" && category == $category] | order(order asc) {
      _id,
      name,
      role,
      qualifications,
      category,
      photo,
      bio
    }`;
    return sanityFetch(query, { category });
  }

  return sanityFetch(query);
}

/**
 * Fetch all testimonials/patient stories, ordered by display order
 */
async function fetchTestimonials(featuredOnly = false) {
  let filter = `_type == "testimonial"`;
  if (featuredOnly) {
    filter += ` && isFeatured == true`;
  }

  const query = `*[${filter}] | order(isFeatured desc, order asc) {
    _id,
    quote,
    patientName,
    condition,
    location,
    tag,
    rating,
    isFeatured,
    photo
  }`;

  return sanityFetch(query);
}

/**
 * Fetch all services, ordered by display order
 */
async function fetchServices() {
  const query = `*[_type == "service"] | order(order asc) {
    _id,
    title,
    description,
    iconSvgPath,
    link,
    linkLabel
  }`;

  return sanityFetch(query);
}

// ═══════════════════════════════════════════
// HTML Renderers — generate markup matching existing CSS classes
// ═══════════════════════════════════════════

/**
 * Render a blog card matching the existing .blog-card structure
 */
function renderBlogCard(post) {
  const imageUrl = sanityImageUrl(post.coverImage, { width: 600, quality: 80 });
  const altText = post.coverImage?.alt || post.title;
  const categoryLabel = post.categoryLabel || post.category || '';
  const readTime = post.readTime || '';

  return `
    <article class="blog-card reveal is-visible" data-searchable data-category="${post.category || ''}">
      <div class="blog-card-image">
        <img src="${imageUrl}" alt="${altText}" loading="lazy">
      </div>
      <div class="blog-card-body">
        <div class="blog-card-meta">
          <span class="blog-card-tag">${categoryLabel}</span>
          <span>${readTime}</span>
        </div>
        <h3>${post.title}</h3>
        <p>${post.excerpt || ''}</p>
        <a class="service-link" href="blog.html#${post.slug?.current || ''}" aria-label="Read article: ${post.title}">
          Read More
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
      </div>
    </article>`;
}

/**
 * Render a team member card matching the existing .team-card structure
 */
function renderTeamCard(member) {
  const imageUrl = sanityImageUrl(member.photo, { width: 400, quality: 80 });
  const altText = member.photo?.alt || `${member.name} — ${member.role}`;

  return `
    <div class="team-card reveal is-visible" data-category="${member.category || ''}">
      <div class="team-card-photo">
        <img src="${imageUrl}" alt="${altText}" loading="lazy">
      </div>
      <div class="team-card-info">
        <h3>${member.name}</h3>
        <p class="team-card-role">${member.role}</p>
        <p class="team-card-qual">${member.qualifications || ''}</p>
      </div>
    </div>`;
}

/**
 * Render a story card for the stories grid
 */
function renderStoryCard(story) {
  return `
    <div class="story-card reveal is-visible">
      <span class="story-tag">${story.tag || ''}</span>
      <blockquote>"${story.quote}"</blockquote>
      <div class="story-card-footer">
        <span class="story-card-name">${story.patientName}</span>
        <span class="testimonial-condition">${story.location || ''}</span>
      </div>
    </div>`;
}

/**
 * Render the featured story section
 */
function renderFeaturedStory(story) {
  const imageUrl = story.photo ? sanityImageUrl(story.photo, { width: 600, quality: 80 }) : 'assets/images/5.png';
  const altText = story.photo?.alt || 'Patient recovery story at Aarambha';

  return `
    <div class="featured-story reveal is-visible">
      <div class="featured-story-image">
        <img src="${imageUrl}" alt="${altText}" loading="lazy">
      </div>
      <div>
        <span class="story-tag">Featured Story</span>
        <h2 style="margin-bottom:16px;">${story.condition || 'Recovery Story'}</h2>
        <p style="color:var(--text-muted);line-height:1.7;margin-bottom:16px;">"${story.quote}"</p>
        <p class="testimonial-name" style="margin-bottom:4px;">— ${story.patientName}</p>
        <p class="testimonial-condition">${story.tag || ''} • ${story.location || ''}</p>
      </div>
    </div>`;
}

/**
 * Render a star rating SVG string
 */
function renderStars(count) {
  const starSvg = '<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
  return starSvg.repeat(count || 5);
}

/**
 * Render a testimonial slide for the homepage carousel
 */
function renderTestimonialSlide(story) {
  const imageUrl = story.photo ? sanityImageUrl(story.photo, { width: 150, quality: 80 }) : 'assets/images/4.png';
  const altText = story.photo?.alt || 'Patient testimonial';

  return `
    <div class="testimonial-slide">
      <div class="testimonial-card">
        <div class="testimonial-avatar">
          <img src="${imageUrl}" alt="${altText}" width="72" height="72">
        </div>
        <div class="testimonial-stars" aria-label="${story.rating || 5} out of 5 stars">
          ${renderStars(story.rating)}
        </div>
        <p class="testimonial-quote">"${story.quote}"</p>
        <p class="testimonial-name">${story.patientName}</p>
        <p class="testimonial-condition">${story.condition || ''}</p>
      </div>
    </div>`;
}

/**
 * Render a service card for the homepage services grid
 */
function renderServiceCard(svc) {
  return `
    <div class="service-card reveal is-visible">
      <span class="service-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">${svc.iconSvgPath || ''}</svg>
      </span>
      <h3>${svc.title}</h3>
      <p>${svc.description}</p>
      <a class="service-link" href="${svc.link || '#'}" aria-label="Learn more about ${svc.title}">
        ${svc.linkLabel || 'Learn More'}
        <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </a>
    </div>`;
}

// ═══════════════════════════════════════════
// Page Initializers — called from each HTML page
// ═══════════════════════════════════════════

/**
 * Check if Sanity is properly configured (project ID has been set)
 */
function isSanityConfigured() {
  return SANITY_CONFIG.projectId && SANITY_CONFIG.projectId !== 'YOUR_PROJECT_ID';
}

/**
 * Initialize blog page with CMS content
 */
async function initBlogPage() {
  if (!isSanityConfigured()) return;

  const container = document.querySelector('#sanity-blog-container');
  if (!container) return;

  try {
    const posts = await fetchBlogPosts();
    if (posts && posts.length > 0) {
      // Hide static fallback content
      const fallback = document.querySelector('#blog-fallback');
      if (fallback) fallback.style.display = 'none';

      container.innerHTML = posts.map(renderBlogCard).join('');
      container.style.display = '';

      // Re-bind search and filter handlers for CMS cards
      rebindBlogFilters();
    }
  } catch (err) {
    console.warn('Sanity blog fetch failed, showing static fallback:', err.message);
  }
}

/**
 * Initialize team page with CMS content
 */
async function initTeamPage() {
  if (!isSanityConfigured()) return;

  const container = document.querySelector('#sanity-team-container');
  if (!container) return;

  try {
    const members = await fetchTeamMembers();
    if (members && members.length > 0) {
      const fallback = document.querySelector('#team-fallback');
      if (fallback) fallback.style.display = 'none';

      container.innerHTML = members.map(renderTeamCard).join('');
      container.style.display = '';

      // Re-bind filter handlers for CMS cards
      rebindTeamFilters();
    }
  } catch (err) {
    console.warn('Sanity team fetch failed, showing static fallback:', err.message);
  }
}

/**
 * Initialize stories page with CMS content
 */
async function initStoriesPage() {
  if (!isSanityConfigured()) return;

  try {
    const stories = await fetchTestimonials();
    if (!stories || stories.length === 0) return;

    // Featured story
    const featuredContainer = document.querySelector('#sanity-featured-story');
    const featuredFallback = document.querySelector('#featured-story-fallback');
    const featured = stories.find(s => s.isFeatured);

    if (featured && featuredContainer) {
      if (featuredFallback) featuredFallback.style.display = 'none';
      featuredContainer.innerHTML = renderFeaturedStory(featured);
      featuredContainer.style.display = '';
    }

    // Stories grid
    const gridContainer = document.querySelector('#sanity-stories-grid');
    const gridFallback = document.querySelector('#stories-grid-fallback');
    const nonFeatured = stories.filter(s => !s.isFeatured);

    if (nonFeatured.length > 0 && gridContainer) {
      if (gridFallback) gridFallback.style.display = 'none';
      gridContainer.innerHTML = nonFeatured.map(renderStoryCard).join('');
      gridContainer.style.display = '';
    }
  } catch (err) {
    console.warn('Sanity stories fetch failed, showing static fallback:', err.message);
  }
}

/**
 * Initialize homepage CMS sections (testimonials carousel, blog preview, services)
 */
async function initHomepage() {
  if (!isSanityConfigured()) return;

  // Testimonials carousel
  try {
    const stories = await fetchTestimonials();
    const carouselTrack = document.querySelector('#sanity-carousel-track');
    const carouselFallback = document.querySelector('#carousel-fallback');

    if (stories && stories.length > 0 && carouselTrack) {
      // Take up to 5 testimonials for the carousel
      const carouselStories = stories.slice(0, 5);
      if (carouselFallback) carouselFallback.style.display = 'none';
      carouselTrack.innerHTML = carouselStories.map(renderTestimonialSlide).join('');
      carouselTrack.style.display = '';

      // Update dots
      const dotsContainer = document.querySelector('[data-carousel-dots]');
      if (dotsContainer) {
        dotsContainer.innerHTML = carouselStories.map((_, i) =>
          `<button class="carousel-dot${i === 0 ? ' active' : ''}" data-slide="${i}" aria-label="Show testimonial ${i + 1}"></button>`
        ).join('');
      }

      // Re-init carousel
      reinitCarousel();
    }
  } catch (err) {
    console.warn('Sanity testimonials fetch failed:', err.message);
  }

  // Blog preview
  try {
    const posts = await fetchBlogPosts();
    const blogContainer = document.querySelector('#sanity-blog-preview');
    const blogFallback = document.querySelector('#blog-preview-fallback');

    if (posts && posts.length > 0 && blogContainer) {
      if (blogFallback) blogFallback.style.display = 'none';
      blogContainer.innerHTML = posts.slice(0, 3).map(renderBlogCard).join('');
      blogContainer.style.display = '';
    }
  } catch (err) {
    console.warn('Sanity blog preview fetch failed:', err.message);
  }

  // Services
  try {
    const services = await fetchServices();
    const servicesContainer = document.querySelector('#sanity-services-grid');
    const servicesFallback = document.querySelector('#services-fallback');

    if (services && services.length > 0 && servicesContainer) {
      if (servicesFallback) servicesFallback.style.display = 'none';
      servicesContainer.innerHTML = services.map(renderServiceCard).join('');
      servicesContainer.style.display = '';
    }
  } catch (err) {
    console.warn('Sanity services fetch failed:', err.message);
  }
}

// ═══════════════════════════════════════════
// Re-initialization helpers for dynamic content
// ═══════════════════════════════════════════

/**
 * Re-bind blog search and category filters after CMS content loads
 */
function rebindBlogFilters() {
  const blogSearch = document.querySelector('[data-blog-search]');
  const cmsCards = document.querySelectorAll('#sanity-blog-container .blog-card');

  if (blogSearch && cmsCards.length > 0) {
    blogSearch.addEventListener('input', () => {
      const query = blogSearch.value.toLowerCase().trim();
      cmsCards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  const categoryBtns = document.querySelectorAll('[data-category-filter]');
  if (categoryBtns.length > 0 && cmsCards.length > 0) {
    categoryBtns.forEach(btn => {
      // Clone and replace to remove old event listeners
      const newBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(newBtn, btn);

      newBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-category-filter]').forEach(b => b.classList.remove('active'));
        newBtn.classList.add('active');

        const cat = newBtn.dataset.categoryFilter;
        cmsCards.forEach(card => {
          if (cat === 'all' || card.dataset.category === cat) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }
}

/**
 * Re-bind team filters after CMS content loads
 */
function rebindTeamFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cmsCards = document.querySelectorAll('#sanity-team-container .team-card');

  if (filterBtns.length > 0 && cmsCards.length > 0) {
    filterBtns.forEach(btn => {
      const newBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(newBtn, btn);

      newBtn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        newBtn.classList.add('active');

        const filter = newBtn.dataset.filter;
        cmsCards.forEach(card => {
          if (filter === 'all' || card.dataset.category === filter) {
            card.style.display = '';
            card.style.opacity = '0';
            card.style.transform = 'translateY(12px)';
            requestAnimationFrame(() => {
              card.style.transition = 'opacity 300ms ease, transform 300ms ease';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            });
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }
}

/**
 * Re-initialize the testimonial carousel after CMS content loads
 */
function reinitCarousel() {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('#sanity-carousel-track') || carousel.querySelector('[data-carousel-track]');
  const slides = track ? track.querySelectorAll('.testimonial-slide') : [];
  const prevBtn = carousel.querySelector('[data-carousel-prev]');
  const nextBtn = carousel.querySelector('[data-carousel-next]');
  const dotsContainer = carousel.querySelector('[data-carousel-dots]');
  const dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel-dot') : [];

  if (slides.length === 0) return;

  let currentIndex = 0;
  let autoplayTimer;

  function goToSlide(index) {
    if (index < 0) index = slides.length - 1;
    if (index >= slides.length) index = 0;
    currentIndex = index;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(() => goToSlide(currentIndex + 1), 5000);
  }

  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  if (prevBtn) {
    const newPrev = prevBtn.cloneNode(true);
    prevBtn.parentNode.replaceChild(newPrev, prevBtn);
    newPrev.addEventListener('click', () => { goToSlide(currentIndex - 1); startAutoplay(); });
  }

  if (nextBtn) {
    const newNext = nextBtn.cloneNode(true);
    nextBtn.parentNode.replaceChild(newNext, nextBtn);
    newNext.addEventListener('click', () => { goToSlide(currentIndex + 1); startAutoplay(); });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.dataset.slide, 10));
      startAutoplay();
    });
  });

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);

  startAutoplay();
}

// ═══════════════════════════════════════════
// Global Exports
// ═══════════════════════════════════════════

window.AarambhaCMS = {
  fetchBlogPosts,
  fetchTeamMembers,
  fetchTestimonials,
  fetchServices,
  initBlogPage,
  initTeamPage,
  initStoriesPage,
  initHomepage,
  sanityImageUrl,
  isSanityConfigured,
  config: SANITY_CONFIG,
};
