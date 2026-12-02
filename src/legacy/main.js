
const IMG = {
  nasiGoreng:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Nasi%20goreng%2C%20Warung%20Kuliner%2069%2C%20BG%20Junction%2C%202025%20%2801%29.jpg",
  nasiGorengSpesial:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Nasi%20goreng%2C%20Warung%20Kuliner%2069%2C%20BG%20Junction%2C%202025%20%2802%29.jpg",
  nasiAyam:"https://commons.wikimedia.org/wiki/Special:Redirect/file/Nasi%20ayam%2C%20Emado%27s%20Shawarma%20Embong%20Malang%2C%20Surabaya%2C%202025%20%2801%29.jpg",
  nasiRendang:"https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/nasi_rendang.jpg",
  mieAceh:"https://nibble-images.b-cdn.net/nibble/original_images/mie-aceh-enak-jakarta-05.jpg",
  mieGoreng:"https://cdn.prod.website-files.com/654369dcffba1c0eb478187e/66fd93b06017f52922a3fe4a_IMG_9778.jpeg",
  kwetiau:"https://image.idn.media/post/20191205/penangsfamouscharkwayteow-pennydelossantosfeat-ec7e1686045c6b24175097ddf72a07aa.jpg",
  ramen:"https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85",
  ayamBakar:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85",
  sateAyam:"https://ukmindonesia.id/uploads/cms/2024-04-15/Picture3.jpg",
  ayamGoreng:"https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/2e3c4983-38fe-4cde-9a68-34a79e8ac156_Go-Biz_20250630_113314.jpeg?auto=format",
  ayamPenyet:"https://img-global.cpcdn.com/recipes/52b16b970c3ae8f7/680x781cq80/ayam-penyet-surabaya-foto-resep-utama.jpg",
  pizzaMargherita:"https://fatto.com.au/img/b6GWbS2xcX-UL_IMAGEC6enxo.webp",
  pizzaPepperoni:"https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85",
  burgerBeef:"https://images.deliveryhero.io/image/fd-my/LH/igj9-listing.jpg?height=600&width=600",
  burgerChicken:"https://images.deliveryhero.io/image/fd-pk/LH/gnr0-listing.jpg?height=900&width=900",
  lavaCake:"https://itsonly.recipes/images/recipeimages/classic-chocolate-lava-cake.webp",
  pancake:"https://images.squarespace-cdn.com/content/v1/67fbe1a02423cd31c85b4af9/1744681858875-3AHIR8PH19XRUA373PBF/PL105981.jpg?format=1000w",
  iceCream:"https://snapcalorie-webflow-website.s3.us-east-2.amazonaws.com/media/food_pics_v2/medium/haagen-dazs_ice_cream_sundae.jpg",
  croissant:"https://framerusercontent.com/images/rWkAfcTYmOHzTSxObUyFx4cXFf0.jpg",
  hero:"https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1500&q=90",
  restaurant:"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",
  ambience:"https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=85"
}

const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n)
const readStore = (key, fallback) => {
 try { const raw=localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback } catch(e) { return fallback }
}
const getCart = () => { const v=readStore('makanin_cart',[]); return Array.isArray(v)?v:[] }
const setCart = c => {localStorage.setItem('makanin_cart',JSON.stringify(c));updateCartCount()}
const getUsers = () => {
 const v=readStore('makanin_users',[])
 if(!Array.isArray(v)) return []
 const normalized=v.map(u=>({...u,email:String(u.email||'').trim().toLowerCase()})).filter(u=>u.email)
 if(JSON.stringify(normalized)!==JSON.stringify(v)) localStorage.setItem('makanin_users',JSON.stringify(normalized))
 return normalized
}
const getPesanan = () => { const v=readStore('makanin_orders',[]); return Array.isArray(v)?v:[] }


let sessionUser = null;

async function loadCurrentUser() {
  try {
    const response = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      sessionUser = null;
      return null;
    }

    sessionUser = result.data || null;
    return sessionUser;

  } catch (error) {
    console.error('Gagal memeriksa session:', error);
    sessionUser = null;
    return null;
  }
}

const currentUser = () => sessionUser;

let logoutInProgress = false;

const logoutUser = async () => {
  // Cegah request logout berulang
  if (logoutInProgress) return;

  logoutInProgress = true;

  const button = document.querySelector('#logoutUser');

  if (button) {
    button.disabled = true;
    button.textContent = 'Sedang keluar...';
  }

  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Logout gagal.');
    }

  } catch (error) {
    console.error('Logout gagal:', error);

  } finally {
    sessionUser = null;
    localStorage.removeItem('makanin_current_user');
    location.href = 'index.html';
  }
};

function updateCartCount(){document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=getCart().reduce((s,x)=>s+x.qty,0))}

function nav(){
 const u=currentUser()
 return `<div class="top-strip"><div>Gratis ongkir di atas Rp150.000</div><div>Buka setiap hari · 10.00 — 22.00</div><div>+62 812 3456 7890</div></div>
 <header class="nav"><a class="logo" href="index.html"><span class="logo-mark">M</span><span>Makanin<small>RESTAURANT</small></span></a>
 <nav><a href="index.html">Beranda</a><a href="menu.html">Menu</a><a href="index.html#explore">Jelajahi</a><a href="index.html#about">Tentang Kami</a><a href="index.html#ulasan">Ulasan</a></nav>
 <div class="nav-right"><a class="icon-link" href="cart.html">Keranjang <b data-cart-count>0</b></a>${u?`<a class="login-mini" href="profile.html">Profil</a>`:`<a class="login-mini" href="login.html">Masuk</a>`}</div></header>`
}
function footer(){
 return `<footer><div class="footer-inner"><div><a class="logo light" href="index.html"><span class="logo-mark">M</span><span>Makanin<small>RESTAURANT</small></span></a><p>Makanan enak yang dibuat dengan perhatian. Tempat makan yang nyaman untuk berbagai momen.</p></div>
 <div><h4>Jelajahi</h4><a href="menu.html">Menu</a><a href="index.html#explore">Restoran</a><a href="index.html#ulasan">Ulasan</a></div>
 <div><h4>Pelanggan</h4><a href="register.html">Daftar Akun</a><a href="login.html">Masuk</a><a href="orders.html">Pesanan Saya</a><a href="profile.html">Profil Saya</a></div>
 <div><h4>Kunjungi Kami</h4><p>Jl. Teuku Umar No. 18<br>Banda Aceh, Indonesia</p><p>10.00 — 22.00 setiap hari</p></div></div><div class="footer-bottom">© 2026 Makanin Restaurant</div></footer>`
}

function foodCard(f){
 return `<article class="food-card">
   <a class="food-image food-detail-link" href="detail.html?id=${f.id}" aria-label="Lihat detail ${f.name}">
     <img src="${f.img}" alt="${f.name}">
     <span class="category-tag">${f.category}</span>
   </a>
   <div class="food-body">
     <div class="food-title"><h3><a href="detail.html?id=${f.id}">${f.name}</a></h3><span>★ ${f.rating}</span></div>
     <p>Disiapkan segar dengan bahan pilihan khas Makanin.</p>
     <div class="food-meta"><b>${rupiah(f.price)}</b><div><a class="ulasan-link" href="detail.html?id=${f.id}#ulasan">Ulasan (${f.ulasan.length})</a><button class="add" data-add="${f.id}">Tambah</button></div></div>
   </div>
 </article>`
}

let customerFoodsCache = [];

function bindFoodActions() {

  const findFood = id => {
  return customerFoodsCache.find(
    x => String(x.id) === String(id)
  );
};

  // Tambah ke keranjang
  document.querySelectorAll('[data-add]').forEach(btn => {

    btn.onclick = () => {

      const f = findFood(btn.dataset.add);

      if (!f) {
        alert('Menu tidak ditemukan.');
        return;
      }

      if (
        f.isAvailable === false ||
        (f.stock !== undefined && Number(f.stock) <= 0)
      ) {
        alert('Menu sedang tidak tersedia.');
        return;
      }

      const cart = getCart();

      const found = cart.find(
        x => String(x.id) === String(f.id)
      );

      if (found) {
        found.qty++;
      } else {
        cart.push({
          ...f,
          qty: 1
        });
      }

      setCart(cart);

      btn.textContent = 'Ditambahkan';

      setTimeout(() => {
        btn.textContent = 'Tambah';
      }, 800);

    };

  });

  // Menampilkan ulasan
  document.querySelectorAll('[data-ulasan]').forEach(btn => {

    btn.onclick = () => {

      const f = findFood(btn.dataset.ulasan);

      if (!f) return;

      const reviews = Array.isArray(f.ulasan)
        ? f.ulasan
        : [];

      document.querySelector('#ulasanModal').innerHTML = `
        <div class="modal-backdrop">
          <div class="modal">

            <button class="modal-close">×</button>

            <span class="eyebrow">Ulasan Pelanggan</span>

            <h2>${escapeHtml(f.name)}</h2>

            <div class="modal-rating">
              ★ ${f.rating} · ${reviews.length} ulasan
            </div>

            ${reviews.map(r => `
              <div class="ulasan">
                <div class="ulasan-head">
                  <b>${escapeHtml(r[0])}</b>
                  <span>★★★★★</span>
                </div>
                <p>${escapeHtml(r[1])}</p>
              </div>
            `).join('')}

          </div>
        </div>
      `;

      document.querySelector('.modal-close').onclick = () => {
        document.querySelector('#ulasanModal').innerHTML = '';
      };

    };

  });

}


async function home(){

  document.title = 'Makanin — Restaurant & Food';

  document.querySelector('#app').innerHTML = `
    ${nav()}

    <main>

      <section class="hero">
        <div class="hero-copy">
          <span class="eyebrow">Makanan hangat, dibuat dengan rasa</span>
          <h1>Good food.<br><em>Good mood.</em></h1>
          <p>Menu favorit yang dibuat dari bahan segar, dengan rasa yang nyaman dan pelayanan yang ramah.</p>

          <div class="hero-actions">
            <a class="btn primary" href="menu.html">Lihat Menu</a>
            <a class="text-btn" href="#about">Cerita Kami</a>
          </div>

          <div class="hero-note">
            <span>★★★★★</span>
            <b>4.9/5</b>
            <small>dari 1.000+ pelanggan</small>
          </div>
        </div>

        <div class="hero-visual">
          <img src="${IMG.hero}" alt="Pilihan makanan Makanin">
          <div class="hero-card">
            <b>Signature Table</b>
            <strong>Good food. Good mood.</strong>
            <span>Menu pilihan Makanin · ★ 4.9</span>
          </div>
        </div>
      </section>

      <section class="trust">
        <div><b>01</b><span>Bahan segar<br><small>dipilih setiap pagi</small></span></div>
        <div><b>02</b><span>Dibuat setelah dipesan<br><small>hangat dan segar</small></span></div>
        <div><b>03</b><span>Pesan dengan mudah<br><small>checkout sederhana</small></span></div>
        <div><b>04</b><span>Pelayanan ramah<br><small>siap membantu</small></span></div>
      </section>

      <section class="section" id="explore">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Jelajahi</span>
            <h2>Lebih dari sekadar makanan</h2>
          </div>
        </div>

        <div class="explore-grid">
          <a class="explore-card large">
            <img src="${IMG.restaurant}" alt="Restoran Makanin">
            <div><span>Restoran</span><h3>Tempat untuk bersantai</h3></div>
          </a>

          <a class="explore-card">
            <img src="${IMG.ambience}" alt="Suasana restoran">
            <div><span>Atmosfer</span><h3>Hangat, sederhana & nyaman</h3></div>
          </a>

          <a class="explore-card">
            <img src="${IMG.pizzaMargherita}" alt="Pizza Makanin">
            <div><span>Dari dapur</span><h3>Dibuat dengan sepenuh hati</h3></div>
          </a>
        </div>
      </section>

      <section class="section light-section">
        <div class="section-heading">
          <div>
            <span class="eyebrow">Favorit hari ini</span>
            <h2>Pilihan untuk selera kamu</h2>
          </div>
          <a class="under-link" href="menu.html">Lihat semua menu</a>
        </div>

        <div class="food-grid" id="homeFavorites">
          <div class="no-data">Memuat menu...</div>
        </div>
      </section>

      <section class="story section" id="about">
        <div class="story-image">
          <img src="${IMG.restaurant}" alt="Makanin restaurant">
        </div>
        <div>
          <span class="eyebrow">Cerita kami</span>
          <h2>Makanan yang terasa familiar, dengan cara yang lebih spesial.</h2>
          <p>Makanin hadir dengan ide sederhana: membuat pengalaman makan yang nyaman, mudah, dan berkesan. Menu dibuat dari bahan pilihan dengan rasa yang akrab bagi pelanggan lokal.</p>
          <a class="btn outline" href="menu.html">Lihat Menu</a>
        </div>
      </section>

      <section class="section ulasan-section" id="ulasan">
        <div class="section-heading center">
          <div>
            <span class="eyebrow">Ulasan pelanggan</span>
            <h2>Kata mereka tentang Makanin</h2>
          </div>
        </div>

        <div class="ulasan-grid">
          ${[
            ['Alya Putri','Nasi Goreng Kampung','Nasinya gurih, porsinya pas, dan datang masih hangat.'],
            ['Raka Pratama','Pizza Margherita','Crust-nya tipis dan renyah. Cocok dimakan ramai-ramai.'],
            ['Nadia Rahma','Ayam Bakar Madu','Ayamnya lembut dan bumbu madunya enak.']
          ].map(x => `
            <article class="quote">
              <span>★★★★★</span>
              <p>“${x[2]}”</p>
              <b>${x[0]}</b>
              <small>${x[1]}</small>
            </article>
          `).join('')}
        </div>
      </section>

    </main>

    <div id="ulasanModal"></div>

    ${footer()}
  `;

  updateCartCount();

  // Ambil menu langsung dari Prisma
  try {

    const response = await fetch('/api/foods', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Gagal mengambil menu.');
    }

    // Samakan format data Prisma dengan foodCard
    customerFoodsCache = (
      Array.isArray(result.data) ? result.data : []
    ).map(f => ({

      ...f,

      category:
        typeof f.category === 'string'
          ? f.category
          : f.category?.name || 'Tanpa Kategori',

      img: f.imageUrl || f.img || IMG.restaurant,

      rating: Number(f.rating ?? 5),

      ulasan: Array.isArray(f.ulasan)
        ? f.ulasan
        : [],

      price: Number(f.price || 0),

      stock: Number(f.stock ?? 0),

      isAvailable: f.isAvailable !== false

    }));

    const favorites = customerFoodsCache.slice(0, 4);

    const root = document.querySelector('#homeFavorites');

    root.innerHTML = favorites.length
      ? favorites.map(foodCard).join('')
      : '<div class="no-data">Belum ada menu tersedia.</div>';

    bindFoodActions();

  } catch (error) {

    console.error('Gagal memuat menu beranda:', error);

    document.querySelector('#homeFavorites').innerHTML = `
      <div class="no-data">
        Gagal memuat menu dari database.
        ${escapeHtml(error.message)}
      </div>
    `;

  }

}

async function menuPage() {

  document.title = 'Menu Makanin';

  document.querySelector('#app').innerHTML = `
    ${nav()}

    <main class="inner-page">

      <section class="page-intro">
        <span class="eyebrow">Menu Makanin</span>
        <h1>Choose what feels good.</h1>
        <p>Pilihan makanan yang disiapkan segar setiap hari.</p>
      </section>

      <div class="filters" id="menuFilters"></div>

      <div class="menu-search">
        <input
          id="menuSearch"
          type="search"
          placeholder="Cari nama makanan..."
        >
      </div>

      <div class="food-grid menu-grid">
        <div class="no-data">Memuat menu...</div>
      </div>

    </main>

    <div id="ulasanModal"></div>

    ${footer()}
  `;

  let currentCategory = 'Semua';
  let currentSearch = '';

  const filterRoot = document.querySelector('#menuFilters');
  const grid = document.querySelector('.menu-grid');

  // Render menu
  const render = () => {

    const foodsNow = customerFoodsCache.filter(f => {

      const matchCategory =
        currentCategory === 'Semua' ||
        f.category === currentCategory;

      const matchSearch =
        f.name.toLowerCase().includes(
          currentSearch.toLowerCase()
        );

      return matchCategory && matchSearch;

    });

    grid.innerHTML = foodsNow.length
      ? foodsNow.map(foodCard).join('')
      : '<div class="no-data">Menu yang dicari tidak ditemukan.</div>';

    bindFoodActions();

    filterRoot.querySelectorAll('[data-filter]').forEach(btn => {

      btn.classList.toggle(
        'active',
        btn.dataset.filter === currentCategory
      );

    });

  };

  try {

    // Ambil data langsung dari Prisma melalui API
    const [foodResponse, categoryResponse] =
      await Promise.all([

        fetch('/api/foods', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store'
        }),

        fetch('/api/categories', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store'
        })

      ]);

    const foodResult = await foodResponse.json();

    const categoryResult = categoryResponse.ok
      ? await categoryResponse.json().catch(() => null)
      : null;

    if (!foodResponse.ok || !foodResult.success) {
      throw new Error(
        foodResult.message || 'Gagal mengambil menu dari database.'
      );
    }

    // Ubah format Prisma agar cocok dengan foodCard lama
    customerFoodsCache = (
      Array.isArray(foodResult.data)
        ? foodResult.data
        : []
    ).map(f => ({

      ...f,

      category:
        typeof f.category === 'string'
          ? f.category
          : f.category?.name || 'Tanpa Kategori',

      img: f.imageUrl || f.img || IMG.restaurant,

      rating: Number(f.rating ?? 5),

      ulasan: Array.isArray(f.ulasan)
        ? f.ulasan
        : [],

      price: Number(f.price || 0),

      stock: Number(f.stock ?? 0),

      isAvailable: f.isAvailable !== false

    }));

    // Ambil kategori dari database
    let categoryNames = Array.isArray(categoryResult?.data)
      ? categoryResult.data
          .map(c => c.name)
          .filter(Boolean)
      : [];

    // Jika kategori kosong, gunakan kategori dari menu
    if (!categoryNames.length) {
      categoryNames = [
        ...new Set(customerFoodsCache.map(f => f.category))
      ];
    }

    const filters = [
      'Semua',
      ...new Set(categoryNames)
    ];

    filterRoot.innerHTML = filters.map((name, i) => `
      <button
        type="button"
        class="${i === 0 ? 'active' : ''}"
        data-filter="${escapeHtml(name)}"
      >
        ${escapeHtml(name)}
      </button>
    `).join('');

    // Filter kategori
    filterRoot.querySelectorAll('[data-filter]').forEach(btn => {

      btn.onclick = () => {

        currentCategory = btn.dataset.filter;

        render();

      };

    });

    // Pencarian menu
    document.querySelector('#menuSearch').oninput = e => {

      currentSearch = e.target.value.trim();

      render();

    };

    // Tampilkan menu dari Prisma
    render();

  } catch (error) {

    console.error('Gagal memuat menu:', error);

    customerFoodsCache = [];

    grid.innerHTML = `
      <div class="no-data">
        Gagal memuat menu dari database.
        ${escapeHtml(error.message)}
      </div>
    `;

  }

  updateCartCount();

}


async function detailPage() {

  const id = new URLSearchParams(location.search).get('id');

  document.querySelector('#app').innerHTML = `
    ${nav()}

    <main class="detail-page">
      <div id="detailRoot">
        <div class="no-data">Memuat detail menu...</div>
      </div>
    </main>

    ${footer()}
  `;

  try {

    // 1. AMBIL DATA MENU DARI DATABASE
    const response = await fetch('/api/foods', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Gagal mengambil menu.');
    }

    customerFoodsCache = (
      Array.isArray(result.data) ? result.data : []
    ).map(f => ({

      ...f,

      category:
        typeof f.category === 'string'
          ? f.category
          : f.category?.name || 'Tanpa Kategori',

      img: f.imageUrl || f.img || IMG.restaurant,

      rating: Number(f.rating ?? 5),

      ulasan: Array.isArray(f.ulasan) ? f.ulasan : [],

      price: Number(f.price || 0),

      stock: Number(f.stock ?? 0),

      isAvailable: f.isAvailable !== false

    }));

    // 2. CARI MENU BERDASARKAN ID
    const f = customerFoodsCache.find(
      x => String(x.id) === String(id)
    );

    if (!f) {
      throw new Error('Menu tidak ditemukan.');
    }

    document.title = `${f.name} - Makanin`;

    // 3. AMBIL ULASAN DARI DATABASE
    let reviews = [];

    let averageRating = 0;
    let totalReviews = 0;
    let reviewError = false;

    try {

      const reviewResponse = await fetch(
        `/api/reviews?foodId=${encodeURIComponent(f.id)}`,
        {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store'
        }
      );

      const reviewResult = await reviewResponse.json();

      if (!reviewResponse.ok || !reviewResult.success) {
        throw new Error(
          reviewResult.message || 'Gagal mengambil ulasan.'
        );
      }

      reviews = Array.isArray(reviewResult.data)
        ? reviewResult.data
        : [];

      averageRating = Number(
        reviewResult.summary?.averageRating || 0
      );

      totalReviews = Number(
        reviewResult.summary?.totalReviews || 0
      );

    } catch (error) {

      console.error('Gagal mengambil ulasan:', error);
      reviewError = true;

    }

    // 4. CEK KETERSEDIAAN MENU
    const available =
      f.isAvailable && Number(f.stock) > 0;

    // 5. TAMPILKAN RATING RATA-RATA
    const ratingLabel = totalReviews > 0
      ? `\u2605 ${averageRating.toFixed(1)} · ${totalReviews} ulasan`
      : 'Belum ada rating · 0 ulasan';

    // 6. TAMPILKAN ULASAN PELANGGAN
    const reviewList = reviewError
      ? `
          <div class="no-data">
            Gagal memuat ulasan. Silakan muat ulang halaman.
          </div>
        `
      : reviews.length > 0
        ? reviews.map(r => {

            const rating = Math.max(
              0,
              Math.min(5, Math.round(Number(r.rating) || 0))
            );

            const stars =
              '\u2605'.repeat(rating) +
              '\u2606'.repeat(5 - rating);

            const date = r.createdAt
              ? new Date(r.createdAt)
              : null;

            const dateLabel =
              date && !Number.isNaN(date.getTime())
                ? date.toLocaleDateString('id-ID')
                : '';

            return `
              <article class="ulasan">

                <div class="ulasan-head">

                  <b>
                    ${escapeHtml(r.user?.name || 'Pelanggan')}
                  </b>

                  <span>${stars}</span>

                </div>

                <p>
                  ${escapeHtml(r.comment || 'Tidak ada komentar.')}
                </p>

                <small>
                  ${escapeHtml(dateLabel)}
                </small>

              </article>
            `;

          }).join('')
        : `
            <div class="no-data">
              Belum ada ulasan untuk menu ini.
            </div>
          `;

    // 7. TAMPILKAN DETAIL MENU
    document.querySelector('#detailRoot').innerHTML = `

      <section class="detail-layout">

        <div class="detail-image">
          <img
            src="${escapeHtml(f.img)}"
            alt="${escapeHtml(f.name)}"
          >
        </div>

        <div class="detail-content">

          <span class="eyebrow">
            ${escapeHtml(f.category)}
          </span>

          <h1>${escapeHtml(f.name)}</h1>

          <div class="detail-rating">
            ${ratingLabel}
          </div>

          <p class="detail-description">
            ${escapeHtml(
              f.description ||
              'Menu pilihan Makanin yang disiapkan segar.'
            )}
          </p>

          <div class="detail-price">
            ${rupiah(f.price)}
          </div>

          <button
            class="btn primary detail-add"
            data-add="${escapeHtml(f.id)}"
            ${available ? '' : 'disabled'}
          >
            ${available ? 'Tambah ke Keranjang' : 'Tidak Tersedia'}
          </button>

          <div class="detail-info">

            <div>
              <b>Stok</b>
              <span>${f.stock}</span>
            </div>

            <div>
              <b>Ketersediaan</b>
              <span>
                ${available ? 'Tersedia' : 'Tidak tersedia'}
              </span>
            </div>

          </div>

        </div>

      </section>

      <section class="detail-reviews" id="ulasan">

        <div class="section-heading">
          <div>
            <span class="eyebrow">Ulasan</span>
            <h2>Ulasan pelanggan</h2>
          </div>
        </div>

        <div class="review-list">
          ${reviewList}
        </div>

      </section>

    `;

    // 8. AKTIFKAN TOMBOL KERANJANG
    bindFoodActions();

    updateCartCount();

  } catch (error) {

    console.error('Detail menu error:', error);

    document.querySelector('#detailRoot').innerHTML = `
      <div class="no-data">
        ${escapeHtml(error.message)}
        <p><a href="menu.html">Kembali ke menu</a></p>
      </div>
    `;

  }

}

function registerPage(){
 document.querySelector('#app').innerHTML=`${nav()}<main class="auth-wrap"><div class="auth-panel"><div class="auth-copy"><span class="eyebrow">Selamat datang di Makanin</span><h1>Make your next meal a little easier.</h1><p>Buat akun customer untuk menyimpan data dan melihat riwayat pesanan.</p></div><div class="form-card"><div class="form-brand">Makanin</div><h2>Daftar Akun</h2><p class="form-muted">Lengkapi data kamu untuk mulai memesan.</p><form id="registerForm"><label>Nama lengkap<input id="name" required placeholder="Nama lengkap"></label><label>No. HP<input id="phone" required placeholder="08xxxxxxxxxx"></label><label>Alamat<textarea id="address" required rows="3" placeholder="Alamat lengkap"></textarea></label><label>Email<input id="email" type="email" required placeholder="nama@email.com"></label><label>Kata sandi<input id="password" type="password" minlength="8" required placeholder="Minimal 8 karakter"></label><label>Konfirmasi kata sandi<input id="passwordConfirm" type="password" minlength="8" required placeholder="Ulangi kata sandi"></label><button class="btn primary full" type="submit">Daftar Akun</button></form><p class="switch">Sudah punya akun? <a href="login.html">Masuk</a></p><div id="formMsg"></div></div></div></main>${footer()}`

 document.querySelector('#registerForm').onsubmit=async e=>{
  e.preventDefault()

  const name=document.querySelector('#name').value.trim()
  const phone=document.querySelector('#phone').value.trim()
  const address=document.querySelector('#address').value.trim()
  const email=document.querySelector('#email').value.trim().toLowerCase()
  const password=document.querySelector('#password').value
  const passwordConfirm=document.querySelector('#passwordConfirm').value

  const msg=document.querySelector('#formMsg')
  const button=document.querySelector('#registerForm button')

  if(!name){
   msg.innerHTML='<div class="message error">Nama lengkap wajib diisi.</div>'
   return
  }

  if(!/^[0-9]{10,13}$/.test(phone)){
   msg.innerHTML='<div class="message error">Nomor HP harus 10–13 digit.</div>'
   return
  }

  if(!address){
   msg.innerHTML='<div class="message error">Alamat wajib diisi.</div>'
   return
  }

  if(!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(email)){
   msg.innerHTML='<div class="message error">Format email tidak valid.</div>'
   return
  }

  if(password.length<8){
   msg.innerHTML='<div class="message error">Kata sandi minimal 8 karakter.</div>'
   return
  }

  if(password!==passwordConfirm){
   msg.innerHTML='<div class="message error">Konfirmasi kata sandi tidak cocok.</div>'
   return
  }

  button.disabled=true

  try{
   const response=await fetch('/api/auth/register',{
    method:'POST',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({
     name,
     email,
     password,
     phone,
     address
    })
   })

   const result=await response.json()

   if(!response.ok || !result.success){
    throw new Error(result.message || 'Registrasi gagal.')
   }

   localStorage.setItem('makanin_last_register_email',email)

   msg.innerHTML='<div class="message success">Registrasi berhasil. Silakan login.</div>'

   setTimeout(()=>{
    location.href='login.html'
   },1000)

  }catch(error){
   msg.innerHTML=`<div class="message error">${escapeHtml(error.message)}</div>`
  }finally{
   button.disabled=false
  }
 }
}


function loginPage(){
 const rememberedEmail=escapeHtml(localStorage.getItem('makanin_last_register_email')||'')

 document.querySelector('#app').innerHTML=`${nav()}<main class="auth-wrap"><div class="auth-panel single"><div class="form-card"><div class="form-brand">Makanin</div><h2>Selamat datang kembali</h2><p class="form-muted">Masuk untuk melihat pesanan dan melanjutkan pemesanan.</p><form id="loginForm"><label>Email<input id="loginEmail" type="email" value="${rememberedEmail}" required placeholder="nama@email.com"></label><label>Kata sandi<input id="loginPassword" type="password" minlength="8" required placeholder="Minimal 8 karakter"></label><button class="btn primary full" type="submit">Masuk</button></form><p class="switch"><a href="forgot-password.html">Lupa kata sandi?</a></p><div id="formMsg"></div><p class="switch">Belum punya akun? <a href="register.html">Daftar sekarang</a></p></div></div></main>${footer()}`

 document.querySelector('#loginForm').onsubmit=async e=>{
  e.preventDefault()

  const email=document.querySelector('#loginEmail').value.trim().toLowerCase()
  const password=document.querySelector('#loginPassword').value

  const msg=document.querySelector('#formMsg')
  const button=document.querySelector('#loginForm button')

  button.disabled=true

  try{
   const response=await fetch('/api/auth/login',{
    method:'POST',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({
     email,
     password
    })
   })

   const result=await response.json()

   if(!response.ok || !result.success){
    throw new Error(result.message || 'Email atau kata sandi salah.')
   }

   localStorage.removeItem('makanin_last_register_email')

   msg.innerHTML='<div class="message success">Login berhasil. Selamat datang di Makanin!</div>'

   setTimeout(()=>{
    if(result.data?.role === 'ADMIN'){
     location.href='admin.html#dashboard'
    }else{
     location.href='menu.html'
    }
   },800)

  }catch(error){
   msg.innerHTML=`<div class="message error">${escapeHtml(error.message)}</div>`
  }finally{
   button.disabled=false
  }
 }
}


function forgotPasswordPage(){

 document.querySelector('#app').innerHTML=`
 ${nav()}
 <main class="auth-wrap">
  <div class="auth-panel single">
   <div class="form-card">
    <div class="form-brand">Makanin</div>

    <h2>Lupa kata sandi?</h2>

    <p class="form-muted">
     Masukkan email akun kamu untuk menerima
     link pengaturan ulang password.
    </p>

    <form id="forgotPasswordForm">

     <label>
      Email
      <input
       id="forgotPasswordEmail"
       type="email"
       maxlength="254"
       autocomplete="email"
       required
       placeholder="nama@email.com"
      >
     </label>

     <button class="btn primary full" type="submit">
      Kirim Link Reset
     </button>

    </form>

    <div id="formMsg" aria-live="polite"></div>

    <p class="switch">
     <a href="login.html">Kembali ke Login</a>
    </p>

   </div>
  </div>
 </main>
 ${footer()}
 `

 const form=document.querySelector('#forgotPasswordForm')
 const msg=document.querySelector('#formMsg')
 const button=form.querySelector('button')

 form.onsubmit=async e=>{

  e.preventDefault()

  const email=document
   .querySelector('#forgotPasswordEmail')
   .value.trim().toLowerCase()

  const originalText=button.textContent

  button.disabled=true
  button.textContent='Mengirim...'
  msg.innerHTML=''

  try{

   const response=await fetch('/api/auth/forgot-password',{
    method:'POST',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({email})
   })

   const result=await response.json()

   if(!response.ok || !result.success){
    throw new Error(
     result.message || 'Gagal mengirim permintaan reset password.'
    )
   }

   msg.innerHTML=`
    <div class="message success">
     ${escapeHtml(result.message)}
    </div>
   `

  }catch(error){

   msg.innerHTML=`
    <div class="message error">
     ${escapeHtml(error.message)}
    </div>
   `

  }finally{

   button.disabled=false
   button.textContent=originalText

  }

 }

}

function resetPasswordPage(){

 const token=new URLSearchParams(location.search).get('token') || ''

 const app=document.querySelector('#app')

 // Periksa format token
 if(!/^[a-f0-9]{64}$/.test(token)){

  app.innerHTML=`
   ${nav()}
   <main class="auth-wrap">
    <div class="auth-panel single">
     <div class="form-card">

      <div class="form-brand">Makanin</div>

      <h2>Link tidak valid</h2>

      <p class="form-muted">
       Link reset password tidak valid.
       Silakan minta link reset password yang baru.
      </p>

      <p class="switch">
       <a href="forgot-password.html">
        Minta Link Baru
       </a>
      </p>

     </div>
    </div>
   </main>
   ${footer()}
  `

  return

 }

 app.innerHTML=`
 ${nav()}
 <main class="auth-wrap">
  <div class="auth-panel single">
   <div class="form-card">

    <div class="form-brand">Makanin</div>

    <h2>Buat Password Baru</h2>

    <p class="form-muted">
     Masukkan password baru untuk akun Makanin kamu.
    </p>

    <form id="resetPasswordForm">

     <label>
      Password Baru
      <input
       id="newPassword"
       type="password"
       minlength="8"
       autocomplete="new-password"
       required
       placeholder="Minimal 8 karakter"
      >
     </label>

     <label>
      Konfirmasi Password
      <input
       id="confirmPassword"
       type="password"
       minlength="8"
       autocomplete="new-password"
       required
       placeholder="Ulangi password baru"
      >
     </label>

     <button class="btn primary full" type="submit">
      Simpan Password Baru
     </button>

    </form>

    <div id="formMsg" aria-live="polite"></div>

    <p class="switch">
     <a href="login.html">Kembali ke Login</a>
    </p>

   </div>
  </div>
 </main>
 ${footer()}
 `

 const form=document.querySelector('#resetPasswordForm')
 const msg=document.querySelector('#formMsg')
 const button=form.querySelector('button')

 form.onsubmit=async e=>{

  e.preventDefault()

  const password=document
   .querySelector('#newPassword')
   .value

  const confirmPassword=document
   .querySelector('#confirmPassword')
   .value

  if(password!==confirmPassword){

   msg.innerHTML=`
    <div class="message error">
     Konfirmasi password tidak cocok.
    </div>
   `

   return

  }

  const originalText=button.textContent

  button.disabled=true
  button.textContent='Menyimpan...'
  msg.innerHTML=''

  try{

   const response=await fetch('/api/auth/reset-password',{
    method:'POST',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({
     token,
     password,
     confirmPassword
    })
   })

   const result=await response.json()

   if(!response.ok || !result.success){
    throw new Error(
     result.message || 'Gagal mengubah password.'
    )
   }

   form.style.display='none'

   msg.innerHTML=`
    <div class="message success">
     ${escapeHtml(result.message)}
    </div>

    <p class="switch">
     <a href="login.html">Masuk ke Makanin</a>
    </p>
   `

  }catch(error){

   msg.innerHTML=`
    <div class="message error">
     ${escapeHtml(error.message)}
    </div>

    <p class="switch">
     <a href="forgot-password.html">
      Minta Link Reset Baru
     </a>
    </p>
   `

  }finally{

   button.disabled=false
   button.textContent=originalText

  }

 }

}


function adminMasukPage(){

 document.querySelector('#app').innerHTML=`
 <main class="admin-login">
  <div class="admin-login-card">

   <div class="form-brand">
    Makanin <small>ADMIN</small>
   </div>

   <h1>Dashboard Restoran</h1>

   <p>
    Masuk menggunakan akun administrator untuk mengelola
    pesanan, pelanggan, menu, pembayaran, dan status pesanan.
   </p>

   <form id="adminForm">

    <label>
     Email Admin
     <input
      id="adminEmail"
      type="email"
      required
      value="admin@makanin.id"
      placeholder="admin@makanin.id"
     >
    </label>

    <label>
     Kata sandi
     <input
      id="adminPass"
      type="password"
      minlength="8"
      required
      placeholder="Masukkan kata sandi"
     >
    </label>

    <button class="btn primary full" type="submit">
     Masuk ke Dashboard
    </button>

   </form>

   <div class="demo" id="adminLoginMsg">
    Gunakan akun ADMIN yang terdaftar di database.
   </div>

   <a class="back-link" href="index.html">
    Kembali ke Makanin
   </a>

  </div>
 </main>
 `

 document.querySelector('#adminForm').onsubmit=async e=>{

  e.preventDefault()

  const email=document.querySelector('#adminEmail').value.trim().toLowerCase()
  const password=document.querySelector('#adminPass').value

  const msg=document.querySelector('#adminLoginMsg')
  const button=document.querySelector('#adminForm button')

  button.disabled=true
  msg.textContent='Memeriksa akun administrator...'

  try{

   const response=await fetch('/api/auth/login',{
    method:'POST',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({
     email,
     password
    })
   })

   const result=await response.json()

   if(!response.ok || !result.success){
    throw new Error(result.message || 'Login gagal.')
   }

   // Periksa role pengguna dari database
   if(result.data.role!=='ADMIN'){

    await fetch('/api/auth/logout',{
     method:'POST',
     credentials:'same-origin'
    })

    throw new Error('Akun ini bukan administrator.')
   }

   // Login ADMIN berhasil
   location.href='admin.html#dashboard'

  }catch(error){

   msg.innerHTML=`
    <span style="color:#b44">
     ${escapeHtml(error.message)}
    </span>
   `

  }finally{

   button.disabled=false

  }
 }
}

function profilePage(){
 const u=currentUser()

 if(!u){
  location.href='login.html'
  return
 }



 const initials=(u.name||'P').trim().charAt(0).toUpperCase()

 document.querySelector('#app').innerHTML=`${nav()}<main class="profile-page">
  <section class="profile-hero">
   <div>
    <span class="eyebrow">Akun Makanin</span>
    <h1>Profil pengguna</h1>
    <p>Kelola data akun dan lihat ringkasan aktivitas pesanan kamu.</p>
   </div>
   <div class="profile-avatar-large">${escapeHtml(initials)}</div>
  </section>

  <section class="profile-grid">
   <article class="profile-card">
    <div class="profile-card-head">
     <div>
      <span class="eyebrow">Informasi pribadi</span>
      <h2>Data akun</h2>
     </div>
     <span class="profile-badge">Customer</span>
    </div>

    <form id="profileForm">
     <label>
      Nama lengkap
      <input id="profileName" value="${escapeHtml(u.name)}" required>
     </label>

     <label>
      No. HP
      <input id="profilePhone" value="${escapeHtml(u.phone||'')}" required>
     </label>

     <label>
      Email
      <input value="${escapeHtml(u.email)}" disabled>
     </label>

     <label>
      Alamat
      <textarea id="profileAddress" rows="4" required>${escapeHtml(u.address||'')}</textarea>
     </label>

     <button class="btn primary" type="submit">
      Simpan perubahan
     </button>
    </form>

    <div id="profileMsg"></div>
   </article>

   <aside class="profile-card profile-summary">
    <span class="eyebrow">Aktivitas</span>
    <h2>Ringkasan akun</h2>

    <div class="profile-stat">
     <span>Total pesanan</span>
     <b id="profileOrderCount">—</b>
    </div>

    <a class="profile-action" href="orders.html">
     Lihat pesanan saya <span>→</span>
    </a>

    <button class="profile-action danger" id="logoutUser">
     Keluar dari akun <span>↗</span>
    </button>
   </aside>
  </section>
 </main>${footer()}`;

 // AMBIL JUMLAH PESANAN DARI DATABASE PRISMA
 (async () => {
  const countElement = document.querySelector('#profileOrderCount');

  try {
   const response = await fetch('/api/orders', {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store'
   });

   const result = await response.json();

   if (response.status === 401) {
    location.href = 'login.html';
    return;
   }

   if (!response.ok || !result.success) {
    throw new Error(result.message || 'Gagal mengambil pesanan.');
   }

   const orders = Array.isArray(result.data)
    ? result.data
    : [];

   if (countElement) {
    countElement.textContent = orders.length;
   }

  } catch (error) {
   console.error('Gagal memuat jumlah pesanan:', error);

   if (countElement) {
    countElement.textContent = '-';
   }
  }
 })();
 // Proses update profil
 document.querySelector('#profileForm').onsubmit=async e=>{
  e.preventDefault()

  const name=document.querySelector('#profileName').value.trim()
  const phone=document.querySelector('#profilePhone').value.trim()
  const address=document.querySelector('#profileAddress').value.trim()

  const msg=document.querySelector('#profileMsg')
  const button=document.querySelector('#profileForm button')

  if(!name || !phone || !address){
   msg.innerHTML='<div class="message error">Semua data wajib diisi.</div>'
   return
  }

  if(!/^[0-9]{10,13}$/.test(phone)){
   msg.innerHTML='<div class="message error">Nomor HP harus 10–13 digit.</div>'
   return
  }

  button.disabled=true

  try{
   const response=await fetch('/api/auth/profile',{
    method:'PUT',
    headers:{
     'Content-Type':'application/json'
    },
    credentials:'same-origin',
    body:JSON.stringify({
     name,
     phone,
     address
    })
   })

   const result=await response.json()

   if(response.status===401){
    location.href='login.html'
    return
   }

   if(!response.ok || !result.success){
    throw new Error(result.message || 'Gagal memperbarui profil.')
   }

   // Perbarui session user di frontend
   sessionUser=result.data

   msg.innerHTML='<div class="message success">Profil berhasil diperbarui dan disimpan ke database.</div>'

   // Refresh agar nama terbaru tampil di navigasi
   setTimeout(()=>{
    location.reload()
   },1000)

  }catch(error){
   msg.innerHTML=`<div class="message error">${escapeHtml(error.message)}</div>`
  }finally{
   button.disabled=false
  }
 }

 document.querySelector('#logoutUser').onclick=logoutUser
}

function cartPage(){
 document.querySelector('#app').innerHTML=`${nav()}<main class="inner-page"><div class="page-intro compact"><span class="eyebrow">Keranjang kamu</span><h1>Pesanan kamu</h1><p>Periksa menu sebelum melanjutkan pembayaran.</p></div><div id="cartRoot"></div></main>${footer()}`
 const render=()=>{
  const c=getCart(),sub=c.reduce((s,x)=>s+x.price*x.qty,0),del=sub>=150000||!c.length?0:15000
  document.querySelector('#cartRoot').innerHTML=!c.length?`<div class="empty-state"><h2>Keranjang masih kosong</h2><p>Pilih menu yang kamu suka untuk mulai memesan.</p>${c.length?`<a class="btn primary full" href="checkout.html">Lanjut ke pembayaran</a>`:''}</div>`:`<div class="cart-layout"><section class="cart-list">${c.map(x=>`<div class="cart-row"><img src="${x.img}" alt="${x.name}"><div class="cart-info"><h3>${x.name}</h3><span>${x.category}</span><b>${rupiah(x.price)}</b></div><div class="quantity"><button data-minus="${x.id}">−</button><b>${x.qty}</b><button data-plus="${x.id}">+</button></div><button class="remove" data-remove="${x.id}">Hapus</button></div>`).join('')}</section><aside class="summary"><h3>Ringkasan pesanan</h3><div><span>Subtotal</span><b>${rupiah(sub)}</b></div><div><span>Ongkir</span><b>${del?rupiah(del):'Gratis'}</b></div><hr><div class="total"><span>Total</span><b>${rupiah(sub+del)}</b></div><a class="btn primary full" href="checkout.html">Lanjut ke pembayaran</a></aside></div>`
  document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>change(b.dataset.plus,1))
  document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>change(b.dataset.minus,-1))
  document.querySelectorAll('[data-remove]').forEach(b=>{
 b.onclick=()=>{
  const itemId=Number(b.dataset.remove)

  const updated=getCart().filter(
   x=>x.id!==itemId
  )

  setCart(updated)
  render()
 }
})
 }
 const change=(id,d)=>{
 let c=getCart()

 const x=c.find(
  a=>a.id===Number(id)
 )

 if(!x)return

 x.qty+=d

 if(x.qty<=0){
  c=c.filter(
   a=>a.id!==Number(id)
  )
 }

 setCart(c)
 render()
}
 render();updateCartCount()
}


function checkoutPage(){
  const u = currentUser();

  // CEK LOGIN CUSTOMER
  if (!u) {
    window.location.href = 'login.html';
    return;
  }

  let appliedVoucherCode = '';
  let appliedDiscountAmount = 0;

  // DATA CATATAN PESANAN
  let addressDraft = {
  street: '',
  rtRw: '',
  village: '',
  district: '',
  city: '',
  province: '',
  postalCode: '',
  landmark: ''
};
  let tableNumberDraft = '';
  let notesForKitchenDraft = '';
  let notesForCourierDraft = '';

 document.querySelector('#app').innerHTML = `
 ${nav()}
 <main class="inner-page">
  <div class="page-intro compact">
   <span class="eyebrow">Pembayaran</span>
   <h1>Lengkapi pesanan kamu.</h1>
   <p>Pilih apakah kamu makan di tempat atau memesan untuk diantar.</p>
  </div>
  <div id="checkoutRoot"></div>
 </main>
 ${footer()}`;

 const render = () => {
  const c = getCart();
  const sub = c.reduce((s,x) => s + x.price * x.qty, 0);

  document.querySelector('#checkoutRoot').innerHTML =
   !u
   ? `<div class="empty-state">
       <h2>Silakan masuk terlebih dahulu</h2>
       <a class="btn primary" href="login.html">Masuk</a>
      </div>`
   : !c.length
   ? `<div class="empty-state">
       <h2>Keranjang masih kosong</h2>
       <a class="btn primary" href="menu.html">Lihat Menu</a>
      </div>`
   : `<div class="checkout-layout">

      <section class="checkout-card">
       <h2>Jenis pesanan</h2>

       <form id="checkoutForm">

        <label class="payment">
         <input type="radio" name="orderType" value="Dine In" checked>
         <span><b>Makan di tempat</b>
         <small>Pembayaran COD.</small></span>
        </label>

        <label class="payment">
         <input type="radio" name="orderType" value="Online">
         <span><b>Pemesanan online</b>
         <small>Pesanan diantar ke alamat kamu.</small></span>
        </label>

        <div id="dynamicCheckout"></div>
       </form>

       <div id="checkoutMsg"></div>
      </section>

      <aside class="summary">
       <h3>Ringkasan pesanan</h3>

       ${c.map(x => `
        <div class="sum-item">
         <span>${escapeHtml(x.name)} × ${x.qty}</span>
         <b>${rupiah(x.price * x.qty)}</b>
        </div>
       `).join('')}

       <hr>

       <div>
        <span>Subtotal</span>
        <b>${rupiah(sub)}</b>
       </div>

       <div>
        <span>Ongkir</span>
        <b id="deliveryCost">Gratis</b>
       </div>

       <div id="discountRow" class="voucher-discount-row" hidden>
        <span>Diskon Voucher</span>
        <b id="discountValue">-Rp0</b>
       </div>
      <div class="checkout-voucher">

        <div class="checkout-voucher-head">
          <div>
            <h4>Voucher Saya</h4>
            <p>Pilih promo untuk pesanan kamu</p>
          </div>

          <span id="voucherCount">Memuat...</span>
        </div>

        <div
          id="voucherList"
          class="checkout-voucher-list"
        >
          <div class="checkout-voucher-loading">
            Memuat voucher...
          </div>
        </div>

        <p
          id="voucherMsg"
          class="checkout-voucher-message"
          aria-live="polite"
        ></p>

      </div>

       <hr>

       <div class="total">
        <span>Total pembayaran</span>
        <b id="checkoutTotal">${rupiah(sub)}</b>
       </div>
      </aside>

     </div>`;

  const form = document.querySelector('#checkoutForm');
  if (!form) return;

  // UPDATE RINGKASAN HARGA
  const updateSummary = () => {
   const currentCart = getCart();

   const subtotal = currentCart.reduce(
    (s,x) => s + x.price * x.qty, 0
   );

   const type = document.querySelector(
    'input[name="orderType"]:checked'
   )?.value;

   const delivery = type === 'Online';

   const fee = delivery && subtotal < 150000
    ? 15000
    : 0;

   document.querySelector('#deliveryCost').textContent =
    fee ? rupiah(fee) : 'Gratis';

   const discountRow = document.querySelector('#discountRow');

   discountRow.hidden = !appliedDiscountAmount;

   document.querySelector('#discountValue').textContent =
    '-' + rupiah(appliedDiscountAmount);

   document.querySelector('#checkoutTotal').textContent =
    rupiah(subtotal + fee - appliedDiscountAmount);
  };

  // FORM DATA PESANAN
  const renderType = () => {
   const type = document.querySelector(
    'input[name="orderType"]:checked'
   ).value;

   const delivery = type === 'Online';

   const name =
    document.querySelector('#coNama')?.value || u.name || '';

   const phone =
    document.querySelector('#coPhone')?.value || u.phone || '';

   // Pertahankan data ketika jenis pesanan diganti
addressDraft = {
  street: document.querySelector('#coStreet')?.value ?? addressDraft.street,
  rtRw: document.querySelector('#coRtRw')?.value ?? addressDraft.rtRw,
  village: document.querySelector('#coVillage')?.value ?? addressDraft.village,
  district: document.querySelector('#coDistrict')?.value ?? addressDraft.district,
  city: document.querySelector('#coCity')?.value ?? addressDraft.city,
  province: document.querySelector('#coProvince')?.value ?? addressDraft.province,
  postalCode: document.querySelector('#coPostalCode')?.value ?? addressDraft.postalCode,
  landmark: document.querySelector('#coLandmark')?.value ?? addressDraft.landmark
};

tableNumberDraft =
    document.querySelector('#tableNumber')?.value ?? tableNumberDraft;

notesForKitchenDraft =
    document.querySelector('#coNotesKitchen')?.value ?? notesForKitchenDraft;

notesForCourierDraft =
    document.querySelector('#coNotesCourier')?.value ?? notesForCourierDraft;

   document.querySelector('#dynamicCheckout').innerHTML = `
    <h2>${delivery ? 'Data pengantaran' : 'Data pelanggan'}</h2>

    <label>Nama
     <input id="coNama" value="${escapeHtml(name)}" required>
    </label>

    <label>No. HP
     <input id="coPhone" value="${escapeHtml(phone)}" required>
    </label>

    ${delivery ? `
      <h2>Alamat pengantaran</h2>

      <label>Nama jalan dan nomor rumah
        <input id="coStreet"
          value="${escapeHtml(addressDraft.street)}"
          maxlength="150"
          required
          placeholder="Contoh: Jl. Merdeka No. 12">
      </label>

      <label>RT/RW (Opsional)
        <input id="coRtRw"
          value="${escapeHtml(addressDraft.rtRw)}"
          maxlength="20"
          placeholder="Contoh: 02/04">
      </label>

      <label>Kelurahan/Desa
        <input id="coVillage"
          value="${escapeHtml(addressDraft.village)}"
          required>
      </label>

      <label>Kecamatan
        <input id="coDistrict"
          value="${escapeHtml(addressDraft.district)}"
          required>
      </label>

      <label>Kota/Kabupaten
        <input id="coCity"
          value="${escapeHtml(addressDraft.city)}"
          required>
      </label>

      <label>Provinsi
        <input id="coProvince"
          value="${escapeHtml(addressDraft.province)}"
          required>
      </label>

      <label>Kode Pos
        <input id="coPostalCode"
          type="text"
          inputmode="numeric"
          pattern="[0-9]{5}"
          maxlength="5"
          value="${escapeHtml(addressDraft.postalCode)}"
          required
          placeholder="Contoh: 23116">
      </label>

      <label>Patokan lokasi (Opsional)
        <textarea id="coLandmark"
          rows="2"
          maxlength="150"
          placeholder="Contoh: Dekat minimarket">${escapeHtml(addressDraft.landmark)}</textarea>
      </label>

    ` : `
      <label>No. meja
        <input id="tableNumber"
          value="${escapeHtml(tableNumberDraft)}"
          required
          placeholder="Contoh: A12">
      </label>
    `}
    <h2>Catatan pesanan</h2>

    <label>
      Catatan untuk dapur (Opsional)
      <textarea
        id="coNotesKitchen"
        rows="2"
        placeholder="Contoh: tidak pedas, tanpa bawang"
      >${escapeHtml(notesForKitchenDraft)}</textarea>
    </label>

    ${delivery ? `
      <label>
        Catatan untuk kurir (Opsional)
        <textarea
          id="coNotesCourier"
          rows="2"
          placeholder="Contoh: titip di satpam"
        >${escapeHtml(notesForCourierDraft)}</textarea>
      </label>
    ` : ''}

    <h2>Metode pembayaran</h2>

    ${delivery ? `
     <label class="payment">
      <input type="radio" name="pay" value="Transfer Bank" checked>
      <span><b>Transfer Bank</b>
      <small>BCA 1234567890 · a.n. Makanin</small></span>
     </label>

     <label class="payment">
      <input type="radio" name="pay" value="GoPay">
      <span><b>GoPay</b>
      <small>Nomor GoPay: 0812 3456 7890</small></span>
     </label>

     <label class="payment">
        <input type="radio" name="pay" value="Midtrans">
        <span>
          <b>Midtrans</b>
          <small>Bayar melalui halaman pembayaran Midtrans.</small>
        </span>
      </label>

     <label class="payment-confirm">
      <input id="paidConfirm" type="checkbox" required>
      <span>Saya sudah menyelesaikan pembayaran.</span>
     </label>
    ` : `
     <label class="payment">
      <input type="radio" name="pay" value="COD" checked>
      <span><b>COD / Bayar di tempat</b>
      <small>Pembayaran dilakukan di restoran.</small></span>
     </label>
    `}

    <button class="btn primary full" type="submit">
     Konfirmasi & Buat Pesanan
    </button>
   `;

   updateSummary();
  };

  form.addEventListener('change', e => {
   if (e.target.name === 'orderType') {
    renderType();
   }
  });

  renderType();

  // ATUR KONFIRMASI PEMBAYARAN
const updatePaymentConfirmation = () => {
  const confirmation = form.querySelector('.payment-confirm');
  const checkbox = form.querySelector('#paidConfirm');

  if (!confirmation || !checkbox) return;

  const selectedPayment =
    form.querySelector('input[name="pay"]:checked')?.value;

  const isMidtrans = selectedPayment === 'Midtrans';

  confirmation.style.display = isMidtrans ? 'none' : '';
  checkbox.required = !isMidtrans;

  if (isMidtrans) {
    checkbox.checked = false;
  }
};

form.addEventListener('change', e => {
  if (e.target.name === 'pay') {
    updatePaymentConfirmation();
  }
});

updatePaymentConfirmation();

  // =====================================
  // PILIH VOUCHER CUSTOMER
  // =====================================

  const voucherList = document.querySelector('#voucherList');
  const voucherCount = document.querySelector('#voucherCount');
  const voucherMsg = document.querySelector('#voucherMsg');

  let availableVouchers = [];

  // RENDER DAFTAR VOUCHER
  const renderVoucherList = () => {

    if (!availableVouchers.length) {
      voucherList.innerHTML = `
        <div class="checkout-voucher-empty">
          Belum ada voucher aktif saat ini.
        </div>
      `;
      return;
    }

    voucherList.innerHTML = availableVouchers.map(v => {

      const selected = appliedVoucherCode === v.code;
      const eligible = v.eligible;

      const discountLabel =
        v.discountType === 'PERCENTAGE'
          ? `Diskon ${v.discountValue}%`
          : `Potongan ${rupiah(v.discountValue)}`;

      const minimumLabel =
        v.minimumPurchase > 0
          ? `Min. belanja ${rupiah(v.minimumPurchase)}`
          : 'Tanpa minimum pembelian';

      const maximumLabel =
        v.maximumDiscount !== null
          ? `Maks. diskon ${rupiah(v.maximumDiscount)}`
          : '';

      const expiryLabel = new Date(
        v.expiresAt
      ).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      return `
        <article class="
          checkout-voucher-card
          ${selected ? 'is-selected' : ''}
          ${!eligible ? 'is-disabled' : ''}
        ">

          <div class="checkout-voucher-icon">
            %
          </div>

          <div class="checkout-voucher-info">

            <strong>${escapeHtml(discountLabel)}</strong>

            <span>
              ${escapeHtml(v.description || 'Promo spesial Makanin')}
            </span>

            <small>${escapeHtml(minimumLabel)}</small>

            ${maximumLabel ? `
              <small>${escapeHtml(maximumLabel)}</small>
            ` : ''}

            <small>Berlaku sampai ${expiryLabel}</small>

            ${!eligible ? `
              <small class="voucher-warning">
                Belanja lagi ${rupiah(v.remainingPurchase)}
                untuk menggunakan voucher.
              </small>
            ` : ''}

            ${selected ? `
              <small class="voucher-selected-label">
                Voucher berhasil dipilih
              </small>
            ` : ''}

          </div>

          <button
            type="button"
            class="checkout-voucher-btn ${selected ? 'selected' : ''}"
            data-voucher-code="${escapeHtml(v.code)}"
            ${!eligible && !selected ? 'disabled' : ''}
          >
            ${selected
              ? 'Batalkan'
              : eligible
                ? 'Pakai'
                : 'Belum memenuhi'}
          </button>

        </article>
      `;

    }).join('');
  };

  // AMBIL VOUCHER DARI DATABASE
  const loadVouchers = async () => {

    try {

      const subtotal = getCart().reduce(
        (s, x) => s + x.price * x.qty,
        0
      );

      const response = await fetch(
      `/api/admin/vouchers/validate?subtotal=${encodeURIComponent(subtotal)}`,
      {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store'
      }
    );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Gagal mengambil voucher.'
        );
      }

      availableVouchers = Array.isArray(result.data)
        ? result.data
        : [];

      voucherCount.textContent =
        `${availableVouchers.length} voucher`;

      renderVoucherList();

    } catch (error) {

      voucherCount.textContent = '';

      voucherList.innerHTML = `
        <div class="checkout-voucher-empty">
          ${escapeHtml(error.message)}
        </div>
      `;
    }
  };

  // EVENT PILIH / BATALKAN VOUCHER
  voucherList.addEventListener('click', event => {

    const button = event.target.closest(
      '[data-voucher-code]'
    );

    if (!button) return;

    const code = button.dataset.voucherCode;

    const voucher = availableVouchers.find(
      v => v.code === code
    );

    if (!voucher) return;

    if (appliedVoucherCode === code) {

      appliedVoucherCode = '';
      appliedDiscountAmount = 0;

      voucherMsg.textContent =
        'Voucher berhasil dilepas.';

    } else {

      if (!voucher.eligible) return;

      appliedVoucherCode = voucher.code;
      appliedDiscountAmount = Number(
        voucher.discountAmount
      );

      voucherMsg.textContent =
        `Voucher ${voucher.code} berhasil dipilih. Hemat ${rupiah(appliedDiscountAmount)}.`;
    }

    updateSummary();
    renderVoucherList();
  });

  // TAMPILKAN VOUCHER SAAT CHECKOUT DIBUKA
  loadVouchers();

  // =====================================
  // SIMPAN PESANAN
  // =====================================

  form.onsubmit = async e => {
   e.preventDefault();

   const type = document.querySelector(
    'input[name="orderType"]:checked'
   ).value;

   const payment = document.querySelector(
    'input[name="pay"]:checked'
   ).value;

   const name = document.querySelector('#coNama').value.trim();
   const phone = document.querySelector('#coPhone').value.trim();

   const online = type === 'Online';

   const addressDetails = online ? {
  street: document.querySelector('#coStreet').value.trim(),
  rtRw: document.querySelector('#coRtRw').value.trim(),
  village: document.querySelector('#coVillage').value.trim(),
  district: document.querySelector('#coDistrict').value.trim(),
  city: document.querySelector('#coCity').value.trim(),
  province: document.querySelector('#coProvince').value.trim(),
  postalCode: document.querySelector('#coPostalCode').value.trim(),
  landmark: document.querySelector('#coLandmark').value.trim()
} : null;

   const table = online
    ? ''
    : document.querySelector('#tableNumber').value.trim();

   const msg = document.querySelector('#checkoutMsg');
   const button = form.querySelector('button[type="submit"]');

  if (!name || !phone || (!online && !table)) {
  msg.innerHTML =
    '<div class="message error">Lengkapi data pesanan terlebih dahulu.</div>';
  return;
}

if (online && (
  !addressDetails.street ||
  !addressDetails.village ||
  !addressDetails.district ||
  !addressDetails.city ||
  !addressDetails.province ||
  !addressDetails.postalCode
)) {
  msg.innerHTML =
    '<div class="message error">Lengkapi seluruh komponen alamat pengantaran.</div>';
  return;
}

if (online && !/^[0-9]{5}$/.test(addressDetails.postalCode)) {
  msg.innerHTML =
    '<div class="message error">Kode pos harus terdiri dari 5 angka.</div>';
  return;
}
   if (!/^[0-9]{10,13}$/.test(phone)) {
    msg.innerHTML =
     '<div class="message error">Nomor HP harus 10–13 digit.</div>';
    return;
   }

      if (
      online &&
      payment !== 'Midtrans' &&
      !document.querySelector('#paidConfirm')?.checked
    ) {
    msg.innerHTML =
     '<div class="message error">Konfirmasi pembayaran terlebih dahulu.</div>';
    return;
   }

   button.disabled = true;
   button.textContent = 'Menyimpan pesanan...';

   try {
    const response = await fetch('/api/orders', {
     method: 'POST',
     headers: {
      'Content-Type': 'application/json'
     },
     credentials: 'same-origin',
     body: JSON.stringify({
      orderType: type,
      payment,
      name,
      phone,
      addressDetails,
      tableNumber: table,

  // CATATAN PESANAN
  notesForKitchen:
    document.querySelector('#coNotesKitchen')?.value.trim() || '',

  notesForCourier:
    document.querySelector('#coNotesCourier')?.value.trim() || '',

  // Voucher tetap dipertahankan
  voucherCode: appliedVoucherCode,

  items: getCart().map(x => ({
    id: Number(x.id),
    qty: Number(x.qty)
  }))
  })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
     throw new Error(
      result.message || 'Gagal membuat pesanan.'
     );
  }
// PROSES PEMBAYARAN MIDTRANS
    // =====================================
    if (payment === 'Midtrans') {
    // Pesanan sudah berhasil disimpan
    setCart([]);
       msg.innerHTML = `
        <div class="message success">
          Pesanan <b>${escapeHtml(result.data.orderCode)}</b>
          berhasil dibuat. Menyiapkan pembayaran Midtrans...
                </div>
        `;

        button.textContent = 'Menghubungkan Midtrans...';

        const paymentResponse = await fetch(
          '/api/payments/midtrans',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify({
              orderId: result.data.id
            })
          }
        );

        const paymentResult = await paymentResponse.json();

        if (
          !paymentResponse.ok ||
          !paymentResult.success ||
          !paymentResult.redirectUrl
        ) {
          throw new Error(
            `Pesanan ${result.data.orderCode} sudah dibuat, tetapi halaman pembayaran gagal dibuka. ${paymentResult.message || 'Silakan hubungi admin.'} Jangan membuat pesanan baru.`
          );
        }

        // Arahkan customer ke halaman pembayaran Midtrans
        window.location.assign(paymentResult.redirectUrl);

        return;
      }

      // pembayaran

      setCart([]);

      msg.innerHTML = `
      <div class="message success">
        Pesanan <b>${escapeHtml(result.data.orderCode)}</b>
        berhasil disimpan ke database!
      </div>
      `;

      setTimeout(() => {
      location.href = 'orders.html';
      }, 1000);

   } catch (error) {
    msg.innerHTML = `
     <div class="message error">
      ${escapeHtml(error.message)}
     </div>
    `;
   } finally {
    button.disabled = false;
    button.textContent = 'Konfirmasi & Buat Pesanan';
   }
  };
 };

 render();
}
async function ordersPage() {
  const u = currentUser();

  document.querySelector('#app').innerHTML = `
    ${nav()}
    <main class="inner-page">
      <div class="page-intro compact">
        <span class="eyebrow">Area pelanggan</span>
        <h1>Pesanan saya</h1>
        <p>Lihat dan pantau pesanan Makanin kamu.</p>
      </div>

      <div id="ordersRoot">
        <div class="no-data">Memuat pesanan...</div>
      </div>
    </main>
    ${footer()}
  `;

  const root = document.querySelector('#ordersRoot');

  if (!u) {
    root.innerHTML = `
      <div class="empty-state">
        <h2>Silakan masuk terlebih dahulu.</h2>
        <a class="btn primary" href="login.html">Masuk</a>
      </div>`;
    return;
  }

  try {
    const response = await fetch('/api/orders', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Gagal mengambil pesanan.');
    }

    const orders = result.data || [];
    // AMBIL NOTIFIKASI DARI SELURUH PESANAN CUSTOMER
const notifications = orders
  .flatMap(order =>
    (order.notifications || []).map(notification => ({
      ...notification,
      orderCode: order.orderCode
    }))
  )
  .sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );

// TAMPILAN NOTIFIKASI
const notificationHtml = notifications.length
  ? `
    <section class="delivery-detail">
      <h3>Notifikasi Pesanan</h3>

      ${notifications.map(n => `
        <div class="notification-item">
          <b>${escapeHtml(n.title)}</b>

          <p>${escapeHtml(n.message)}</p>

          <small>
            ${escapeHtml(n.orderCode || '')}
            · ${new Date(n.createdAt).toLocaleString('id-ID')}
            · ${n.isRead ? 'Sudah dibaca' : 'Belum dibaca'}
          </small>
        </div>
      `).join('')}
    </section>
  `
  : `
    <div class="delivery-detail">
      <b>Notifikasi Pesanan</b>
      <p>Belum ada notifikasi.</p>
    </div>
  `;

    if (!orders.length) {
      root.innerHTML = `
        <div class="empty-state">
          <h2>Belum ada pesanan.</h2>
          <a class="btn primary" href="menu.html">Lihat Menu</a>
        </div>`;
      return;
    }

    const statusLabels = {
      PENDING_CONFIRMATION: 'Menunggu konfirmasi',
      PROCESSING: 'Sedang diproses',
      PREPARING: 'Sedang disiapkan',
      OUT_FOR_DELIVERY: 'Sedang diantar',
      COMPLETED: 'Pesanan selesai',
      CANCELLED: 'Dibatalkan'
    };

    const paymentLabels = {
      CASH: 'COD / Bayar di tempat',
      BANK_TRANSFER: 'Transfer Bank',
      GOPAY: 'GoPay',
      QRIS: 'QRIS',
      CARD: 'Kartu',
      PENDING: 'Belum Dibayar',
      PAID: 'Sudah Dibayar',
      FAILED: 'Gagal',
      REFUNDED: 'Dikembalikan'
    };

    const hasReviewed = (order, foodId) => {
  return (order.reviews || []).some(
    review => Number(review.foodId) === Number(foodId)
  );
};

    root.innerHTML = notificationHtml + orders.map(o => `
      <article class="order-card">

        <div class="order-top">
          <div>
            <span class="order-id">
              ${escapeHtml(o.orderCode)}
            </span>
            <small>
              ${new Date(o.createdAt).toLocaleString('id-ID')}
            </small>
          </div>

          <span class="order-status status-${String(o.status).toLowerCase()}">
           ${statusLabels[o.status] || escapeHtml(o.status)}
          </span>
        </div>

        <div class="order-type-label">
          ${o.orderType === 'DELIVERY'
            ? 'Pemesanan online'
            : 'Makan di tempat'}
          ${o.tableNumber
            ? ' · Meja ' + escapeHtml(o.tableNumber)
            : ''}
        </div>

        ${(o.items || []).map(i => `
  <div class="order-item">
    <img
      src="${escapeHtml(i.imageUrl || '')}"
      alt="${escapeHtml(i.foodName)}"
    >

    <span>
      ${escapeHtml(i.foodName)} × ${i.quantity}
    </span>

    <b>${rupiah(i.lineTotal)}</b>
  </div>

  ${o.status === 'COMPLETED' &&
  Number(i.foodId) > 0 &&
  !(o.reviews || []).some(
    review => Number(review.foodId) === Number(i.foodId)
  ) ? `
    <div class="delivery-detail">
      <button
        type="button"
        class="btn primary"
        data-review-toggle="${escapeHtml(o.id)}-${Number(i.foodId)}"
      >
        Beri Ulasan
      </button>

      <form
        data-review-form
        data-review-key="${escapeHtml(o.id)}-${Number(i.foodId)}"
        data-order-id="${escapeHtml(o.id)}"
        data-food-id="${Number(i.foodId)}"
        hidden
      >
        <p><b>Berikan rating makanan ini</b></p>

        <div class="review-star-picker">
          ${[1, 2, 3, 4, 5].map(star => `
            <button
              type="button"
              data-review-star="${star}"
              aria-label="${star} bintang"
              aria-pressed="${star === 5 ? 'true' : 'false'}"
              style="background:none;border:none;font-size:26px;color:#d69e2e;cursor:pointer;padding:4px;"
            >★</button>
          `).join('')}
        </div>

        <input
          type="hidden"
          name="rating"
          value="5"
        >

        <label>Bagikan pengalaman kamu</label>

        <textarea
          name="comment"
          rows="3"
          maxlength="1000"
          placeholder="Bagaimana rasa makanan ini?"
          style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"
        ></textarea>

        <button
          type="submit"
          class="btn primary"
        >
          Kirim Ulasan
        </button>

        <p data-review-message aria-live="polite"></p>
      </form>
    </div>
  ` : ''}
`).join('')}
        <div class="order-bottom">
          <span>
            ${paymentLabels[o.payment?.method] || 'Pembayaran'}
            ·
            <b class="${o.payment?.status === 'PAID' ? 'paid' : 'unpaid'}">
              ${paymentLabels[o.payment?.status] || 'Belum Dibayar'}
            </b>
          </span>

          <b>${rupiah(o.total)}</b>
        </div>

        ${o.orderType === 'DELIVERY' ? `
  <div class="delivery-detail">
    <b>Alamat pengantaran</b>
    <span>${escapeHtml(o.customerName)}</span>
    <span>${escapeHtml(o.customerPhone)}</span>
    <span>${escapeHtml(o.deliveryAddress || '')}</span>
  </div>
` : `
  <div class="delivery-detail">
    <b>Pesanan makan di tempat</b>
    <span>Meja ${escapeHtml(o.tableNumber || '-')}</span>
  </div>
`}

${(o.notesForKitchen ||
   (o.orderType === 'DELIVERY' && o.notesForCourier)) ? `
  <div class="delivery-detail">
    <b>Catatan pesanan</b>

    ${o.notesForKitchen ? `
      <span>
        Untuk dapur: ${escapeHtml(o.notesForKitchen)}
      </span>
    ` : ''}

    ${o.orderType === 'DELIVERY' && o.notesForCourier ? `
      <span>
        Untuk kurir: ${escapeHtml(o.notesForCourier)}
      </span>
    ` : ''}
  </div>
` : ''}

${(o.statusHistory || []).length ? `
  <div class="delivery-detail">
    <b>Riwayat status pesanan</b>

    ${(o.statusHistory || []).map(history => `
      <div>
        <span>
          ${escapeHtml(
            statusLabels[history.status] || history.status
          )}
        </span>

        <small>
          ${new Date(history.createdAt).toLocaleString('id-ID')}
        </small>

        ${history.note ? `
          <p>${escapeHtml(history.note)}</p>
        ` : ''}
      </div>
    `).join('')}
  </div>
` : ''}

      ${o.status === 'PENDING_CONFIRMATION' ? `
          <div class="customer-cancel-area">
              <button
                type="button"
                class="customer-cancel-btn"
                data-cancel-order="${escapeHtml(o.id)}">
                Batalkan Pesanan
              </button>
            </div>
          ` : ''}
      </article>

    `).join('');

    // =====================================
// FITUR ULASAN DAN RATING MAKANAN
// =====================================

// Buka dan tutup form ulasan
root.querySelectorAll('[data-review-toggle]').forEach(button => {

  button.addEventListener('click', () => {

    const form = [...root.querySelectorAll('[data-review-form]')]
      .find(item =>
        item.dataset.reviewKey === button.dataset.reviewToggle
      );

    if (form) {
      form.hidden = !form.hidden;
    }

  });

});


// Pilihan rating bintang
root.querySelectorAll('[data-review-form]').forEach(form => {

  const ratingInput = form.querySelector('[name="rating"]');

  const stars = [
    ...form.querySelectorAll('[data-review-star]')
  ];

  stars.forEach(starButton => {

    starButton.addEventListener('click', () => {

      const selected = Number(starButton.dataset.reviewStar);

      ratingInput.value = String(selected);

      stars.forEach(item => {

        const value = Number(item.dataset.reviewStar);

        item.textContent = value <= selected ? '★' : '☆';

        item.setAttribute(
          'aria-pressed',
          String(value === selected)
        );

      });

    });

  });


  // Kirim ulasan ke database
  form.addEventListener('submit', async event => {

    event.preventDefault();

    const submitButton = form.querySelector(
      'button[type="submit"]'
    );

    const message = form.querySelector(
      '[data-review-message]'
    );

    const rating = Number(ratingInput.value);

    const comment = form.querySelector(
      '[name="comment"]'
    ).value.trim();

    submitButton.disabled = true;
    submitButton.textContent = 'Mengirim ulasan...';

    try {

      const response = await fetch('/api/reviews', {

        method: 'POST',

        credentials: 'same-origin',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({

          orderId: form.dataset.orderId,

          foodId: Number(form.dataset.foodId),

          rating,

          comment

        })

      });

      const result = await response.json();

      if (!response.ok || !result.success) {

        if (response.status === 409) {

          message.className = 'message error';
          message.textContent = result.message ||
            'Makanan ini sudah pernah diulas.';

          submitButton.disabled = true;

          form.querySelectorAll(
            '[data-review-star], textarea'
          ).forEach(item => {
            item.disabled = true;
          });

          const toggle = [
            ...root.querySelectorAll('[data-review-toggle]')
          ].find(item =>
            item.dataset.reviewToggle === form.dataset.reviewKey
          );

          if (toggle) {
            toggle.textContent = 'Sudah diulas';
            toggle.disabled = true;
          }

          return;
        }

        throw new Error(
          result.message || 'Gagal mengirim ulasan.'
        );

      }

      // Tampilkan pesan berhasil
message.className = 'message success';

message.textContent =
  result.message || 'Ulasan berhasil disimpan.';

// Sembunyikan form setelah berhasil
form.hidden = true;

      // Kunci form setelah berhasil
      form.querySelectorAll(
        'button, textarea'
      ).forEach(item => {
        item.disabled = true;
      });

      // Ubah tombol ulasan
      const toggle = [
        ...root.querySelectorAll('[data-review-toggle]')
      ].find(item =>
        item.dataset.reviewToggle === form.dataset.reviewKey
      );

      if (toggle) {
        toggle.textContent = 'Ulasan terkirim';
        toggle.disabled = true;
      }

    } catch (error) {

      message.className = 'message error';
      message.textContent = error.message;

      submitButton.disabled = false;
      submitButton.textContent = 'Kirim Ulasan';

    }

  });

});

    // FUNGSI TOMBOL BATALKAN PESANAN CUSTOMER
    root.querySelectorAll('[data-cancel-order]').forEach(button => {
      button.addEventListener('click', async () => {
        const confirmed = confirm(
          'Apakah kamu yakin ingin membatalkan pesanan ini?'
        );

        if (!confirmed) return;

        button.disabled = true;
        button.textContent = 'Membatalkan...';

        try {
          const response = await fetch('/api/orders', {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              id: button.dataset.cancelOrder,
              status: 'CANCELLED'
            })
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message || 'Gagal membatalkan pesanan.'
            );
          }

          alert('Pesanan berhasil dibatalkan.');

          await ordersPage();

        } catch (error) {
          alert(error.message);
          button.disabled = false;
          button.textContent = 'Batalkan Pesanan';
        }
      });
    });

  } catch (error) {
    root.innerHTML = `
      <div class="message error">
        ${escapeHtml(error.message)}
      </div>`;
  }
}


async function adminPage() {

  // PENGECEKAN LOGIN ADMIN
  let adminUser;

  try {
    const response = await fetch('/api/admin/test', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store'
    });

    const result = await response.json();

    if (
      !response.ok ||
      !result.success ||
      result.data?.role !== 'ADMIN'
    ) {
      location.href = 'admin-login.html';
      return;
    }

    adminUser = result.data;

  } catch (error) {
    console.error('Admin authentication error:', error);
    location.href = 'admin-login.html';
    return;
  }

  const statusList = [
  'Pesanan sedang dibuat',
  'Sedang diproses',
  'Sedang disiapkan',
  'Sedang diantar',
  'Pesanan selesai',
  'Dibatalkan'
];

  const safe = v => escapeHtml(v ?? '—');

  let latestCategories = [];
  let latestFoods = [];

 let latestReport = null;

  let reportDetailOrderType = 'ALL';

  reportFilters = {
    startDate: '',
    endDate: ''
  };

  // AMBIL DATA PESANAN DAN PELANGGAN DARI PRISMA
const getData = async () => {

  const [ordersResult, usersResult] = await Promise.all([
    sendApi('/api/orders', 'GET'),
    sendApi('/api/admin/customers', 'GET')
  ]);

  const statusLabels = {
    PENDING_CONFIRMATION: 'Pesanan sedang dibuat',
    PROCESSING: 'Sedang diproses',
    PREPARING: 'Sedang diproses',
    OUT_FOR_DELIVERY: 'Sedang diantar',
    COMPLETED: 'Pesanan selesai',
    CANCELLED: 'Dibatalkan'
  };

  const paymentLabels = {
    CASH: 'COD',
    BANK_TRANSFER: 'Transfer Bank',
    GOPAY: 'GoPay',
    QRIS: 'QRIS',
    CARD: 'Kartu'
  };

  const orders = (ordersResult.data || []).map(o => ({
    id: o.id,
    orderCode: o.orderCode,

    date: new Date(o.createdAt).toLocaleString('id-ID'),

    orderType:
      o.orderType === 'DELIVERY'
        ? 'Online'
        : 'Dine In',

    status:
      statusLabels[o.status] || 'Pesanan sedang dibuat',
    rawStatus: o.status,
    customer: {
      name: o.customerName,
      email: o.customerEmail,
      phone: o.customerPhone,
      address: o.deliveryAddress || ''
    },

    tableNumber: o.tableNumber,
    notesForKitchen: o.notesForKitchen || '',
    notesForCourier: o.notesForCourier || '',
    items: (o.items || []).map(i => ({
      id: i.foodId,
      name: i.foodName,
      qty: i.quantity,
      price: i.unitPrice,
      img: i.imageUrl
    })),

    subtotal: o.subtotal,
    total: o.total,

    payment:
      paymentLabels[o.payment?.method] || '-',

    paid: o.payment?.status === 'PAID',

    paymentStatus:
      o.payment?.status === 'PAID'
        ? 'Sudah Dibayar'
        : 'Belum Dibayar'
  }));

  return {
    orders,
    users: usersResult.data || []
  };
};

  const getTab = () => {
    const hash = (location.hash || '#dashboard').slice(1);

    return [
      'dashboard',
      'online',
      'dinein',
      'customers',
      'menu',
      'vouchers',
      'reports'
    ].includes(hash) ? hash : 'dashboard';
  };

  // FUNGSI REQUEST API
  const sendApi = async (url, method, data) => {

    const response = await fetch(url, {
      method,
      credentials: 'same-origin',
      cache: 'no-store',
      headers: data
        ? { 'Content-Type': 'application/json' }
        : undefined,
      body: data ? JSON.stringify(data) : undefined
    });

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error('Respons server tidak valid.');
    }

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Permintaan gagal.');
    }

    return result;
  };

  // RENDER DASHBOARD
  const render = async () => {


const tab = getTab();

let vouchersNow = [];
let voucherError = '';

if (tab === 'vouchers') {
  try {
    const result = await sendApi('/api/admin/vouchers', 'GET');

    vouchersNow = Array.isArray(result.data)
      ? result.data
      : [];

  } catch (error) {
    voucherError = error.message;
  }
}


// AMBIL LAPORAN PENJUALAN DARI DATABASE
let reportData = null;
let reportError = '';

if (tab === 'reports') {
  const params = new URLSearchParams();

  if (reportFilters.startDate) {
    params.set('startDate', reportFilters.startDate);
  }

  if (reportFilters.endDate) {
    params.set('endDate', reportFilters.endDate);
  }
  const selectedOrderType = reportFilters.orderType || 'ALL';

  if (selectedOrderType !== 'ALL') {
    params.set('orderType', selectedOrderType);
  }
  try {
    const query = params.toString();

    const result = await sendApi(
      `/api/admin/reports${query ? `?${query}` : ''}`,
      'GET'
    );

    reportData = result.data;
    latestReport = result.data;

  } catch (error) {
    reportError = error.message;
    latestReport = null;
  }
}

const [ordersResult, customersResult] = await Promise.all([
  sendApi('/api/orders', 'GET'),
  sendApi('/api/admin/customers', 'GET')
]);

const statusLabels = {
  PENDING_CONFIRMATION: 'Pesanan sedang dibuat',
  PROCESSING: 'Sedang diproses',
  PREPARING: 'Sedang disiapkan',
  OUT_FOR_DELIVERY: 'Sedang diantar',
  COMPLETED: 'Pesanan selesai',
  CANCELLED: 'Dibatalkan'
};

const methodLabels = {
  CASH: 'COD / Bayar di tempat',
  BANK_TRANSFER: 'Transfer Bank',
  GOPAY: 'GoPay',
  QRIS: 'QRIS',
  CARD: 'Kartu'
};

const paymentLabels = {
  PENDING: 'Belum Dibayar',
  PAID: 'Sudah Dibayar',
  FAILED: 'Gagal',
  REFUNDED: 'Dikembalikan'
};

const rawOrders = Array.isArray(ordersResult.data)
  ? ordersResult.data
  : [];

const orders = rawOrders.map(o => ({
  id: o.id,
  orderCode: o.orderCode,
  customerId: o.customerId,

  orderType: o.orderType === 'DELIVERY'
    ? 'Online'
    : 'Dine In',

  status: statusLabels[o.status] || o.status,
  rawStatus: o.status,

  date: new Date(o.createdAt).toLocaleString('id-ID'),

  customer: {
    name: o.customerName,
    email: o.customerEmail,
    phone: o.customerPhone,
    address: o.deliveryAddress || ''
  },

  tableNumber: o.tableNumber,
  notesForKitchen: o.notesForKitchen || '',
  notesForCourier: o.notesForCourier || '',

  items: (o.items || []).map(i => ({
    name: i.foodName,
    qty: i.quantity,
    price: i.unitPrice,
    img: i.imageUrl
  })),

  total: o.total,

  payment: methodLabels[o.payment?.method] || '-',

  paid: o.payment?.status === 'PAID',

  paymentStatus:
    paymentLabels[o.payment?.status] || 'Belum Dibayar'
}));

const users = Array.isArray(customersResult.data)
  ? customersResult.data
  : [];


    let foodsNow = [];
    let categories = [];
    let catalogError = '';

    try {

      const [foodResponse, categoryResponse] =
        await Promise.all([
          fetch('/api/foods', {
            credentials: 'same-origin',
            cache: 'no-store'
          }),

          fetch('/api/categories', {
            credentials: 'same-origin',
            cache: 'no-store'
          })
        ]);

      const [foodResult, categoryResult] =
        await Promise.all([
          foodResponse.json(),
          categoryResponse.json()
        ]);

      if (!foodResponse.ok || !foodResult.success) {
        throw new Error(
          foodResult.message || 'Gagal mengambil menu.'
        );
      }

      if (!categoryResponse.ok || !categoryResult.success) {
        throw new Error(
          categoryResult.message || 'Gagal mengambil kategori.'
        );
      }

      foodsNow = Array.isArray(foodResult.data)
        ? foodResult.data
        : [];

      categories = Array.isArray(categoryResult.data)
        ? categoryResult.data
        : [];

      latestFoods = foodsNow;
      latestCategories = categories;

    } catch (error) {

      console.error('Gagal memuat katalog:', error);

      catalogError = error.message;
      latestFoods = [];
      latestCategories = [];

    }

    const onlineOrders = orders.filter(
      o => o.orderType === 'Online'
    );

    const dineinOrders = orders.filter(
      o =>
        o.orderType === 'Dine In' ||
        o.orderType === 'Makan di tempat'
    );

    const paidRevenue = orders
      .filter(
        o =>
          o.rawStatus !== 'CANCELLED' &&
          (
            o.paid === true ||
            o.paymentStatus === 'Sudah Dibayar'
          )
      )
      .reduce((s, o) => s + Number(o.total || 0), 0);

    const statusCount = x =>
      orders.filter(
        o => (o.status || 'Pesanan sedang dibuat') === x
      ).length;

    const pendingOrders = statusCount('Pesanan sedang dibuat');

    const items = o =>
      Array.isArray(o.items) && o.items.length
        ? o.items.map(
            i => `${safe(i.name)} × ${Number(i.qty || 0)}`
          ).join(', ')
        : '—';

    // KARTU PESANAN
    const orderCard = o => {

      const c = o.customer || {};
      const online = o.orderType === 'Online';


const nextStatusMap = {
  PENDING_CONFIRMATION: 'PROCESSING',
  PROCESSING: 'PREPARING',
  PREPARING: online ? 'OUT_FOR_DELIVERY' : 'COMPLETED',
  OUT_FOR_DELIVERY: 'COMPLETED'
};

const nextStatus = nextStatusMap[o.rawStatus];

const actionLabels = {
  PROCESSING: 'Terima & Proses Pesanan',
  PREPARING: 'Siapkan Pesanan',
  OUT_FOR_DELIVERY: 'Antar Pesanan',
  COMPLETED: 'Selesaikan Pesanan'
};

const canCancel = [
  'PENDING_CONFIRMATION',
  'PROCESSING',
  'PREPARING'
].includes(o.rawStatus);


      const status = statusList.includes(o.status)
        ? o.status
        : 'Pesanan sedang dibuat';

      return `
        <article class="admin-order-card"
          data-order-card="${safe(o.id)}">

          <div class="admin-order-top">
            <div>
              <span class="order-id">${safe(o.orderCode || o.id)}</span>
              <small>${safe(o.date)}</small>
            </div>

            <span class="table-status ${
              o.paid || o.paymentStatus === 'Sudah Dibayar'
                ? 'paid'
                : 'unpaid'
            }">
              ${safe(o.paymentStatus || 'Belum Dibayar')}
            </span>
          </div>

          <div class="admin-order-grid">

            <div>
              <span class="admin-label">Pelanggan</span>
              <b>${safe(c.name || 'Pelanggan Makanin')}</b>
              <small>${safe(c.email)}</small>
            </div>

            <div>
              <span class="admin-label">No. HP</span>
              <b>${safe(c.phone || 'Belum diisi')}</b>
            </div>

            <div>
              <span class="admin-label">
                ${online ? 'Alamat pengantaran' : 'Meja restoran'}
              </span>
              <b>
                ${online
                  ? safe(c.address || 'Alamat belum diisi')
                  : safe(o.tableNumber
                    ? `Meja ${o.tableNumber}`
                    : 'Meja belum diisi')}
              </b>
            </div>

            ${(o.notesForKitchen ||
              (online && o.notesForCourier)) ? `
              <div class="wide">
                <span class="admin-label">Catatan pesanan</span>

                ${o.notesForKitchen ? `
                  <small>
                    <b>Untuk dapur:</b>
                    ${safe(o.notesForKitchen)}
                  </small>
                ` : ''}

                ${online && o.notesForCourier ? `
                  <small>
                    <b>Untuk kurir:</b>
                    ${safe(o.notesForCourier)}
                  </small>
                ` : ''}
              </div>
            ` : ''}

            <div class="wide">
              <span class="admin-label">Menu dipesan</span>
              <b>${items(o)}</b>
            </div>

            <div>
              <span class="admin-label">Pembayaran</span>
              <b>${safe(o.payment || '—')}</b>
            </div>

            <div>
              <span class="admin-label">Total</span>
              <b>${rupiah(Number(o.total || 0))}</b>
            </div>

          </div>
        <div class="admin-order-actions single-status-control">

            <label>Status pesanan</label>

            <span class="order-status status-${String(o.rawStatus).toLowerCase()}">
              ${safe(o.status)}
            </span>

            ${nextStatus ? `
              <button
                type="button"
                class="admin-paid-btn"
                data-status-id="${safe(o.id)}"
                data-next-status="${nextStatus}">
                ${actionLabels[nextStatus]}
              </button>
            ` : ''}

            ${canCancel ? `
              <div class="admin-cancel-area">
                <button
                  type="button"
                  class="admin-cancel-btn"
                  data-status-id="${safe(o.id)}"
                  data-next-status="CANCELLED">
                  Batalkan Pesanan
                </button>
              </div>
            ` : ''}

            ${!o.paid && !['CANCELLED', 'COMPLETED'].includes(o.rawStatus) ? `
              <button
                type="button"
                class="admin-paid-btn"
                data-paid-id="${safe(o.id)}">
                Tandai sudah dibayar
              </button>
            ` : ''}

            ${o.paid ? `
              <span class="paid-note">
                ✓ Pembayaran tercatat lunas
              </span>
            ` : ''}

          </div>

        </article>
      `;
    };

    // KARTU MENU DARI DATABASE
    const menuCard = f => `
      <article class="admin-menu-card">

        <img
          src="${safe(f.imageUrl || IMG.restaurant)}"
          alt="${safe(f.name)}"
          onerror="this.src='${IMG.restaurant}'"
        >

        <div class="admin-menu-body">

          <span>${safe(f.category?.name || 'Tanpa Kategori')}</span>

          <h3>${safe(f.name)}</h3>

          <p>${safe(f.description || 'Menu pilihan Makanin.')}</p>

          <b>${rupiah(Number(f.price || 0))}</b>

          <small>Stok: ${Number(f.stock ?? 0)}</small>

          <small>
            ${f.isAvailable ? 'Tersedia' : 'Tidak tersedia'}
          </small>

          <div class="admin-crud-actions">

            <button type="button"
              data-edit-food="${safe(f.id)}">
              Edit
            </button>

            <button type="button"
              data-delete-food="${safe(f.id)}"
              class="danger">
              Hapus
            </button>

          </div>

        </div>
      </article>
    `;

    const orderSection = (title, list, empty) => `
      <section class="admin-panel active-panel">

        <div class="admin-section-head">
          <div>
            <h2>${title}</h2>
            <p class="admin-help">
              Status pesanan diperbarui secara berurutan melalui tombol tindakan.
            </p>
          </div>

          <span>${list.length} pesanan</span>
        </div>

        <div class="admin-order-list">
          ${
            list.length
              ? list.map(orderCard).join('')
              : `<div class="no-data">${empty}</div>`
          }
        </div>

      </section>
    `;

    // KELOMPOK MENU BERDASARKAN KATEGORI
    const menuSections = categories.map(cat => {

      const list = foodsNow.filter(
        f => Number(f.categoryId) === Number(cat.id)
      );

      return `
        <section class="admin-menu-category">

          <div class="admin-menu-category-head">
            <div>
              <span class="eyebrow">Kategori</span>
              <h3>${safe(cat.name)}</h3>
            </div>

            <span>${list.length} menu</span>
          </div>

          <div class="admin-menu-grid">
            ${
              list.length
                ? list.map(menuCard).join('')
                : '<div class="no-data">Belum ada menu pada kategori ini.</div>'
            }
          </div>

        </section>
      `;

    }).join('');


    // DATA UNTUK GRAFIK DAN LAPORAN
    const reportDailySales = Array.isArray(reportData?.salesByDate)
      ? reportData.salesByDate
      : [];

    const reportPaymentMethods = Array.isArray(reportData?.paymentMethods)
      ? reportData.paymentMethods
      : [];

    const reportOrders = Array.isArray(reportData?.orders)
      ? reportData.orders
      : [];

      // FILTER KHUSUS DETAIL TRANSAKSI
    const reportFilteredOrders = reportOrders.filter(order =>
      reportDetailOrderType === 'ALL' ||
      order.orderType === reportDetailOrderType
    );
    const reportSummary = reportData?.summary || {};

    // MENGELOMPOKKAN PENJUALAN BERDASARKAN BULAN
const monthlySalesMap = new Map();

for (const day of reportDailySales) {

  const monthKey = String(day.date || '').slice(0, 7);

  if (!/^\d{4}-\d{2}$/.test(monthKey)) {
    continue;
  }

  if (!monthlySalesMap.has(monthKey)) {
    monthlySalesMap.set(monthKey, {
      month: monthKey,
      revenue: 0,
      paidOrders: 0
    });
  }

  const monthly = monthlySalesMap.get(monthKey);

  monthly.revenue += Number(day.revenue) || 0;
  monthly.paidOrders += Number(day.paidOrders) || 0;
}

// DATA GRAFIK BULANAN
const reportMonthlySales = Array.from(
  monthlySalesMap.values()
)
  .sort((a, b) => a.month.localeCompare(b.month))
  .map(month => ({
    ...month,
    label: new Date(
      `${month.month}-01T12:00:00+07:00`
    ).toLocaleDateString('id-ID', {
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta'
    })
  }));

// OMZET BULAN TERBESAR
const reportMaxMonthlyRevenue = reportMonthlySales.reduce(
  (max, month) =>
    Math.max(max, Number(month.revenue) || 0),
  0
);

    const reportMaxPaymentRevenue = reportPaymentMethods.reduce(
      (max, item) => Math.max(max, Number(item.revenue) || 0),
      0
    );

    // TAMPILAN DASHBOARD
    document.querySelector('#app').innerHTML = `

      <div class="admin-layout">

        <aside class="admin-side">

          <a class="admin-logo" href="admin.html#dashboard">
            Makan<span>in</span>
            <small>RESTAURANT ADMIN</small>
          </a>

          <button type="button"
            class="side ${tab === 'dashboard' ? 'active' : ''}"
            data-tab="dashboard">Dashboard</button>

          <button type="button"
            class="side ${tab === 'online' ? 'active' : ''}"
            data-tab="online">Pesanan Online</button>

          <button type="button"
            class="side ${tab === 'dinein' ? 'active' : ''}"
            data-tab="dinein">Pesanan Dine-in</button>

          <button type="button"
            class="side ${tab === 'customers' ? 'active' : ''}"
            data-tab="customers">Pelanggan</button>

          <button type="button"
            class="side ${tab === 'menu' ? 'active' : ''}"
            data-tab="menu">Menu</button>

          <button type="button"
            class="side ${tab === 'vouchers' ? 'active' : ''}"
            data-tab="vouchers">Voucher</button>

          <button type="button"
            class="side ${tab === 'reports' ? 'active' : ''}"
            data-tab="reports">Laporan</button>

          <div class="admin-side-user">
            <span>Login sebagai</span>
            <b>${safe(adminUser.email)}</b>
          </div>

          <button type="button"
            class="side logout"
            id="logout">Keluar</button>

        </aside>

        <main class="admin-main">

          <header class="admin-head">
            <div>
              <span class="eyebrow">Manajemen Makanin</span>

              <h1>
                ${
                  tab === 'dashboard' ? 'Selamat datang, Admin.'
                  : tab === 'online' ? 'Pesanan Online'
                  : tab === 'dinein' ? 'Pesanan Dine-in'
                  : tab === 'customers' ? 'Data Pelanggan'
                  : tab === 'menu' ? 'Kelola Menu'
                  : tab === 'vouchers' ? 'Kelola Voucher'
                  : 'Laporan Penjualan'
                }
              </h1>

              <p>
                Admin mengelola menu, pelanggan, pesanan,
                pembayaran, dan laporan restoran.
              </p>
            </div>

            <span class="admin-pill">Admin</span>
          </header>

          ${
            tab === 'dashboard'
              ? `
                <section class="admin-panel active-panel">

                  <div class="admin-stats">
                    <div><small>Total Pesanan</small><b>${orders.length}</b></div>
                    <div><small>Pesanan Baru</small><b>${pendingOrders}</b></div>
                    <div><small>Pelanggan</small><b>${users.length}</b></div>
                    <div><small>Menu</small><b>${foodsNow.length}</b></div>
                    <div><small>Penjualan Dibayar</small><b>${rupiah(paidRevenue)}</b></div>
                  </div>

                  <div class="status-overview">
                    <div><span>Dibuat</span><b>${statusCount('Pesanan sedang dibuat')}</b></div>
                    <div><span>Diproses</span><b>${statusCount('Sedang diproses')}</b></div>
                    <div><span>Diantar</span><b>${statusCount('Sedang diantar')}</b></div>
                    <div><span>Selesai</span><b>${statusCount('Pesanan selesai')}</b></div>
                  </div>

                  <div class="admin-section">
                    <div class="admin-section-head">
                      <h2>Pesanan terbaru</h2>

                      <div class="dashboard-order-links">
                        <button type="button" class="admin-link"
                          data-tab="online">Lihat pesanan online</button>

                        <button type="button" class="admin-link"
                          data-tab="dinein">Lihat pesanan dine-in</button>
                      </div>
                    </div>

                    <div class="admin-order-list">
                      ${
                        orders.length
                          ? orders.slice(0, 5).map(orderCard).join('')
                          : '<div class="no-data">Belum ada pesanan.</div>'
                      }
                    </div>
                  </div>

                </section>
              `
              : ''
          }

          ${tab === 'online'
            ? orderSection('Pesanan Online', onlineOrders, 'Belum ada pesanan online.')
            : ''}

          ${tab === 'dinein'
            ? orderSection('Pesanan Dine-in / Makan di Tempat', dineinOrders, 'Belum ada pesanan dine-in.')
            : ''}

          ${
            tab === 'customers'
              ? `
                <section class="admin-panel active-panel">

                  <div class="admin-section-head">
                    <div>
                      <h2>Data pelanggan</h2>
                      <p class="admin-help">
                        Data akun customer yang sudah terdaftar.
                      </p>
                    </div>

                    <span>${users.length} pelanggan</span>
                  </div>

                  <div class="admin-cards customer-admin-grid">

                    ${
                      users.length
                        ? users.map(x => {
                            const n = orders.filter(
                              o =>
                                o.customerId === x.id ||
                                String(o?.customer?.email || '').toLowerCase() ===
                                String(x.email).toLowerCase()
                            ).length;

                            return `
                              <article>
                                <div class="avatar">
                                  ${safe((x.name || 'P').charAt(0).toUpperCase())}
                                </div>

                                <div>
                                  <h3>${safe(x.name)}</h3>
                                  <p>Email: <b>${safe(x.email)}</b></p>
                                  <p>No. HP: <b>${safe(x.phone || 'Belum diisi')}</b></p>
                                  <p>Alamat: ${safe(x.address || 'Belum diisi')}</p>
                                  <small>${n} pesanan</small>
                                </div>
                              </article>
                            `;
                          }).join('')
                        : '<div class="no-data">Belum ada pelanggan.</div>'
                    }

                  </div>
                </section>
              `
              : ''
          }

          ${
            tab === 'menu'
              ? `
                <section class="admin-panel active-panel">

                  <div class="admin-section-head">
                    <div>
                      <h2>Manajemen menu</h2>
                      <p class="admin-help">
                        Tambah, edit, hapus, atur harga, gambar,
                        deskripsi, dan stok menu.
                      </p>
                    </div>

                    <button type="button"
                      class="btn primary admin-add-food"
                      id="addFood">
                      + Tambah Menu
                    </button>
                  </div>

                  ${
                    catalogError
                      ? `<div class="no-data">Gagal memuat katalog: ${safe(catalogError)}</div>`
                      : categories.length
                        ? menuSections
                        : '<div class="no-data">Belum ada kategori.</div>'
                  }

                </section>
              `
              : ''
          }

          ${
            tab === 'vouchers'
              ? `
                <section class="admin-panel active-panel">

                  <div class="admin-section-head">
                    <div>
                      <h2>Manajemen Voucher</h2>
                      <p class="admin-help">
                        Buat dan kelola promo untuk pelanggan Makanin.
                      </p>
                    </div>
                  </div>

                  ${
                    voucherError
                      ? `<div class="no-data">${safe(voucherError)}</div>`
                      : ''
                  }

                  <form id="voucherForm" class="voucher-form">

                    <input type="hidden" id="voucherId">

                    <h3 id="voucherFormTitle">Tambah Voucher Baru</h3>

                    <div class="voucher-form-grid">

                      <label>
                        Kode Voucher
                        <input
                          type="text"
                          id="voucherCode"
                          placeholder="Contoh: HEMAT20"
                          maxlength="30"
                          required>
                      </label>

                      <label>
                        Deskripsi
                        <input
                          type="text"
                          id="voucherDescription"
                          placeholder="Promo spesial pelanggan">
                      </label>

                      <label>
                        Jenis Diskon
                        <select id="voucherDiscountType" required>
                          <option value="PERCENTAGE">Persentase (%)</option>
                          <option value="FIXED">Potongan Nominal (Rp)</option>
                        </select>
                      </label>

                      <label>
                        Nilai Diskon
                        <input
                          type="number"
                          id="voucherDiscountValue"
                          min="1"
                          step="1"
                          required>
                      </label>

                      <label>
                        Minimum Pembelian (Rp)
                        <input
                          type="number"
                          id="voucherMinimum"
                          min="0"
                          value="0"
                          required>
                      </label>

                      <label>
                        Maksimum Diskon (Rp)
                        <input
                          type="number"
                          id="voucherMaximum"
                          min="1"
                          placeholder="Opsional">
                      </label>

                      <label>
                        Mulai Berlaku
                        <input
                          type="datetime-local"
                          id="voucherStarts"
                          required>
                      </label>

                      <label>
                        Berakhir
                        <input
                          type="datetime-local"
                          id="voucherExpires"
                          required>
                      </label>

                      <label>
                        Batas Penggunaan
                        <input
                          type="number"
                          id="voucherLimit"
                          min="1"
                          placeholder="Kosong = tidak terbatas">
                      </label>

                      <label>
                        Status Voucher
                        <select id="voucherActive">
                          <option value="true">Aktif</option>
                          <option value="false">Nonaktif</option>
                        </select>
                      </label>

                    </div>

                    <div class="voucher-form-actions">

                      <button
                        type="submit"
                        class="btn primary"
                        id="voucherSubmit">
                        Simpan Voucher
                      </button>

                      <button
                        type="button"
                        class="btn outline"
                        id="voucherCancelEdit"
                        hidden>
                        Batal Edit
                      </button>

                    </div>

                    <p id="voucherFeedback" class="voucher-feedback"></p>

                  </form>

                  <div class="voucher-list">

                    <div class="admin-section-head">
                      <h2>Daftar Voucher</h2>
                      <span>${vouchersNow.length} voucher</span>
                    </div>

                    <div class="voucher-table-wrap">

                      <table class="voucher-table">

                        <thead>
                          <tr>
                            <th>Kode</th>
                            <th>Diskon</th>
                            <th>Minimum</th>
                            <th>Penggunaan</th>
                            <th>Periode</th>
                            <th>Status</th>
                            <th>Aksi</th>
                          </tr>
                        </thead>

                        <tbody>

                          ${
                            vouchersNow.length
                              ? vouchersNow.map(v => {

                                  const discount =
                                    v.discountType === 'PERCENTAGE'
                                      ? `${v.discountValue}%`
                                      : rupiah(v.discountValue);

                                  const usage =
                                    `${v.usedCount || 0} / ${
                                      v.usageLimit ?? '∞'
                                    }`;

                                  const period =
                                    `${new Date(v.startsAt).toLocaleDateString('id-ID')}
                                    - ${new Date(v.expiresAt).toLocaleDateString('id-ID')}`;

                                  return `
                                    <tr>

                                      <td>
                                        <strong>${safe(v.code)}</strong>
                                        <small>${safe(v.description || '-')}</small>
                                      </td>

                                      <td>${safe(discount)}</td>

                                      <td>${rupiah(v.minimumPurchase)}</td>

                                      <td>${safe(usage)}</td>

                                      <td>${safe(period)}</td>

                                      <td>
                                        <span class="voucher-status ${
                                          v.isActive ? 'active' : 'inactive'
                                        }">
                                          ${v.isActive ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                      </td>

                                      <td>
                                        <div class="voucher-actions">

                                          <button
                                            type="button"
                                            data-edit-voucher="${v.id}">
                                            Edit
                                          </button>

                                          <button
                                            type="button"
                                            class="danger"
                                            data-delete-voucher="${v.id}">
                                            Hapus
                                          </button>

                                        </div>
                                      </td>

                                    </tr>
                                  `;

                                }).join('')
                              : `
                                <tr>
                                  <td colspan="7">
                                    Belum ada voucher.
                                  </td>
                                </tr>
                              `
                          }

                        </tbody>

                      </table>

                    </div>

                  </div>

                </section>
              `
              : ''
          }

          ${
            tab === 'reports'
              ? `
                <section class="admin-panel active-panel report-page">

                  <!-- HEADER DAN FILTER -->
                  <div class="report-card report-toolbar">

                    <div class="report-toolbar-top">
                      <div>
                        <h2>Laporan Penjualan</h2>
                        <p>
                          Pantau omzet dan transaksi restoran berdasarkan periode.
                        </p>
                      </div>

                      <button
                        type="button"
                        class="btn primary"
                        id="exportReport"
                        ${reportData ? '' : 'disabled'}>
                        Ekspor CSV
                      </button>
                    </div>

                    <form id="reportFilterForm" class="report-filter">

                      <label>
                        Tanggal Awal
                        <input
                          type="date"
                          id="reportStartDate"
                          value="${safe(reportFilters.startDate)}">
                      </label>

                      <label>
                        Tanggal Akhir
                        <input
                          type="date"
                          id="reportEndDate"
                          value="${safe(reportFilters.endDate)}">
                      </label>

                      <div class="report-filter-actions">

                        <button type="submit" class="btn primary">
                          Tampilkan
                        </button>

                        <button
                          type="button"
                          class="btn"
                          id="resetReportFilter">
                          Reset
                        </button>
                      </div>

                    </form>

                  </div>

                  ${
                    reportError
                      ? `<div class="message error">${safe(reportError)}</div>`
                      : reportData
                        ? `

                          <!-- RINGKASAN -->
                          <div class="report-kpi-grid">

                            <article class="report-kpi-card">
                              <span>Total Omzet</span>
                              <strong>
                                ${rupiah(Number(reportSummary.totalRevenue || 0))}
                              </strong>
                              <small>Pembayaran yang sudah lunas</small>
                            </article>

                            <article class="report-kpi-card">
                              <span>Total Pesanan</span>
                              <strong>${Number(reportSummary.totalOrders || 0)}</strong>
                              <small>Seluruh transaksi</small>
                            </article>

                            <article class="report-kpi-card">
                              <span>Sudah Dibayar</span>
                              <strong>${Number(reportSummary.paidOrders || 0)}</strong>
                              <small>Transaksi lunas</small>
                            </article>

                            <article class="report-kpi-card">
                              <span>Pesanan Selesai</span>
                              <strong>${Number(reportSummary.completedOrders || 0)}</strong>
                              <small>Transaksi selesai</small>
                            </article>

                          </div>

                          <!-- JENIS PESANAN -->
                          <div class="report-order-mix">

                            <div>
                              <span>Pesanan Online</span>
                              <strong>${Number(reportData.orderTypes?.DELIVERY || 0)}</strong>
                            </div>

                            <div>
                              <span>Pesanan Dine-in</span>
                              <strong>${Number(reportData.orderTypes?.DINE_IN || 0)}</strong>
                            </div>

                          </div>

                          <!-- GRAFIK DAN PEMBAYARAN -->
                          <div class="report-content-grid">
                          <section class="report-card">

                            <div class="report-card-heading">
                              <div>
                                <h3>Grafik Penjualan Bulanan</h3>
                                <p>
                                  Omzet berdasarkan pembayaran yang sudah lunas.
                                </p>
                              </div>

                              <span>${reportMonthlySales.length} bulan</span>
                            </div>

                            ${
                              reportMonthlySales.length
                                ? `
                                  <div class="report-chart-scroll">
                                    <div class="report-chart">

                                      ${
                                        reportMonthlySales.map(month => {
                                          const revenue = Math.max(
                                            0,
                                            Number(month.revenue) || 0
                                          );

                                          const barHeight =
                                            reportMaxMonthlyRevenue > 0
                                              ? Math.max(
                                                  6,
                                                  Math.round(
                                                    revenue /
                                                    reportMaxMonthlyRevenue * 100
                                                  )
                                                )
                                              : 6;

                                          return `
                                            <div
                                              class="report-chart-column"
                                              title="${safe(month.label)}: ${rupiah(revenue)}">

                                              <span class="report-chart-value">
                                                ${rupiah(revenue)}
                                              </span>

                                              <div class="report-chart-track">
                                                <div
                                                  class="report-chart-bar"
                                                  style="height:${barHeight}%">
                                                </div>
                                              </div>

                                              <span class="report-chart-date">
                                                ${safe(month.label)}
                                              </span>

                                              <small class="report-chart-count">
                                                ${Number(month.paidOrders || 0)} transaksi lunas
                                              </small>

                                            </div>
                                          `;
                                        }).join('')
                                      }

                                    </div>
                                  </div>
                                `
                                : `
                                  <div class="report-empty">
                                    Belum ada data penjualan bulanan.
                                  </div>
                                `
                            }

                          </section>

                            <!-- METODE PEMBAYARAN -->
                            <section class="report-card">

                              <div class="report-card-heading">
                                <div>
                                  <h3>Metode Pembayaran</h3>
                                  <p>Ringkasan pembayaran lunas.</p>
                                </div>
                              </div>

                              ${
                                reportPaymentMethods.length
                                  ? `
                                    <div class="report-payment-list">

                                      ${
                                        reportPaymentMethods.map(item => {

                                          const revenue = Math.max(
                                            0,
                                            Number(item.revenue) || 0
                                          );

                                          const width =
                                            reportMaxPaymentRevenue > 0
                                              ? Math.round(
                                                  revenue /
                                                  reportMaxPaymentRevenue * 100
                                                )
                                              : 0;

                                          return `
                                            <div class="report-payment-item">

                                              <div class="report-payment-head">
                                                <span>
                                                  ${safe(methodLabels[item.method] || item.method)}
                                                </span>

                                                <strong>
                                                  ${rupiah(revenue)}
                                                </strong>
                                              </div>

                                              <div class="report-payment-progress">
                                                <span style="width:${width}%"></span>
                                              </div>

                                              <small>
                                                ${Number(item.paidOrders || 0)}
                                                pembayaran lunas
                                              </small>

                                            </div>
                                          `;
                                        }).join('')
                                      }

                                    </div>
                                  `
                                  : `
                                    <div class="report-empty">
                                      Belum ada data pembayaran.
                                    </div>
                                  `
                              }

                            </section>

                          </div>

                          <!-- DETAIL TRANSAKSI -->
                          <section class="report-card report-transactions">

                            <div class="report-table-heading">
                              <div class="report-table-title">
                                <h3>Detail Transaksi</h3>
                                <p>Daftar pesanan berdasarkan periode dan jenis pesanan.</p>
                              </div>

                              <div class="report-table-tools">

                                <label class="report-detail-filter">
                                  <span>Jenis Pesanan</span>

                                  <select id="reportDetailOrderType">

                                    <option
                                      value="ALL"
                                      ${reportDetailOrderType === 'ALL' ? 'selected' : ''}>
                                      Semua Pesanan
                                    </option>

                                    <option
                                      value="DINE_IN"
                                      ${reportDetailOrderType === 'DINE_IN' ? 'selected' : ''}>
                                      Makan di Tempat
                                    </option>

                                    <option
                                      value="DELIVERY"
                                      ${reportDetailOrderType === 'DELIVERY' ? 'selected' : ''}>
                                      Pesan Antar
                                    </option>

                                  </select>
                                </label>

                                <span>${reportFilteredOrders.length} transaksi</span>

                              </div>
                            </div>

                            <div class="report-table-scroll">

                              <table class="report-data-table">

                                <thead>
                                  <tr>
                                    <th>Kode Pesanan</th>
                                    <th>Tanggal</th>
                                    <th>Pelanggan</th>
                                    <th>Jenis</th>
                                    <th>Status</th>
                                    <th>Pembayaran</th>
                                    <th>Total</th>
                                  </tr>
                                </thead>

                                <tbody>

                                  ${
                                    reportFilteredOrders.length
                                         ? reportFilteredOrders.map(order => {

                                          const date = new Date(order.createdAt);

                                          const dateText =
                                            Number.isNaN(date.getTime())
                                              ? '—'
                                              : date.toLocaleString('id-ID', {
                                                  timeZone: 'Asia/Jakarta',
                                                  day: '2-digit',
                                                  month: 'short',
                                                  year: 'numeric',
                                                  hour: '2-digit',
                                                  minute: '2-digit'
                                                });

                                          const statusClass =
                                            order.status === 'CANCELLED'
                                              ? 'is-cancelled'
                                              : order.status === 'COMPLETED'
                                                ? 'is-completed'
                                                : '';

                                          const paymentClass =
                                            order.paymentStatus === 'PAID'
                                              ? 'is-paid'
                                              : order.paymentStatus === 'REFUNDED'
                                                ? 'is-refunded'
                                                : 'is-unpaid';

                                          return `
                                            <tr>

                                              <td>
                                                <strong>${safe(order.orderCode)}</strong>
                                              </td>

                                              <td>${safe(dateText)}</td>

                                              <td>
                                                ${safe(order.customerName)}
                                                <small>${safe(order.customerPhone)}</small>
                                              </td>

                                              <td>
                                                ${order.orderType === 'DELIVERY'
                                                  ? 'Online'
                                                  : 'Dine-in'}
                                              </td>

                                              <td>
                                                <span class="report-status ${statusClass}">
                                                  ${safe(statusLabels[order.status] || order.status)}
                                                </span>
                                              </td>

                                              <td>
                                                ${safe(methodLabels[order.paymentMethod] || order.paymentMethod)}
                                                <small class="report-payment-status ${paymentClass}">
                                                  ${safe(paymentLabels[order.paymentStatus] || order.paymentStatus)}
                                                </small>
                                              </td>

                                              <td>
                                                <strong>
                                                  ${rupiah(Number(order.total || 0))}
                                                </strong>
                                              </td>

                                            </tr>
                                          `;
                                        }).join('')
                                      : `
                                        <tr>
                                          <td colspan="7">
                                            Belum ada transaksi pada periode ini.
                                          </td>
                                        </tr>
                                      `
                                  }

                                </tbody>

                              </table>

                            </div>

                          </section>

                        `
                        : `
                          <div class="report-empty">
                            Data laporan belum tersedia.
                          </div>
                        `
                  }

                </section>
              `
              : ''
            }

        </main>
      </div>

      <div id="foodModal"></div>
      <div id="categoryModal"></div>
    `;

    // NAVIGASI
    document.querySelectorAll('[data-tab]').forEach(b => {
      b.addEventListener('click', () => {
        location.hash = b.dataset.tab;
      });
    });


// FILTER LAPORAN BERDASARKAN TANGGAL
document.querySelector('#reportFilterForm')
  ?.addEventListener('submit', async e => {

    e.preventDefault();

    const startDate =
      document.querySelector('#reportStartDate').value;

    const endDate =
      document.querySelector('#reportEndDate').value;

    if (startDate && endDate && startDate > endDate) {
      alert('Tanggal awal tidak boleh melebihi tanggal akhir.');
      return;
    }

    reportFilters = {
      startDate,
      endDate
    };

    await render();
  });

// RESET FILTER LAPORAN
document.querySelector('#resetReportFilter')
  ?.addEventListener('click', async () => {

    reportDetailOrderType = 'ALL';

    reportFilters = {
      startDate: '',
      endDate: ''
    };

    await render();
  });


// FILTER DETAIL TRANSAKSI
document.querySelector('#reportDetailOrderType')
  ?.addEventListener('change', async e => {

    reportDetailOrderType = e.target.value || 'ALL';

    await render();
  });

// EKSPOR LAPORAN KE CSV
document.querySelector('#exportReport')
  ?.addEventListener('click', () => {

    if (!latestReport) {
      alert('Data laporan belum tersedia.');
      return;
    }

    const headers = [
      'Kode Pesanan',
      'Tanggal',
      'Nama Pelanggan',
      'Nomor HP',
      'Jenis Pesanan',
      'Status Pesanan',
      'Metode Pembayaran',
      'Status Pembayaran',
      'Subtotal',
      'Ongkir',
      'Diskon',
      'Total'
    ];

    const csvCell = value => {
      let text = String(value ?? '');

      // Mencegah formula CSV dari data teks
      if (/^[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const exportOrders = (latestReport.orders || []).filter(order =>
      reportDetailOrderType === 'ALL' ||
      order.orderType === reportDetailOrderType
    );

    const rows = exportOrders.map(order => [
      order.orderCode,

      new Date(order.createdAt).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta'
      }),

      order.customerName,
      order.customerPhone,

      order.orderType === 'DELIVERY'
        ? 'Online'
        : 'Dine In',

      order.status,
      order.paymentMethod,
      order.paymentStatus,

      Number(order.subtotal || 0),
      Number(order.deliveryFee || 0),
      Number(order.discountAmount || 0),
      Number(order.total || 0)
    ]);

    const csv = '\uFEFF' +
      [headers, ...rows]
        .map(row => row.map(csvCell).join(';'))
        .join('\r\n');

    const blob = new Blob(
      [csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');

    link.href = url;

    link.download =
      `laporan-penjualan-${reportFilters.startDate || 'semua'}-${reportFilters.endDate || 'semua'}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });


    // MANAJEMEN VOUCHER

    const voucherForm = document.querySelector('#voucherForm');

    const toLocalDateTime = value => {
      const date = new Date(value);

      if (Number.isNaN(date.getTime())) return '';

      const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      );

      return local.toISOString().slice(0, 16);
    };

    if (voucherForm) {

      voucherForm.addEventListener('submit', async e => {
        e.preventDefault();

        const id = document.querySelector('#voucherId').value;

        const feedback = document.querySelector('#voucherFeedback');
        const button = document.querySelector('#voucherSubmit');

        const starts = document.querySelector('#voucherStarts').value;
        const expires = document.querySelector('#voucherExpires').value;

        if (!starts || !expires) {
          feedback.textContent = 'Lengkapi periode voucher.';
          return;
        }

        const payload = {
          code: document.querySelector('#voucherCode').value.trim(),

          description:
            document.querySelector('#voucherDescription').value.trim(),

          discountType:
            document.querySelector('#voucherDiscountType').value,

          discountValue:
            Number(document.querySelector('#voucherDiscountValue').value),

          minimumPurchase:
            Number(document.querySelector('#voucherMinimum').value || 0),

          maximumDiscount:
            document.querySelector('#voucherMaximum').value === ''
              ? null
              : Number(document.querySelector('#voucherMaximum').value),

          startsAt: new Date(starts).toISOString(),

          expiresAt: new Date(expires).toISOString(),

          usageLimit:
            document.querySelector('#voucherLimit').value === ''
              ? null
              : Number(document.querySelector('#voucherLimit').value),

          isActive:
            document.querySelector('#voucherActive').value === 'true'
        };

        button.disabled = true;
        button.textContent = 'Menyimpan...';

        try {

          await sendApi(
            '/api/admin/vouchers',
            id ? 'PATCH' : 'POST',
            id ? { ...payload, id: Number(id) } : payload
          );

          alert(
            id
              ? 'Voucher berhasil diperbarui.'
              : 'Voucher berhasil dibuat.'
          );

          await render();

        } catch (error) {

          feedback.textContent = error.message;
          feedback.className = 'voucher-feedback error';

        } finally {

          button.disabled = false;
          button.textContent = 'Simpan Voucher';

        }
      });

    }

    // EDIT VOUCHER
    document.querySelectorAll('[data-edit-voucher]').forEach(btn => {

      btn.addEventListener('click', () => {

        const voucher = vouchersNow.find(
          v => String(v.id) === btn.dataset.editVoucher
        );

        if (!voucher) return;

        document.querySelector('#voucherId').value = voucher.id;
        document.querySelector('#voucherCode').value = voucher.code;
        document.querySelector('#voucherDescription').value =
          voucher.description || '';

        document.querySelector('#voucherDiscountType').value =
          voucher.discountType;

        document.querySelector('#voucherDiscountValue').value =
          voucher.discountValue;

        document.querySelector('#voucherMinimum').value =
          voucher.minimumPurchase;

        document.querySelector('#voucherMaximum').value =
          voucher.maximumDiscount ?? '';

        document.querySelector('#voucherStarts').value =
          toLocalDateTime(voucher.startsAt);

        document.querySelector('#voucherExpires').value =
          toLocalDateTime(voucher.expiresAt);

        document.querySelector('#voucherLimit').value =
          voucher.usageLimit ?? '';

        document.querySelector('#voucherActive').value =
          String(voucher.isActive);

        document.querySelector('#voucherFormTitle').textContent =
          'Edit Voucher';

        document.querySelector('#voucherSubmit').textContent =
          'Simpan Perubahan';

        document.querySelector('#voucherCancelEdit').hidden = false;

        document.querySelector('#voucherForm').scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });

      });

    });

    // BATAL EDIT VOUCHER
    document.querySelector('#voucherCancelEdit')
      ?.addEventListener('click', () => {

        document.querySelector('#voucherForm').reset();

        document.querySelector('#voucherId').value = '';

        document.querySelector('#voucherFormTitle').textContent =
          'Tambah Voucher Baru';

        document.querySelector('#voucherSubmit').textContent =
          'Simpan Voucher';

        document.querySelector('#voucherCancelEdit').hidden = true;

        document.querySelector('#voucherFeedback').textContent = '';

      });

    // HAPUS VOUCHER
    document.querySelectorAll('[data-delete-voucher]').forEach(btn => {

      btn.addEventListener('click', async () => {

        const id = btn.dataset.deleteVoucher;

        if (!confirm('Yakin ingin menghapus voucher ini?')) {
          return;
        }

        btn.disabled = true;

        try {

          await sendApi(
            `/api/admin/vouchers?id=${encodeURIComponent(id)}`,
            'DELETE'
          );

          alert('Voucher berhasil dihapus.');

          await render();

        } catch (error) {

          alert(error.message);
          btn.disabled = false;

        }

      });

    });

    // LOGOUT
    document.querySelector('#logout').onclick = async () => {

      const button = document.querySelector('#logout');
      button.disabled = true;

      try {
        await sendApi('/api/auth/logout', 'POST');
        location.href = 'admin-login.html';

      } catch (error) {
        alert(error.message);
        button.disabled = false;
      }
    };

// UPDATE STATUS PESANAN
document.querySelectorAll('[data-status-id]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const status = btn.dataset.nextStatus;

    if (status === 'CANCELLED') {
      const confirmed = confirm(
        'Apakah kamu yakin ingin membatalkan pesanan ini?'
      );

      if (!confirmed) return;
    }

    btn.disabled = true;

    try {
      await sendApi('/api/orders', 'PATCH', {
        id: btn.dataset.statusId,
        status
      });

      await render();

    } catch (error) {
      alert(error.message);
      await render();
    }
  });
});

// UPDATE PEMBAYARAN
document.querySelectorAll('[data-paid-id]').forEach(btn => {
  btn.addEventListener('click', async () => {
    btn.disabled = true;

    try {
      await sendApi('/api/orders', 'PATCH', {
        id: btn.dataset.paidId,
        paymentStatus: 'PAID'
      });

      await render();

    } catch (error) {
      alert(error.message);
      btn.disabled = false;
    }
  });
});

    // TAMBAH MENU
    document.querySelector('#addFood')?.addEventListener(
      'click',
      () => openFoodModal()
    );

    // EDIT KATEGORI
    document.querySelectorAll('[data-edit-category]').forEach(btn => {
      btn.addEventListener('click', () => {

        const category = latestCategories.find(
          c => String(c.id) === String(btn.dataset.editCategory)
        );

        if (category) {
          openCategoryModal(category);
        }

      });
    });

    // HAPUS KATEGORI
    document.querySelectorAll('[data-delete-category]').forEach(btn => {
      btn.addEventListener('click', async () => {

        const id = btn.dataset.deleteCategory;

        const category = latestCategories.find(
          c => String(c.id) === String(id)
        );

        if (!category) return;

        const foodCount = Number(category._count?.foods || 0);

        if (foodCount > 0) {
          alert('Kategori masih digunakan oleh makanan.');
          return;
        }

        if (!confirm(`Hapus kategori "${category.name}"?`)) {
          return;
        }

        btn.disabled = true;

        try {

          await sendApi(
            `/api/categories/${encodeURIComponent(id)}`,
            'DELETE'
          );

          alert('Kategori berhasil dihapus.');

          await render();

        } catch (error) {

          alert(error.message);
          btn.disabled = false;

        }

      });
    });


    // EDIT MENU
    document.querySelectorAll('[data-edit-food]').forEach(btn => {
      btn.addEventListener('click', () => {

        const food = foodsNow.find(
          f => String(f.id) === String(btn.dataset.editFood)
        );

        if (food) openFoodModal(food);
      });
    });

    // HAPUS MENU
    document.querySelectorAll('[data-delete-food]').forEach(btn => {
      btn.addEventListener('click', async () => {

        const id = btn.dataset.deleteFood;

        const food = foodsNow.find(
          f => String(f.id) === String(id)
        );

        if (!food) return;

        if (!confirm(`Hapus menu "${food.name}"?`)) return;

        try {

          await sendApi(
            `/api/foods/${encodeURIComponent(id)}`,
            'DELETE'
          );

          alert('Menu berhasil dihapus.');

          await render();

        } catch (error) {
          alert(error.message);
        }
      });
    });

  };


  // FORM TAMBAH DAN EDIT KATEGORI
  const openCategoryModal = (category = null) => {

    const isEdit = Boolean(category);

    const modalRoot = document.querySelector('#categoryModal');

    if (!modalRoot) return;

    modalRoot.innerHTML = `

      <div class="modal-backdrop">

        <div class="modal admin-food-modal">

          <button
            type="button"
            class="modal-close"
            id="closeCategory">
            ×
          </button>

          <span class="eyebrow">
            ${isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
          </span>

          <h2>
            ${isEdit ? 'Perbarui' : 'Tambah'} Kategori
          </h2>

          <form id="categoryForm">

            <label>
              Nama Kategori

              <input
                id="categoryName"
                required
                value="${safe(category?.name || '')}"
              >
            </label>

            <label>
              Deskripsi

              <textarea
                id="categoryDescription"
                rows="3"
              >${safe(category?.description || '')}</textarea>
            </label>

            <button
              type="submit"
              class="btn primary full">

              ${isEdit ? 'Simpan Perubahan' : 'Tambah Kategori'}

            </button>

          </form>

        </div>

      </div>
    `;

    modalRoot.querySelector('#closeCategory').onclick = () => {
      modalRoot.innerHTML = '';
    };

    modalRoot.querySelector('#categoryForm').onsubmit = async e => {

      e.preventDefault();

      const name = modalRoot
        .querySelector('#categoryName')
        .value.trim();

      const description = modalRoot
        .querySelector('#categoryDescription')
        .value.trim();

      if (!name) {
        alert('Nama kategori wajib diisi.');
        return;
      }

      const data = {
        name,
        description: description || null
      };

      const button = e.target.querySelector(
        'button[type="submit"]'
      );

      button.disabled = true;

      try {

        await sendApi(
          isEdit
            ? `/api/categories/${encodeURIComponent(category.id)}`
            : '/api/categories',

          isEdit ? 'PUT' : 'POST',

          data
        );

        alert(
          isEdit
            ? 'Kategori berhasil diperbarui.'
            : 'Kategori berhasil ditambahkan.'
        );

        modalRoot.innerHTML = '';

        await render();

      } catch (error) {

        alert(error.message);
        button.disabled = false;

      }

    };

  };

  // FORM TAMBAH DAN EDIT MENU

  // ==========================================
  // FORM TAMBAH DAN EDIT MENU
  // ==========================================

  const openFoodModal = (food = null) => {

    const isEdit = Boolean(food);
    const modalRoot = document.querySelector('#foodModal');

    if (!modalRoot) return;

    const categories = Array.isArray(latestCategories)
      ? latestCategories
      : [];

    const selectedCategoryId =
      food?.categoryId ?? food?.category?.id;

    const categoryOptions = categories.map(cat => `
      <option
        value="${safe(cat.id)}"
        ${String(selectedCategoryId) === String(cat.id) ? 'selected' : ''}
      >
        ${safe(cat.name)}
      </option>
    `).join('');

    // TAMPILAN FORM MENU
    modalRoot.innerHTML = `

      <div class="modal-backdrop">

        <div class="modal admin-food-modal">

          <button
            type="button"
            class="modal-close"
            id="closeFood">
            ×
          </button>

          <span class="eyebrow">
            ${isEdit ? 'Edit Menu' : 'Tambah Menu'}
          </span>

          <h2>
            ${isEdit ? 'Perbarui' : 'Tambah'} Menu Makanin
          </h2>

          <form id="foodForm">

            <label>
              Nama menu
              <input
                id="foodName"
                required
                value="${safe(food?.name || '')}"
              >
            </label>

            <!-- KATEGORI -->
            <div class="food-category-field">

              <label for="foodCategory">
                Kategori
              </label>

              <div class="food-category-row">

                <select id="foodCategory" required>
                  <option value="">Pilih kategori</option>
                  ${categoryOptions}
                </select>

                <button
                  type="button"
                  id="toggleQuickCategory"
                  class="category-inline-btn">
                  + Tambah
                </button>

              </div>

              <!-- PANEL TAMBAH KATEGORI -->
              <div
                id="quickCategoryPanel"
                class="quick-category-panel"
                hidden>

                <strong>Tambah Kategori Baru</strong>

                <input
                  type="text"
                  id="quickCategoryName"
                  placeholder="Nama kategori"
                >

                <input
                  type="text"
                  id="quickCategoryDescription"
                  placeholder="Deskripsi kategori (opsional)"
                >

                <button
                  type="button"
                  id="saveQuickCategory">
                  Simpan Kategori
                </button>

                <button
                  type="button"
                  id="closeQuickCategory">
                  Batal
                </button>

                <p id="quickCategoryFeedback"></p>

              </div>

            </div>

            <!-- HARGA -->
            <label>
              Harga (Rupiah)

              <input
                id="foodPrice"
                type="number"
                min="1"
                required
                value="${Number(food?.price || 0)}"
              >
            </label>

            <!-- STOK -->
            <label>
              Stok

              <input
                id="foodStock"
                type="number"
                min="0"
                required
                value="${Number(food?.stock ?? 20)}"
              >
            </label>

            <!-- GAMBAR -->
            <label>
              URL Gambar

              <input
                id="foodImg"
                type="url"
                value="${safe(food?.imageUrl || '')}"
                placeholder="https://..."
              >
            </label>

            <!-- DESKRIPSI -->
            <label>
              Deskripsi

              <textarea
                id="foodDesc"
                rows="3"
              >${safe(food?.description || '')}</textarea>
            </label>

            <!-- STATUS MENU -->
            <label>
              <input
                id="foodAvailable"
                type="checkbox"
                ${food
                  ? (food.isAvailable ? 'checked' : '')
                  : 'checked'}
              >

              Menu tersedia
            </label>

            <button
              type="submit"
              class="btn primary full">

              ${isEdit ? 'Simpan Perubahan' : 'Tambah Menu'}

            </button>

          </form>

        </div>

      </div>
    `;

    // ==========================================
    // TUTUP MODAL MENU
    // ==========================================

    modalRoot.querySelector('#closeFood').onclick = () => {
      modalRoot.innerHTML = '';
    };

    // ==========================================
    // TAMBAH KATEGORI LANGSUNG DARI FORM MENU
    // ==========================================

    const quickCategoryPanel =
      modalRoot.querySelector('#quickCategoryPanel');

    const quickCategoryName =
      modalRoot.querySelector('#quickCategoryName');

    const quickCategoryDescription =
      modalRoot.querySelector('#quickCategoryDescription');

    const quickCategoryFeedback =
      modalRoot.querySelector('#quickCategoryFeedback');

    const quickCategorySave =
      modalRoot.querySelector('#saveQuickCategory');

    const foodCategorySelect =
      modalRoot.querySelector('#foodCategory');

    // BUKA PANEL TAMBAH KATEGORI
    modalRoot.querySelector('#toggleQuickCategory').onclick = () => {

      quickCategoryPanel.hidden = !quickCategoryPanel.hidden;

      if (!quickCategoryPanel.hidden) {
        quickCategoryName.focus();
      }

    };

    // TUTUP PANEL
    modalRoot.querySelector('#closeQuickCategory').onclick = () => {

      quickCategoryPanel.hidden = true;
      quickCategoryFeedback.textContent = '';

    };

    // SIMPAN KATEGORI BARU
    quickCategorySave.onclick = async () => {

      const name = quickCategoryName.value.trim();

      const description =
        quickCategoryDescription.value.trim();

      if (!name) {

        quickCategoryFeedback.textContent =
          'Nama kategori wajib diisi.';

        quickCategoryName.focus();
        return;

      }

      // CEK KATEGORI DUPLIKAT
      const existing = latestCategories.find(
        cat =>
          String(cat.name).trim().toLowerCase() ===
          name.toLowerCase()
      );

      if (existing) {

        foodCategorySelect.value = String(existing.id);

        quickCategoryFeedback.textContent =
          'Kategori sudah tersedia dan berhasil dipilih.';

        return;

      }

      quickCategorySave.disabled = true;
      quickCategorySave.textContent = 'Menyimpan...';

      quickCategoryFeedback.textContent = '';

      try {

        // SIMPAN KE DATABASE
        await sendApi(
          '/api/categories',
          'POST',
          {
            name,
            description: description || null
          }
        );

        // AMBIL ULANG DATA KATEGORI
        const result = await sendApi(
          '/api/categories',
          'GET'
        );

        // MENDUKUNG BEBERAPA FORMAT RESPONS API
        const freshCategories = [
          result,
          result?.data,
          result?.categories,
          result?.data?.categories,
          result?.result,
          result?.items
        ].find(Array.isArray);

        if (!freshCategories) {
          throw new Error(
            'Data kategori tidak ditemukan dari API.'
          );
        }

        // PERBARUI DATA KATEGORI LOKAL
        if (!Array.isArray(latestCategories)) {
          throw new Error(
            'Data kategori lokal tidak tersedia.'
          );
        }

        latestCategories.splice(
          0,
          latestCategories.length,
          ...freshCategories
        );

        // CARI KATEGORI BARU
        const newCategory = latestCategories.find(
          cat =>
            String(cat.name).trim().toLowerCase() ===
            name.toLowerCase()
        );

        if (!newCategory) {
          throw new Error(
            'Kategori belum ditemukan setelah disimpan.'
          );
        }

        // PERBARUI DROPDOWN
        foodCategorySelect.innerHTML = `
          <option value="">Pilih kategori</option>

          ${latestCategories.map(cat => `
            <option value="${safe(cat.id)}">
              ${safe(cat.name)}
            </option>
          `).join('')}
        `;

        // OTOMATIS PILIH KATEGORI BARU
        foodCategorySelect.value = String(newCategory.id);

        // KOSONGKAN INPUT
        quickCategoryName.value = '';
        quickCategoryDescription.value = '';

        quickCategoryFeedback.textContent =
          'Kategori berhasil ditambahkan dan dipilih!';

      } catch (error) {

        quickCategoryFeedback.textContent =
          error.message || 'Gagal menambahkan kategori.';

      } finally {

        quickCategorySave.disabled = false;
        quickCategorySave.textContent = 'Simpan Kategori';

      }

    };

    // ==========================================
    // SIMPAN TAMBAH DAN EDIT MENU
    // ==========================================

    modalRoot.querySelector('#foodForm').onsubmit = async e => {

      e.preventDefault();

      const name =
        modalRoot.querySelector('#foodName').value.trim();

      const categoryId = Number(
        modalRoot.querySelector('#foodCategory').value
      );

      const price = Number(
        modalRoot.querySelector('#foodPrice').value
      );

      const stock = Number(
        modalRoot.querySelector('#foodStock').value
      );

      const imageUrl =
        modalRoot.querySelector('#foodImg').value.trim();

      const description =
        modalRoot.querySelector('#foodDesc').value.trim();

      const isAvailable =
        modalRoot.querySelector('#foodAvailable').checked &&
        stock > 0;

      // VALIDASI NAMA
      if (!name) {
        alert('Nama menu wajib diisi.');
        return;
      }

      // VALIDASI HARGA
      if (!Number.isSafeInteger(price) || price <= 0) {
        alert('Harga harus lebih dari 0.');
        return;
      }

      // VALIDASI STOK
      if (!Number.isSafeInteger(stock) || stock < 0) {
        alert('Stok tidak boleh negatif.');
        return;
      }

      // VALIDASI KATEGORI
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        alert('Kategori tidak valid.');
        return;
      }

      // DATA MENU
      const data = {
        name,
        categoryId,
        price,
        stock,
        imageUrl: imageUrl || null,
        description: description || null,
        isAvailable
      };

      const button = e.target.querySelector(
        'button[type="submit"]'
      );

      button.disabled = true;
      button.textContent = 'Menyimpan...';

      try {

        await sendApi(
          isEdit
            ? `/api/foods/${encodeURIComponent(food.id)}`
            : '/api/foods',

          isEdit ? 'PUT' : 'POST',

          data
        );

        alert(
          isEdit
            ? 'Menu berhasil diperbarui.'
            : 'Menu berhasil ditambahkan.'
        );

        modalRoot.innerHTML = '';

        await render();

      } catch (error) {

        alert(error.message);

        button.disabled = false;

        button.textContent = isEdit
          ? 'Simpan Perubahan'
          : 'Tambah Menu';

      }

    };

  };

  await render();

  window.onhashchange = render;
}

function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]))}

window.addEventListener('storage', e => {
  if (
    e.key === 'makanin_foods' ||
    e.key === 'makanin_foods_version'
  ) {
    location.reload();
  }
});

(async function initializeMakanin() {

  // Periksa session terlebih dahulu
  await loadCurrentUser();

  const path = location.pathname.split('/').pop() || 'index.html';
  const role = sessionUser?.role;

  // ADMIN hanya boleh masuk dashboard admin
  if (role === 'ADMIN' && path !== 'admin.html') {
    location.replace('admin.html#dashboard');
    return;
  }

  // CUSTOMER tidak boleh masuk dashboard admin
  if (role === 'CUSTOMER' && path === 'admin.html') {
    location.replace('index.html');
    return;
  }

  // Tentukan halaman
  if (path === 'index.html') home();
  else if (path === 'menu.html') menuPage();
  else if (path === 'detail.html') detailPage();
  else if (path === 'register.html') registerPage();
  else if (path === 'forgot-password.html') forgotPasswordPage();
  else if (path === 'reset-password.html') resetPasswordPage();
  else if (path === 'login.html') loginPage();
  else if (path === 'profile.html') profilePage();
  else if (path === 'admin-login.html') adminMasukPage();
  else if (path === 'admin.html') await adminPage();
  else if (path === 'cart.html') cartPage();
  else if (path === 'checkout.html') checkoutPage();
  else if (path === 'orders.html') ordersPage();
  else home();

  updateCartCount();

})();