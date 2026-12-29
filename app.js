(function () {
  const baseSkills = window.VIDEO_SKILLS || [];
  const autoNew = Array.isArray(window.AUTO_NEW_SKILLS) ? window.AUTO_NEW_SKILLS : [];
  const autoVideos = window.AUTO_SAMPLE_VIDEOS || {};
  const skills = [...baseSkills, ...autoNew].map((s) => {
    if (!s.realVideo && autoVideos[s.id]) {
      return { ...s, realVideo: autoVideos[s.id] };
    }
    return s;
  });
  const groups = window.VIDEO_SKILL_GROUPS || [];
  const categories = window.VIDEO_SKILLS_CATEGORIES || [];
  const extraFilters = window.VIDEO_EXTRA_FILTERS || {};
  const combos = window.SKILL_COMBOS || [];

  const FAV_KEY = "ai_video_skills_favs_v1";
  let savedFavs = [];
  try {
    savedFavs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    if (!Array.isArray(savedFavs)) savedFavs = [];
  } catch {
    savedFavs = [];
  }

  const state = {
    group: "all",
    category: "all",
    length: "all",
    audio: "all",
    cost: "all",
    arabic: "all",
    search: "",
    onlyReal: false,
    onlyFavs: false,
    favorites: new Set(savedFavs),
    aspect: "16:9",
    picker: { goal: "all", ratio: "all", look: "all" },
    compareIds: [],
    heroIndex: 0,
    modalSkillId: null,
    modalPlaying: true,
    modalTime: 0,
    modalAspect: "16:9"
  };

  const heroIds = [
    "video-zack-d-3d-explainer",
    "arabic-cinematic-documentary",
    "video-fern-3d-noir-documentary",
    "video-vox-editorial-explainer",
    "video-ghibli-anime-cooking-asmr",
    "video-zelva-25d-parallax-story"
  ];

  // Track visible card canvases for lightweight rendering
  const visibleCanvases = new Map();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        const id = el.dataset.skillId;
        if (entry.isIntersecting) visibleCanvases.set(el, id);
        else visibleCanvases.delete(el);
      });
    },
    { threshold: 0.05 }
  );

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 2500);
  }

  function copyText(text, label) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(`تم نسخ ${label} بنجاح`))
      .catch(() => showToast("تعذّر النسخ التلقائي — حدّد النص وانسخه يدوياً"));
  }

  function downloadSkillMd(skill) {
    const raw = (window.RAW_SKILL_DOCS && window.RAW_SKILL_DOCS[skill.id]) || null;
    const content =
      raw ||
      `---\nname: ${skill.id}\ndescription: ${skill.summary}\n---\n\n# ${skill.name}\n\n${skill.whyUse}\n\n## Prompt\n\n${skill.samplePromptEn}\n`;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${skill.id}-SKILL.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`تم تحميل ${skill.id}-SKILL.md`);
  }

  // Hero reel dots
  function setupHeroReel() {
    const dotsWrap = document.getElementById("heroReelDots");
    dotsWrap.innerHTML = "";
    heroIds.forEach((id, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hero-reel-dot" + (idx === state.heroIndex ? " active" : "");
      btn.ariaLabel = `عرض ${id}`;
      btn.addEventListener("click", () => {
        state.heroIndex = idx;
        updateHeroHud();
      });
      dotsWrap.appendChild(btn);
    });
    updateHeroHud();
    setInterval(() => {
      state.heroIndex = (state.heroIndex + 1) % heroIds.length;
      updateHeroHud();
    }, 4500);

    document.getElementById("heroOpenBtn").addEventListener("click", () => {
      openDetailModal(heroIds[state.heroIndex]);
    });
  }

  function updateHeroHud() {
    const id = heroIds[state.heroIndex];
    const s = skills.find((x) => x.id === id);
    if (s) {
      document.getElementById("heroSkillLabel").textContent = s.enName;
      document.getElementById("heroRatioLabel").textContent = s.bestRatio;
    }
    document.querySelectorAll(".hero-reel-dot").forEach((d, idx) => {
      d.classList.toggle("active", idx === state.heroIndex);
    });
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites]));
    } catch {}
    const el = document.getElementById("favCountText");
    if (el) el.textContent = String(state.favorites.size);
  }

  function toggleFavorite(skillId) {
    if (state.favorites.has(skillId)) {
      state.favorites.delete(skillId);
      showToast("تمت إزالة المهارة من المفضلة");
    } else {
      state.favorites.add(skillId);
      showToast("تم حفظ المهارة في المفضلة ★");
    }
    saveFavorites();
    renderGrid();
    if (state.modalSkillId === skillId) syncModalFavButton();
  }

  function syncModalFavButton() {
    const btn = document.getElementById("modalFavBtn");
    if (!btn) return;
    const isFav = state.favorites.has(state.modalSkillId);
    btn.textContent = isFav ? "★ محفوظة في المفضلة" : "☆ حفظ بالمفضلة";
    btn.classList.toggle("btn-primary", isFav);
    btn.classList.toggle("btn-ghost", !isFav);
  }

  function shareSkillLink(skillId) {
    const url = new URL(window.location.href);
    url.searchParams.set("skill", skillId);
    copyText(url.toString(), "رابط الاستايل المباشر");
  }

  function getGroupMeta(group) {
    if (group === "editing") return { label: "مونتاج وإخراج", cls: "group-editing" };
    if (group === "threejs") return { label: "3D / WebGL", cls: "group-threejs" };
    if (group === "design") return { label: "تصميم ومخططات", cls: "group-design" };
    return { label: "موشن جرافيك", cls: "group-motion" };
  }

  // Smart Style Picker scoring (focused on video/motion skills)
  function scoreSkill(skill) {
    if (skill.group === "threejs" || skill.group === "design") return 0;
    let score = 50;
    const { goal, ratio, look } = state.picker;
    if (goal !== "all") {
      if (skill.goals.includes(goal)) score += 30;
      else score -= 18;
    }
    if (ratio !== "all") {
      if (skill.bestRatio === ratio) score += 16;
      else if (skill.ratios.includes(ratio)) score += 8;
      else score -= 22;
    }
    if (look !== "all") {
      if (skill.looks.includes(look)) score += 22;
      else score -= 15;
    }
    if (skill.realVideo) score += 4;
    return Math.max(12, Math.min(99, score));
  }

  function renderRecommendations() {
    const ranked = skills
      .map((skill) => ({ skill, score: scoreSkill(skill) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    const isDefault =
      state.picker.goal === "all" && state.picker.ratio === "all" && state.picker.look === "all";
    document.getElementById("recSummaryText").textContent = isDefault
      ? "تم عرض أعلى 3 استايلات شائعة — اختر خياراتك بالأعلى لتخصيص الترشيح فوراً"
      : "تم تحديث الترشيحات بناءً على هدفك والأبعاد والطابع البصري";

    const grid = document.getElementById("recGrid");
    grid.innerHTML = "";
    ranked.forEach(({ skill, score }, i) => {
      const card = document.createElement("div");
      card.className = "rec-card";
      card.innerHTML = `
        <div class="rec-top">
          <span class="rec-rank">الترشيح #${i + 1}</span>
          <span class="match-badge">مطابقة ${score}%</span>
        </div>
        <h4>${skill.name}</h4>
        <p>${skill.whyUse}</p>
        <div class="rec-actions">
          <button type="button" class="btn btn-primary btn-sm" data-open="${skill.id}">معاينة الاستايل</button>
          <button type="button" class="btn btn-subtle btn-sm" data-copy="${skill.id}">نسخ الأمر</button>
        </div>
      `;
      card.querySelector("[data-open]").addEventListener("click", () => openDetailModal(skill.id));
      card.querySelector("[data-copy]").addEventListener("click", () => copyText(skill.samplePromptAr, "الأمر"));
      grid.appendChild(card);
    });
  }

  function setupPicker() {
    document.querySelectorAll(".choice-list").forEach((list) => {
      const key = list.dataset.filter;
      list.querySelectorAll(".choice-pill").forEach((pill) => {
        pill.addEventListener("click", () => {
          state.picker[key] = pill.dataset.value;
          list.querySelectorAll(".choice-pill").forEach((p) => p.classList.remove("active"));
          pill.classList.add("active");
          renderRecommendations();
        });
      });
    });

    document.getElementById("resetPickerBtn").addEventListener("click", () => {
      state.picker = { goal: "all", ratio: "all", look: "all" };
      document.querySelectorAll(".choice-list").forEach((list) => {
        list.querySelectorAll(".choice-pill").forEach((p) => {
          p.classList.toggle("active", p.dataset.value === "all");
        });
      });
      renderRecommendations();
    });

    renderRecommendations();
  }

  // Skill Combos Section
  function renderCombos() {
    const grid = document.getElementById("combosGrid");
    if (!grid) return;
    grid.innerHTML = "";
    combos.forEach((combo) => {
      const card = document.createElement("article");
      card.className = "combo-card";
      card.innerHTML = `
        <div class="combo-top">
          <span class="mini-pill group-motion">${combo.badge}</span>
          <span class="combo-meta">${combo.time} • ${combo.cost}</span>
        </div>
        <h3>${combo.title}</h3>
        <p class="combo-desc">${combo.desc}</p>
        <div class="combo-steps">
          ${combo.steps
            .map(
              (st) => `
            <button type="button" class="combo-step-btn" data-open-step="${st.id}">
              <span class="combo-step-role">${st.role}</span>
              <span class="combo-step-id">${st.id}</span>
            </button>`
            )
            .join("")}
        </div>
        <div class="combo-actions">
          <button type="button" class="btn btn-primary btn-sm" data-copy-combo="${combo.id}">نسخ أمر الوصفة كاملة</button>
          <button type="button" class="btn btn-ghost btn-sm" data-compare-combo="${combo.id}">مقارنة مهارات الوصفة</button>
        </div>
      `;

      card.querySelectorAll("[data-open-step]").forEach((btn) => {
        btn.addEventListener("click", () => openDetailModal(btn.dataset.openStep));
      });
      card.querySelector("[data-copy-combo]").addEventListener("click", () => {
        copyText(combo.prompt, `أمر وصفة «${combo.title}»`);
      });
      card.querySelector("[data-compare-combo]").addEventListener("click", () => {
        state.compareIds = combo.steps.map((s) => s.id).slice(0, 3);
        updateCompareUI();
        renderGrid();
        openCompareModal();
      });

      grid.appendChild(card);
    });
  }

  // Primary Group Switcher
  function renderGroupSwitcher() {
    const wrap = document.getElementById("groupSwitcher");
    if (!wrap) return;
    wrap.innerHTML = "";
    groups.forEach((g) => {
      const count = g.id === "all" ? skills.length : skills.filter((s) => s.group === g.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "group-card-btn" + (state.group === g.id ? " active" : "");
      btn.dataset.group = g.id;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(state.group === g.id));
      btn.innerHTML = `
        <div class="group-card-top">
          <strong>${g.label}</strong>
          <span class="group-count">${count} مهارة</span>
        </div>
        <span class="group-card-desc">${g.desc}</span>
      `;
      btn.addEventListener("click", () => {
        state.group = g.id;
        state.category = "all";
        renderGroupSwitcher();
        renderCategoryTabs();
        renderGrid();
      });
      wrap.appendChild(btn);
    });
  }

  // Category Tabs
  function renderCategoryTabs() {
    const wrap = document.getElementById("categoryTabs");
    wrap.innerHTML = "";
    const pool = state.group === "all" ? skills : skills.filter((s) => s.group === state.group);
    categories.forEach((cat) => {
      const count = cat.id === "all" ? pool.length : pool.filter((s) => s.category === cat.id).length;
      if (cat.id !== "all" && count === 0) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-tab" + (state.category === cat.id ? " active" : "");
      btn.textContent = `${cat.label} (${count})`;
      btn.addEventListener("click", () => {
        state.category = cat.id;
        renderCategoryTabs();
        renderGrid();
      });
      wrap.appendChild(btn);
    });
  }

  // Extra Smart Classification Selects
  function setupExtraFilters() {
    const map = [
      ["filterLength", "length"],
      ["filterAudio", "audio"],
      ["filterCost", "cost"],
      ["filterArabic", "arabic"]
    ];
    map.forEach(([elId, key]) => {
      const sel = document.getElementById(elId);
      if (!sel || !extraFilters[key]) return;
      sel.innerHTML = extraFilters[key]
        .map((opt) => `<option value="${opt.id}">${opt.label}</option>`)
        .join("");
      sel.value = state[key];
      sel.addEventListener("change", (e) => {
        state[key] = e.target.value;
        syncResetExtraBtn();
        renderGrid();
      });
    });

    const resetBtn = document.getElementById("resetExtraFiltersBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.length = "all";
        state.audio = "all";
        state.cost = "all";
        state.arabic = "all";
        map.forEach(([elId]) => {
          const sel = document.getElementById(elId);
          if (sel) sel.value = "all";
        });
        syncResetExtraBtn();
        renderGrid();
      });
    }
    syncResetExtraBtn();
  }

  function syncResetExtraBtn() {
    const hasAny =
      state.length !== "all" ||
      state.audio !== "all" ||
      state.cost !== "all" ||
      state.arabic !== "all";
    const resetBtn = document.getElementById("resetExtraFiltersBtn");
    if (resetBtn) resetBtn.classList.toggle("hidden", !hasAny);
  }

  // Catalog Grid
  function renderGrid() {
    const q = state.search.trim().toLowerCase();
    const filtered = skills.filter((s) => {
      if (state.group !== "all" && s.group !== state.group) return false;
      if (state.category !== "all" && s.category !== state.category) return false;
      if (state.length !== "all" && s.length !== state.length) return false;
      if (state.audio !== "all" && s.audio !== state.audio) return false;
      if (state.cost !== "all" && s.cost !== state.cost) return false;
      if (state.arabic !== "all" && s.arabic !== state.arabic) return false;
      if (state.onlyReal && !s.realVideo) return false;
      if (state.onlyFavs && !state.favorites.has(s.id)) return false;
      if (!q) return true;
      const hay = `${s.id} ${s.name} ${s.enName} ${s.summary} ${s.engine} ${s.tools.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    document.getElementById("resultsCount").textContent = `عرض ${filtered.length} من أصل ${skills.length} مهارة`;
    document.getElementById("emptyState").classList.toggle("hidden", filtered.length > 0);

    const grid = document.getElementById("skillsGrid");
    observer.disconnect();
    visibleCanvases.clear();
    grid.innerHTML = "";

    filtered.forEach((skill) => {
      const gm = getGroupMeta(skill.group);
      const isCompared = state.compareIds.includes(skill.id);
      const isFav = state.favorites.has(skill.id);
      const card = document.createElement("article");
      card.className = "skill-card";
      card.innerHTML = `
        <div class="card-preview-wrap ${state.aspect === "9:16" ? "portrait-mode" : ""}" data-open="${skill.id}">
          <canvas data-skill-id="${skill.id}" aria-label="معاينة ${skill.name}"></canvas>
          <div class="preview-overlay-top">
            <span class="mini-pill ${gm.cls}">${gm.label}</span>
            ${skill.realVideo ? `<span class="mini-pill real-mp4">فيديو حقيقي MP4</span>` : `<span class="mini-pill">${skill.bestRatio}</span>`}
          </div>
          <span class="play-hover-hint">اضغط للمعاينة الكاملة</span>
        </div>
        <div class="card-body">
          <div class="card-id">${skill.id}</div>
          <h3 class="card-title">${skill.name}</h3>
          <p class="card-summary">${skill.summary}</p>
          <div class="card-meta-row">
            <span class="tag-chip">${skill.engine}</span>
            <span class="tag-chip">${skill.duration}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-open="${skill.id}">معاينة</button>
            <button type="button" class="icon-btn ${isFav ? "fav-active" : ""}" data-fav="${skill.id}" title="حفظ بالمفضلة">${isFav ? "★" : "☆"}</button>
            <button type="button" class="icon-btn ${isCompared ? "active" : ""}" data-compare="${skill.id}">${isCompared ? "✓" : "مقارنة"}</button>
            <button type="button" class="icon-btn" data-download="${skill.id}" title="تحميل SKILL.md">تحميل</button>
          </div>
        </div>
      `;

      card.querySelectorAll("[data-open]").forEach((el) => el.addEventListener("click", () => openDetailModal(skill.id)));
      card.querySelector("[data-fav]").addEventListener("click", () => toggleFavorite(skill.id));
      card.querySelector("[data-compare]").addEventListener("click", () => toggleCompare(skill.id));
      card.querySelector("[data-download]").addEventListener("click", () => downloadSkillMd(skill));

      const canvas = card.querySelector("canvas");
      observer.observe(canvas);
      grid.appendChild(card);
    });
  }

  // Compare logic
  function toggleCompare(skillId) {
    const idx = state.compareIds.indexOf(skillId);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
    } else {
      if (state.compareIds.length >= 3) {
        showToast("يمكنك مقارنة 3 مهارات كحد أقصى في نفس الوقت");
        return;
      }
      state.compareIds.push(skillId);
    }
    updateCompareUI();
    renderGrid();
    if (state.modalSkillId === skillId) syncModalCompareButton();
  }

  function updateCompareUI() {
    document.getElementById("compareCountBadge").textContent = String(state.compareIds.length);
    const tray = document.getElementById("compareTray");
    const items = document.getElementById("compareTrayItems");
    tray.classList.toggle("hidden", state.compareIds.length === 0);
    items.innerHTML = "";
    state.compareIds.forEach((id) => {
      const s = skills.find((x) => x.id === id);
      if (!s) return;
      const chip = document.createElement("span");
      chip.className = "tray-chip";
      chip.innerHTML = `${s.name.split(" (")[0]} <button type="button" aria-label="إزالة">×</button>`;
      chip.querySelector("button").addEventListener("click", () => toggleCompare(id));
      items.appendChild(chip);
    });
  }

  function openCompareModal() {
    if (state.compareIds.length === 0) {
      showToast("أضف مهارة أو أكثر أولاً من زر «مقارنة»");
      return;
    }
    const grid = document.getElementById("compareGrid");
    grid.innerHTML = "";
    state.compareIds.forEach((id) => {
      const s = skills.find((x) => x.id === id);
      if (!s) return;
      const col = document.createElement("div");
      col.className = "compare-col";
      col.innerHTML = `
        <canvas data-compare-canvas="${s.id}"></canvas>
        <div class="compare-col-body">
          <strong>${s.name}</strong>
          <div class="card-id">${s.id}</div>
          <div class="compare-row"><span>المحرك والتقنية</span>${s.engine}</div>
          <div class="compare-row"><span>المدة المثالية</span>${s.duration}</div>
          <div class="compare-row"><span>الأبعاد</span>${s.ratios.join(" / ")}</div>
          <div class="compare-row"><span>الصوت والتعليق</span>${s.voiceover}</div>
          <div class="compare-row"><span>أفضل استخدام</span>${s.whyUse}</div>
          <button type="button" class="btn btn-primary btn-sm" data-open-from-compare="${s.id}">فتح المعاينة الكاملة</button>
        </div>
      `;
      col.querySelector("[data-open-from-compare]").addEventListener("click", () => {
        document.getElementById("compareModal").classList.add("hidden");
        openDetailModal(s.id);
      });
      grid.appendChild(col);
    });
    document.getElementById("compareModal").classList.remove("hidden");
  }

  // Detail Modal
  function syncModalCompareButton() {
    const btn = document.getElementById("modalCompareToggleBtn");
    const added = state.compareIds.includes(state.modalSkillId);
    btn.textContent = added ? "✓ مضافة للمقارنة (إزالة)" : "إضافة للمقارنة";
  }

  function setModalMediaTab(tab) {
    const skill = skills.find((s) => s.id === state.modalSkillId);
    if (!skill) return;
    document.querySelectorAll("[data-media-tab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mediaTab === tab);
    });
    const canvas = document.getElementById("modalPreviewCanvas");
    const video = document.getElementById("modalRealVideo");
    const controls = document.getElementById("modalLiveControls");
    const pathNote = document.getElementById("realVideoPathNote");

    if (tab === "real" && skill.realVideo) {
      canvas.classList.add("hidden");
      controls.classList.add("hidden");
      video.classList.remove("hidden");
      video.src = encodeURI(skill.realVideo.src);
      pathNote.classList.remove("hidden");
      pathNote.textContent = `${skill.realVideo.label} — المسار: ${skill.realVideo.src}`;
    } else {
      video.pause();
      video.classList.add("hidden");
      pathNote.classList.add("hidden");
      canvas.classList.remove("hidden");
      controls.classList.remove("hidden");
    }
  }

  function buildExampleBlueprint(skill) {
    const customMap = {
      "video-zack-d-3d-explainer": {
        title: "ماذا يحدث لو ابتلعت قطعة مغناطيس صغيرة؟",
        hook: "الهوك: «ثانية واحدة داخل معدتك تكفي لتغيير كل شيء…»",
        concept: "مقطع عرضي 3D شبه شفاف للجهاز الهضمي مع توهج أحمر وحركة Zoom سريعة وكابشن كلمة بكلمة (45 ثانية، 9:16)."
      },
      "arabic-cinematic-documentary": {
        title: "المدينة المفقودة تحت رمال الربع الخالي",
        hook: "الهوك: «قبل 3000 عام، اختفت قافلة كاملة ولم يُعثر إلا على هذه العلامة…»",
        concept: "5 خطوات متكاملة: عنوان مشوق، تعليق عربي فصيح، صور 4K بلمسة 35mm ذهبية/زرقاء، وتحريك كاميرا 2.5D بطيء."
      },
      "video-fern-3d-noir-documentary": {
        title: "لغز الرحلة التي اختفت من شاشة الرادار 14 دقيقة",
        hook: "الهوك: «في الساعة 02:14 صباحاً، انقطع الصوت… وبقيت الإشارة تتجه شرقاً.»",
        concept: "خريطة تكتيكية مظلمة 3D مع مسار رادار أحمر متقطع، بطاقات تحقيق HUD، وسرد هادئ تصاعدي."
      },
      "video-engineered-within-3d-cutaway": {
        title: "كيف يمنع قفل الباب العادي مليون مفتاح خطأ؟",
        hook: "الهوك: «خلف هذه القطعة المعدنية الصغيرة 5 دبابيس تحسم الدخول أو الإغلاق.»",
        concept: "تفكيك 3D Exploded View لقفل الباب مع هيكل X-ray شفاف وأسهم حركة ميكانيكية مضيئة."
      },
      "video-vox-editorial-explainer": {
        title: "كيف تغيّر الكابل البحري حياة مدينة كاملة؟",
        hook: "الهوك: «99% من الإنترنت الذي تستخدمه الآن يمر عبر هذا السلك الرفيع.»",
        concept: "كولاج خرائط صحفية على ورق كريمي مع تظليل ماركر أصفر متحرك ورسوم بيانية متصاعدة."
      },
      "video-ghibli-anime-cooking-asmr": {
        title: "كوب شاي بالنعناع في شرفة ممطرة ليلاً",
        hook: "الهوك: صوت مطر هادئ + إضاءة فانوس دافئة بدون أي كلام.",
        concept: "صورة أنمي جواش بتقنية 2.5D مع بخار متعرج ومطر متساقط ومؤثرات ASMR مريحة."
      }
    };
    const c = customMap[skill.id];
    if (c) return c;
    return {
      title: `فيديو تجريبي مقترح لاستعراض ${skill.name}`,
      hook: "الهوك: ابدأ بأقوى لحظة بصرية أو سؤال صادم في أول ثانيتين لجذب الانتباه.",
      concept: `${skill.summary} (الأبعاد المفضلة: ${skill.bestRatio} • المدة: ${skill.duration}).`
    };
  }

  function openDetailModal(skillId) {
    const skill = skills.find((s) => s.id === skillId);
    if (!skill) return;
    state.modalSkillId = skillId;
    state.modalPlaying = true;
    state.modalTime = 0;
    state.modalAspect = skill.bestRatio || "16:9";

    document.getElementById("modalTitle").textContent = skill.name;
    document.getElementById("modalEnName").textContent = `${skill.enName} • ${skill.id}`;
    document.getElementById("modalSummary").textContent = skill.summary;
    document.getElementById("modalWhyUse").textContent = skill.whyUse;
    document.getElementById("modalVisualDna").textContent = skill.visualDna;
    document.getElementById("modalPromptAr").textContent = skill.samplePromptAr;
    document.getElementById("modalPromptEn").textContent = skill.samplePromptEn;
    document.getElementById("modalPlayPauseBtn").textContent = "إيقاف مؤقت";

    const gm = getGroupMeta(skill.group);
    const catLabel = (categories.find((c) => c.id === skill.category) || {}).label || "";
    document.getElementById("modalBadges").innerHTML = `
      <span class="mini-pill ${gm.cls}">${gm.label}</span>
      <span class="mini-pill">${catLabel}</span>
      <span class="mini-pill">${skill.ratios.join(" / ")}</span>
      ${skill.realVideo ? `<span class="mini-pill real-mp4">فيديو حقيقي متاح</span>` : ""}
    `;

    const costLabel = skill.cost === "free" ? "مجاني 100% محلياً" : "يحتاج صور/فيديو AI";
    const arLabel = skill.arabic === "yes" ? "يدعم العربية بسلاسة" : "الأنسب للإنجليزية";
    document.getElementById("modalSpecGrid").innerHTML = `
      <div class="spec-item"><span>المحرك</span><strong>${skill.engine}</strong></div>
      <div class="spec-item"><span>المدة المثالية</span><strong>${skill.duration}</strong></div>
      <div class="spec-item"><span>الصوت والتعليق</span><strong>${skill.voiceover}</strong></div>
      <div class="spec-item"><span>الأبعاد الأفضل</span><strong>${skill.bestRatio}</strong></div>
      <div class="spec-item"><span>التكلفة والأدوات</span><strong>${costLabel}</strong></div>
      <div class="spec-item"><span>دعم اللغة العربية</span><strong>${arLabel}</strong></div>
    `;

    document.getElementById("modalTools").innerHTML = skill.tools
      .map((t) => `<span class="tag-chip">${t}</span>`)
      .join("");

    document.getElementById("realVideoTabBtn").classList.toggle("hidden", !skill.realVideo);
    document.getElementById("modalStageViewport").classList.toggle("portrait-mode", state.modalAspect === "9:16");
    document.querySelectorAll("[data-modal-aspect]").forEach((b) => {
      b.classList.toggle("active", b.dataset.modalAspect === state.modalAspect);
    });

    const ex = buildExampleBlueprint(skill);
    document.getElementById("modalExampleFile").textContent = `sample-videos/${skill.id}.mp4`;
    document.getElementById("modalExampleTitle").textContent = ex.title;
    document.getElementById("modalExampleHook").textContent = ex.hook;
    document.getElementById("modalExampleConcept").textContent = ex.concept;
    document.getElementById("copyExamplePromptBtn").onclick = () => {
      copyText(`${skill.samplePromptAr}\n\nفكرة المثال: ${ex.title} — ${ex.concept}`, "برومبت إنتاج المثال");
    };

    setModalMediaTab("live");
    syncModalCompareButton();
    syncModalFavButton();
    document.getElementById("detailModal").classList.remove("hidden");
  }

  function closeDetailModal() {
    const video = document.getElementById("modalRealVideo");
    video.pause();
    document.getElementById("detailModal").classList.add("hidden");
    state.modalSkillId = null;
  }

  // Bind UI events
  function bindEvents() {
    document.getElementById("searchInput").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderGrid();
    });

    document.getElementById("onlyRealVideosToggle").addEventListener("change", (e) => {
      state.onlyReal = e.target.checked;
      renderGrid();
    });

    document.getElementById("onlyFavsToggle").addEventListener("change", (e) => {
      state.onlyFavs = e.target.checked;
      renderGrid();
    });

    document.getElementById("clearFiltersBtn").addEventListener("click", () => {
      state.group = "all";
      state.category = "all";
      state.length = "all";
      state.audio = "all";
      state.cost = "all";
      state.arabic = "all";
      state.search = "";
      state.onlyReal = false;
      state.onlyFavs = false;
      document.getElementById("searchInput").value = "";
      document.getElementById("onlyRealVideosToggle").checked = false;
      document.getElementById("onlyFavsToggle").checked = false;
      ["filterLength", "filterAudio", "filterCost", "filterArabic"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = "all";
      });
      syncResetExtraBtn();
      renderGroupSwitcher();
      renderCategoryTabs();
      renderGrid();
    });

    document.querySelectorAll("[data-aspect]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.aspect = btn.dataset.aspect;
        document.querySelectorAll("[data-aspect]").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".card-preview-wrap").forEach((wrap) => {
          wrap.classList.toggle("portrait-mode", state.aspect === "9:16");
        });
      });
    });

    // Compare controls
    document.getElementById("openCompareBtn").addEventListener("click", openCompareModal);
    document.getElementById("launchCompareBtn").addEventListener("click", openCompareModal);
    document.getElementById("clearCompareBtn").addEventListener("click", () => {
      state.compareIds = [];
      updateCompareUI();
      renderGrid();
    });
    document.getElementById("closeCompareModal").addEventListener("click", () => {
      document.getElementById("compareModal").classList.add("hidden");
    });

    // Detail modal controls
    document.getElementById("closeDetailModal").addEventListener("click", closeDetailModal);
    document.getElementById("detailModal").addEventListener("click", (e) => {
      if (e.target.id === "detailModal") closeDetailModal();
    });
    document.getElementById("compareModal").addEventListener("click", (e) => {
      if (e.target.id === "compareModal") document.getElementById("compareModal").classList.add("hidden");
    });

    document.querySelectorAll("[data-media-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setModalMediaTab(btn.dataset.mediaTab));
    });

    document.querySelectorAll("[data-info-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.infoTab;
        document.querySelectorAll("[data-info-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("infoPanelOverview").classList.toggle("hidden", tab !== "overview");
        document.getElementById("infoPanelExample").classList.toggle("hidden", tab !== "example");
        document.getElementById("infoPanelPrompt").classList.toggle("hidden", tab !== "prompt");
      });
    });

    document.getElementById("modalPlayPauseBtn").addEventListener("click", () => {
      state.modalPlaying = !state.modalPlaying;
      document.getElementById("modalPlayPauseBtn").textContent = state.modalPlaying ? "إيقاف مؤقت" : "تشغيل";
    });
    document.getElementById("modalRestartBtn").addEventListener("click", () => {
      state.modalTime = 0;
      state.modalPlaying = true;
      document.getElementById("modalPlayPauseBtn").textContent = "إيقاف مؤقت";
    });
    document.querySelectorAll("[data-modal-aspect]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalAspect = btn.dataset.modalAspect;
        document.querySelectorAll("[data-modal-aspect]").forEach((b) => b.classList.toggle("active", b === btn));
        document.getElementById("modalStageViewport").classList.toggle("portrait-mode", state.modalAspect === "9:16");
      });
    });

    document.getElementById("copyPromptArBtn").addEventListener("click", () => {
      copyText(document.getElementById("modalPromptAr").textContent, "الأمر العربي");
    });
    document.getElementById("copyPromptEnBtn").addEventListener("click", () => {
      copyText(document.getElementById("modalPromptEn").textContent, "English Prompt");
    });
    document.getElementById("modalDownloadBtn").addEventListener("click", () => {
      const s = skills.find((x) => x.id === state.modalSkillId);
      if (s) downloadSkillMd(s);
    });
    document.getElementById("modalCompareToggleBtn").addEventListener("click", () => {
      if (state.modalSkillId) toggleCompare(state.modalSkillId);
    });
    document.getElementById("modalFavBtn").addEventListener("click", () => {
      if (state.modalSkillId) toggleFavorite(state.modalSkillId);
    });
    document.getElementById("modalShareBtn").addEventListener("click", () => {
      if (state.modalSkillId) shareSkillLink(state.modalSkillId);
    });
  }

  // Main Animation Loop
  let lastTs = performance.now();
  function animate(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const t = now / 1000;

    // Hero reel
    const heroCanvas = document.getElementById("heroPreviewCanvas");
    if (heroCanvas) window.renderSkillPreview(heroIds[state.heroIndex], heroCanvas, t);

    // Visible cards
    visibleCanvases.forEach((skillId, canvas) => {
      window.renderSkillPreview(skillId, canvas, t);
    });

    // Detail modal preview
    if (state.modalSkillId) {
      if (state.modalPlaying) state.modalTime += dt;
      const modalCanvas = document.getElementById("modalPreviewCanvas");
      if (!modalCanvas.classList.contains("hidden")) {
        window.renderSkillPreview(state.modalSkillId, modalCanvas, state.modalTime);
      }
    }

    // Compare modal previews
    const compareModal = document.getElementById("compareModal");
    if (!compareModal.classList.contains("hidden")) {
      compareModal.querySelectorAll("[data-compare-canvas]").forEach((c) => {
        window.renderSkillPreview(c.dataset.compareCanvas, c, t);
      });
    }

    requestAnimationFrame(animate);
  }

  // Boot
  saveFavorites();
  setupHeroReel();
  setupPicker();
  renderCombos();
  renderGroupSwitcher();
  renderCategoryTabs();
  setupExtraFilters();
  renderGrid();
  bindEvents();
  requestAnimationFrame(animate);

  // Auto-open shared direct link (?skill=<id>)
  const sharedSkill = new URLSearchParams(window.location.search).get("skill");
  if (sharedSkill && skills.some((s) => s.id === sharedSkill)) {
    openDetailModal(sharedSkill);
  }
})();
