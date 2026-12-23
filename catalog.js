// Catálogo público SD_SANTA FE conectado a Supabase.
(function () {
  const SUPABASE_URL = "https://pjvoxdppnffhnjuvohjc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_yI5JXx8KxHYtsSBxjh84nQ_Y_98hIuq";
  const CONTACTS = ["5493424462049", "5493424632865"];
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const cart = [];
  let products = [];
  let categories = [];
  let activeFilter = "todos";
  let searchTerm = "";
  let toastTimer;
  const money = v => new Intl.NumberFormat("es-AR", {style:"currency",currency:"ARS",maximumFractionDigits:0}).format(v || 0);
  const esc = v => String(v == null ? "" : v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");

  document.getElementById("instagramLink").href = "https://www.instagram.com/sd_santafe/";
  const whoToggle = document.getElementById("whoWeAreToggle");
  const whoPanel = document.getElementById("heroAboutPanel");
  const heroImage = document.getElementById("heroImage");
  const introText = document.getElementById("heroIntro");
  const heroTag = document.getElementById("heroTag");
  const heroDefaultImage = "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=85";
  const heroAboutImage = "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Puente_colgante_Santa_Fe_1_atardecer.jpg/1280px-Puente_colgante_Santa_Fe_1_atardecer.jpg";
  let aboutMode = false;
  whoToggle.addEventListener("click", () => {
    aboutMode = !aboutMode;
    const opening = aboutMode;
    whoPanel.classList.toggle("open", opening);
    introText.style.display = opening ? "none" : "block";
    whoToggle.setAttribute("aria-expanded", String(opening));
    whoPanel.setAttribute("aria-hidden", String(!opening));
    whoToggle.textContent = opening ? "Volver" : "Quiénes somos";
    heroTag.textContent = opening ? "Puente Colgante · Santa Fe" : "Básicos que van con vos";
    heroImage.classList.add("image-fade");
    window.setTimeout(() => {
      heroImage.onload = () => heroImage.classList.remove("image-fade");
      heroImage.onerror = () => heroImage.classList.remove("image-fade");
      heroImage.src = opening ? heroAboutImage : heroDefaultImage;
      heroImage.alt = opening ? "Puente Colgante de Santa Fe al atardecer. Fotografía de TitiNicola, CC BY-SA 4.0." : "Ropa urbana en tonos neutros";
      window.setTimeout(() => heroImage.classList.remove("image-fade"), 1100);
    }, 300);
  });
  const cartOverlay=document.getElementById("cartOverlay");
  function openCart(){cartOverlay.classList.add("open");cartOverlay.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";}
  function closeCart(){cartOverlay.classList.remove("open");cartOverlay.setAttribute("aria-hidden","true");document.body.style.overflow="";}
  document.getElementById("cartOpen").addEventListener("click",openCart);
  document.getElementById("cartClose").addEventListener("click",closeCart);
  cartOverlay.addEventListener("click",e=>{if(e.target===cartOverlay)closeCart();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&cartOverlay.classList.contains("open"))closeCart();});
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("whatsappText").href = "https://wa.me/" + CONTACTS[0];
  document.getElementById("menuToggle").addEventListener("click", () => {
    const links = document.getElementById("navLinks");
    const open = links.classList.toggle("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", open);
  });
  document.querySelectorAll("#navLinks a").forEach(link => link.addEventListener("click", () => {
    document.getElementById("navLinks").classList.remove("open");
    document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  }));

  function renderFilters() {
    const filters = document.querySelector(".filters");
    filters.innerHTML = '<button class="filter active" data-filter="todos">Todos</button>' +
      categories.map(c => '<button class="filter" data-filter="' + esc(c.id) + '">' + esc(c.name) + '</button>').join("");
    filters.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
      filters.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      activeFilter = button.dataset.filter;
      renderProducts(activeFilter);
    }));
  }

  function renderProducts(filter) {
    const grid = document.getElementById("productGrid");
    const selectedFilter = filter || activeFilter;
    const visible = products.filter(p => (!selectedFilter || selectedFilter === "todos" || p.category_id === selectedFilter) && (!searchTerm || (p.name + " " + (p.description || "")).toLocaleLowerCase("es-AR").includes(searchTerm)));
    if (!visible.length) {
      grid.innerHTML = '<p class="empty-note">Todavía no hay prendas publicadas en esta categoría.</p>';
      return;
    }
    grid.innerHTML = visible.map(p => {
      const variants = (p.product_variants || []).filter(v => Number(v.stock) > 0);
      const options = variants.map(v => '<option value="' + esc(v.id) + '">' +
        esc([v.size, v.color].filter(Boolean).join(" · ") || "Única") + ' — ' + v.stock + ' disponibles</option>').join("");
      const category = categories.find(c => c.id === p.category_id);
      const availableStock = variants.reduce((sum, v) => sum + Number(v.stock || 0), 0);
      return '<article class="product"><div class="product-photo">' +
        (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') +
        '<span class="product-label">' + esc(category ? category.name : "SD_SANTA FE") + '</span></div>' +
        '<div class="product-info"><div><div class="product-name">' + esc(p.name) + '</div><div class="product-type">' +
        esc(p.description || "Urban & Sport") + '</div><div class="product-type">' + (availableStock ? availableStock + " disponibles" : "Sin stock") + '</div></div><div class="price">' + money(p.price) + '</div></div>' +
        '<button type="button" class="product-detail-link" data-detail="' + esc(p.id) + '">Ver detalles de la prenda</button>' +
        '<div class="product-controls"><select id="variant-' + esc(p.id) + '" aria-label="Elegir talle y color" ' +
        (variants.length ? "" : "disabled") + '>' + (options || '<option>Sin stock disponible</option>') + '</select>' +
        '<input type="number" id="qty-' + esc(p.id) + '" min="1" max="99" value="1" aria-label="Cantidad">' +
        '<button type="button" data-add="' + esc(p.id) + '" ' + (variants.length ? "" : "disabled") +
        '>Agregar al carrito</button></div></article>';
    }).join("");
    grid.querySelectorAll("[data-detail]").forEach(button => button.addEventListener("click", () => openProductDetail(button.dataset.detail)));
    grid.querySelectorAll(".product-photo").forEach(photo => photo.addEventListener("click", () => {
      const id = photo.closest(".product").querySelector("[data-detail]")?.dataset.detail;
      if (id) openProductDetail(id);
    }));
    grid.querySelectorAll("[data-add]").forEach(button => button.addEventListener("click", () => {
      const product = products.find(p => p.id === button.dataset.add);
      const variantId = document.getElementById("variant-" + product.id).value;
      const variant = (product.product_variants || []).find(v => v.id === variantId);
      const quantity = Math.max(1, Number(document.getElementById("qty-" + product.id).value || 1));
      if (!variant || quantity > Number(variant.stock)) {
        alert("La cantidad supera el stock disponible.");
        return;
      }
      const existing = cart.find(item => item.variant.id === variant.id);
      if (existing) {
        if (existing.quantity + quantity > Number(variant.stock)) {
          alert("No hay stock suficiente.");
          return;
        }
        existing.quantity += quantity;
      } else cart.push({product, variant, quantity});
      renderCart();
      const toast = document.getElementById("cartToast");
      toast.textContent = "Prenda agregada al carrito";
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    }));
  }

  function openProductDetail(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;
    const variants = (product.product_variants || []).filter(v => Number(v.stock) > 0);
    const category = categories.find(c => c.id === product.category_id);
    document.getElementById("detailImage").innerHTML = product.image_url
      ? '<img src="' + esc(product.image_url) + '" alt="' + esc(product.name) + '">'
      : '<div style="height:100%;display:grid;place-items:center;color:#777">Sin fotografía</div>';
    document.getElementById("detailContent").innerHTML =
      '<div class="detail-category">' + esc(category ? category.name : "SD_SANTA_FE") + '</div>' +
      '<h2 class="detail-title" id="detailTitle">' + esc(product.name) + '</h2>' +
      '<div class="detail-price">' + money(product.price) + '</div>' +
      '<p class="detail-description">' + esc(product.description || "Consultanos para conocer más detalles de esta prenda.") + '</p>' +
      '<div class="detail-fields"><label>Talle y color<select id="detailVariant" ' + (variants.length ? "" : "disabled") + '>' +
      (variants.length ? variants.map(v => '<option value="' + esc(v.id) + '">' + esc([v.size,v.color].filter(Boolean).join(" · ") || "Única") + ' — ' + v.stock + ' disponibles</option>').join("") : '<option>Sin stock disponible</option>') +
      '</select></label><label>Cantidad<input id="detailQuantity" type="number" min="1" max="99" value="1" ' + (variants.length ? "" : "disabled") + '></label></div>' +
      '<button class="button detail-add" id="detailAdd" type="button" ' + (variants.length ? "" : "disabled") + '>Agregar al carrito</button>';
    document.getElementById("detailAdd").addEventListener("click", () => {
      const variant = variants.find(v => v.id === document.getElementById("detailVariant").value);
      const quantity = Math.max(1, Number(document.getElementById("detailQuantity").value || 1));
      if (!variant || quantity > Number(variant.stock)) { alert("La cantidad supera el stock disponible."); return; }
      const existing = cart.find(item => item.variant.id === variant.id);
      if (existing) {
        if (existing.quantity + quantity > Number(variant.stock)) { alert("No hay stock suficiente."); return; }
        existing.quantity += quantity;
      } else cart.push({product,variant,quantity});
      renderCart();
      closeProductDetail();
      const toast = document.getElementById("cartToast");
      toast.textContent = "Prenda agregada al carrito";
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    });
    const overlay = document.getElementById("detailOverlay");
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden","false");
    document.body.style.overflow = "hidden";
    document.getElementById("detailClose").focus();
  }
  function closeProductDetail() {
    const overlay = document.getElementById("detailOverlay");
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
  }
  document.getElementById("detailClose").addEventListener("click", closeProductDetail);
  document.getElementById("detailOverlay").addEventListener("click", event => {
    if (event.target.id === "detailOverlay") closeProductDetail();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeProductDetail();
  });

  function renderCart() {
    const holder = document.getElementById("cartItems");
    holder.innerHTML = cart.length ? cart.map((item, index) =>
      '<div class="cart-row"><span><strong>' + esc(item.product.name) + '</strong><br>' +
      esc([item.variant.size, item.variant.color].filter(Boolean).join(" · ") || "Única") + '<br>Cantidad: ' + item.quantity +
      '<br><button data-remove="' + index + '">Quitar</button></span><strong>' + money(Number(item.product.price) * item.quantity) + '</strong></div>'
    ).join("") : '<p class="empty-note">Todavía no agregaste prendas.</p>';
    holder.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click", () => {
      cart.splice(Number(button.dataset.remove), 1);
      renderCart();
    }));
    const total = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cartTotal").textContent = money(total);
    const lines = cart.map(item => "• " + item.product.name + " — " +
      [item.variant.size, item.variant.color].filter(Boolean).join(" / ") + " x " + item.quantity +
      " — " + money(Number(item.product.price) * item.quantity));
    const message = "Hola! Quiero consultar por este pedido de SD_SANTA_FE:\n" + lines.join("\n") +
      "\nTotal estimado: " + money(total) + "\n¿Me confirman disponibilidad?";
    CONTACTS.forEach((number, index) => {
      const link = document.getElementById("waContact" + (index + 1));
      link.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
      link.style.opacity = cart.length ? "1" : ".45";
      link.style.pointerEvents = cart.length ? "auto" : "none";
    });
  }

  async function loadCatalog() {
    const grid = document.getElementById("productGrid");
    grid.innerHTML = '<p class="empty-note">Cargando prendas...</p>';
    try {
      const results = await Promise.all([
        db.from("categories").select("id,name,active").eq("active", true).order("name"),
        db.from("products").select("id,category_id,name,description,price,image_url,active,product_variants(id,size,color,stock)").eq("active", true).order("created_at", {ascending:false})
      ]);
      if (results[0].error) throw results[0].error;
      if (results[1].error) throw results[1].error;
      categories = results[0].data || [];
      products = results[1].data || [];
      renderFilters();
      renderProducts("todos");
    } catch (error) {
      console.error("Supabase catalog error", error);
      grid.innerHTML = '<p class="empty-note">No pudimos cargar las prendas. Revisá la conexión o las políticas de lectura de Supabase.</p>';
    }
  }
  document.getElementById("productSearch").addEventListener("input", event => {
    searchTerm = event.target.value.trim().toLocaleLowerCase("es-AR");
    renderProducts(activeFilter);
  });
  renderCart();
  loadCatalog();

})();
