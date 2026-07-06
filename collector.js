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

  var state = {
    role: "collector",
    collector: {
      earnings: 24000,
      jobs: 4,
      online: true,
      incoming: null,
      activeJob: null,
      incomingTimer: null
    }
  };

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

  function renderCollFeedback() {
    var feedback = [
      { name: "Grace M.", rating: 5, note: "Very punctual and courteous." },
      { name: "Ibrahim H.", rating: 4, note: "Sorted the recyclables neatly." }
    ];

    $("collFeedback").innerHTML = feedback.map(function (f) {
      return '<div class="row"><div class="row-icon" style="background:var(--surface-2);">👤</div>' +
        '<div class="row-main"><div class="t1">' + f.name + '</div><div class="t2">' + f.note + '</div></div>' +
        '<div class="row-right"><span class="stars">' + '★★★★★'.slice(0, f.rating) + '</span></div></div>';
    }).join("");
  }

  renderCollFeedback();

  $("onlineSeg").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    $("onlineSeg").querySelectorAll("button").forEach(function (x) {
      x.classList.remove("active");
    });
    b.classList.add("active");
    state.collector.online = b.dataset.online === "1";
    if (state.collector.online) {
      scheduleIncoming();
      toast("🟢 You are online and receiving requests");
    } else {
      toast("⚪ You are offline");
      clearTimeout(state.collector.incomingTimer);
      renderJob();
    }
  });

  function scheduleIncoming() {
    clearTimeout(state.collector.incomingTimer);
    if (!state.collector.online || state.collector.activeJob) return;
    state.collector.incomingTimer = setTimeout(function () {
      if (!state.collector.online || state.collector.activeJob) return;
      var c = CATS[Math.floor(Math.random() * CATS.length)];
      state.collector.incoming = {
        cat: c,
        bags: 1 + Math.floor(Math.random() * 5),
        addr: (Math.random() > 0.5 ? "Home · Mikocheni" : "Office · Masaki"),
        name: ["Grace M.", "Ibrahim H.", "Zainab O.", "Peter L."][Math.floor(Math.random() * 4)]
      };
      renderJob();
    }, 3500);
  }

  function renderJob() {
    var body = $("jobBody");
    renderRouteMap("collMap", false, { x: 400, y: 150 }, null, null);
    $("collEtaBadge").style.display = "none";

    if (state.collector.activeJob) {
      var job = state.collector.activeJob;
      var stageLabels = ["on_the_way", "arrived", "completed"];
      var stageText = { on_the_way: "Heading to customer", arrived: "Arrived — confirm on site", completed: "Completed" };
      var next = { on_the_way: "arrived", arrived: "completed" };
      var nextBtnLabel = { on_the_way: "Mark arrived", arrived: "Mark completed" };

      renderRouteMap("collMap", true, { x: 400, y: 150 }, { x: 120, y: 70 }, "You");
      if (job.stage !== "completed") {
        $("collEtaBadge").style.display = "block";
        $("collEtaNum").textContent = job.stage === "on_the_way" ? job.eta : 1;
      }

      body.innerHTML =
        '<div class="row" style="border:none;padding-bottom:14px;">' +
        '<div class="row-icon" style="background:' + job.cat.color + '22;">' + job.cat.icon + '</div>' +
        '<div class="row-main"><div class="t1">' + job.cat.label + ' · ' + job.bags + ' bags</div><div class="t2">' + job.name + ' · ' + job.addr + '</div></div>' +
        '<div class="row-right"><span class="pill" style="background:var(--surface-2);color:var(--accent);">' + stageText[job.stage] + '</span></div>' +
        '</div>' +
        (job.stage !== "completed" ?
          '<button class="btn btn-primary btn-block" id="stageBtn">' + nextBtnLabel[job.stage] + '</button>' :
          '<div class="empty" style="padding:12px 0;"><div class="big">✅</div>Job complete — Tsh ' + fmt(job.bags * 2500) + ' added to earnings.</div>'
        );

      var btn = document.getElementById("stageBtn");
      if (btn) {
        btn.addEventListener("click", function () {
          var n = next[job.stage];
          job.stage = n;
          if (n === "completed") {
            state.collector.jobs = (state.collector.jobs || 4) + 1;
            var earn = job.bags * 2500;
            state.collector.earnings += earn;
            $("collEarnings").textContent = fmt(state.collector.earnings);
            $("collJobs").textContent = state.collector.jobs;
            toast("💰 Job completed — Tsh " + fmt(earn) + " earned");
            setTimeout(function () {
              state.collector.activeJob = null;
              renderJob();
              scheduleIncoming();
            }, 3500);
          }
          renderJob();
        });
      }
      return;
    }

    if (state.collector.incoming) {
      var inc = state.collector.incoming;
      body.innerHTML =
        '<div class="row" style="border:none;padding-bottom:14px;">' +
        '<div class="row-icon" style="background:' + inc.cat.color + '22;">' + inc.cat.icon + '</div>' +
        '<div class="row-main"><div class="t1">' + inc.cat.label + ' · ' + inc.bags + ' bags</div><div class="t2">' + inc.name + ' · ' + inc.addr + '</div></div>' +
        '<div class="row-right muted">1.8 km away</div>' +
        '</div>' +
        '<div style="display:flex;gap:10px;">' +
        '<button class="btn btn-primary" style="flex:1;" id="acceptBtn">Accept</button>' +
        '<button class="btn btn-danger" style="flex:1;" id="declineBtn">Decline</button>' +
        '</div>';
      document.getElementById("acceptBtn").addEventListener("click", function () {
        state.collector.activeJob = { cat: inc.cat, bags: inc.bags, addr: inc.addr, name: inc.name, stage: "on_the_way", eta: 4 + Math.floor(Math.random() * 6) };
        state.collector.incoming = null;
        toast("🚛 Job accepted — navigate to " + inc.addr);
        renderJob();
      });
      document.getElementById("declineBtn").addEventListener("click", function () {
        state.collector.incoming = null;
        renderJob();
        scheduleIncoming();
      });
      return;
    }

    if (!state.collector.online) {
      body.innerHTML = '<div class="empty"><div class="big">⚪</div>You are offline. Go online to receive requests.</div>';
    } else {
      body.innerHTML = '<div class="empty"><div class="big">🧭</div>Waiting for a request…</div>';
    }
  }

  renderJob();
  scheduleIncoming();

  $("withdrawBtn").addEventListener("click", function () {
    toast("💸 Withdrawal of Tsh " + fmt(state.collector.earnings) + " initiated to M-Pesa");
  });
})();
