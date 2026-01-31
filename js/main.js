// Page fade-in
window.addEventListener("load", () => document.body.classList.add("loaded"));

// Active nav highlight
(function () {
  const file = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("a[data-nav]").forEach(a => {
    if (a.getAttribute("href") === file) a.classList.add("active");
  });
})();

// Navbar shadow on scroll
(function(){
  const navbar = document.querySelector(".navbar");
  if(!navbar) return;
  const onScroll = () => navbar.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive:true });
})();

// Mobile menu toggle
(function () {
  const btn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (!btn || !mobileNav) return;

  btn.addEventListener("click", () => {
    mobileNav.style.display = (mobileNav.style.display === "block") ? "none" : "block";
  });
})();

// Scroll reveal + stagger
(function () {
  const items = document.querySelectorAll(".reveal, .stagger");
  if (!items.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => e.isIntersecting && e.target.classList.add("show"));
  }, { threshold: 0.12 });

  items.forEach(el => io.observe(el));
})();

// Back to top
(function(){
  const btn = document.getElementById("toTop");
  if(!btn) return;

  const toggle = () => btn.classList.toggle("show", window.scrollY > 300);
  toggle();
  window.addEventListener("scroll", toggle, { passive:true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
})();

/* Typed Text (Home) */
(function(){
  const el = document.getElementById("typed");
  if(!el) return;

  const words = (el.getAttribute("data-words") || "")
    .split("|").map(s => s.trim()).filter(Boolean);
  if(!words.length) return;

  let w = 0, i = 0, deleting = false;
  const tick = () => {
    const word = words[w];
    if(!deleting){
      i++;
      el.textContent = word.slice(0, i);
      if(i === word.length){ deleting = true; return setTimeout(tick, 900); }
    } else {
      i--;
      el.textContent = word.slice(0, i);
      if(i === 0){ deleting = false; w = (w + 1) % words.length; }
    }
    setTimeout(tick, deleting ? 45 : 70);
  };
  tick();
})();

/* Modal (Home + Projects) with image support */
(function(){
  const modal = document.getElementById("projectModal");
  if(!modal) return;

  const titleEl = document.getElementById("modalTitle");
  const subEl = document.getElementById("modalSub");
  const tagsEl = document.getElementById("modalTags");
  const stackEl = document.getElementById("modalStack");
  const featuresEl = document.getElementById("modalFeatures");
  const linksEl = document.getElementById("modalLinks");
  const closeBtn = document.getElementById("modalClose");
  const imgWrap = document.getElementById("modalMedia");
  const imgEl = document.getElementById("modalImg");

  const required = [titleEl, subEl, tagsEl, stackEl, featuresEl, linksEl, closeBtn, imgWrap, imgEl];
  if(required.some(x => !x)) return;

  const addTag = (parent, text) => {
    const span = document.createElement("span");
    span.className = "tag";
    span.textContent = text;
    parent.appendChild(span);
  };

  const addLink = (href, text) => {
    if(!href || href === "#") return;
    const a = document.createElement("a");
    a.className = "small-btn";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = text;
    linksEl.appendChild(a);
  };

  const openModal = (data) => {
    titleEl.textContent = data.title || "Project";
    subEl.textContent = data.desc || "";

    // image
    if(data.image){
      imgEl.src = data.image;
      imgWrap.style.display = "block";
    } else {
      imgEl.removeAttribute("src");
      imgWrap.style.display = "none";
    }

    tagsEl.innerHTML = "";
    (data.tags || []).forEach(t => addTag(tagsEl, t));

    stackEl.innerHTML = "";
    (data.stack || []).forEach(t => addTag(stackEl, t));

    featuresEl.innerHTML = "";
    (data.features || []).forEach(f => {
      const li = document.createElement("li");
      li.textContent = f;
      featuresEl.appendChild(li);
    });

    linksEl.innerHTML = "";
    addLink(data.github, "GitHub");
    addLink(data.demo, "Live Demo");
    addLink(data.video, "Video");

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.classList.remove("show");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-modal='project']").forEach(card => {
    card.addEventListener("click", () => {
      const data = {
        title: card.getAttribute("data-title"),
        desc: card.getAttribute("data-desc"),
        image: card.getAttribute("data-image"),
        tags: (card.getAttribute("data-tags") || "").split(",").map(s=>s.trim()).filter(Boolean),
        stack: (card.getAttribute("data-stack") || "").split(",").map(s=>s.trim()).filter(Boolean),
        features: (card.getAttribute("data-features") || "").split("|").map(s=>s.trim()).filter(Boolean),
        github: card.getAttribute("data-github"),
        demo: card.getAttribute("data-demo"),
        video: card.getAttribute("data-video"),
      };
      openModal(data);
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => e.target === modal && closeModal());
  window.addEventListener("keydown", (e) => e.key === "Escape" && modal.classList.contains("show") && closeModal());
})();

/* Projects page controls: filter + search + sort */
(function(){
  const cards = Array.from(document.querySelectorAll("[data-project]"));
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const searchInput = document.getElementById("projectSearch");
  const sortSelect = document.getElementById("projectSort");
  if(!cards.length) return;

  let activeFilter = "all";
  let query = "";
  let sort = "featured";

  const getTitle = (card) => (card.getAttribute("data-title") || "").toLowerCase();
  const getText = (card) => ((card.getAttribute("data-desc") || "") + " " + (card.getAttribute("data-tags") || "")).toLowerCase();

  const apply = () => {
    const filtered = cards.filter(card => {
      const type = card.getAttribute("data-project") || "";
      const matchesFilter = (activeFilter === "all") || type.includes(activeFilter);
      const matchesQuery = !query || getTitle(card).includes(query) || getText(card).includes(query);
      return matchesFilter && matchesQuery;
    });

    // sort
    const sorted = filtered.sort((a, b) => {
      const aT = a.getAttribute("data-title") || "";
      const bT = b.getAttribute("data-title") || "";
      if(sort === "az") return aT.localeCompare(bT);
      if(sort === "za") return bT.localeCompare(aT);
      return 0; // featured: keep HTML order
    });

    // hide all, then show sorted
    cards.forEach(c => c.style.display = "none");
    sorted.forEach(c => c.style.display = "block");
  };

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter");
      apply();
    });
  });

  if(searchInput){
    searchInput.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      apply();
    });
  }

  if(sortSelect){
    sortSelect.addEventListener("change", (e) => {
      sort = e.target.value;
      apply();
    });
  }

  apply();
})();
