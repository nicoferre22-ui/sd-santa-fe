// Catálogo público SD_SANTA FE conectado a Supabase.
(function () {
  const SUPABASE_URL = "https://pjvoxdppnffhnjuvohjc.supabase.co";
  const SUPABASE_KEY = "sb_publishable_yI5JXx8KxHYtsSBxjh84nQ_Y_98hIuq";
  const CONTACTS = ["5493424462049", "5493424632865"];
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const cart = [];
  let products = [];
  let categories = [];
  const money = v => new Intl.NumberFormat("es-AR", {style:"currency",currency:"ARS",maximumFractionDigits:0}).format(v || 0);
  const esc = v => String(v == null ? "" : v).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");

  document.getElementById("instagramLink").href = "https://www.instagram.com/sd_santafe/";
  document.getElementById("year").textContent = new Date().getFullYear();
  document.getElementById("whatsappFloat").href = "https://wa.me/" + CONTACTS[0];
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
      renderProducts(button.dataset.filter);
    }));
  }

  function renderProducts(filter) {
    const grid = document.getElementById("productGrid");
    const visible = products.filter(p => !filter || filter === "todos" || p.category_id === filter);
    if (!visible.length) {
      grid.innerHTML = '<p class="empty-note">Todavía no hay prendas publicadas en esta categoría.</p>';
      return;
    }
    grid.innerHTML = visible.map(p => {
      const variants = (p.product_variants || []).filter(v => Number(v.stock) > 0);
      const options = variants.map(v => '<option value="' + esc(v.id) + '">' +
        esc([v.size, v.color].filter(Boolean).join(" · ") || "Única") + ' — ' + v.stock + ' disponibles</option>').join("");
      const category = categories.find(c => c.id === p.category_id);
      return '<article class="product"><div class="product-photo">' +
        (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy">' : '') +
        '<span class="product-label">' + esc(category ? category.name : "SD_SANTA FE") + '</span></div>' +
        '<div class="product-info"><div><div class="product-name">' + esc(p.name) + '</div><div class="product-type">' +
        esc(p.description || "Urban & Sport") + '</div></div><div class="price">' + money(p.price) + '</div></div>' +
        '<div class="product-controls"><select id="variant-' + esc(p.id) + '" aria-label="Elegir talle y color" ' +
        (variants.length ? "" : "disabled") + '>' + (options || '<option>Sin stock disponible</option>') + '</select>' +
        '<input type="number" id="qty-' + esc(p.id) + '" min="1" max="99" value="1" aria-label="Cantidad">' +
        '<button type="button" data-add="' + esc(p.id) + '" ' + (variants.length ? "" : "disabled") +
        '>Agregar al carrito</button></div></article>';
    }).join("");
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
      document.getElementById("carrito").scrollIntoView({behavior:"smooth"});
    }));
  }

  function renderCart() {
    const holder = document.getElementById("cartItems");
    holder.innerHTML = cart.length ? cart.map((item, index) =>
      '<div class="cart-row"><span><strong>' + esc(item.product.name) + '</strong><br>' +
      esc([item.variant.size, item.variant.color].filter(Boolean).join(" · ") || "Única") + ' × ' + item.quantity +
      '</span><span>' + money(Number(item.product.price) * item.quantity) +
      ' <button data-remove="' + index + '">Quitar</button></span></div>'
    ).join("") : '<p class="empty-note">Todavía no agregaste prendas.</p>';
    holder.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click", () => {
      cart.splice(Number(button.dataset.remove), 1);
      renderCart();
    }));
    const total = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    document.getElementById("cartTotal").textContent = "Total: " + money(total);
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
  renderCart();
  loadCatalog();

  const byId = id => document.getElementById(id);
  let isAdmin = false;
  let adminProducts = [];
  async function verifyAdmin(session) {
    if (!session) { isAdmin = false; showAdmin(false); return; }
    const { data, error } = await db.from("profiles").select("id,full_name,role").eq("id",session.user.id).maybeSingle();
    if (error || !data || data.role !== "admin") {
      isAdmin = false;
      await db.auth.signOut();
      showAdmin(false);
      byId("loginMessage").textContent = "Este usuario no tiene permisos de administrador.";
      return;
    }
    isAdmin = true;
    byId("adminLogin").hidden = true;
    byId("adminPanel").hidden = false;
    byId("adminWelcome").textContent = "Sesión iniciada: " + (data.full_name || session.user.email);
    await loadAdminData();
  }
  function showAdmin(logged) {
    byId("adminLogin").hidden = logged;
    byId("adminPanel").hidden = !logged;
  }
  function adminMessage(id, message) { byId(id).textContent = message; }
  function resetProductForm() {
    byId("productForm").reset(); byId("editProductId").value = "";
    byId("productFormTitle").textContent = "Agregar producto";
  }
  function resetVariantForm() {
    byId("variantForm").reset(); byId("editVariantId").value = "";
    byId("variantStock").value = "0";
  }
  async function loadAdminData() {
    if (!isAdmin) return;
    const [cats, prods] = await Promise.all([
      db.from("categories").select("id,name,active").order("name"),
      db.from("products").select("id,category_id,name,description,price,image_url,active,product_variants(id,size,color,stock,sku)").order("created_at",{ascending:false})
    ]);
    if (cats.error || prods.error) {
      adminMessage("productMessage", (cats.error || prods.error).message);
      return;
    }
    categories = cats.data || [];
    adminProducts = prods.data || [];
    const activeCats = categories.filter(c => c.active);
    byId("productCategory").innerHTML = activeCats.map(c => '<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join("");
    byId("variantProduct").innerHTML = adminProducts.filter(p=>p.active).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join("");
    byId("adminProductList").innerHTML = adminProducts.map(p =>
      '<div class="admin-item"><div class="admin-item-main">'+(p.image_url?'<img src="'+esc(p.image_url)+'" alt="">':'')+
      '<span><strong>'+esc(p.name)+'</strong><small>'+money(p.price)+' · '+(p.active?'Publicado':'Oculto')+'</small></span></div>'+
      '<div class="admin-item-actions"><button type="button" data-edit-product="'+esc(p.id)+'">Editar</button>'+
      '<button type="button" data-toggle-product="'+esc(p.id)+'">'+(p.active?'Ocultar':'Publicar')+'</button></div></div>'
    ).join("") || '<p class="empty-note">Todavía no hay productos.</p>';
    byId("adminProductList").querySelectorAll("[data-edit-product]").forEach(b=>b.addEventListener("click",()=>{
      const p=adminProducts.find(x=>x.id===b.dataset.editProduct);
      byId("editProductId").value=p.id; byId("productName").value=p.name;
      byId("productDescription").value=p.description||""; byId("productPrice").value=p.price;
      byId("productCategory").value=p.category_id||""; byId("productImage").value=p.image_url||"";
      byId("productFormTitle").textContent="Editar producto";
      byId("productForm").scrollIntoView({behavior:"smooth"});
    }));
    byId("adminProductList").querySelectorAll("[data-toggle-product]").forEach(b=>b.addEventListener("click",async()=>{
      const p=adminProducts.find(x=>x.id===b.dataset.toggleProduct);
      const {error}=await db.from("products").update({active:!p.active,updated_at:new Date().toISOString()}).eq("id",p.id);
      if(error) return adminMessage("productMessage",error.message);
      await refreshCatalogAndAdmin();
    }));
    renderAdminVariants();
    byId("adminCategoryList").innerHTML=categories.map(c=>'<div class="admin-item"><span>'+esc(c.name)+' <small>'+(c.active?'Activa':'Oculta')+'</small></span><button type="button" data-toggle-category="'+esc(c.id)+'">'+(c.active?'Ocultar':'Activar')+'</button></div>').join("");
    byId("adminCategoryList").querySelectorAll("[data-toggle-category]").forEach(b=>b.addEventListener("click",async()=>{
      const c=categories.find(x=>x.id===b.dataset.toggleCategory);
      const {error}=await db.from("categories").update({active:!c.active}).eq("id",c.id);
      if(error) return adminMessage("categoryMessage",error.message);
      await loadAdminData(); await loadCatalog();
    }));
  }
  function renderAdminVariants() {
    const p=adminProducts.find(x=>x.id===byId("variantProduct").value) || adminProducts.find(x=>x.active);
    const list=byId("variantList");
    if(!p){list.innerHTML='<p class="empty-note">Primero agregá un producto.</p>';return;}
    byId("variantProduct").value=p.id;
    list.innerHTML=(p.product_variants||[]).map(v=>'<div class="admin-item"><span><strong>'+esc([v.size,v.color].filter(Boolean).join(" · ")||"Única")+'</strong><small>Stock: '+v.stock+'</small></span><div class="admin-item-actions"><button type="button" data-edit-variant="'+esc(v.id)+'">Editar</button><button type="button" data-delete-variant="'+esc(v.id)+'">Eliminar</button></div></div>').join("")||'<p class="empty-note">No hay talles/colores cargados.</p>';
    list.querySelectorAll("[data-edit-variant]").forEach(b=>b.addEventListener("click",()=>{
      const v=(p.product_variants||[]).find(x=>x.id===b.dataset.editVariant);
      byId("editVariantId").value=v.id;byId("variantSize").value=v.size||"";
      byId("variantColor").value=v.color||"";byId("variantStock").value=v.stock;
      byId("variantForm").scrollIntoView({behavior:"smooth"});
    }));
    list.querySelectorAll("[data-delete-variant]").forEach(b=>b.addEventListener("click",async()=>{
      if(!confirm("¿Eliminar esta variante?"))return;
      const {error}=await db.from("product_variants").delete().eq("id",b.dataset.deleteVariant);
      if(error)return adminMessage("variantMessage",error.message);
      await refreshCatalogAndAdmin();
    }));
  }
  async function refreshCatalogAndAdmin(){await loadCatalog();await loadAdminData();}
  byId("adminLoginForm").addEventListener("submit",async e=>{
    e.preventDefault();adminMessage("loginMessage","Ingresando...");
    const {data,error}=await db.auth.signInWithPassword({email:byId("adminEmail").value,password:byId("adminPassword").value});
    if(error){adminMessage("loginMessage","No se pudo iniciar sesión. Revisá email y contraseña.");return;}
    await verifyAdmin(data.session);
  });
  byId("adminLogout").addEventListener("click",async()=>{await db.auth.signOut();isAdmin=false;showAdmin(false);});
  byId("productForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!isAdmin)return;
    const id=byId("editProductId").value;
    let imageUrl=byId("productImage").value.trim()||null;
    const imageFile=byId("productImageFile").files[0];
    if(imageFile){
      if(!imageFile.type.startsWith("image/")){adminMessage("productMessage","Seleccioná un archivo de imagen.");return;}
      if(imageFile.size>5*1024*1024){adminMessage("productMessage","La imagen debe pesar menos de 5 MB.");return;}
      const safeName=imageFile.name.toLowerCase().replace(/[^a-z0-9._-]/g,"-");
      const filePath=Date.now()+"-"+safeName;
      const {error:uploadError}=await db.storage.from("product-images").upload(filePath,imageFile,{upsert:true,contentType:imageFile.type});
      if(uploadError){adminMessage("productMessage","No se pudo subir la imagen: "+uploadError.message+" Revisá el bucket y sus políticas.");return;}
      imageUrl=db.storage.from("product-images").getPublicUrl(filePath).data.publicUrl;
    }
    const payload={name:byId("productName").value.trim(),description:byId("productDescription").value.trim(),price:Number(byId("productPrice").value),category_id:byId("productCategory").value||null,image_url:imageUrl,active:true,updated_at:new Date().toISOString()};
    const result=id?await db.from("products").update(payload).eq("id",id):await db.from("products").insert(payload);
    if(result.error){adminMessage("productMessage",result.error.message);return;}
    adminMessage("productMessage","Producto guardado correctamente.");resetProductForm();await refreshCatalogAndAdmin();
  });
  byId("cancelProductEdit").addEventListener("click",resetProductForm);
  byId("variantProduct").addEventListener("change",renderAdminVariants);
  byId("variantForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!isAdmin)return;
    const id=byId("editVariantId").value;
    const payload={product_id:byId("variantProduct").value,size:byId("variantSize").value.trim(),color:byId("variantColor").value.trim(),stock:Number(byId("variantStock").value)};
    const result=id?await db.from("product_variants").update(payload).eq("id",id):await db.from("product_variants").insert(payload);
    if(result.error){adminMessage("variantMessage",result.error.message);return;}
    adminMessage("variantMessage","Variante guardada.");resetVariantForm();await refreshCatalogAndAdmin();
  });
  byId("cancelVariantEdit").addEventListener("click",resetVariantForm);
  byId("categoryForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!isAdmin)return;
    const {error}=await db.from("categories").insert({name:byId("categoryName").value.trim(),active:true});
    if(error){adminMessage("categoryMessage",error.message);return;}
    byId("categoryForm").reset();adminMessage("categoryMessage","Categoría agregada.");await loadAdminData();await loadCatalog();
  });
  document.querySelectorAll("[data-admin-tab]").forEach(button=>button.addEventListener("click",()=>{
    document.querySelectorAll("[data-admin-tab]").forEach(b=>b.classList.toggle("active",b===button));
    byId("adminProductsTab").hidden=button.dataset.adminTab!=="products";
    byId("adminCategoriesTab").hidden=button.dataset.adminTab!=="categories";
  }));
  db.auth.getSession().then(({data})=>verifyAdmin(data.session));
})();