(function () {
  "use strict";

  var CATS = [
    { id: "organic", label: "Organic", icon: "🍃", color: "var(--c-organic)" },
    { id: "plastic", label: "Plastic", icon: "♻️", color: "var(--c-plastic)" },
    { id: "glass", label: "Glass", icon: "🍾", color: "var(--c-glass)" },
    { id: "metal", label: "Metal", icon: "🔩", color: "var(--c-metal)" },
    { id: "paper", label: "Paper", icon: "📦", color: "var(--c-paper)" },
    { id: "ewaste", label: "E-waste", icon: "🔌", color: "var(--c-ewaste)" },
    { id: "furniture", label: "Furniture", icon: "🪑", color: "var(--c-furniture)" },
    { id: "construction", label: "Construction", icon: "🧱", color: "var(--c-construction)" },
    { id: "hazard", label: "Hazardous", icon: "☣️", color: "var(--c-hazard)" }
  ];

  var VOUCHERS = [
    { name: "Mini", pickups: 1, price: 5000, color: "#4EA8DE" },
    { name: "Standard", pickups: 3, price: 13500, color: "#6FBF73" },
    { name: "Family", pickups: 8, price: 32000, color: "#F4B93E" },
    { name: "Business", pickups: 20, price: 70000, color: "#B18AE0" }
  ];

  var COLLECTORS = ["Fikiri M.", "Neema K.", "Juma S.", "Amina R."];

  var state = {
    role: "customer",
    selectedCat: "plastic",
    bags: 2,
    timing: "now",
    location: "Home · Mikocheni",
    payMethod: "voucher",
    wallet: { vouchers: 2, eco: 140, balance: 0 },
    history: [
      { cat: "organic", when: "Yesterday, 4:12pm", collector: "Neema K.", rating: 5 },
      { cat: "plastic", when: "3 days ago", collector: "Juma S.", rating: 4 }
    ],
    activeRequest: null,
    collector: {
      online: true,
      earnings: 24000,
      jobs: 4,
      incoming: null,
      activeJob: null
    }
  };

  function $(id) {
    return document.getElementById(id);
  }

  function catById(id) {
    return CATS.filter(function (c) {
      return c.id === id;
    })[0];
  }

  function fmt(n) {
    return n.toLocaleString("en-US");
  }

  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = msg;
    $("toastStack").appendChild(el);
    setTimeout(function () {
      el.remove();
    }, 3000);
  }

  function tickClock() {
    var d = new Date();
    var h = d.getHours() % 12;
    if (h === 0) h = 12;
    var m = d.getMinutes() < 10 ? "0" + d.getMinutes() : d.getMinutes();
    var ap = d.getHours() >= 12 ? "PM" : "AM";
    $("clockText").textContent = "Dar es Salaam · " + h + ":" + m + " " + ap;
  }

  tickClock();
  setInterval(tickClock, 15000);

  function roadGrid() {
    var s = "";
    for (var x = 40; x < 520; x += 60) {
      s += '<line class="map-road" x1="' + x + '" y1="0" x2="' + x + '" y2="220"/>';
    }
    for (var y = 30; y < 220; y += 45) {
      s += '<line class="map-road" x1="0" y1="' + y + '" x2="520" y2="' + y + '"/>';
    }
    s += '<line class="map-road-major" x1="0" y1="115" x2="520" y2="115"/>';
    s += '<line class="map-road-major" x1="260" y1="0" x2="260" y2="220"/>';
    return s;
  }

  function pin(x, y, color, label, pulse) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      (pulse ? '<circle r="11" fill="' + color + '" opacity="0.25"><animate attributeName="r" values="9;16;9" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.35;0;0.35" dur="1.6s" repeatCount="indefinite"/></circle>' : "") +
      '<circle r="6.5" fill="' + color + '" stroke="#12181B" stroke-width="2"/>' +
      '<text class="pin-label" x="10" y="4">' + label + '</text>' +
      '</g>';
  }

  function renderRouteMap(svgId, routeActive, custPos, collPos, collLabel) {
    var svg = $(svgId);
    var html = roadGrid();
    if (routeActive) {
      html += '<path class="route-path" d="M' + collPos.x + ',' + collPos.y + ' Q' + ((collPos.x + custPos.x) / 2) + ',' + (Math.min(collPos.y, custPos.y) - 25) + ' ' + custPos.x + ',' + custPos.y + '"/>';
    }
    html += pin(custPos.x, custPos.y, "var(--accent)", "You", false);
    if (routeActive) {
      html += pin(collPos.x, collPos.y, "var(--info)", collLabel || "Collector", true);
    }
    svg.innerHTML = html;
  }

  function renderCityMap(svgId, dots) {
    var svg = $(svgId);
    var html = roadGrid();
    dots.forEach(function (d) {
      html += pin(d.x, d.y, d.color, d.label, d.pulse);
    });
    svg.innerHTML = html;
  }

  function renderCatGrid() {
    var html = CATS.map(function (c) {
      var sel = c.id === state.selectedCat ? "selected" : "";
      return '<button class="cat-chip ' + sel + '" style="--dotcolor:' + c.color + '" data-cat="' + c.id + '">' +
        '<span style="font-size:16px;">' + c.icon + '</span>' + c.label + '</button>';
    }).join("");
    $("catGrid").innerHTML = html;
  }

  renderCatGrid();
  $("catGrid").addEventListener("click", function (e) {
    var b = e.target.closest(".cat-chip");
    if (!b) return;
    state.selectedCat = b.dataset.cat;
    renderCatGrid();
  });

  function wireSeg(id, key) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      $(id).querySelectorAll("button").forEach(function (x) {
        x.classList.remove("active");
      });
      b.classList.add("active");
      var attr = b.dataset.timing || b.dataset.loc || b.dataset.pay;
      state[key] = attr;
    });
  }

  wireSeg("timingSeg", "timing");
  wireSeg("locSeg", "location");
  wireSeg("paySeg", "payMethod");

  $("bagsMinus").addEventListener("click", function () {
    if (state.bags > 1) state.bags--;
    $("bagsVal").textContent = state.bags;
  });

  $("bagsPlus").addEventListener("click", function () {
    if (state.bags < 12) state.bags++;
    $("bagsVal").textContent = state.bags;
  });

  function renderVouchers() {
    $("voucherList").innerHTML = VOUCHERS.map(function (v) {
      return '<div class="voucher-row" style="border-left:3px solid ' + v.color + ';">' +
        '<div><div class="name">' + v.name + '</div><div class="desc">' + v.pickups + ' pickup' + (v.pickups > 1 ? 's' : '') + '</div></div>' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
        '<div class="price" style="color:' + v.color + ';">Tsh ' + fmt(v.price) + '</div>' +
        '<button class="btn btn-ghost btn-sm buy-voucher" data-name="' + v.name + '" data-pickups="' + v.pickups + '">Buy</button>' +
        '</div></div>';
    }).join("");
  }

  renderVouchers();
  $("voucherList").addEventListener("click", function (e) {
    var b = e.target.closest(".buy-voucher");
    if (!b) return;
    state.wallet.vouchers += parseInt(b.dataset.pickups, 10);
    renderWallet();
    toast("✅ " + b.dataset.name + " voucher purchased via M-Pesa — " + b.dataset.pickups + " pickup(s) added to your wallet.");
  });

  function renderWallet() {
    $("walletVouchers").textContent = state.wallet.vouchers;
    $("walletEco").textContent = state.wallet.eco;
    $("walletBalance").textContent = fmt(state.wallet.balance);
  }

  renderWallet();

  function renderHistory() {
    if (state.history.length === 0) {
      $("custHistory").innerHTML = '<div class="empty"><div class="big">🗑️</div>No pickups yet.</div>';
      return;
    }
    $("custHistory").innerHTML = state.history.map(function (h) {
      var c = catById(h.cat);
      return '<div class="row">' +
        '<div class="row-icon" style="background:' + c.color + '22;">' + c.icon + '</div>' +
        '<div class="row-main"><div class="t1">' + c.label + ' pickup</div><div class="t2">' + h.collector + ' · ' + h.when + '</div></div>' +
        '<div class="row-right"><span class="stars">' + '★★★★★'.slice(0, h.rating) + '</span></div>' +
        '</div>';
    }).join("");
  }

  renderHistory();

  var STEPS = ["requested", "matched", "on_the_way", "arrived", "completed"];
  var STEP_LABELS = {
    requested: { t: "Request submitted", s: "Broadcasting to nearby verified collectors" },
    matched: { t: "Collector matched", s: "" },
    on_the_way: { t: "On the way", s: "Live location tracking active" },
    arrived: { t: "Arrived at location", s: "Confirm the collector on site" },
    completed: { t: "Waste collected", s: "Voucher redeemed · Eco points earned" }
  };

  function renderTimeline() {
    var ar = state.activeRequest;
    var html = "";
    if (!ar) {
      $("custTimeline").innerHTML = '<div class="empty"><div class="big">📭</div>No active request. Fill out the form to request a pickup.</div>';
      $("custStatusPill").innerHTML = '<span class="pill-dot" style="background:var(--text-faint);"></span>No active request';
      $("custStatusPill").style.color = "var(--text-faint)";
      renderRouteMap("custMap", false, { x: 400, y: 150 }, null, null);
      $("etaBadge").style.display = "none";
      return;
    }

    STEPS.forEach(function (s, i) {
      var cls = i < ar.stepIdx ? "done" : (i === ar.stepIdx ? "current" : "");
      var dotContent = i < ar.stepIdx ? "✓" : "";
      var sub = STEP_LABELS[s].s;
      if (s === "matched") sub = ar.collector + " is preparing to head your way";
      html += '<div class="tl-step ' + cls + '"><div class="tl-line"></div><div class="tl-dot">' + dotContent + '</div>' +
        '<div class="tl-text"><div class="title">' + STEP_LABELS[s].t + '</div><div class="sub">' + sub + '</div></div></div>';
    });
    $("custTimeline").innerHTML = html;

    var pillColor = ar.stepIdx >= 4 ? "var(--accent-2)" : "var(--accent)";
    $("custStatusPill").style.color = pillColor;
    $("custStatusPill").innerHTML = '<span class="pill-dot" style="background:' + pillColor + ';"></span>' + STEP_LABELS[STEPS[ar.stepIdx]].t;

    var routeActive = ar.stepIdx >= 1 && ar.stepIdx < 4;
    renderRouteMap("custMap", routeActive, { x: 400, y: 150 }, { x: 120, y: 70 }, ar.collector);
    if (routeActive) {
      $("etaBadge").style.display = "block";
      $("etaNum").textContent = ar.eta;
    } else {
      $("etaBadge").style.display = "none";
    }
  }

  function advanceRequest() {
    var ar = state.activeRequest;
    if (!ar) return;
    if (ar.stepIdx < STEPS.length - 1) {
      ar.stepIdx++;
      renderTimeline();
      if (ar.stepIdx === 1) toast("🚛 " + ar.collector + " accepted your request");
      if (ar.stepIdx === 2) toast("📍 " + ar.collector + " is on the way — ETA " + ar.eta + " min");
      if (ar.stepIdx === 3) toast("🔔 " + ar.collector + " has arrived");
      if (ar.stepIdx === 4) {
        toast("♻️ Pickup completed — 20 Eco Points earned");
        if (state.payMethod === "voucher" && state.wallet.vouchers > 0) {
          state.wallet.vouchers--;
        } else {
          state.wallet.balance += ar.bags * 2500;
        }
        state.wallet.eco += 20;
        state.history.unshift({ cat: ar.cat, when: "Just now", collector: ar.collector, rating: 5 });
        renderWallet();
        renderHistory();
        setTimeout(function () {
          state.activeRequest = null;
          renderTimeline();
        }, 4000);
        return;
      }
      var delay = ar.stepIdx === 2 ? 3200 : 2400;
      setTimeout(advanceRequest, delay);
    }
  }

  $("requestBtn").addEventListener("click", function () {
    if (state.activeRequest) {
      toast("You already have an active request.");
      return;
    }
    var c = catById(state.selectedCat);
    var collector = COLLECTORS[Math.floor(Math.random() * COLLECTORS.length)];
    state.activeRequest = { cat: state.selectedCat, bags: state.bags, stepIdx: 0, collector: collector, eta: 4 + Math.floor(Math.random() * 8) };
    renderTimeline();
    toast("📨 Request sent for " + c.label.toLowerCase() + " waste (" + state.bags + " bags)");
    setTimeout(advanceRequest, 1800);
  });

  $("reportDumpBtn").addEventListener("click", function () {
    toast("📸 Report submitted with GPS location — municipal team notified.");
  });
})();
