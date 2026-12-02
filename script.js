const INITIAL_PROPERTIES = [
  {
    id: 1,
    title: "Apartamento de Luxo com Vista para o Mar",
    type: "Apartamento",
    purpose: "Venda",
    price: 1250000,
    address: "Av. Beira Mar, 1020 - Meireles, Fortaleza - CE",
    city: "Fortaleza",
    bedrooms: 3,
    bathrooms: 3,
    garage: 2,
    area: 142,
    featured: true,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
    description: "Apartamento reformado com vista para o mar, varanda gourmet, móveis planejados e condomínio com lazer completo."
  },
  {
    id: 2,
    title: "Casa Contemporânea em Condomínio Fechado",
    type: "Casa",
    purpose: "Venda",
    price: 2400000,
    address: "Al. dos Eucaliptos, 450 - Alphaville, Barueri - SP",
    city: "Barueri",
    bedrooms: 4,
    bathrooms: 5,
    garage: 4,
    area: 380,
    featured: true,
    image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80",
    description: "Projeto moderno com pé direito duplo, suíte master com closet, piscina e energia solar."
  },
  {
    id: 3,
    title: "Cobertura Duplex no Coração do Jardins",
    type: "Cobertura",
    purpose: "Venda",
    price: 3800000,
    address: "Rua Oscar Freire, 890 - Jardins, São Paulo - SP",
    city: "São Paulo",
    bedrooms: 4,
    bathrooms: 4,
    garage: 3,
    area: 290,
    featured: true,
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    description: "Cobertura duplex com terraço privativo, spa externo e vista ampla da região."
  },
  {
    id: 4,
    title: "Apartamento Studio Moderno Próximo ao Metrô",
    type: "Apartamento",
    purpose: "Aluguel",
    price: 3200,
    address: "Rua Consolação, 1500 - Consolação, São Paulo - SP",
    city: "São Paulo",
    bedrooms: 1,
    bathrooms: 1,
    garage: 1,
    area: 45,
    featured: false,
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
    description: "Studio mobiliado, varanda integrada, coworking e academia no condomínio."
  },
  {
    id: 5,
    title: "Terreno Plano em Condomínio de Alto Padrão",
    type: "Terreno",
    purpose: "Venda",
    price: 650000,
    address: "Av. das Palmeiras, Lote 12 - Bragança Paulista - SP",
    city: "Bragança Paulista",
    bedrooms: 0,
    bathrooms: 0,
    garage: 0,
    area: 800,
    featured: false,
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80",
    description: "Terreno plano pronto para construir em condomínio fechado com segurança e lazer."
  },
  {
    id: 6,
    title: "Casa Aconchegante com Quintal e Piscina",
    type: "Casa",
    purpose: "Aluguel",
    price: 7500,
    address: "Rua das Laranjeiras, 320 - Laranjeiras, Rio de Janeiro - RJ",
    city: "Rio de Janeiro",
    bedrooms: 3,
    bathrooms: 2,
    garage: 2,
    area: 210,
    featured: false,
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    description: "Casa em rua arborizada com quintal amplo, piscina e área gourmet."
  }
];

const WHATSAPP_NUMBER = "5511999998888";

function loadFavorites() {
  try {
    const raw = localStorage.getItem('imobprime_favorites');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.map(id => Number(id)).filter(id => Number.isInteger(id) && id > 0))];
  } catch (_) {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem('imobprime_favorites', JSON.stringify(favorites));
  } catch (_) {}
}

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer = null;
function showToast(message, isAdded = true) {
  const toast = document.getElementById('toast');
  const text = document.getElementById('toast-text');
  const icon = document.getElementById('toast-icon');
  if (!toast || !text || !icon) return;

  text.textContent = message;
  icon.className = isAdded
    ? 'fa-solid fa-heart text-rose-500'
    : 'fa-regular fa-heart text-slate-400';

  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}

const properties = [...INITIAL_PROPERTIES];
let favorites = loadFavorites();
let currentFilterPurpose = '';
let currentFilterBedrooms = 0;

document.addEventListener('DOMContentLoaded', () => {
  updateFavoritesBadge();
  renderFeaturedProperties();
  syncPriceSliderForPurpose();
  applyFilters();
  renderFavorites();
  calculateFinancing();

  const modal = document.getElementById('property-modal');
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
});

function navigateTo(viewName) {
  document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
  const targetView = document.getElementById(`view-${viewName}`);
  if (targetView) targetView.classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.remove('bg-brand-600', 'text-white');
    btn.classList.add('text-slate-300');
  });

  const activeBtn = document.getElementById(`nav-${viewName}`);
  if (activeBtn) {
    activeBtn.classList.add('bg-brand-600', 'text-white');
    activeBtn.classList.remove('text-slate-300');
  }

  if (viewName === 'favorites') {
    renderFavorites();
  } else if (viewName === 'catalog') {
    applyFilters();
  } else if (viewName === 'home') {
    renderFeaturedProperties();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  if (!menu) return;
  const isHidden = menu.classList.toggle('hidden');
  btn?.setAttribute('aria-expanded', String(!isHidden));
}

document.getElementById('mobile-menu-btn')?.addEventListener('click', toggleMobileMenu);

function formatCurrency(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 'R$ 0';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  }).format(num);
}

function toggleFavorite(id, event) {
  if (event) event.stopPropagation();

  const numericId = Number(id);
  const idx = favorites.indexOf(numericId);
  let added = false;

  if (idx === -1) {
    favorites.push(numericId);
    added = true;
  } else {
    favorites.splice(idx, 1);
  }

  saveFavorites();
  updateFavoritesBadge();
  renderFeaturedProperties();
  applyFilters();
  renderFavorites();

  showToast(added ? 'Adicionado aos favoritos' : 'Removido dos favoritos', added);
}

function updateFavoritesBadge() {
  const badges = [
    document.getElementById('fav-badge'),
    document.getElementById('fav-badge-mobile')
  ];
  badges.forEach(badge => {
    if (!badge) return;
    badge.textContent = String(favorites.length);
    badge.classList.toggle('hidden', favorites.length === 0);
  });
}

function createPropertyCardHTML(property) {
  const numericId = Number(property.id);
  const isFav = favorites.includes(numericId);
  const formattedPrice = property.purpose === 'Aluguel'
    ? `${formatCurrency(property.price)}/mês`
    : formatCurrency(property.price);

  const safeTitle = escapeHTML(property.title);
  const safeType = escapeHTML(property.type);
  const safePurpose = escapeHTML(property.purpose);
  const safeAddress = escapeHTML(property.address);
  const safeImage = escapeHTML(property.image);
  const safePrice = escapeHTML(formattedPrice);

  return `
    <article class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-slate-200/80 flex flex-col justify-between group">
      <div>
        <div class="relative h-48 overflow-hidden bg-slate-100">
          <img src="${safeImage}" alt="${safeTitle}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
          <span class="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg">
            ${safePurpose}
          </span>
          <button type="button" aria-label="${isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}" onclick="toggleFavorite(${numericId}, event)" class="absolute top-3 right-3 w-9 h-9 bg-white/95 hover:bg-white rounded-full flex items-center justify-center shadow-sm transition-transform active:scale-95">
            <i class="fa-${isFav ? 'solid text-rose-500' : 'regular text-slate-500'} fa-heart text-sm"></i>
          </button>
        </div>

        <div class="p-5">
          <span class="text-[11px] font-bold text-brand-700 uppercase tracking-wider">${safeType}</span>
          <h3 class="font-bold text-slate-900 text-base mt-0.5 line-clamp-1">${safeTitle}</h3>
          <p class="text-slate-500 text-xs mt-1 line-clamp-1 flex items-center">
            <i class="fa-solid fa-location-dot text-slate-400 mr-1.5"></i>
            ${safeAddress}
          </p>

          <div class="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-slate-600 text-xs font-medium">
            <span>${property.bedrooms > 0 ? `<i class="fa-solid fa-bed text-slate-400 mr-1"></i>${Number(property.bedrooms)} qtos` : '—'}</span>
            <span>${property.bathrooms > 0 ? `<i class="fa-solid fa-bath text-slate-400 mr-1"></i>${Number(property.bathrooms)} ban` : '—'}</span>
            <span><i class="fa-solid fa-ruler-combined text-slate-400 mr-1"></i>${Number(property.area)} m²</span>
          </div>
        </div>
      </div>

      <div class="px-5 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
        <div>
          <span class="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">Valor</span>
          <span class="text-base font-extrabold text-slate-900">${safePrice}</span>
        </div>
        <button type="button" onclick="openModal(${numericId})" class="bg-white hover:bg-brand-600 text-slate-800 hover:text-white border border-slate-200 hover:border-brand-600 font-bold text-xs px-3.5 py-2 rounded-xl transition-colors">
          Detalhes
        </button>
      </div>
    </article>
  `;
}

function renderFeaturedProperties() {
  const container = document.getElementById('featured-grid');
  if (!container) return;
  const featured = properties.filter(p => p.featured);
  container.innerHTML = featured.map(p => createPropertyCardHTML(p)).join('');
}

function syncPriceSliderForPurpose() {
  const slider = document.getElementById('filter-price');
  if (!slider) return;

  if (currentFilterPurpose === 'Aluguel') {
    slider.min = '500';
    slider.max = '25000';
    slider.step = '500';
    slider.value = '25000';
  } else {
    slider.min = '1000';
    slider.max = '5000000';
    slider.step = '50000';
    slider.value = '5000000';
  }
  updatePriceDisplay();
}

function executeHeroSearch() {
  const purpose = document.getElementById('hero-purpose')?.value || '';
  const type = document.getElementById('hero-type')?.value || '';
  const location = document.getElementById('hero-location')?.value || '';

  const typeSelect = document.getElementById('filter-type');
  const searchInput = document.getElementById('filter-search');
  if (typeSelect) typeSelect.value = type;
  if (searchInput) searchInput.value = location;

  setPurposeFilter(purpose);
  navigateTo('catalog');
}

function setPurposeFilter(purpose) {
  const purposeChanged = currentFilterPurpose !== purpose;
  currentFilterPurpose = purpose;

  document.querySelectorAll('.filter-purpose-btn').forEach(btn => {
    btn.className = 'filter-purpose-btn py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 transition-all';
  });

  let activeBtnId = 'btn-purpose-all';
  if (purpose === 'Venda') activeBtnId = 'btn-purpose-venda';
  if (purpose === 'Aluguel') activeBtnId = 'btn-purpose-aluguel';

  const activeBtn = document.getElementById(activeBtnId);
  if (activeBtn) {
    activeBtn.className = 'filter-purpose-btn py-1.5 text-xs font-bold rounded-lg bg-white text-slate-900 shadow-sm transition-all';
  }

  if (purposeChanged) {
    syncPriceSliderForPurpose();
  }
  applyFilters();
}

function setBedroomsFilter(count) {
  currentFilterBedrooms = count;
  document.querySelectorAll('.filter-bed-btn').forEach((btn, idx) => {
    const isSelected = idx === count;
    btn.className = isSelected
      ? 'filter-bed-btn py-1.5 border border-brand-600 bg-brand-600 text-white rounded-lg text-xs font-bold transition-all'
      : 'filter-bed-btn py-1.5 border border-slate-200 bg-slate-50 text-slate-600 rounded-lg text-xs font-semibold transition-all';
  });
  applyFilters();
}

function updatePriceDisplay() {
  const slider = document.getElementById('filter-price');
  const display = document.getElementById('price-limit-display');
  if (!slider || !display) return;
  display.textContent = `Até ${formatCurrency(slider.value)}`;
}

function resetFilters() {
  const searchEl = document.getElementById('filter-search');
  const typeEl = document.getElementById('filter-type');
  if (searchEl) searchEl.value = '';
  if (typeEl) typeEl.value = '';
  currentFilterPurpose = '';
  currentFilterBedrooms = 0;
  syncPriceSliderForPurpose();
  setPurposeFilter('');
  setBedroomsFilter(0);
}

function applyFilters() {
  const keyword = (document.getElementById('filter-search')?.value || '').trim().toLowerCase();
  const type = document.getElementById('filter-type')?.value || '';
  const maxPrice = Number(document.getElementById('filter-price')?.value ?? Infinity);
  const sortBy = document.getElementById('catalog-sort')?.value || 'recent';

  const filtered = properties.filter(p => {
    const matchesKeyword = !keyword ||
      p.title.toLowerCase().includes(keyword) ||
      p.address.toLowerCase().includes(keyword) ||
      (p.city || '').toLowerCase().includes(keyword) ||
      p.description.toLowerCase().includes(keyword);

    const matchesType = !type || p.type === type;
    const matchesPurpose = !currentFilterPurpose || p.purpose === currentFilterPurpose;
    const matchesPrice = p.price <= maxPrice;
    const matchesBedrooms = p.bedrooms >= currentFilterBedrooms;

    return matchesKeyword && matchesType && matchesPurpose && matchesPrice && matchesBedrooms;
  });

  if (sortBy === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else {
    filtered.sort((a, b) => a.id - b.id);
  }

  const grid = document.getElementById('catalog-grid');
  const countDisplay = document.getElementById('catalog-count');

  if (countDisplay) {
    countDisplay.textContent = `${filtered.length} ${filtered.length === 1 ? 'imóvel' : 'imóveis'}`;
  }

  if (grid) {
    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full py-12 text-center bg-white rounded-2xl border border-dashed border-slate-300">
          <i class="fa-solid fa-building-circle-xmark text-3xl text-slate-300 mb-2"></i>
          <p class="font-bold text-slate-800 text-sm">Nenhum imóvel encontrado</p>
          <p class="text-xs text-slate-400 mt-1">Ajuste os filtros para ampliar os resultados.</p>
        </div>
      `;
    } else {
      grid.innerHTML = filtered.map(p => createPropertyCardHTML(p)).join('');
    }
  }
}

function renderFavorites() {
  const grid = document.getElementById('favorites-grid');
  const emptyState = document.getElementById('favorites-empty');
  if (!grid || !emptyState) return;

  const favSet = new Set(favorites.map(id => Number(id)));
  const favProperties = properties.filter(p => favSet.has(Number(p.id)));

  if (favProperties.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    grid.innerHTML = favProperties.map(p => createPropertyCardHTML(p)).join('');
  }
}

function calculateFinancing() {
  const propVal = Math.max(0, parseFloat(document.getElementById('sim-property-value')?.value) || 0);
  const downPay = Math.max(0, parseFloat(document.getElementById('sim-down-payment')?.value) || 0);
  const years = Math.min(35, Math.max(1, parseInt(document.getElementById('sim-years')?.value, 10) || 1));
  const annualRate = Math.max(0, parseFloat(document.getElementById('sim-interest')?.value) || 0);
  const system = document.getElementById('sim-system')?.value || 'SAC';

  const financedAmount = Math.max(0, propVal - downPay);
  const months = years * 12;
  const monthlyRate = (annualRate / 100) / 12;

  let firstPayment = 0;
  let lastPayment = 0;
  let totalInterest = 0;

  if (financedAmount > 0 && months > 0) {
    if (system === 'SAC') {
      const amortization = financedAmount / months;
      firstPayment = amortization + (financedAmount * monthlyRate);
      lastPayment = amortization + (amortization * monthlyRate);
      totalInterest = ((financedAmount * monthlyRate) + (amortization * monthlyRate)) * months / 2;
    } else {
      if (monthlyRate > 0) {
        const factor = Math.pow(1 + monthlyRate, months);
        firstPayment = financedAmount * (monthlyRate * factor) / (factor - 1);
      } else {
        firstPayment = financedAmount / months;
      }
      lastPayment = firstPayment;
      totalInterest = (firstPayment * months) - financedAmount;
    }
  }

  const totalCost = financedAmount + totalInterest;

  document.getElementById('res-system-title').textContent = system === 'SAC' ? 'Sistema SAC (Decrescente)' : 'Tabela PRICE (Fixa)';
  document.getElementById('res-first-payment').textContent = formatCurrency(firstPayment);
  document.getElementById('res-last-payment').textContent = formatCurrency(lastPayment);
  document.getElementById('res-financed-amount').textContent = formatCurrency(financedAmount);
  document.getElementById('res-total-interest').textContent = formatCurrency(totalInterest);
  document.getElementById('res-total-cost').textContent = formatCurrency(totalCost);
}

function openModal(id) {
  const property = properties.find(p => Number(p.id) === Number(id));
  if (!property) return;

  document.getElementById('modal-property-id').value = property.id;
  document.getElementById('modal-image').src = property.image;
  document.getElementById('modal-purpose').textContent = property.purpose;
  document.getElementById('modal-type').textContent = property.type;
  document.getElementById('modal-title').textContent = property.title;
  document.getElementById('modal-address').querySelector('span').textContent = property.address;

  const formattedPrice = property.purpose === 'Aluguel'
    ? `${formatCurrency(property.price)}/mês`
    : formatCurrency(property.price);
  document.getElementById('modal-price').textContent = formattedPrice;

  document.getElementById('modal-bedrooms').textContent = property.bedrooms > 0 ? `${property.bedrooms} Quartos` : '—';
  document.getElementById('modal-bathrooms').textContent = property.bathrooms > 0 ? `${property.bathrooms} Banheiros` : '—';
  document.getElementById('modal-garage').textContent = property.garage > 0 ? `${property.garage} Vagas` : 'Sem vaga';
  document.getElementById('modal-area').textContent = `${property.area} m²`;
  document.getElementById('modal-description').textContent = property.description;

  const waText = encodeURIComponent(`Olá! Tenho interesse no imóvel: ${property.title} (${formattedPrice}).`);
  const waLink = document.getElementById('modal-whatsapp-link');
  if (waLink) waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;

  document.getElementById('contact-form')?.reset();
  document.getElementById('contact-form')?.classList.remove('hidden');
  document.getElementById('contact-success')?.classList.add('hidden');

  document.getElementById('property-modal')?.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('property-modal')?.classList.add('hidden');
  document.body.style.overflow = '';
}

function handleContactSubmit(e) {
  e.preventDefault();

  const lead = {
    propertyId: Number(document.getElementById('modal-property-id')?.value) || null,
    name: (document.getElementById('lead-name')?.value || '').trim(),
    phone: (document.getElementById('lead-phone')?.value || '').trim(),
    email: (document.getElementById('lead-email')?.value || '').trim(),
    message: (document.getElementById('lead-message')?.value || '').trim(),
    createdAt: new Date().toISOString()
  };

  if (!lead.name || !lead.phone || !lead.email) return;

  try {
    const existing = JSON.parse(localStorage.getItem('imobprime_leads') || '[]');
    existing.push(lead);
    localStorage.setItem('imobprime_leads', JSON.stringify(existing));
  } catch (_) {}

  document.getElementById('contact-form')?.classList.add('hidden');
  document.getElementById('contact-success')?.classList.remove('hidden');
}