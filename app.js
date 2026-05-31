// ===== State =====
const state = {
  title: '',
  description: '',
  keywords: '',
  author: '',
  robotsIndex: 'index',
  robotsFollow: 'follow',
  canonicalUrl: '',
  viewport: 'width=device-width, initial-scale=1.0',
  charset: 'UTF-8',
  ogTitle: '',
  ogDesc: '',
  ogImage: '',
  ogUrl: '',
  ogType: 'website',
  ogLocale: 'zh_CN',
  ogSiteName: '',
  twitterCard: 'summary',
  twitterTitle: '',
  twitterDesc: '',
  twitterImage: '',
  twitterSite: '',
  jsonLdType: '',
  jsonLdData: {}
};

// ===== DOM Helpers =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initForm();
  initImport();
  initTheme();
  initPresets();
  initCopy();
  updateAll();
});

// ===== Tabs =====
function initTabs() {
  $$('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.remove('active'));
      $$('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.tab;
      document.getElementById('tab-' + target).classList.add('active');
      if (target === 'preview') updatePreviews();
      if (target === 'output') updateOutput();
    });
  });
}

// ===== Form =====
function initForm() {
  // Basic
  bind('metaTitle', 'title', () => {
    updateCharCount('titleCount', state.title, 60);
    updatePreviews();
    updateOutput();
  });
  bind('metaDesc', 'description', () => {
    updateCharCount('descCount', state.description, 160);
    const warn = $('#descWarn');
    if (state.description.length > 160) {
      warn.textContent = '⚠️ 超过160字符';
      warn.classList.add('show');
    } else {
      warn.textContent = '';
      warn.classList.remove('show');
    }
    updatePreviews();
    updateOutput();
  });
  bind('metaKeywords', 'keywords', updateOutput);
  bind('metaAuthor', 'author', updateOutput);
  bind('robotsIndex', 'robotsIndex', updateOutput);
  bind('robotsFollow', 'robotsFollow', updateOutput);
  bind('canonicalUrl', 'canonicalUrl', () => { updatePreviews(); updateOutput(); });
  bind('viewport', 'viewport', updateOutput);
  bind('charset', 'charset', updateOutput);

  // OG
  bind('ogTitle', 'ogTitle', () => { updatePreviews(); updateOutput(); });
  bind('ogDesc', 'ogDesc', () => { updatePreviews(); updateOutput(); });
  bind('ogImage', 'ogImage', () => {
    updateImagePreview('ogImage', 'ogImagePreview');
    updatePreviews();
    updateOutput();
  });
  bind('ogUrl', 'ogUrl', () => { updatePreviews(); updateOutput(); });
  bind('ogType', 'ogType', updateOutput);
  bind('ogLocale', 'ogLocale', updateOutput);
  bind('ogSiteName', 'ogSiteName', () => { updatePreviews(); updateOutput(); });

  // Twitter
  bind('twitterCard', 'twitterCard', () => { updatePreviews(); updateOutput(); });
  bind('twitterTitle', 'twitterTitle', () => { updatePreviews(); updateOutput(); });
  bind('twitterDesc', 'twitterDesc', () => { updatePreviews(); updateOutput(); });
  bind('twitterImage', 'twitterImage', () => {
    updateImagePreview('twitterImage', 'twitterImagePreview');
    updatePreviews();
    updateOutput();
  });
  bind('twitterSite', 'twitterSite', updateOutput);

  // JSON-LD
  $('#jsonLdType').addEventListener('change', () => {
    state.jsonLdType = $('#jsonLdType').value;
    renderJsonLdFields();
    updateOutput();
  });
}

function bind(inputId, stateKey, callback) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.addEventListener('input', () => {
    state[stateKey] = el.value;
    if (callback) callback();
  });
  el.addEventListener('change', () => {
    state[stateKey] = el.value;
    if (callback) callback();
  });
}

function updateCharCount(countId, text, recommended) {
  const el = document.getElementById(countId);
  if (el) {
    el.textContent = `${text.length}`;
    if (text.length > recommended) {
      el.style.color = 'var(--warn)';
    } else {
      el.style.color = 'var(--text-secondary)';
    }
  }
}

function updateImagePreview(inputId, previewId) {
  const url = document.getElementById(inputId).value.trim();
  const preview = document.getElementById(previewId);
  if (!preview) return;
  if (url) {
    preview.innerHTML = `<img src="${escapeHtml(url)}" alt="预览" onerror="this.parentElement.classList.remove('visible');">`;
    preview.classList.add('visible');
  } else {
    preview.innerHTML = '';
    preview.classList.remove('visible');
  }
}

// ===== JSON-LD Fields =====
function renderJsonLdFields() {
  const container = $('#jsonLdFields');
  const type = state.jsonLdType;
  container.innerHTML = '';

  if (!type) {
    state.jsonLdData = {};
    $('#jsonLdOutput').textContent = '{}';
    return;
  }

  const fields = getJsonLdFields(type);
  fields.forEach(field => {
    if (field.type === 'faq-list') {
      renderFaqList(container, field);
    } else {
      const group = document.createElement('div');
      group.className = 'form-group';
      const label = document.createElement('label');
      label.textContent = field.label;
      group.appendChild(label);

      if (field.type === 'select') {
        const sel = document.createElement('select');
        field.options.forEach(opt => {
          const o = document.createElement('option');
          o.value = opt.value;
          o.textContent = opt.label;
          sel.appendChild(o);
        });
        sel.value = field.default || '';
        sel.addEventListener('change', () => {
          state.jsonLdData[field.key] = sel.value;
          updateJsonLdOutput();
        });
        group.appendChild(sel);
        state.jsonLdData[field.key] = sel.value;
      } else if (field.type === 'textarea') {
        const ta = document.createElement('textarea');
        ta.rows = 3;
        ta.placeholder = field.placeholder || '';
        ta.addEventListener('input', () => {
          state.jsonLdData[field.key] = ta.value;
          updateJsonLdOutput();
        });
        group.appendChild(ta);
      } else {
        const inp = document.createElement('input');
        inp.type = field.type || 'text';
        inp.placeholder = field.placeholder || '';
        inp.addEventListener('input', () => {
          state.jsonLdData[field.key] = inp.value;
          updateJsonLdOutput();
        });
        group.appendChild(inp);
      }
      container.appendChild(group);
    }
  });

  updateJsonLdOutput();
}

function getJsonLdFields(type) {
  switch (type) {
    case 'WebSite':
      return [
        { key: 'name', label: '网站名称', placeholder: '我的网站' },
        { key: 'url', label: '网站URL', type: 'url', placeholder: 'https://example.com' },
        { key: 'description', label: '网站描述', type: 'textarea', placeholder: '网站简介...' },
        { key: 'searchUrl', label: '搜索URL模板', placeholder: 'https://example.com/search?q={search_term_string}' }
      ];
    case 'Article':
      return [
        { key: 'headline', label: '文章标题', placeholder: '文章标题' },
        { key: 'description', label: '文章描述', type: 'textarea', placeholder: '文章摘要...' },
        { key: 'image', label: '文章图片', type: 'url', placeholder: 'https://example.com/image.jpg' },
        { key: 'authorName', label: '作者', placeholder: '作者姓名' },
        { key: 'datePublished', label: '发布日期', type: 'date' },
        { key: 'dateModified', label: '修改日期', type: 'date' },
        { key: 'publisherName', label: '发布者', placeholder: '网站/公司名称' }
      ];
    case 'Product':
      return [
        { key: 'name', label: '产品名称', placeholder: '产品名称' },
        { key: 'description', label: '产品描述', type: 'textarea', placeholder: '产品描述...' },
        { key: 'image', label: '产品图片', type: 'url', placeholder: 'https://example.com/product.jpg' },
        { key: 'brand', label: '品牌', placeholder: '品牌名' },
        { key: 'price', label: '价格', type: 'number', placeholder: '99.99' },
        { key: 'currency', label: '货币', placeholder: 'CNY', default: 'CNY' },
        { key: 'availability', label: '库存状态', type: 'select', options: [
          { value: 'https://schema.org/InStock', label: '有货' },
          { value: 'https://schema.org/OutOfStock', label: '缺货' },
          { value: 'https://schema.org/PreOrder', label: '预售' }
        ], default: 'https://schema.org/InStock' },
        { key: 'sku', label: 'SKU', placeholder: '产品编号' }
      ];
    case 'FAQPage':
      return [
        { key: 'faqList', label: '常见问题列表', type: 'faq-list' }
      ];
    case 'Organization':
      return [
        { key: 'name', label: '组织名称', placeholder: '公司/组织名称' },
        { key: 'url', label: '网站URL', type: 'url', placeholder: 'https://example.com' },
        { key: 'logo', label: 'Logo URL', type: 'url', placeholder: 'https://example.com/logo.png' },
        { key: 'description', label: '简介', type: 'textarea', placeholder: '组织简介...' },
        { key: 'email', label: '联系邮箱', type: 'email', placeholder: 'info@example.com' },
        { key: 'telephone', label: '联系电话', placeholder: '+86-xxx-xxxx' },
        { key: 'address', label: '地址', placeholder: '详细地址' }
      ];
    case 'Person':
      return [
        { key: 'name', label: '姓名', placeholder: '姓名' },
        { key: 'url', label: '个人网站', type: 'url', placeholder: 'https://example.com' },
        { key: 'jobTitle', label: '职位', placeholder: '软件工程师' },
        { key: 'worksFor', label: '所在公司', placeholder: '公司名称' },
        { key: 'image', label: '头像URL', type: 'url', placeholder: 'https://example.com/avatar.jpg' },
        { key: 'email', label: '邮箱', type: 'email', placeholder: 'me@example.com' }
      ];
    default:
      return [];
  }
}

function renderFaqList(container, field) {
  if (!state.jsonLdData.faqList) {
    state.jsonLdData.faqList = [{ question: '', answer: '' }];
  }
  const wrapper = document.createElement('div');
  wrapper.className = 'jsonld-field-group';
  wrapper.innerHTML = '<h4>常见问题</h4><div class="faq-items"></div>';
  container.appendChild(wrapper);

  const itemsContainer = wrapper.querySelector('.faq-items');

  const addBtn = document.createElement('button');
  addBtn.className = 'btn btn-small btn-primary';
  addBtn.textContent = '+ 添加问题';
  addBtn.style.marginTop = '8px';
  addBtn.addEventListener('click', () => {
    state.jsonLdData.faqList.push({ question: '', answer: '' });
    renderFaqItems(itemsContainer);
    updateJsonLdOutput();
  });
  wrapper.appendChild(addBtn);

  renderFaqItems(itemsContainer);
}

function renderFaqItems(container) {
  container.innerHTML = '';
  state.jsonLdData.faqList.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'jsonld-faq-item';
    div.innerHTML = `
      <button class="btn-remove" data-index="${i}">✕</button>
      <div class="form-group">
        <label>问题 ${i + 1}</label>
        <input type="text" class="faq-q" value="${escapeHtml(item.question)}" placeholder="输入问题...">
      </div>
      <div class="form-group" style="margin-bottom:0">
        <label>答案</label>
        <textarea class="faq-a" rows="2" placeholder="输入答案...">${escapeHtml(item.answer)}</textarea>
      </div>
    `;
    container.appendChild(div);

    div.querySelector('.btn-remove').addEventListener('click', () => {
      state.jsonLdData.faqList.splice(i, 1);
      if (state.jsonLdData.faqList.length === 0) {
        state.jsonLdData.faqList.push({ question: '', answer: '' });
      }
      renderFaqItems(container);
      updateJsonLdOutput();
    });

    div.querySelector('.faq-q').addEventListener('input', (e) => {
      state.jsonLdData.faqList[i].question = e.target.value;
      updateJsonLdOutput();
    });

    div.querySelector('.faq-a').addEventListener('input', (e) => {
      state.jsonLdData.faqList[i].answer = e.target.value;
      updateJsonLdOutput();
    });
  });
}

function updateJsonLdOutput() {
  const jsonLd = buildJsonLd();
  const output = $('#jsonLdOutput');
  if (output) {
    output.textContent = JSON.stringify(jsonLd, null, 2);
  }
}

function buildJsonLd() {
  const type = state.jsonLdType;
  const d = state.jsonLdData;

  switch (type) {
    case 'WebSite':
      return cleanObj({
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": d.name || undefined,
        "url": d.url || undefined,
        "description": d.description || undefined,
        "potentialAction": d.searchUrl ? {
          "@type": "SearchAction",
          "target": d.searchUrl,
          "query-input": "required name=search_term_string"
        } : undefined
      });
    case 'Article':
      return cleanObj({
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": d.headline || undefined,
        "description": d.description || undefined,
        "image": d.image || undefined,
        "author": d.authorName ? { "@type": "Person", "name": d.authorName } : undefined,
        "datePublished": d.datePublished || undefined,
        "dateModified": d.dateModified || undefined,
        "publisher": d.publisherName ? { "@type": "Organization", "name": d.publisherName } : undefined
      });
    case 'Product':
      return cleanObj({
        "@context": "https://schema.org",
        "@type": "Product",
        "name": d.name || undefined,
        "description": d.description || undefined,
        "image": d.image || undefined,
        "brand": d.brand ? { "@type": "Brand", "name": d.brand } : undefined,
        "sku": d.sku || undefined,
        "offers": d.price ? {
          "@type": "Offer",
          "price": d.price,
          "priceCurrency": d.currency || 'CNY',
          "availability": d.availability || 'https://schema.org/InStock'
        } : undefined
      });
    case 'FAQPage': {
      const items = (d.faqList || [])
        .filter(f => f.question && f.answer)
        .map(f => ({
          "@type": "Question",
          "name": f.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": f.answer
          }
        }));
      return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": items
      };
    }
    case 'Organization':
      return cleanObj({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": d.name || undefined,
        "url": d.url || undefined,
        "logo": d.logo || undefined,
        "description": d.description || undefined,
        "email": d.email || undefined,
        "telephone": d.telephone || undefined,
        "address": d.address ? { "@type": "PostalAddress", "streetAddress": d.address } : undefined
      });
    case 'Person':
      return cleanObj({
        "@context": "https://schema.org",
        "@type": "Person",
        "name": d.name || undefined,
        "url": d.url || undefined,
        "jobTitle": d.jobTitle || undefined,
        "worksFor": d.worksFor ? { "@type": "Organization", "name": d.worksFor } : undefined,
        "image": d.image || undefined,
        "email": d.email || undefined
      });
    default:
      return {};
  }
}

function cleanObj(obj) {
  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== '') {
      if (typeof v === 'object' && !Array.isArray(v)) {
        const cleaned = cleanObj(v);
        if (Object.keys(cleaned).length > 0) result[k] = cleaned;
      } else {
        result[k] = v;
      }
    }
  }
  return result;
}

// ===== Update All =====
function updateAll() {
  updateCharCount('titleCount', state.title, 60);
  updateCharCount('descCount', state.description, 160);
  updatePreviews();
  updateOutput();
}

// ===== Previews =====
function updatePreviews() {
  updateGooglePreview();
  updateTwitterPreview();
  updateFacebookPreview();
}

function getEffectiveTitle() {
  return state.ogTitle || state.twitterTitle || state.title || '页面标题';
}

function getEffectiveDesc() {
  return state.ogDesc || state.twitterDesc || state.description || '页面描述将显示在这里...';
}

function getEffectiveUrl() {
  return state.ogUrl || state.canonicalUrl || 'https://example.com';
}

function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url || 'example.com';
  }
}

function updateGooglePreview() {
  const el = $('#googlePreview');
  const url = getEffectiveUrl();
  el.innerHTML = `
    <div class="gp-url">${escapeHtml(getDomain(url))} › ...</div>
    <div class="gp-title">${escapeHtml(state.title || '页面标题')}</div>
    <div class="gp-desc">${escapeHtml(state.description || '页面描述将显示在这里...')}</div>
  `;
}

function updateTwitterPreview() {
  const el = $('#twitterPreview');
  const title = state.twitterTitle || state.title || '页面标题';
  const desc = state.twitterDesc || state.description || '';
  const image = state.twitterImage || state.ogImage || '';
  const card = state.twitterCard;
  const url = getEffectiveUrl();

  let imageHtml;
  if (image) {
    imageHtml = `<div class="tp-image"><img src="${escapeHtml(image)}" alt="" onerror="this.parentElement.textContent='图片加载失败'"></div>`;
  } else {
    imageHtml = `<div class="tp-image">${card === 'summary_large_image' ? '1200 × 600' : '120 × 120'}</div>`;
  }

  el.innerHTML = `
    <div class="tp-card">
      ${imageHtml}
      <div class="tp-body">
        <div class="tp-title">${escapeHtml(title)}</div>
        <div class="tp-desc">${escapeHtml(desc)}</div>
        <div class="tp-domain">${escapeHtml(getDomain(url))}</div>
      </div>
    </div>
  `;
}

function updateFacebookPreview() {
  const el = $('#facebookPreview');
  const title = state.ogTitle || state.title || '页面标题';
  const desc = state.ogDesc || state.description || '';
  const image = state.ogImage || '';
  const url = getEffectiveUrl();

  let imageHtml;
  if (image) {
    imageHtml = `<div class="fp-image"><img src="${escapeHtml(image)}" alt="" onerror="this.parentElement.textContent='图片加载失败'"></div>`;
  } else {
    imageHtml = '<div class="fp-image">1200 × 630</div>';
  }

  el.innerHTML = `
    <div class="fp-card">
      ${imageHtml}
      <div class="fp-body">
        <div class="fp-domain">${escapeHtml(getDomain(url)).toUpperCase()}</div>
        <div class="fp-title">${escapeHtml(title)}</div>
        <div class="fp-desc">${escapeHtml(desc)}</div>
      </div>
    </div>
  `;
}

// ===== Code Output =====
function updateOutput() {
  const fullCode = generateFullCode();
  $('#codeOutput').textContent = fullCode;
  $('#outputBasic').textContent = generateBasicTags();
  $('#outputOg').textContent = generateOgTags();
  $('#outputTwitter').textContent = generateTwitterTags();
  const jsonLd = buildJsonLd();
  const jsonLdStr = JSON.stringify(jsonLd, null, 2);
  $('#outputJsonLd').textContent = jsonLdStr === '{}' ? '（未选择类型）' : jsonLdStr;
}

function generateFullCode() {
  let lines = [];
  lines.push('<head>');
  lines.push(`  <meta charset="${state.charset || 'UTF-8'}">`);
  lines.push(`  <meta name="viewport" content="${state.viewport || 'width=device-width, initial-scale=1.0'}">`);
  if (state.title) lines.push(`  <title>${escapeHtml(state.title)}</title>`);
  if (state.description) lines.push(`  <meta name="description" content="${escapeHtml(state.description)}">`);
  if (state.keywords) lines.push(`  <meta name="keywords" content="${escapeHtml(state.keywords)}">`);
  if (state.author) lines.push(`  <meta name="author" content="${escapeHtml(state.author)}">`);
  const robots = `${state.robotsIndex}, ${state.robotsFollow}`;
  if (robots !== 'index, follow') lines.push(`  <meta name="robots" content="${robots}">`);
  if (state.canonicalUrl) lines.push(`  <link rel="canonical" href="${escapeHtml(state.canonicalUrl)}">`);

  // OG
  const ogTitle = state.ogTitle || state.title;
  const ogDesc = state.ogDesc || state.description;
  const ogUrl = state.ogUrl || state.canonicalUrl;
  if (ogTitle || ogDesc || state.ogImage || ogUrl) {
    lines.push('');
    if (ogTitle) lines.push(`  <meta property="og:title" content="${escapeHtml(ogTitle)}">`);
    if (ogDesc) lines.push(`  <meta property="og:description" content="${escapeHtml(ogDesc)}">`);
    if (state.ogImage) lines.push(`  <meta property="og:image" content="${escapeHtml(state.ogImage)}">`);
    if (ogUrl) lines.push(`  <meta property="og:url" content="${escapeHtml(ogUrl)}">`);
    if (state.ogType) lines.push(`  <meta property="og:type" content="${state.ogType}">`);
    if (state.ogSiteName) lines.push(`  <meta property="og:site_name" content="${escapeHtml(state.ogSiteName)}">`);
    if (state.ogLocale) lines.push(`  <meta property="og:locale" content="${state.ogLocale}">`);
  }

  // Twitter
  const twTitle = state.twitterTitle || state.title;
  const twDesc = state.twitterDesc || state.description;
  if (state.twitterCard || twTitle || twDesc || state.twitterImage || state.twitterSite) {
    lines.push('');
    if (state.twitterCard) lines.push(`  <meta name="twitter:card" content="${state.twitterCard}">`);
    if (twTitle) lines.push(`  <meta name="twitter:title" content="${escapeHtml(twTitle)}">`);
    if (twDesc) lines.push(`  <meta name="twitter:description" content="${escapeHtml(twDesc)}">`);
    if (state.twitterImage) lines.push(`  <meta name="twitter:image" content="${escapeHtml(state.twitterImage)}">`);
    if (state.twitterSite) lines.push(`  <meta name="twitter:site" content="${escapeHtml(state.twitterSite)}">`);
  }

  // JSON-LD
  const jsonLd = buildJsonLd();
  if (Object.keys(jsonLd).length > 0) {
    lines.push('');
    lines.push('  <script type="application/ld+json">');
    lines.push('  ' + JSON.stringify(jsonLd, null, 4).split('\n').join('\n  '));
    lines.push('  </script>');
  }

  lines.push('</head>');
  return lines.join('\n');
}

function generateBasicTags() {
  let lines = [];
  lines.push(`<meta charset="${state.charset || 'UTF-8'}">`);
  lines.push(`<meta name="viewport" content="${state.viewport || 'width=device-width, initial-scale=1.0'}">`);
  if (state.title) lines.push(`<title>${escapeHtml(state.title)}</title>`);
  if (state.description) lines.push(`<meta name="description" content="${escapeHtml(state.description)}">`);
  if (state.keywords) lines.push(`<meta name="keywords" content="${escapeHtml(state.keywords)}">`);
  if (state.author) lines.push(`<meta name="author" content="${escapeHtml(state.author)}">`);
  const robots = `${state.robotsIndex}, ${state.robotsFollow}`;
  if (robots !== 'index, follow') lines.push(`<meta name="robots" content="${robots}">`);
  if (state.canonicalUrl) lines.push(`<link rel="canonical" href="${escapeHtml(state.canonicalUrl)}">`);
  return lines.join('\n');
}

function generateOgTags() {
  let lines = [];
  const ogTitle = state.ogTitle || state.title;
  const ogDesc = state.ogDesc || state.description;
  const ogUrl = state.ogUrl || state.canonicalUrl;
  if (ogTitle) lines.push(`<meta property="og:title" content="${escapeHtml(ogTitle)}">`);
  if (ogDesc) lines.push(`<meta property="og:description" content="${escapeHtml(ogDesc)}">`);
  if (state.ogImage) lines.push(`<meta property="og:image" content="${escapeHtml(state.ogImage)}">`);
  if (ogUrl) lines.push(`<meta property="og:url" content="${escapeHtml(ogUrl)}">`);
  if (state.ogType) lines.push(`<meta property="og:type" content="${state.ogType}">`);
  if (state.ogSiteName) lines.push(`<meta property="og:site_name" content="${escapeHtml(state.ogSiteName)}">`);
  if (state.ogLocale) lines.push(`<meta property="og:locale" content="${state.ogLocale}">`);
  return lines.length ? lines.join('\n') : '（未填写）';
}

function generateTwitterTags() {
  let lines = [];
  const twTitle = state.twitterTitle || state.title;
  const twDesc = state.twitterDesc || state.description;
  if (state.twitterCard) lines.push(`<meta name="twitter:card" content="${state.twitterCard}">`);
  if (twTitle) lines.push(`<meta name="twitter:title" content="${escapeHtml(twTitle)}">`);
  if (twDesc) lines.push(`<meta name="twitter:description" content="${escapeHtml(twDesc)}">`);
  if (state.twitterImage) lines.push(`<meta name="twitter:image" content="${escapeHtml(state.twitterImage)}">`);
  if (state.twitterSite) lines.push(`<meta name="twitter:site" content="${escapeHtml(state.twitterSite)}">`);
  return lines.length ? lines.join('\n') : '（未填写）';
}

// ===== Copy =====
function initCopy() {
  $('#copyAllBtn').addEventListener('click', () => {
    copyText(generateFullCode());
    showToast('✅ 已复制全部代码');
  });

  $$('.copy-section').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      let text = '';
      switch (section) {
        case 'basic': text = generateBasicTags(); break;
        case 'opengraph': text = generateOgTags(); break;
        case 'twitter': text = generateTwitterTags(); break;
        case 'jsonld': text = JSON.stringify(buildJsonLd(), null, 2); break;
      }
      copyText(text);
      showToast('✅ 已复制');
    });
  });
}

function copyText(text) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
}

// ===== Import =====
function initImport() {
  $('#importBtn').addEventListener('click', () => {
    $('#importModal').classList.remove('hidden');
  });
  $('#closeModal').addEventListener('click', () => {
    $('#importModal').classList.add('hidden');
  });
  $('#importCancelBtn').addEventListener('click', () => {
    $('#importModal').classList.add('hidden');
  });
  $('#importModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      $('#importModal').classList.add('hidden');
    }
  });
  $('#importConfirmBtn').addEventListener('click', () => {
    const html = $('#importInput').value;
    if (html.trim()) {
      importHtml(html);
      $('#importModal').classList.add('hidden');
      showToast('✅ 导入成功');
    }
  });
}

function importHtml(html) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const title = doc.querySelector('title');
  if (title && title.textContent) {
    state.title = title.textContent.trim();
    $('#metaTitle').value = state.title;
  }

  const desc = doc.querySelector('meta[name="description"]');
  if (desc) {
    state.description = desc.getAttribute('content') || '';
    $('#metaDesc').value = state.description;
  }

  const keywords = doc.querySelector('meta[name="keywords"]');
  if (keywords) {
    state.keywords = keywords.getAttribute('content') || '';
    $('#metaKeywords').value = state.keywords;
  }

  const author = doc.querySelector('meta[name="author"]');
  if (author) {
    state.author = author.getAttribute('content') || '';
    $('#metaAuthor').value = state.author;
  }

  const robots = doc.querySelector('meta[name="robots"]');
  if (robots) {
    const content = robots.getAttribute('content') || '';
    if (content.includes('noindex')) {
      state.robotsIndex = 'noindex';
      $('#robotsIndex').value = 'noindex';
    }
    if (content.includes('nofollow')) {
      state.robotsFollow = 'nofollow';
      $('#robotsFollow').value = 'nofollow';
    }
  }

  const canonical = doc.querySelector('link[rel="canonical"]');
  if (canonical) {
    state.canonicalUrl = canonical.getAttribute('href') || '';
    $('#canonicalUrl').value = state.canonicalUrl;
  }

  const viewport = doc.querySelector('meta[name="viewport"]');
  if (viewport) {
    state.viewport = viewport.getAttribute('content') || '';
    $('#viewport').value = state.viewport;
  }

  // OG
  const ogTitle = doc.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    state.ogTitle = ogTitle.getAttribute('content') || '';
    $('#ogTitle').value = state.ogTitle;
  }

  const ogDesc = doc.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    state.ogDesc = ogDesc.getAttribute('content') || '';
    $('#ogDesc').value = state.ogDesc;
  }

  const ogImage = doc.querySelector('meta[property="og:image"]');
  if (ogImage) {
    state.ogImage = ogImage.getAttribute('content') || '';
    $('#ogImage').value = state.ogImage;
    updateImagePreview('ogImage', 'ogImagePreview');
  }

  const ogUrl = doc.querySelector('meta[property="og:url"]');
  if (ogUrl) {
    state.ogUrl = ogUrl.getAttribute('content') || '';
    $('#ogUrl').value = state.ogUrl;
  }

  const ogType = doc.querySelector('meta[property="og:type"]');
  if (ogType) {
    state.ogType = ogType.getAttribute('content') || 'website';
    $('#ogType').value = state.ogType;
  }

  const ogSiteName = doc.querySelector('meta[property="og:site_name"]');
  if (ogSiteName) {
    state.ogSiteName = ogSiteName.getAttribute('content') || '';
    $('#ogSiteName').value = state.ogSiteName;
  }

  const ogLocale = doc.querySelector('meta[property="og:locale"]');
  if (ogLocale) {
    state.ogLocale = ogLocale.getAttribute('content') || 'zh_CN';
    $('#ogLocale').value = state.ogLocale;
  }

  // Twitter
  const twitterCard = doc.querySelector('meta[name="twitter:card"]');
  if (twitterCard) {
    state.twitterCard = twitterCard.getAttribute('content') || 'summary';
    $('#twitterCard').value = state.twitterCard;
  }

  const twitterTitle = doc.querySelector('meta[name="twitter:title"]');
  if (twitterTitle) {
    state.twitterTitle = twitterTitle.getAttribute('content') || '';
    $('#twitterTitle').value = state.twitterTitle;
  }

  const twitterDesc = doc.querySelector('meta[name="twitter:description"]');
  if (twitterDesc) {
    state.twitterDesc = twitterDesc.getAttribute('content') || '';
    $('#twitterDesc').value = state.twitterDesc;
  }

  const twitterImage = doc.querySelector('meta[name="twitter:image"]');
  if (twitterImage) {
    state.twitterImage = twitterImage.getAttribute('content') || '';
    $('#twitterImage').value = state.twitterImage;
    updateImagePreview('twitterImage', 'twitterImagePreview');
  }

  const twitterSite = doc.querySelector('meta[name="twitter:site"]');
  if (twitterSite) {
    state.twitterSite = twitterSite.getAttribute('content') || '';
    $('#twitterSite').value = state.twitterSite;
  }

  updateAll();
}

// ===== Theme =====
function initTheme() {
  const saved = localStorage.getItem('meta-gen-theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon(saved);
  }

  $('#themeToggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('meta-gen-theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  $('#themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ===== Presets =====
function initPresets() {
  $('#presetSelect').addEventListener('change', () => {
    const preset = $('#presetSelect').value;
    if (!preset) return;
    applyPreset(preset);
    showToast('✅ 已应用预设模板');
  });
}

const presets = {
  blog: {
    title: '我的博客文章 - 网站名称',
    description: '这是一篇关于前端开发的博客文章，介绍了HTML meta标签的最佳实践和使用技巧。',
    keywords: '博客, 前端开发, HTML, meta标签, SEO',
    author: '作者名',
    robotsIndex: 'index',
    robotsFollow: 'follow',
    ogType: 'article',
    ogLocale: 'zh_CN',
    twitterCard: 'summary_large_image',
    jsonLdType: 'Article',
    jsonLdData: {
      headline: '我的博客文章',
      description: '这是一篇关于前端开发的博客文章',
      authorName: '作者名',
      publisherName: '网站名称'
    }
  },
  product: {
    title: '产品名称 - 品牌名 | 官方旗舰店',
    description: '产品名称 - 高品质产品描述，限时优惠价 ¥99.99。官方正品保障，全国包邮，7天无理由退换。',
    keywords: '产品名, 品牌, 购买, 价格',
    robotsIndex: 'index',
    robotsFollow: 'follow',
    ogType: 'product',
    ogLocale: 'zh_CN',
    twitterCard: 'summary_large_image',
    jsonLdType: 'Product',
    jsonLdData: {
      name: '产品名称',
      description: '高品质产品描述',
      brand: '品牌名',
      price: '99.99',
      currency: 'CNY'
    }
  },
  landing: {
    title: '着陆页标题 - 吸引用户点击的价值主张',
    description: '用一句话描述你的产品或服务的核心价值。立即体验，免费试用14天，无需信用卡。',
    keywords: 'SaaS, 产品名, 解决方案',
    robotsIndex: 'index',
    robotsFollow: 'follow',
    ogType: 'website',
    ogLocale: 'zh_CN',
    twitterCard: 'summary_large_image',
    jsonLdType: 'WebSite',
    jsonLdData: {
      name: '产品名',
      description: '核心价值描述'
    }
  },
  docs: {
    title: '文档标题 - 项目名称 文档',
    description: '项目名称的官方文档。快速入门、API参考、使用指南和常见问题解答。',
    keywords: '文档, API, 指南, 教程',
    robotsIndex: 'index',
    robotsFollow: 'follow',
    ogType: 'website',
    ogLocale: 'zh_CN',
    twitterCard: 'summary',
    jsonLdType: 'WebSite',
    jsonLdData: {
      name: '项目名称',
      description: '项目名称的官方文档'
    }
  }
};

function applyPreset(name) {
  const p = presets[name];
  if (!p) return;

  Object.keys(p).forEach(key => {
    state[key] = p[key];
  });

  // Update form
  $('#metaTitle').value = state.title;
  $('#metaDesc').value = state.description;
  $('#metaKeywords').value = state.keywords;
  $('#metaAuthor').value = state.author;
  $('#robotsIndex').value = state.robotsIndex;
  $('#robotsFollow').value = state.robotsFollow;
  $('#ogType').value = state.ogType;
  $('#ogLocale').value = state.ogLocale;
  $('#twitterCard').value = state.twitterCard;
  $('#jsonLdType').value = state.jsonLdType;

  renderJsonLdFields();
  updateAll();
}

// ===== Toast =====
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('visible');
  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2000);
}

// ===== Utilities =====
function escapeHtml(str) {
  if (!str) return '';
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return str.replace(/[&<>"']/g, c => map[c]);
}
