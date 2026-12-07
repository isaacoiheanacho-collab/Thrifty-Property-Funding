(function () {
  "use strict";
  console.log("[Thrifty] slot engine loaded");
  function initialise() {
    const required = ["tierCards","sumTier","sumTierSub","sumPool","sumAvg","sumRange","slotLabel","slotSlider","readoutBand","readoutKeys","readoutDeposit","readoutMonthly","readoutTotal","slotTableBody","tableCount","netIncome","rent","depositReady","netIncomeVal","rentVal","depositVal","fitPill","fitSummary","fitDetail","applyFilter"];
    const missing = required.filter(id => !document.getElementById(id));
    if (missing.length) {
      console.error("[Thrifty] slot engine stopped; missing elements:", missing);
      return;
    }
    try {
      
      /* =============================================================
         THRIFTY SLOT ENGINE
         Anchors from the official tier spec (Slot 1, 50, 100 exact figures).
         Interpolation is linear between anchors so the generated schedule
         matches the provided 100-slot table for £150k to the pound.
         ============================================================= */
      
      const TIERS = {
        "150000": { name:"£150k Tier", sub:"£150,000 property value · 100 members · 100 months", target:150000, pool:15000000,
          slot1:{deposit:30000,monthly:1875}, slot50:{deposit:18864,monthly:1318}, slot100:{deposit:7500,monthly:750} },
        "200000": { name:"£200k Tier", sub:"£200,000 property value · 100 members · 100 months", target:200000, pool:20000000,
          slot1:{deposit:40000,monthly:2500}, slot50:{deposit:25152,monthly:1758}, slot100:{deposit:10000,monthly:1000} },
        "250000": { name:"£250k Tier", sub:"£250,000 property value · 100 members · 100 months", target:250000, pool:25000000,
          slot1:{deposit:50000,monthly:3350}, slot50:{deposit:32677,monthly:2187}, slot100:{deposit:15000,monthly:1000} }
      };
      
      const BANDS = [
        { key: "top",    label: "Top Band (1–30)",            short: "Top (1–30)",   min: 1,  max: 30,  pill: "band-top"   },
        { key: "middle", label: "Middle Band (31–70)",         short: "Mid (31–70)",  min: 31, max: 70,  pill: "band-mid"   },
        { key: "entry",  label: "Entry / Rent-Squeezed (71–100)", short: "Entry (71–100)", min: 71, max: 100, pill: "band-entry" }
      ];
      
      const state = {
        tier: "150000",
        slot: 1,
        filter: "all",
        recommended: "middle"
      };
      
      /* ---------- helpers ---------- */
      const gbp = n => "£" + Math.round(n).toLocaleString("en-GB");
      const gbpShort = n => "£" + (n/1000).toFixed(1).replace(/\.0$/,"") + "k";
      const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
      
      function bandFor(slot) {
        return BANDS.find(b => slot >= b.min && slot <= b.max) || BANDS[0];
      }
      
      /* Linear interpolation between three anchors: slot1, slot50, slot100.
         For slot n:
           if n <= 50: t = (n-1)/49  between slot1 and slot50
           else:       t = (n-50)/50 between slot50 and slot100
      */
      function lerp(a, b, t) { return a + (b - a) * t; }
      
      function buildSlots(tierKey) {
        const cfg = TIERS[tierKey];
        const out = [];
        for (let n = 1; n <= 100; n++) {
          let deposit, monthly;
          if (n === 1) {
            deposit = cfg.slot1.deposit; monthly = cfg.slot1.monthly;
          } else if (n === 50) {
            deposit = cfg.slot50.deposit; monthly = cfg.slot50.monthly;
          } else if (n === 100) {
            deposit = cfg.slot100.deposit; monthly = cfg.slot100.monthly;
          } else if (n < 50) {
            const t = (n - 1) / 49;
            deposit = cfg.slot1.deposit + (cfg.slot50.deposit - cfg.slot1.deposit) * t;
            monthly = cfg.slot1.monthly + (cfg.slot50.monthly - cfg.slot1.monthly) * t;
          } else {
            const t = (n - 50) / 50;
            deposit = cfg.slot50.deposit + (cfg.slot100.deposit - cfg.slot50.deposit) * t;
            monthly = cfg.slot50.monthly + (cfg.slot100.monthly - cfg.slot50.monthly) * t;
          }
          deposit = Math.round(deposit);
          monthly = Math.round(monthly);
          out.push({slot:n,band:bandFor(n),deposit,monthly,total:deposit + monthly * 100});
        }
        return out;
      }
      
      /* ---------- render: tier cards ---------- */
      function renderTierCards() {
        const host = document.getElementById("tierCards");
        host.innerHTML = Object.entries(TIERS).map(([key, t]) => {
          const slotRows = buildSlots(key);
          const a = (s) => slotRows[s - 1];
          return `
            <article class="tier-card">
              <span class="tier-badge">Tier ${key === "150000" ? "1" : key === "200000" ? "2" : "3"} · ${t.sub.split(" · ")[0]}</span>
              <h3 class="tier-name">${t.name.replace(" Tier","")} <span style="font-weight:500;color:var(--muted);font-size:16px">tier</span></h3>
              <p class="tier-meta">100 members · 100 months · 0% interest</p>
              <div class="tier-pool"><strong>${gbp(t.pool)}</strong><span>pool · avg ${gbp(t.target)}/home</span></div>
              <div class="slot-anchors">
                ${[1, 50, 100].map(s => {
                  const o = a(s);
                  return `<div class="anchor">
                    <span class="anchor-label">Slot ${s}</span>
                    <span class="anchor-dep">${gbp(o.deposit)}</span>
                    <span class="anchor-mo">${gbp(o.monthly)}/mo</span>
                    <span class="anchor-total">${gbp(o.deposit + o.monthly*100)} total</span>
                  </div>`;
                }).join("")}
              </div>
              <button class="btn btn-forest tier-cta" data-goto-tier="${key}">Inspect all 100 slots <span class="btn-arrow">→</span></button>
            </article>
          `;
        }).join("");
      
        host.querySelectorAll("[data-goto-tier]").forEach(btn => {
          btn.addEventListener("click", () => {
            setTier(btn.getAttribute("data-goto-tier"));
            document.getElementById("explorer").scrollIntoView({behavior:"smooth"});
          });
        });
      }
      
      /* ---------- render: summary ---------- */
      function renderSummary() {
        const t = TIERS[state.tier];
        const slots = buildSlots(state.tier);
        document.getElementById("sumTier").textContent = t.name;
        document.getElementById("sumTierSub").textContent = t.sub;
        document.getElementById("sumPool").textContent = gbp(t.pool);
        document.getElementById("sumAvg").textContent = gbp(t.target);
        document.getElementById("sumRange").textContent =
          `${gbpShort(slots[0].total)} → ${gbpShort(slots[99].total)}`;
      }
      
      /* ---------- render: active slot readout ---------- */
      function renderReadout() {
        const slots = buildSlots(state.tier);
        const s = slots[state.slot - 1];
        document.getElementById("slotLabel").textContent = `Slot ${s.slot} (Month ${s.slot} keys)`;
        document.getElementById("slotSlider").value = s.slot;
        const bandEl = document.getElementById("readoutBand");
        bandEl.textContent = s.band.label;
        bandEl.className = "band-pill " + s.band.pill;
        document.getElementById("readoutKeys").textContent = `Month ${s.slot}`;
        document.getElementById("readoutDeposit").textContent = gbp(s.deposit);
        document.getElementById("readoutMonthly").textContent = gbp(s.monthly) + "/mo";
        document.getElementById("readoutTotal").textContent = gbp(s.total);
      }
      
      /* ---------- render: table ---------- */
      function renderTable() {
        const slots = buildSlots(state.tier);
        const tbody = document.getElementById("slotTableBody");
        let rows = slots;
        if (state.filter === "anchors") rows = slots.filter(s => [1,50,100].includes(s.slot));
        else if (state.filter === "top")    rows = slots.filter(s => s.band.key === "top");
        else if (state.filter === "middle") rows = slots.filter(s => s.band.key === "middle");
        else if (state.filter === "entry")  rows = slots.filter(s => s.band.key === "entry");
      
        const labels = {
          all: "Showing all 100 slots",
          anchors: "Showing anchor slots 1, 50 and 100",
          top: "Showing Top Band (slots 1–30)",
          middle: "Showing Middle Band (slots 31–70)",
          entry: "Showing Entry / Rent-Squeezed Band (slots 71–100)"
        };
        document.getElementById("tableCount").textContent =
          `${labels[state.filter]} · FCFS applies inside each band`;
      
        tbody.innerHTML = rows.map(s => {
          const isAnchor = [1,50,100].includes(s.slot);
          const cls = [
            s.slot === state.slot ? "selected" : "",
            isAnchor ? "anchor" : ""
          ].filter(Boolean).join(" ");
          return `<tr class="${cls}" data-slot="${s.slot}">
            <td><span class="slot-name">Slot ${s.slot}</span>${isAnchor ? '<span class="anchor-tag">Anchor</span>' : ''}</td>
            <td><span class="band-pill ${s.band.pill}" style="font-size:9px;padding:2px 8px">${s.band.short}</span></td>
            <td class="num">${gbp(s.deposit)}</td>
            <td class="num">${gbp(s.monthly)}/mo</td>
            <td class="num"><strong>${gbp(s.total)}</strong></td>
          </tr>`;
        }).join("");
      
        tbody.querySelectorAll("tr").forEach(tr => {
          tr.addEventListener("click", () => setSlot(parseInt(tr.getAttribute("data-slot"), 10)));
        });
      }
      
      /* ---------- set state ---------- */
      function setSlot(n) {
        state.slot = clamp(n, 1, 100);
        renderReadout();
        renderTable();
      }
      
      function setTier(key) {
        state.tier = key;
        document.querySelectorAll(".tier-tab").forEach(t => {
          const active = t.getAttribute("data-tier") === key;
          t.classList.toggle("active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderSummary();
        renderReadout();
        renderTable();
        updateFit();
      }
      
      function setFilter(key) {
        state.filter = key;
        document.querySelectorAll(".filter-btn").forEach(b => {
          b.classList.toggle("active", b.getAttribute("data-filter") === key);
        });
        renderTable();
      }
      
      /* ---------- fit checker ---------- */
      function updateFit() {
        const netIncome = +document.getElementById("netIncome").value;
        const rent = +document.getElementById("rent").value;
        const depositReady = +document.getElementById("depositReady").value;
      
        document.getElementById("netIncomeVal").textContent = gbp(netIncome) + "/mo";
        document.getElementById("rentVal").textContent = gbp(rent) + "/mo";
        document.getElementById("depositVal").textContent = gbp(depositReady);
      
        const slots = buildSlots(state.tier);
        // Supplied specification's illustrative monthly take-home benchmarks.
        const bands = [
          { key:"top", title:"Top Band (1–30)", pill:"band-top", minIncome:3627, minSlot:1, maxSlot:30 },
          { key:"middle", title:"Middle Band (31–70)", pill:"band-mid", minIncome:2748, minSlot:31, maxSlot:70 },
          { key:"entry", title:"Entry / Rent-Squeezed Band (71–100)", pill:"band-entry", minIncome:2129, minSlot:71, maxSlot:100 }
        ];
        const band = netIncome >= bands[0].minIncome ? bands[0]
          : netIncome >= bands[1].minIncome ? bands[1]
          : netIncome >= bands[2].minIncome ? bands[2] : null;
      
        const pill = document.getElementById("fitPill");
        const summary = document.getElementById("fitSummary");
        const detail = document.getElementById("fitDetail");
      
        if (!band) {
          state.recommended = "entry";
          pill.textContent = "Below illustrative income benchmarks";
          pill.className = "band-pill band-entry";
          summary.textContent = "The supplied income benchmarks begin at approximately £2,129 monthly take-home pay.";
          detail.textContent = "This does not automatically exclude you. It means the supplied salary-band guide does not establish a fit; your full income, rent, commitments and deposit need individual assessment.";
          return;
        }
      
        const bandSlots = slots.slice(band.minSlot - 1, band.maxSlot);
        const minDeposit = Math.min(...bandSlots.map(x => x.deposit));
        const maxDeposit = Math.max(...bandSlots.map(x => x.deposit));
        const minMonthly = Math.min(...bandSlots.map(x => x.monthly));
        const maxMonthly = Math.max(...bandSlots.map(x => x.monthly));
        const depositFits = depositReady >= minDeposit;
        const maxHousingOutflow = rent + maxMonthly;
        const outflowShare = netIncome > 0 ? Math.round((maxHousingOutflow / netIncome) * 100) : 0;
      
        state.recommended = band.key;
        pill.textContent = band.title;
        pill.className = "band-pill " + band.pill;
        summary.textContent = `Indicative contribution range: ${gbp(minMonthly)}–${gbp(maxMonthly)}/mo; deposit range: ${gbp(minDeposit)}–${gbp(maxDeposit)}.`;
      
        detail.textContent =
          `${depositFits ? "Your available deposit covers the lowest deposit in this band." : "Your available deposit is below the lowest deposit in this band."} At the highest monthly contribution in this band, adding your current rent gives ${gbp(maxHousingOutflow)}/mo, around ${outflowShare}% of your take-home pay. These are indicative comparisons, not an approval: verified income, rent and other financial commitments must be assessed before a slot is approved.`;
      }
      
      /* ---------- wiring ---------- */
      document.querySelectorAll(".tier-tab").forEach(t => {
        t.addEventListener("click", () => setTier(t.getAttribute("data-tier")));
      });
      document.querySelectorAll(".filter-btn").forEach(b => {
        b.addEventListener("click", () => setFilter(b.getAttribute("data-filter")));
      });
      document.querySelectorAll(".anchor-btns [data-slot]").forEach(b => {
        b.addEventListener("click", () => setSlot(parseInt(b.getAttribute("data-slot"), 10)));
      });
      document.getElementById("slotSlider").addEventListener("input", e => setSlot(+e.target.value));
      document.getElementById("netIncome").addEventListener("input", updateFit);
      document.getElementById("rent").addEventListener("input", updateFit);
      document.getElementById("depositReady").addEventListener("input", updateFit);
      document.getElementById("applyFilter").addEventListener("click", () => setFilter(state.recommended));
      
      /* ---------- init ---------- */
      renderTierCards();
      renderSummary();
      renderReadout();
      renderTable();
      updateFit();
      
      console.log("[Thrifty] slot engine ready");
    } catch (error) {
      console.error("[Thrifty] slot engine failed:", error);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialise, { once: true });
  } else {
    initialise();
  }
})();