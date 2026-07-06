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

  function $(id) {
    return document.getElementById(id);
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

  function renderCityMap(svgId, dots) {
    var svg = $(svgId);
    var html = roadGrid();
    dots.forEach(function (d) {
      html += pin(d.x, d.y, d.color, d.label, d.pulse);
    });
    svg.innerHTML = html;
  }

  function catById(id) {
    return CATS.filter(function (c) {
      return c.id === id;
    })[0];
  }

  function renderAdminMap() {
    renderCityMap("admMap", [
      { x: 90, y: 60, color: "var(--info)", label: "Fikiri M.", pulse: true },
      { x: 210, y: 150, color: "var(--info)", label: "Neema K.", pulse: true },
      { x: 330, y: 90, color: "var(--info)", label: "Juma S.", pulse: true },
      { x: 430, y: 170, color: "var(--info)", label: "Amina R.", pulse: true },
      { x: 150, y: 100, color: "var(--accent)", label: "", pulse: false },
      { x: 380, y: 60, color: "var(--accent)", label: "", pulse: false },
      { x: 280, y: 180, color: "var(--accent)", label: "", pulse: false }
    ]);
  }

  renderAdminMap();

  function renderVoucherChart() {
    var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    var vals = [58, 72, 64, 90, 110, 142, 98];
    var max = Math.max.apply(null, vals);
    $("voucherChart").innerHTML = days.map(function (d, i) {
      var h = Math.round((vals[i] / max) * 100);
      return '<div class="bar-col"><div class="bar" style="height:' + h + '%;"></div><div class="bar-lbl">' + d + '</div></div>';
    }).join("");
  }

  renderVoucherChart();

  function renderPending() {
    var pend = [
      { name: "Godfrey Waste Services", veh: "Isuzu NPR · Lic. verified", since: "2h ago" },
      { name: "Clean City Collectors", veh: "Boda cart fleet · Lic. pending", since: "5h ago" }
    ];
    $("pendingCollectors").innerHTML = pend.map(function (p) {
      return '<div class="row"><div class="row-icon" style="background:var(--surface-2);">🧾</div>' +
        '<div class="row-main"><div class="t1">' + p.name + '</div><div class="t2">' + p.veh + ' · ' + p.since + '</div></div>' +
        '<div style="display:flex;gap:6px;"><button class="btn btn-primary btn-sm approve-btn">Approve</button><button class="btn btn-danger btn-sm">Reject</button></div></div>';
    }).join("");
    document.querySelectorAll(".approve-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        var row = b.closest(".row");
        row.style.opacity = "0.35";
        b.textContent = "Approved ✓";
        b.disabled = true;
        toast("✅ Collector approved and notified");
      });
    });
  }

  renderPending();

  function renderWasteLegend() {
    var data = [
      { c: "organic", pct: 28 }, { c: "plastic", pct: 22 }, { c: "paper", pct: 16 },
      { c: "construction", pct: 12 }, { c: "glass", pct: 9 }, { c: "metal", pct: 7 },
      { c: "ewaste", pct: 4 }, { c: "furniture", pct: 1.5 }, { c: "hazard", pct: 0.5 }
    ];
    $("wasteLegend").innerHTML = data.map(function (d) {
      var c = catById(d.c);
      return '<div class="wl-row"><span class="cat-swatch" style="background:' + c.color + ';width:10px;height:10px;"></span>' +
        '<span style="width:80px;">' + c.label + '</span>' +
        '<div class="wl-bar-bg"><div class="wl-bar-fg" style="width:' + d.pct + '%;background:' + c.color + ';"></div></div>' +
        '<span class="wl-pct">' + d.pct + '%</span></div>';
    }).join("");
  }

  renderWasteLegend();

  function renderAdminTable() {
    var rows = [
      { cust: "Grace M.", cat: "organic", status: "On the way", collector: "Fikiri M." },
      { cust: "Ibrahim H.", cat: "plastic", status: "Requested", collector: "—" },
      { cust: "Zainab O.", cat: "construction", status: "Completed", collector: "Neema K." },
      { cust: "Peter L.", cat: "ewaste", status: "Arrived", collector: "Juma S." },
      { cust: "Halima B.", cat: "glass", status: "Matched", collector: "Amina R." }
    ];
    var statusColor = { Requested: "var(--text-faint)", Matched: "var(--info)", "On the way": "var(--accent)", Arrived: "var(--accent)", Completed: "var(--accent-2)" };
    $("admRequestsTable").innerHTML = rows.map(function (r) {
      var c = catById(r.cat);
      return '<tr><td>' + r.cust + '</td>' +
        '<td><span style="color:' + c.color + ';">' + c.icon + '</span> ' + c.label + '</td>' +
        '<td><span style="color:' + statusColor[r.status] + ';font-weight:600;">' + r.status + '</span></td>' +
        '<td class="muted">' + r.collector + '</td></tr>';
    }).join("");
  }

  renderAdminTable();

  function renderDumpReports() {
    var reports = [
      { loc: "Kinondoni · near Mwenge", when: "40 min ago", status: "Dispatched" },
      { loc: "Ilala · Buguruni", when: "2h ago", status: "Pending review" }
    ];
    $("dumpReports").innerHTML = reports.map(function (r) {
      return '<div class="row"><div class="row-icon" style="background:rgba(224,100,92,0.15);">☣️</div>' +
        '<div class="row-main"><div class="t1">' + r.loc + '</div><div class="t2">' + r.when + '</div></div>' +
        '<div class="row-right">' + r.status + '</div></div>';
    }).join("");
  }

  renderDumpReports();

  setInterval(function () {
    var el = $("admActive");
    var v = parseInt(el.textContent, 10) + (Math.random() > 0.5 ? 1 : -1);
    if (v < 8) v = 8;
    el.textContent = v;
  }, 5000);
})();
