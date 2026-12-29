"use client";

import { useEffect } from "react";
import * as P from "@/lib/clone/pricing";
import { SAMPLE_TUTORS, type SampleTutor } from "@/lib/clone/sampleTutors";

type Cleanup = () => void;

const CHECK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
const ARROW_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right" aria-hidden="true"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>';
const COPY_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>';
const STAR_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg>';

function on<K extends keyof HTMLElementEventMap>(
  el: EventTarget | null,
  type: K,
  handler: (e: HTMLElementEventMap[K]) => void,
  cleanup: Cleanup[]
) {
  if (!el) return;
  el.addEventListener(type, handler as EventListener);
  cleanup.push(() => el.removeEventListener(type, handler as EventListener));
}

function setupAccordions(cleanup: Cleanup[]) {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      "main button[aria-expanded][aria-controls]:not([role='tab'])"
    )
  ).filter(
    (b) =>
      !b.closest(".sh") &&
      !b.closest(".rv-card") &&
      !b.closest(".sx-flips") &&
      b.getAttribute("aria-controls") &&
      document.getElementById(b.getAttribute("aria-controls") as string)
  );

  buttons.forEach((btn) => {
    on(
      btn,
      "click",
      () => {
        const panelId = btn.getAttribute("aria-controls") as string;
        const panel = document.getElementById(panelId);
        if (!panel) return;
        const isOpen = btn.getAttribute("aria-expanded") === "true";
        const container = btn.closest(".hm-list, .pc-rates");
        if (container) {
          container
            .querySelectorAll<HTMLButtonElement>("button[aria-controls][aria-expanded='true']")
            .forEach((other) => {
              if (other === btn) return;
              const otherPanel = document.getElementById(other.getAttribute("aria-controls") as string);
              other.setAttribute("aria-expanded", "false");
              other.closest(".is-open")?.classList.remove("is-open");
              if (otherPanel) {
                otherPanel.setAttribute("hidden", "");
                if (otherPanel.classList.contains("hm-answer")) otherPanel.setAttribute("inert", "");
              }
            });
        }
        const nextOpen = !isOpen;
        btn.setAttribute("aria-expanded", String(nextOpen));
        const wrapper = btn.closest("li") || btn.closest(".hm-list > div");
        wrapper?.classList.toggle("is-open", nextOpen);
        if (nextOpen) {
          panel.removeAttribute("hidden");
          panel.removeAttribute("inert");
        } else {
          panel.setAttribute("hidden", "");
          if (panel.classList.contains("hm-answer")) panel.setAttribute("inert", "");
        }
      },
      cleanup
    );
  });
}

function setupFlipCards(cleanup: Cleanup[]) {
  document.querySelectorAll<HTMLButtonElement>(".sx-flips button.sx-flip").forEach((btn) => {
    on(
      btn,
      "click",
      () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        btn.classList.toggle("is-on", !open);
      },
      cleanup
    );
  });

  document.querySelectorAll<HTMLButtonElement>(".rv-card button[aria-expanded]").forEach((btn) => {
    if (btn.closest(".rv-cards")) return;
    on(
      btn,
      "click",
      () => {
        const card = btn.closest(".rv-card");
        if (!card) return;
        const open = card.classList.toggle("is-turned");
        card.querySelectorAll<HTMLButtonElement>("button[aria-expanded]").forEach((b) => {
          b.setAttribute("aria-expanded", String(open));
        });
      },
      cleanup
    );
  });

  document.querySelectorAll<HTMLButtonElement>(".rv-card .rv-turn-back").forEach((btn) => {
    if (btn.closest(".rv-cards")) return;
    on(
      btn,
      "click",
      () => {
        const card = btn.closest(".rv-card");
        if (!card) return;
        card.classList.remove("is-turned");
        card.querySelectorAll<HTMLButtonElement>("button[aria-expanded]").forEach((b) => {
          b.setAttribute("aria-expanded", "false");
        });
      },
      cleanup
    );
  });
}

function setupTabs(cleanup: Cleanup[]) {
  document.querySelectorAll<HTMLElement>("[role='tablist']").forEach((tablist) => {
    if (tablist.classList.contains("fc-drawers")) return;
    const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>("[role='tab']"));
    if (!tabs.length) return;
    const controls = tabs.map((t) => t.getAttribute("aria-controls"));
    if (controls.some((c, i) => c && controls.indexOf(c) !== i)) return;

    const activate = (tab: HTMLButtonElement) => {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.setAttribute("tabindex", selected ? "0" : "-1");
        if (t.classList.contains("fc-drawer")) t.classList.toggle("is-out", selected);
        const panelId = t.getAttribute("aria-controls");
        if (panelId) {
          const panel = document.getElementById(panelId);
          if (panel) {
            if (selected) panel.removeAttribute("hidden");
            else panel.setAttribute("hidden", "");
          }
        }
      });
    };

    const onKey = (e: KeyboardEvent) => {
      const current = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      if (current < 0) return;
      let next = current;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (current + 1) % tabs.length;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      activate(tabs[next]);
      tabs[next].focus();
    };

    tabs.forEach((tab) => {
      on(tab, "click", () => activate(tab), cleanup);
    });
    on(tablist, "keydown", onKey, cleanup);
  });
}

function tutorModeLabel(mode: SampleTutor["mode"]) {
  if (mode === "online") return "Online";
  if (mode === "both") return "At home and online";
  return "At home";
}

function tutorTone(name: string) {
  return name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5;
}

function tutorInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function tutorIsNew(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < 30 * 86400000;
}

function tutorBookUrl(tutor: SampleTutor) {
  const params = new URLSearchParams();
  if (tutor.subjects[0]) params.set("subject", tutor.subjects[0]);
  if (tutor.area) params.set("area", tutor.area);
  params.set("tutor", tutor.name);
  return `/parent-enquiry?${params.toString()}`;
}

function tutorCardHtml(tutor: SampleTutor, index: number) {
  const shown = tutor.subjects.slice(0, 3);
  const more = tutor.subjects.length - shown.length;
  const waText = encodeURIComponent(
    `Hello Bangalore Tuition Hub, I would like to know more about tutor ${tutor.name}.`
  );
  return `<li class="hm-id is-tone-${tutorTone(tutor.name)}" style="--i:${index % 4}" data-tutor-id="${escapeHtml(tutor.id)}">
    <article aria-label="${escapeHtml(tutor.name)}, tutor">
      <div class="hm-id-band" aria-hidden="true"><span>Bangalore Tuition Hub</span><b>Tutor</b></div>
      <div class="hm-id-face">
        <div class="hm-id-photo"><span aria-hidden="true">${escapeHtml(tutorInitials(tutor.name))}</span></div>
        ${tutor.verified ? '<span class="hm-id-stamp" title="Verified tutor">Verified</span>' : ""}
        ${tutorIsNew(tutor.createdAt) ? '<span class="hm-id-new">New</span>' : ""}
      </div>
      <div class="hm-id-body">
        <h3>${escapeHtml(tutor.name)}</h3>
        <p class="hm-id-subject">${shown
          .map((subject) => `<span>${escapeHtml(subject)}</span>`)
          .join("")}${more > 0 ? `<small>+${more} more</small>` : ""}</p>
        <dl>
          <div><dt>Area</dt><dd>${escapeHtml(tutor.area)}</dd></div>
          <div><dt>Experience</dt><dd>${escapeHtml(tutor.experience)}</dd></div>
          <div><dt>Teaches</dt><dd>${escapeHtml(tutorModeLabel(tutor.mode))}</dd></div>
          <div><dt>Studied</dt><dd>${escapeHtml(tutor.qualification)}</dd></div>
        </dl>
        <p class="hm-id-line">${escapeHtml(tutor.tagline)}</p>
        <i class="hm-id-code" aria-hidden="true"></i>
        <div class="hm-id-actions">
          <button type="button" class="hm-button is-blue" data-tutor-book>Ask for a demo</button>
          <div>
            <button type="button" data-tutor-view>View profile</button>
            <a href="https://wa.me/916201167558?text=${waText}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          </div>
        </div>
      </div>
    </article>
  </li>`;
}

function setupHomeTutors(cleanup: Cleanup[]) {
  const section = document.querySelector<HTMLElement>("#tutors.hm-staff");
  if (!section) return;
  const list = section.querySelector<HTMLUListElement>(".hm-ids");
  if (!list) return;
  const search = section.querySelector<HTMLInputElement>(".hm-staff-search input");
  const chips = Array.from(section.querySelectorAll<HTMLButtonElement>(".hm-staff-chips button"));
  const verifiedChip = chips.find((chip) => /verified/i.test(chip.textContent || ""));
  const onlineChip = chips.find((chip) => /online/i.test(chip.textContent || ""));

  let query = "";
  let verifiedOnly = false;
  let onlineOnly = false;
  let modal: HTMLElement | null = null;

  const closeModal = () => {
    if (modal) {
      modal.remove();
      modal = null;
    }
  };

  const empty = document.createElement("div");
  empty.className = "hm-staff-empty";
  empty.hidden = true;
  empty.innerHTML = `<p><strong>No tutors found</strong>Try another subject or area, or clear the filters.</p><div><button type="button" class="hm-button is-line" data-clear-tutors>Clear filters</button></div>`;
  list.insertAdjacentElement("afterend", empty);

  const openProfile = (tutor: SampleTutor) => {
    closeModal();
    const dark = document.documentElement.classList.contains("dark");
    const surface = dark ? "#17213a" : "#ffffff";
    const ink = dark ? "#edf2ff" : "#101a32";
    const soft = dark ? "#a9b6d3" : "#5d687f";
    const badge = tutor.verified ? "Verified tutor" : "Profile under verification";
    const safeBook = escapeHtml(tutorBookUrl(tutor));
    const waText = encodeURIComponent(
      `Hello Bangalore Tuition Hub, I would like to know more about tutor ${tutor.name}.`
    );
    modal = document.createElement("div");
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", `${tutor.name} profile`);
    modal.style.cssText =
      "position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(15,23,42,.65);backdrop-filter:blur(3px)";
    modal.innerHTML = `<div style="width:100%;max-width:500px;max-height:90vh;overflow:auto;border-radius:20px;padding:24px;background:${surface};color:${ink};box-shadow:0 24px 70px rgba(0,0,0,.35);font-family:inherit">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px">
        <div>
          <p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${tutor.verified ? "#13805c" : "#b45309"}">${escapeHtml(badge)}</p>
          <h2 style="margin:0;font-size:26px;line-height:1.2">${escapeHtml(tutor.name)}</h2>
          <p style="margin:6px 0 0;font-size:15px;color:${soft}">${escapeHtml(tutor.category)}</p>
        </div>
        <button type="button" data-close style="border:0;background:transparent;color:${ink};font-size:28px;line-height:1;cursor:pointer;padding:0 4px" aria-label="Close profile">&times;</button>
      </div>
      <p style="margin:16px 0 0;font-size:15px;line-height:1.55;color:${soft}">${escapeHtml(tutor.tagline)}</p>
      <div style="display:grid;gap:10px;margin-top:18px;padding-top:16px;border-top:1px dashed ${dark ? "#33415f" : "#e3d8c7"};font-size:15px">
        <div><b>Subjects:</b> ${escapeHtml(tutor.subjects.join(", "))}</div>
        <div><b>Area:</b> ${escapeHtml(tutor.locations.join(", "))}</div>
        <div><b>Experience:</b> ${escapeHtml(tutor.experience)}</div>
        <div><b>Teaches:</b> ${escapeHtml(tutorModeLabel(tutor.mode))}</div>
        <div><b>Qualification:</b> ${escapeHtml(tutor.qualification)}</div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px">
        <a class="hm-button is-blue" style="flex:1 1 180px" href="${safeBook}">Ask for a demo</a>
        <a class="hm-button is-line" style="flex:1 1 140px" href="https://wa.me/916201167558?text=${waText}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
    </div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    modal.querySelector<HTMLButtonElement>("[data-close]")?.addEventListener("click", closeModal);
    modal.querySelector<HTMLAnchorElement>("a.hm-button")?.addEventListener("click", closeModal);
  };

  const onModalKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") closeModal();
  };
  document.addEventListener("keydown", onModalKey);
  cleanup.push(() => {
    document.removeEventListener("keydown", onModalKey);
    closeModal();
    empty.remove();
  });

  const render = () => {
    const needle = query.trim().toLowerCase();
    const visible = SAMPLE_TUTORS.filter((tutor) => {
      if (verifiedOnly && !tutor.verified) return false;
      if (onlineOnly && tutor.mode === "home") return false;
      if (!needle) return true;
      const haystack = [
        tutor.name,
        tutor.category,
        tutor.area,
        ...tutor.subjects,
        ...tutor.locations,
        tutorModeLabel(tutor.mode),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });

    list.classList.remove("is-loading");
    list.removeAttribute("aria-busy");
    list.setAttribute("aria-label", "Tutors");
    if (visible.length) {
      list.hidden = false;
      empty.hidden = true;
      list.innerHTML = visible.map(tutorCardHtml).join("");
    } else {
      list.innerHTML = "";
      list.hidden = true;
      empty.hidden = false;
    }
    verifiedChip?.setAttribute("aria-pressed", String(verifiedOnly));
    onlineChip?.setAttribute("aria-pressed", String(onlineOnly));
  };

  if (search) {
    search.value = "";
    on(
      search,
      "input",
      () => {
        query = search.value;
        render();
      },
      cleanup
    );
  }
  if (verifiedChip) {
    on(
      verifiedChip,
      "click",
      () => {
        verifiedOnly = !verifiedOnly;
        render();
      },
      cleanup
    );
  }
  if (onlineChip) {
    on(
      onlineChip,
      "click",
      () => {
        onlineOnly = !onlineOnly;
        render();
      },
      cleanup
    );
  }

  on(
    list,
    "click",
    (e) => {
      const target = e.target as HTMLElement;
      const item = target.closest<HTMLElement>("[data-tutor-id]");
      const tutor = item && SAMPLE_TUTORS.find((t) => t.id === item.dataset.tutorId);
      if (!tutor) return;
      if (target.closest("[data-tutor-book]")) {
        window.location.href = tutorBookUrl(tutor);
        return;
      }
      if (target.closest("[data-tutor-view]")) {
        openProfile(tutor);
      }
    },
    cleanup
  );

  on(
    empty,
    "click",
    (e) => {
      if (!(e.target as HTMLElement).closest("[data-clear-tutors]")) return;
      query = "";
      verifiedOnly = false;
      onlineOnly = false;
      if (search) search.value = "";
      render();
    },
    cleanup
  );

  render();
}

function setupHome(cleanup: Cleanup[]) {
  const ask = document.querySelector<HTMLFormElement>("form.hm-ask");
  if (ask) {
    on(
      ask,
      "submit",
      (e) => {
        e.preventDefault();
        const selects = Array.from(ask.querySelectorAll<HTMLSelectElement>("select"));
        const [classSel, subjectSel, areaSel] = selects;
        const params = new URLSearchParams();
        if (classSel?.value) params.set("class", classSel.value);
        if (subjectSel?.value && subjectSel.value !== "all subjects") params.set("subject", subjectSel.value);
        if (areaSel?.value && areaSel.value !== "Bangalore") params.set("area", areaSel.value);
        window.location.href = `/parent-enquiry?${params.toString()}`;
      },
      cleanup
    );
  }

  const section = document.querySelector<HTMLElement>("#plans.hm-plans");
  if (section) {
    let klass = "10";
    let board = "CBSE";
    let mode: "home" | "online" = "home";
    const boardLabels: Record<string, string> = {
      CBSE: "CBSE",
      ICSE: "ICSE",
      StateBoard: "State Board",
      IGCSE: "IGCSE",
      IB: "IB",
      NIOS: "NIOS",
    };

    const render = () => {
      const isDegree = klass === "Degree Courses";
      const grade = isDegree ? "Degree" : klass;
      const boardKey = isDegree ? "CBSE" : board;
      const online = mode === "online";

      const fees = P.PLAN_IDS.map((id) => P.minPlanFee(id, grade, boardKey, online));
      const low = Math.min(...fees.filter((f): f is number => typeof f === "number"));

      const paths = section.querySelectorAll<SVGPathElement>("svg.pc-led path");
      if (paths[0]) paths[0].setAttribute("d", P.ledPath(P.classLabel(klass), 0));
      if (paths[1]) paths[1].setAttribute("d", P.ledPath(`From ${low}`, 11));

      section.querySelectorAll<HTMLInputElement>("input[name='hm-class']").forEach((input) => {
        input.checked = input.value === klass;
      });
      section.querySelectorAll<HTMLInputElement>("input[name='hm-board']").forEach((input) => {
        input.checked = input.value === board;
        input.disabled = isDegree;
      });
      section.querySelectorAll<HTMLInputElement>("input[name='hm-mode']").forEach((input) => {
        input.checked = input.value === mode;
      });

      const items = section.querySelectorAll<HTMLLIElement>(".hm-keys > li");
      items.forEach((li, idx) => {
        const planId = P.PLAN_IDS[idx];
        const meta = P.PLAN_META[planId];
        const fee = fees[idx];
        li.className = `is-${meta.theme}${fee === null ? " is-away" : ""}`;
        const tag = li.querySelector(".hm-tag");
        if (!tag) return;
        let html = "";
        if (meta.badge && planId === "advance") {
          html += `<p class="hm-badge">${STAR_SVG}${meta.badge}</p>`;
        }
        html += `<h3>${meta.homeTitle}</h3>`;
        if (fee !== null) {
          html += `<p class="hm-fee"><small>from</small> <b>${P.formatINR(fee)}</b> <small>a month</small></p>`;
          html += `<ul><li>${CHECK_SVG}Tutor with ${meta.years} of experience</li>${meta.list
            .map((l) => `<li>${CHECK_SVG}${l}</li>`)
            .join("")}</ul>`;
          html += `<a class="hm-button" aria-label="Choose the ${meta.homeTitle} plan" href="/parent-enquiry?plan=${planId}">Choose this plan ${ARROW_SVG}</a>`;
        } else {
          html += `<p class="hm-none">${meta.none}</p>`;
        }
        tag.innerHTML = html;
      });

      const small = section.querySelector<HTMLParagraphElement>(".hm-small");
      if (small) {
        const label = P.classLabel(klass);
        const boardPart = isDegree
          ? ""
          : `, ${boardLabels[board]}${board === "StateBoard" ? " Board" : ""}`;
        const where = online ? "online" : "at home";
        small.innerHTML = `Lowest fee for ${label}${boardPart}, ${where}. More days or longer classes cost more. <a href="/plans-and-fees">Work out your exact fee ${ARROW_SVG}</a>`;
      }
    };

    section.querySelectorAll<HTMLInputElement>("input[name='hm-class']").forEach((input) => {
      on(
        input,
        "change",
        () => {
          if (!input.checked) return;
          klass = input.value;
          render();
        },
        cleanup
      );
    });
    section.querySelectorAll<HTMLInputElement>("input[name='hm-board']").forEach((input) => {
      on(
        input,
        "change",
        () => {
          if (!input.checked) return;
          board = input.value;
          render();
        },
        cleanup
      );
    });
    section.querySelectorAll<HTMLInputElement>("input[name='hm-mode']").forEach((input) => {
      on(
        input,
        "change",
        () => {
          if (!input.checked) return;
          mode = input.value === "online" ? "online" : "home";
          render();
        },
        cleanup
      );
    });
  }

  setupHomeTutors(cleanup);
  setupSlamBook(cleanup);
  setupPricingToggle(cleanup);
}

function setupSlamBook(cleanup: Cleanup[]) {
  const section = document.querySelector<HTMLElement>("#reviews .sb");
  if (!section) return;
  const book = section.querySelector<HTMLElement>(".sb-book");
  if (!book) return;
  const leaves = Array.from(book.querySelectorAll<HTMLElement>(":scope > .sb-leaf"));
  const bases = Array.from(book.querySelectorAll<HTMLElement>(":scope > .sb-page.is-base"));
  if (!leaves.length) return;
  const i = leaves.length;
  const pageCount = i + 1;

  const signatureButtons = Array.from(
    section.querySelectorAll<HTMLButtonElement>(".sb-signatures li button")
  );
  const names = signatureButtons.map((b) => (b.textContent || "").trim());

  let studentStart: number | null = null;
  leaves.forEach((leaf, o) => {
    const facts = leaf.querySelector<HTMLElement>(".sb-page.sb-left .sb-facts dl");
    if (!facts || studentStart !== null) return;
    const rows = Array.from(facts.querySelectorAll("div"));
    const isStudent = rows.some((row) => {
      const dt = row.querySelector("dt")?.textContent?.trim().toLowerCase();
      const dd = row.querySelector("dd")?.textContent?.trim().toLowerCase();
      return dt === "i am a" && dd === "student";
    });
    if (isStudent) studentStart = o + 1;
  });

  let at = 0;

  const render = (from: number) => {
    const dist = Math.abs(at - from);
    const gap = dist > 1 ? Math.min(80, 480 / dist) : 0;
    leaves.forEach((leaf, o) => {
      const turned = at > o;
      leaf.classList.toggle("is-turned", turned);
      leaf.style.setProperty("--z", String(turned ? o + 1 : i - o));
      let wait = 0;
      if (at > from && o >= from && o < at) wait = (o - from) * gap;
      else if (at < from && o >= at && o < from) wait = (from - 1 - o) * gap;
      leaf.style.setProperty("--wait", `${wait}ms`);

      const pages = Array.from(leaf.querySelectorAll<HTMLElement>(":scope > .sb-page"));
      pages.forEach((page, idx) => {
        const pageIndex = o + idx;
        if (pageIndex === at) page.removeAttribute("inert");
        else page.setAttribute("inert", "");
      });
    });
    bases.forEach((page, idx) => {
      const pageIndex = idx === 0 ? 0 : i;
      if (pageIndex === at) page.removeAttribute("inert");
      else page.setAttribute("inert", "");
    });

    const flags = Array.from(section.querySelectorAll<HTMLButtonElement>(".sb-flags button"));
    const starts = flags.map((btn) => {
      const label = (btn.textContent || "").trim();
      if (label === "Signatures") return 0;
      if (label === "Parents") return 1;
      if (label === "Students") return studentStart ?? 0;
      return i;
    });
    let activeFlag = 0;
    starts.forEach((s, idx) => {
      if (s <= at) activeFlag = idx;
    });
    flags.forEach((btn, idx) => {
      if (idx === activeFlag) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });

    const turn = section.querySelector<HTMLElement>(".sb-turn");
    if (turn) {
      const btns = turn.querySelectorAll<HTMLButtonElement>("button");
      if (btns[0]) btns[0].disabled = at === 0;
      if (btns[1]) btns[1].disabled = at === i;
      const p = turn.querySelector("p");
      if (p) {
        const label = at === 0 ? "Signatures" : at === i ? "Your page" : names[at - 1] || "Review";
        p.innerHTML = `<b></b> <span></span>`;
        const bEl = p.querySelector("b");
        const spanEl = p.querySelector("span");
        if (bEl) bEl.textContent = label;
        if (spanEl) spanEl.textContent = `Page ${at + 1} of ${pageCount}`;
      }
    }
  };

  const setAt = (next: number) => {
    const clamped = Math.max(0, Math.min(i, next));
    if (clamped === at) return;
    const from = at;
    at = clamped;
    render(from);
  };

  signatureButtons.forEach((btn, idx) => {
    on(btn, "click", () => setAt(idx + 1), cleanup);
  });

  const turn = section.querySelector<HTMLElement>(".sb-turn");
  if (turn) {
    const btns = turn.querySelectorAll<HTMLButtonElement>("button");
    if (btns[0]) on(btns[0], "click", () => setAt(at - 1), cleanup);
    if (btns[1]) on(btns[1], "click", () => setAt(at + 1), cleanup);
  }

  const flags = Array.from(section.querySelectorAll<HTMLButtonElement>(".sb-flags button"));
  const starts = flags.map((btn) => {
    const label = (btn.textContent || "").trim();
    if (label === "Signatures") return 0;
    if (label === "Parents") return 1;
    if (label === "Students") return studentStart ?? 0;
    return i;
  });
  flags.forEach((btn, idx) => {
    on(btn, "click", () => setAt(starts[idx]), cleanup);
  });

  const starters = Array.from(
    section.querySelectorAll<HTMLButtonElement>(".sb-starters li button")
  );
  const textarea = section.querySelector<HTMLTextAreaElement>("#sb-own-words");
  const note = section.querySelector<HTMLElement>("#sb-note");
  starters.forEach((btn) => {
    on(
      btn,
      "click",
      () => {
        if (!textarea) return;
        const raw = (btn.textContent || "").replace(/…$/, "");
        textarea.value = raw;
        textarea.focus();
        textarea.dispatchEvent(new Event("input", { bubbles: true }));
      },
      cleanup
    );
  });

  const yours = section.querySelector<HTMLElement>(".sb-yours");
  if (yours) {
    const who = Array.from(yours.querySelectorAll<HTMLButtonElement>(".sb-who button"));
    const pens = Array.from(yours.querySelectorAll<HTMLButtonElement>(".sb-pens button"));
    const nameInput = yours.querySelector<HTMLInputElement>("#sb-name");
    const classInput = yours.querySelector<HTMLInputElement>("#sb-class");
    const sendSlot = yours.querySelector<HTMLElement>(".sb-send");
    const sendHtml = sendSlot ? sendSlot.outerHTML : "";
    const sendIcon = sendSlot?.querySelector("svg")?.outerHTML || "";

    who.forEach((btn) => {
      on(
        btn,
        "click",
        () => {
          who.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        },
        cleanup
      );
    });
    pens.forEach((btn, idx) => {
      on(
        btn,
        "click",
        () => {
          pens.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          yours.classList.remove("sb-ink-0", "sb-ink-1", "sb-ink-2", "sb-ink-3");
          yours.classList.add(`sb-ink-${idx}`);
        },
        cleanup
      );
    });

    const updateSend = () => {
      if (!textarea || !note) return;
      const words = textarea.value.trim();
      const by =
        (yours.querySelector<HTMLButtonElement>(".sb-who button[aria-pressed='true']")?.textContent || "Parent")
          .trim()
          .toLowerCase();
      const current = yours.querySelector<HTMLElement>(".sb-send");
      if (!current) return;
      if (words.length > 0) {
        const lines = [
          "A page for your slam book:",
          `I am a: ${by}`,
          nameInput?.value.trim() ? `Name: ${nameInput.value.trim()}` : "",
          classInput?.value.trim() ? `Class: ${classInput.value.trim()}` : "",
          `In my words: ${words}`,
        ].filter(Boolean);
        const href = `https://wa.me/916201167558?text=${encodeURIComponent(lines.join("\n"))}`;
        const a = document.createElement("a");
        a.className = "sb-send";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `${sendIcon} Send my page`;
        current.replaceWith(a);
        note.textContent = "Opens in your WhatsApp. Nothing is published from here.";
      } else if (current.tagName === "A") {
        current.outerHTML = sendHtml;
      }
    };

    if (textarea) {
      on(textarea, "input", updateSend, cleanup);
    }
    [nameInput, classInput].forEach((inp) => {
      if (inp) on(inp, "input", updateSend, cleanup);
    });
    yours.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      const send = target.closest<HTMLElement>(".sb-send");
      if (send && send.tagName === "BUTTON") {
        e.preventDefault();
        if (note) note.textContent = "Write a line first, then send it.";
        textarea?.focus();
      }
    });
    cleanup.push(() => undefined);
  }

  const cover = section.querySelector<HTMLElement>(".sb-cover");
  let touchStart: { x: number; y: number } | null = null;
  on(
    cover,
    "touchstart",
    (e) => {
      const t = e.touches[0];
      touchStart = (e.target as HTMLElement).closest("input, textarea")
        ? null
        : { x: t.clientX, y: t.clientY };
    },
    cleanup
  );
  on(
    cover,
    "touchend",
    (e) => {
      if (!touchStart) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.x;
      const dy = t.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        setAt(dx < 0 ? at + 1 : at - 1);
      }
    },
    cleanup
  );

  render(0);
}

function setupPricingToggle(cleanup: Cleanup[]) {
  document.querySelectorAll<HTMLElement>(".rc-switch").forEach((group) => {
    const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>("button"));
    if (buttons.length < 2) return;
    buttons.forEach((btn, idx) => {
      on(
        btn,
        "click",
        () => {
          buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
          const table = group.parentElement?.querySelector(".rc-table table");
          if (!table) return;
          const online = idx === 1;
          const caption = table.querySelector("caption");
          if (caption) caption.textContent = `Lowest monthly fee for one student, ${online ? "online" : "at home"}`;
          const rows = [
            { label: "Classes 1 to 5", grades: ["1", "2", "3", "4", "5"] },
            { label: "Classes 6 to 8", grades: ["6", "7", "8"] },
            { label: "Classes 9 and 10", grades: ["9", "10"] },
            { label: "Classes 11 and 12", grades: ["11", "12"] },
            { label: "Degree", grades: ["Degree Courses"] },
          ];
          const boards = ["CBSE", "IGCSE", "IB"];
          const tbody = table.querySelector("tbody");
          if (!tbody) return;
          tbody.innerHTML = rows
            .map((row) => {
              const cells = boards
                .map((board) => {
                  if (row.label === "Degree" && board !== "CBSE") return "<td>—</td>";
                  const fees = row.grades
                    .map((g) => P.lowestFeeAnyPlan(g, board, online))
                    .filter((n): n is number => typeof n === "number");
                  const low = Math.min(...fees);
                  return `<td>from ${P.formatINR(low)}</td>`;
                })
                .join("");
              return `<tr><th scope="row">${row.label}</th>${cells}</tr>`;
            })
            .join("");
        },
        cleanup
      );
    });
  });
}

function fieldsetByLegend(root: ParentNode, legend: string) {
  return Array.from(root.querySelectorAll<HTMLFieldSetElement>("fieldset")).find(
    (fs) => fs.querySelector("legend")?.textContent?.trim() === legend
  );
}

function hoursLabel(hours: number) {
  return `${hours} ${hours === 1 ? "hour" : "hours"}`;
}

function setupPlansFees() {
  const till = document.querySelector<HTMLElement>(".rc-till");
  if (!till) return;
  const keys = till.querySelector(".rc-keys");
  const receipt = till.querySelector<HTMLElement>(".rc-receipt");
  if (!keys || !receipt) return;

  const classFs = fieldsetByLegend(keys, "Class");
  const boardFs = fieldsetByLegend(keys, "Board");
  const whereFs = fieldsetByLegend(keys, "Where");
  const planFs = fieldsetByLegend(keys, "Plan");
  const daysFs = fieldsetByLegend(keys, "Days a week");
  const hoursFs = fieldsetByLegend(keys, "Hours a class");
  if (!classFs || !whereFs || !planFs || !daysFs || !hoursFs) return;

  const classInputs = Array.from(classFs.querySelectorAll<HTMLInputElement>("input"));
  const boardInputs = boardFs ? Array.from(boardFs.querySelectorAll<HTMLInputElement>("input")) : [];
  const whereInputs = Array.from(whereFs.querySelectorAll<HTMLInputElement>("input"));
  const planInputs = Array.from(planFs.querySelectorAll<HTMLInputElement>("input"));
  const dayInputs = Array.from(daysFs.querySelectorAll<HTMLInputElement>("input"));
  const hourInputs = Array.from(hoursFs.querySelectorAll<HTMLInputElement>("input"));
  const planLabels = Array.from(planFs.querySelectorAll<HTMLLabelElement>(".rc-plan"));

  type Choice = {
    grade: string;
    board: string;
    online: boolean;
    plan: P.PlanId;
    days: number;
    hours: number;
  };

  const normalize = (choice: Choice): Choice | null => {
    const effBoard = choice.grade === "Degree Courses" ? "CBSE" : choice.board;
    const options = P.availableOptions(choice.plan, choice.grade, effBoard, choice.online);
    if (!options.length) return null;
    const meta = P.PLAN_META[choice.plan];
    const exact = options.find((o) => o.days === choice.days && o.hours === choice.hours);
    const def = options.find(
      (o) => o.days === meta.defaultSchedule.days && o.hours === meta.defaultSchedule.hours
    );
    const picked = exact || def || options[0];
    return { ...choice, days: picked.days, hours: picked.hours };
  };

  let choice: Choice = {
    grade: "7",
    board: "CBSE",
    online: false,
    plan: "advance",
    days: 3,
    hours: 1.5,
  };
  const initial = normalize(choice);
  if (initial) choice = initial;

  const render = () => {
    const isDegree = choice.grade === "Degree Courses";
    const effBoard = isDegree ? "CBSE" : choice.board;
    const options = P.availableOptions(choice.plan, choice.grade, effBoard, choice.online);

    classInputs.forEach((input, idx) => {
      input.checked = choice.grade === P.CLASS_OPTIONS[idx];
    });
    if (boardFs) boardFs.style.display = isDegree ? "none" : "";
    boardInputs.forEach((input, idx) => {
      input.checked = choice.board === P.BOARD_OPTIONS[idx].value;
    });
    whereInputs.forEach((input, idx) => {
      input.checked = choice.online === (idx === 1);
    });

    P.PLAN_IDS.forEach((planId, idx) => {
      const input = planInputs[idx];
      const label = planLabels[idx];
      const available = P.availableOptions(planId, choice.grade, effBoard, choice.online).length > 0;
      if (input) {
        input.checked = choice.plan === planId;
        input.disabled = !available;
      }
      if (label) {
        label.classList.toggle("is-off", !available);
        const small = label.querySelector("small");
        if (small) {
          small.textContent = available
            ? `Tutors: ${P.PLAN_META[planId].cardBenefits[0].replace("Tutor Experience: ", "")}`
            : "From Class 6";
        }
      }
    });

    dayInputs.forEach((input, idx) => {
      const days = idx === 0 ? 3 : 5;
      const available = options.some((o) => o.days === days);
      input.checked = choice.days === days;
      input.disabled = !available;
      input.closest("label")?.classList.toggle("is-off", !available);
    });
    hourInputs.forEach((input, idx) => {
      const hours = [1, 1.5, 2][idx];
      const available = options.some((o) => o.days === choice.days && o.hours === hours);
      input.checked = choice.hours === hours;
      input.disabled = !available;
      input.closest("label")?.classList.toggle("is-off", !available);
      const span = input.closest("label")?.querySelector("span");
      if (span) span.textContent = hoursLabel(hours);
    });

    const price = P.calcPrice(choice.plan, choice.grade, effBoard, choice.days, choice.hours, choice.online);
    if (price === null) return;
    const listPrice =
      choice.plan === "foundation"
        ? P.advanceListPrice(choice.grade, effBoard, choice.days, choice.hours, choice.online)
        : null;
    const list = listPrice !== null && listPrice !== price ? listPrice : null;
    const hourly = P.hourlyFee(price, choice.days, choice.hours);
    const onboard = P.onboardingFee(price);
    const boardOption = P.BOARD_OPTIONS.find((b) => b.value === choice.board);
    const meta = P.PLAN_META[choice.plan];

    receipt.innerHTML = [
      `<p class="rc-shop">Bangalore Tuition Hub</p>`,
      `<p class="rc-center">Fee estimate · Bangalore</p>`,
      `<hr/>`,
      `<dl class="rc-lines">`,
      `<div><dt>Plan</dt><dd>${meta.shortTitle}</dd></div>`,
      `<div><dt>Class</dt><dd>${P.classLabel(choice.grade)}${isDegree ? "" : ` · ${boardOption?.label ?? choice.board}`}</dd></div>`,
      `<div><dt>Where</dt><dd>${choice.online ? "Online" : "At home"}</dd></div>`,
      `<div><dt>Schedule</dt><dd>${choice.days} days × ${hoursLabel(choice.hours)}</dd></div>`,
      `<div><dt>Class time</dt><dd>~${choice.days * choice.hours * 4} hours/month</dd></div>`,
      `</dl>`,
      `<hr/>`,
      list !== null
        ? `<p class="rc-row is-struck"><span>Advance Growth price</span><s>${P.formatINR(list)}</s></p>`
        : "",
      `<p class="rc-row is-total"><span>Monthly fee</span><b>${P.formatINR(price)}</b></p>`,
      `<p class="rc-row"><span>About</span><span>${P.formatINR(hourly)} an hour</span></p>`,
      list !== null
        ? `<p class="rc-row is-save"><span>You save</span><span>${P.formatINR(list - price)} a month</span></p>`
        : "",
      `<hr/>`,
      `<p class="rc-center">Paid once, before the first class</p>`,
      `<p class="rc-row"><span>Onboarding fee (${P.ONBOARDING_FEE_PERCENT}%)</span><span>${P.formatINR(onboard)}</span></p>`,
      `<p class="rc-row"><span>First demo class</span><span>FREE</span></p>`,
      `<hr/>`,
      `<p class="rc-note">For one student. Your quote on the enquiry form uses the same prices. The monthly fee is due from the second month.</p>`,
      `<p class="rc-barcode" aria-hidden="true"></p>`,
      `<p class="rc-center rc-thanks">Thank you</p>`,
    ].join("");

    const tags = document.querySelector<HTMLElement>(".rc-tags");
    if (tags) {
      const lead = tags.querySelector<HTMLElement>(".rc-lead");
      if (lead) {
        lead.textContent = `Prices for ${P.classLabel(choice.grade)}${isDegree ? "" : `, ${boardOption?.label ?? choice.board}`}, ${choice.online ? "online" : "at home"}: change them in the till above.`;
      }
      tags.querySelectorAll<HTMLElement>(".rc-tag-list > li").forEach((li, idx) => {
        const planId = P.PLAN_IDS[idx];
        const fee = P.minPlanFee(planId, choice.grade, effBoard, choice.online);
        const priceEl = li.querySelector<HTMLElement>(".rc-tag-price");
        if (!priceEl) return;
        priceEl.innerHTML =
          fee !== null
            ? `from <b>${P.formatINR(fee)}</b>/month`
            : `<b>From Class 6</b>`;
      });
    }
  };

  const change = (partial: Partial<Choice>) => {
    const merged = { ...choice, ...partial };
    let next = normalize(merged);
    if (!next) next = normalize({ ...merged, plan: "advance" });
    if (!next) return;
    choice = next;
    render();
  };

  classInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const grade = P.CLASS_OPTIONS[idx];
      change({ grade, ...(grade === "Degree Courses" ? { board: "CBSE" } : {}) });
    });
  });
  boardInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      change({ board: P.BOARD_OPTIONS[idx].value });
    });
  });
  whereInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      change({ online: idx === 1 });
    });
  });
  planInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      change({ plan: P.PLAN_IDS[idx] });
    });
  });
  dayInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      change({ days: idx === 0 ? 3 : 5 });
    });
  });
  hourInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      change({ hours: [1, 1.5, 2][idx] });
    });
  });
}

function setupHomeTuition() {
  const planner = document.querySelector<HTMLElement>(".fd-planner");
  if (!planner) return;
  const controls = planner.querySelector(".fd-controls");
  const pad = planner.querySelector(".fd-pad");
  if (!controls || !pad) return;

  const classInputs = Array.from(
    fieldsetByLegend(controls, "Class")?.querySelectorAll<HTMLInputElement>("input") ?? []
  );
  const boardFs = fieldsetByLegend(controls, "Board");
  const boardInputs = Array.from(boardFs?.querySelectorAll<HTMLInputElement>("input") ?? []);
  const countInputs = Array.from(
    fieldsetByLegend(controls, "Days a week")?.querySelectorAll<HTMLInputElement>("input") ?? []
  );
  const hourInputs = Array.from(
    fieldsetByLegend(controls, "Hours a class")?.querySelectorAll<HTMLInputElement>("input") ?? []
  );
  const startInputs = Array.from(
    fieldsetByLegend(controls, "Starts at")?.querySelectorAll<HTMLInputElement>("input") ?? []
  );

  const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const DAY_PRESETS: Record<number, string[]> = {
    3: ["Mon", "Wed", "Fri"],
    5: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  };
  const START_OPTIONS = [16, 17, 18, 19];
  const fmtTime = (t: number) => {
    const h = Math.floor(t);
    const m = t % 1 ? "30" : "00";
    return `${h > 12 ? h - 12 : h}:${m}`;
  };

  let klass = "7";
  let board = "CBSE";
  let days = 3;
  let selectedDays = DAY_PRESETS[3].slice();
  let hours = 1.5;
  let start = 17;

  const render = () => {
    const isDegree = klass === "Degree Courses";
    const effBoard = isDegree ? "CBSE" : board;
    const timeRange = `${fmtTime(start)} to ${fmtTime(start + hours)} pm`;

    classInputs.forEach((input, idx) => {
      input.checked = klass === P.CLASS_OPTIONS[idx];
    });
    if (boardFs) boardFs.style.display = isDegree ? "none" : "";
    boardInputs.forEach((input, idx) => {
      input.checked = board === P.BOARD_OPTIONS[idx].value;
    });
    countInputs.forEach((input, idx) => {
      input.checked = days === (idx === 0 ? 3 : 5);
    });
    hourInputs.forEach((input, idx) => {
      input.checked = hours === [1, 1.5, 2][idx];
    });
    startInputs.forEach((input, idx) => {
      input.checked = start === START_OPTIONS[idx];
    });

    const top = pad.querySelector<HTMLElement>(".fd-pad-top span");
    if (top) {
      const left = days - selectedDays.length;
      top.textContent = left <= 0 ? "All set" : `Tap ${left} more ${left === 1 ? "day" : "days"}`;
    }

    const week = pad.querySelector<HTMLElement>(".fd-week");
    if (week) {
      week.setAttribute("aria-label", `Class days: pick ${days}`);
      const buttons = Array.from(week.querySelectorAll<HTMLButtonElement>("button.fd-day"));
      buttons.forEach((btn, idx) => {
        const on = selectedDays.includes(DAY_NAMES[idx]);
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", String(on));
        const slot = btn.querySelector(".fd-slot");
        if (slot) {
          slot.innerHTML = on ? `<b>Tuition</b><small>${timeRange}</small>` : `<small>Free</small>`;
        }
      });
    }

    const sum = pad.querySelector<HTMLElement>(".fd-sum");
    if (sum) {
      const clsLabel = P.classLabel(klass);
      const boardLabel = P.boardShortLabel(effBoard);
      sum.textContent = `${clsLabel}${isDegree ? "" : `, ${boardLabel}`}: ${days} days × ${hours} ${hours === 1 ? "hour" : "hours"}, about ${days * hours * 4} hours of class a month.`;
    }

    const prices = pad.querySelectorAll<HTMLLIElement>(".fd-prices li");
    prices.forEach((li, idx) => {
      const planId = P.PLAN_IDS[idx];
      const meta = P.PLAN_META[planId];
      const price = P.calcPrice(planId, klass, effBoard, days, hours, false);
      li.className = price === null ? "is-off" : "";
      const parts = li.querySelectorAll("span, b, small");
      if (parts[0]) parts[0].textContent = meta.title.replace(/ Plan$/, "");
      if (parts[1]) parts[1].textContent = price === null ? "—" : P.formatINR(price);
      if (parts[2]) parts[2].textContent = price === null ? "Not on this plan" : "a month";
    });
  };

  classInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      klass = P.CLASS_OPTIONS[idx];
      render();
    });
  });
  boardInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      board = P.BOARD_OPTIONS[idx].value;
      render();
    });
  });
  countInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      days = idx === 0 ? 3 : 5;
      selectedDays = DAY_PRESETS[days].slice();
      render();
    });
  });
  hourInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      hours = [1, 1.5, 2][idx];
      render();
    });
  });
  startInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      start = START_OPTIONS[idx];
      render();
    });
  });

  pad.querySelectorAll<HTMLButtonElement>(".fd-week button.fd-day").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const day = DAY_NAMES[idx];
      if (selectedDays.includes(day)) {
        selectedDays = selectedDays.filter((d) => d !== day);
      } else {
        selectedDays = [...selectedDays.slice(selectedDays.length >= days ? 1 : 0), day];
      }
      render();
    });
  });
}

function setupOnlineTuition() {
  const win = document.querySelector<HTMLElement>(".vc-window");
  if (win) {
    const stage = win.querySelector<HTMLElement>(".vc-stage");
    const tutorTile = win.querySelector<HTMLElement>(".vc-tile.is-tutor");
    const selfTile = win.querySelector<HTMLElement>(".vc-tile.is-self");
    const bar = win.querySelector<HTMLElement>(".vc-bar");
    const status = win.querySelector<HTMLElement>(".vc-status");
    const buttons = Array.from(bar?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const [muteBtn, camBtn, shareBtn, handBtn, endBtn] = buttons;

    let muted = false;
    let camOff = false;
    let sharing = false;
    let hand = false;
    let ended = false;
    let shareEl: HTMLElement | null = null;
    let endedEl: HTMLElement | null = null;

    const setStatus = () => {
      if (!status) return;
      status.textContent = ended
        ? "Call ended"
        : sharing
        ? "The tutor is sharing a worked example"
        : hand
        ? "Hand raised: the tutor stops to explain"
        : "Live, one-to-one";
    };

    const setDisabled = (value: boolean) => {
      buttons.forEach((b) => {
        if (b !== endBtn || !value) b.disabled = value;
      });
    };

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        if (ended) return;
        muted = !muted;
        muteBtn.classList.toggle("is-off", muted);
        muteBtn.setAttribute("aria-pressed", String(muted));
        const span = muteBtn.querySelector("span");
        if (span) span.textContent = muted ? "Unmute" : "Mute";
        const name = selfTile?.querySelector(".vc-self-name");
        if (name) {
          name.textContent = muted ? "Your child (muted)" : "Your child ";
        }
      });
    }

    if (camBtn) {
      camBtn.addEventListener("click", () => {
        if (ended) return;
        camOff = !camOff;
        camBtn.classList.toggle("is-off", camOff);
        camBtn.setAttribute("aria-pressed", String(camOff));
        selfTile?.classList.toggle("is-off", camOff);
        const span = camBtn.querySelector("span");
        if (span) span.textContent = camOff ? "Camera off" : "Camera";
      });
    }

    if (shareBtn && stage) {
      shareBtn.addEventListener("click", () => {
        if (ended) return;
        sharing = !sharing;
        shareBtn.classList.toggle("is-on", sharing);
        shareBtn.setAttribute("aria-pressed", String(sharing));
        const span = shareBtn.querySelector("span");
        if (span) span.textContent = sharing ? "Stop sharing" : "Share";
        tutorTile?.classList.toggle("is-small", sharing);
        if (sharing && !shareEl) {
          shareEl = document.createElement("div");
          shareEl.className = "vc-share";
          shareEl.setAttribute("aria-label", "Shared screen: solving x squared minus 5x plus 6 equals 0");
          shareEl.innerHTML =
            '<p class="vc-share-title">Solve x² − 5x + 6 = 0</p><ol><li>x² − 3x − 2x + 6 = 0</li><li>x(x − 3) − 2(x − 3) = 0</li><li>(x − 3)(x − 2) = 0</li><li><b>x = 3 or x = 2</b></li></ol>';
          stage.insertBefore(shareEl, selfTile);
        } else if (!sharing && shareEl) {
          shareEl.remove();
          shareEl = null;
        }
        setStatus();
      });
    }

    if (handBtn && selfTile) {
      handBtn.addEventListener("click", () => {
        if (ended) return;
        hand = !hand;
        handBtn.classList.toggle("is-on", hand);
        handBtn.setAttribute("aria-pressed", String(hand));
        const span = handBtn.querySelector("span");
        if (span) span.textContent = hand ? "Lower hand" : "Raise hand";
        const existing = selfTile.querySelector(".vc-hand");
        if (hand && !existing) {
          const handIcon = document.createElement("span");
          handIcon.className = "vc-hand";
          handIcon.setAttribute("aria-hidden", "true");
          handIcon.textContent = "✋";
          selfTile.appendChild(handIcon);
        } else if (!hand && existing) {
          existing.remove();
        }
        setStatus();
      });
    }

    if (endBtn && stage) {
      endBtn.addEventListener("click", () => {
        if (ended) return;
        ended = true;
        endedEl = document.createElement("div");
        endedEl.className = "vc-ended";
        endedEl.innerHTML =
          '<p>That was only a pretend call.</p><p class="vc-ended-big">Want a real one? The first demo class is free.</p><div class="vc-ended-actions"><a class="vc-button" href="/parent-enquiry">Book the free demo</a><button type="button" class="vc-button is-ghost">Rejoin</button></div>';
        stage.appendChild(endedEl);
        endedEl.querySelector("button")?.addEventListener("click", () => {
          ended = false;
          endedEl?.remove();
          endedEl = null;
          setDisabled(false);
          setStatus();
        });
        setDisabled(true);
        setStatus();
      });
    }
  }

  const setup = document.querySelector<HTMLElement>(".vc-setup");
  if (setup) {
    const buttons = Array.from(setup.querySelectorAll<HTMLButtonElement>(".vc-checks li button"));
    const meter = setup.querySelector<HTMLElement>(".vc-meter");
    const ring = setup.querySelector<HTMLElement>(".vc-ring span");
    const msg = setup.querySelector<HTMLElement>(".vc-meter > p");
    const total = buttons.length;
    const state = buttons.map(() => false);
    let cta: HTMLAnchorElement | null = null;

    const render = () => {
      const count = state.filter(Boolean).length;
      buttons.forEach((btn, idx) => {
        btn.classList.toggle("is-on", state[idx]);
        btn.setAttribute("aria-pressed", String(state[idx]));
        const box = btn.querySelector(".vc-box");
        if (box) box.innerHTML = state[idx] ? CHECK_SVG : "";
      });
      if (meter) {
        meter.style.setProperty("--p", String(count / total));
        meter.classList.toggle("is-done", count === total);
      }
      if (ring) ring.textContent = `${count}/${total}`;
      const allReady = count === total;
      if (msg) {
        msg.textContent = allReady
          ? "All set. Your child is ready for online classes."
          : "Tap each one you have ready.";
      }
      if (allReady && !cta && meter) {
        cta = document.createElement("a");
        cta.className = "vc-button";
        cta.href = "/parent-enquiry";
        cta.textContent = "Book the free demo";
        meter.appendChild(cta);
      } else if (!allReady && cta) {
        cta.remove();
        cta = null;
      }
    };

    buttons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        state[idx] = !state[idx];
        render();
      });
    });
  }

  const compare = document.querySelector<HTMLElement>(".vc-compare");
  if (compare) {
    const pickers = compare.querySelector(".vc-pickers");
    if (!pickers) return;
    const classFs = fieldsetByLegend(pickers, "Class");
    const boardFs = fieldsetByLegend(pickers, "Board");
    const classInputs = Array.from(classFs?.querySelectorAll<HTMLInputElement>("input") ?? []);
    const boardInputs = Array.from(boardFs?.querySelectorAll<HTMLInputElement>("input") ?? []);
    const rows = Array.from(compare.querySelectorAll<HTMLElement>(".vc-bar-row"));
    const saving = compare.querySelector<HTMLElement>(".vc-saving");
    let grade = "10";
    let board = "CBSE";

    const render = () => {
      const isDegree = grade === "Degree Courses";
      const effBoard = isDegree ? "CBSE" : board;
      if (boardFs) boardFs.style.display = isDegree ? "none" : "";
      classInputs.forEach((input, idx) => {
        input.checked = grade === P.CLASS_OPTIONS[idx];
      });
      boardInputs.forEach((input, idx) => {
        input.checked = board === P.BOARD_OPTIONS[idx].value;
      });
      const homeFee = P.lowestFeeAnyPlan(grade, effBoard, false);
      const onlineFee = P.lowestFeeAnyPlan(grade, effBoard, true);
      const setRow = (row: HTMLElement | undefined, fee: number | null) => {
        if (!row) return;
        const b = row.querySelector("b");
        if (b) b.textContent = `from ${fee !== null ? P.formatINR(fee) : "—"}`;
      };
      setRow(rows[0], homeFee);
      setRow(rows[1], onlineFee);
      const bars = compare.querySelectorAll<HTMLElement>(".vc-bar-row i");
      if (bars[0]) bars[0].style.setProperty("--w", "1");
      if (bars[1]) bars[1].style.setProperty("--w", homeFee && onlineFee ? String(onlineFee / homeFee) : "0");
      if (saving) {
        if (homeFee && onlineFee) {
          const pct = Math.round((1 - onlineFee / homeFee) * 100);
          saving.textContent = `Online is ${pct}% less: ${P.formatINR(homeFee - onlineFee)} a month saved.`;
        } else {
          saving.textContent = "";
        }
      }
    };

    classInputs.forEach((input, idx) => {
      input.addEventListener("change", () => {
        if (!input.checked) return;
        grade = P.CLASS_OPTIONS[idx];
        render();
      });
    });
    boardInputs.forEach((input, idx) => {
      input.addEventListener("change", () => {
        if (!input.checked) return;
        board = P.BOARD_OPTIONS[idx].value;
        render();
      });
    });
  }
}

function setupFindTutor() {
  const writer = document.querySelector<HTMLElement>(".cl-writer");
  if (!writer) return;
  const form = writer.querySelector<HTMLFormElement>("form.cl-form");
  const column = writer.querySelector<HTMLElement>(".cl-column");
  if (!form || !column) return;

  const classFs = fieldsetByLegend(form, "Class");
  const boardFs = fieldsetByLegend(form, "Board");
  const subjectsFs = fieldsetByLegend(form, "Subjects");
  const whereFs = fieldsetByLegend(form, "Where");
  const areaFs = fieldsetByLegend(form, "Area");
  const daysFs = fieldsetByLegend(form, "Days a week");
  if (!classFs || !subjectsFs || !whereFs || !areaFs || !daysFs) return;

  const classInputs = Array.from(classFs.querySelectorAll<HTMLInputElement>("input"));
  const boardInputs = Array.from(boardFs?.querySelectorAll<HTMLInputElement>("input") ?? []);
  const subjectInputs = Array.from(subjectsFs.querySelectorAll<HTMLInputElement>("input"));
  const whereInputs = Array.from(whereFs.querySelectorAll<HTMLInputElement>("input"));
  const areaInputs = Array.from(areaFs.querySelectorAll<HTMLInputElement>("input"));
  const dayInputs = Array.from(daysFs.querySelectorAll<HTMLInputElement>("input"));

  const subjectLabels = subjectInputs.map(
    (input) => input.closest("label")?.querySelector("span")?.textContent?.trim() ?? ""
  );
  const areaLabels = areaInputs.map(
    (input) => input.closest("label")?.querySelector("span")?.textContent?.trim() ?? ""
  );

  let grade = "8";
  let board = "CBSE";
  let subjects: string[] = ["Maths", "Science"];
  let online = false;
  let area = "Koramangala";
  let days = 3;
  let copied = false;
  let copyTimer: number | undefined;

  const sentence = () => {
    const boardOpt = P.BOARD_OPTIONS.find((b) => b.value === board);
    const student =
      grade === "Degree Courses"
        ? "a degree student"
        : `a ${P.classLabel(grade)} ${boardOpt?.label ?? board} student`;
    const subj =
      subjects.length < 2
        ? subjects.join("")
        : `${subjects.slice(0, -1).join(", ")} and ${subjects[subjects.length - 1]}`;
    const tutor = subj ? `${/^[AEIOU]/.test(subj) ? "an" : "a"} ${subj} tutor` : "a tutor";
    const where = online
      ? "for live one-to-one online classes"
      : area === "Another area"
      ? "at our home in Bangalore"
      : `at our home in ${area}`;
    return `${tutor} for ${student}, ${where}, ${days} days a week.`;
  };

  const ad = column.querySelector<HTMLElement>(".cl-ad");
  const rates = column.querySelector<HTMLElement>(".cl-rates");
  const circleNode = ad?.querySelector<SVGElement>(".cl-circle")?.cloneNode(true) as SVGSVGElement | null;
  const sendTemplate = column.querySelector<HTMLElement>(".cl-send")?.cloneNode(true) as HTMLElement | null;
  const trailingNote = column.querySelector<HTMLElement>(".cl-small:last-of-type");
  let copyBtn: HTMLButtonElement | null = null;
  let copyLabel: HTMLButtonElement | null = null;

  const render = () => {
    const isDegree = grade === "Degree Courses";
    const effBoard = isDegree ? "CBSE" : board;
    const text = sentence();
    const ready = subjects.length > 0;
    const words = `Wanted: ${text}`.split(/\s+/).length;
    const fee = P.lowestFeeAnyPlan(grade, effBoard, online);

    classInputs.forEach((input, idx) => {
      input.checked = grade === P.CLASS_OPTIONS[idx];
    });
    if (boardFs) boardFs.style.display = isDegree ? "none" : "";
    boardInputs.forEach((input, idx) => {
      input.checked = board === P.BOARD_OPTIONS[idx].value;
    });
    subjectInputs.forEach((input, idx) => {
      input.checked = subjects.includes(subjectLabels[idx]);
    });
    whereInputs.forEach((input, idx) => {
      input.checked = online === (idx === 1);
    });
    if (areaFs) areaFs.style.display = online ? "none" : "";
    areaInputs.forEach((input, idx) => {
      input.checked = area === areaLabels[idx];
    });
    dayInputs.forEach((input, idx) => {
      input.checked = days === (idx === 0 ? 3 : 5);
    });

    if (ad) {
      ad.classList.toggle("is-ready", ready);
      const existingCircle = ad.querySelector(".cl-circle");
      if (ready && !existingCircle && circleNode) ad.insertBefore(circleNode.cloneNode(true), ad.firstChild);
      if (!ready && existingCircle) existingCircle.remove();
      const adText = ad.querySelector(".cl-ad-text");
      if (adText) {
        adText.innerHTML = ready ? "" : "";
        const b = document.createElement("b");
        b.textContent = "WANTED";
        adText.appendChild(b);
        adText.appendChild(document.createTextNode(` ${ready ? text : "Pick at least one subject, and your ad appears here."}`));
      }
      const foot = ad.querySelector(".cl-ad-foot");
      if (foot) {
        const spans = foot.querySelectorAll("span");
        if (spans[0]) spans[0].textContent = online ? "Online" : "Bangalore";
        if (spans[1]) spans[1].textContent = "Replies: Bangalore Tuition Hub";
      }
    }

    if (rates) {
      const dds = rates.querySelectorAll("dd");
      const dts = rates.querySelectorAll("dt");
      if (dds[0]) dds[0].textContent = ready ? String(words) : "—";
      if (dds[1]) dds[1].textContent = "₹0";
      if (dts[2]) dts[2].textContent = online ? "Online fees from" : "Home fees from";
      if (dds[2]) dds[2].textContent = fee !== null ? `${P.formatINR(fee)}/month` : "—";
    }

    let send = column.querySelector<HTMLElement>(".cl-send");
    if (!ready) {
      if (send) send.remove();
    } else {
      if (!send && sendTemplate && trailingNote) {
        send = sendTemplate.cloneNode(true) as HTMLElement;
        column.insertBefore(send, trailingNote);
      }
      if (send) {
        const wa = send.querySelector<HTMLAnchorElement>("a.cl-button");
        if (wa) {
          wa.href = `https://wa.me/916201167558?text=${encodeURIComponent(
            `Hello Bangalore Tuition Hub. Wanted: ${text}`
          )}`;
        }
        copyBtn = send.querySelector<HTMLButtonElement>("button.is-plain");
        if (copyBtn) {
          copyBtn.innerHTML = `${copied ? CHECK_SVG : COPY_SVG}${copied ? "Copied" : "Copy the ad"}`;
          copyBtn.onclick = () => {
            const value = `Wanted: ${text}`;
            const finish = (ok: boolean) => {
              copied = ok;
              window.clearTimeout(copyTimer);
              copyTimer = window.setTimeout(() => {
                copied = false;
                render();
              }, 2200);
              render();
            };
            if (navigator.clipboard?.writeText) {
              navigator.clipboard.writeText(value).then(() => finish(true), () => finish(false));
            } else {
              finish(false);
            }
          };
        }
      }
    }
  };

  classInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      grade = P.CLASS_OPTIONS[idx];
      if (grade === "Degree Courses") board = "CBSE";
      render();
    });
  });
  boardInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      board = P.BOARD_OPTIONS[idx].value;
      render();
    });
  });
  subjectInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      const subject = subjectLabels[idx];
      subjects = input.checked ? [...subjects, subject] : subjects.filter((s) => s !== subject);
      render();
    });
  });
  whereInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      online = idx === 1;
      render();
    });
  });
  areaInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      area = areaLabels[idx];
      render();
    });
  });
  dayInputs.forEach((input, idx) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      days = idx === 0 ? 3 : 5;
      render();
    });
  });

  render();
}

const GE_TOPICS: Record<
  string,
  {
    about: string;
    hint: string;
    trains: { board: string; text: string; to: string }[];
  }
> = {
  fees: {
    about: "Fees and plans",
    hint: "For example: What is the monthly fee for Class 8 maths, 3 days a week?",
    trains: [
      { board: "PLANS AND FEES", text: "Work out your monthly fee", to: "/plans-and-fees" },
      { board: "HOW IT WORKS", text: "What you pay, and when", to: "/how-it-works" },
      { board: "PARENT FAQS", text: "Short answers about fees", to: "/parent-faqs" },
    ],
  },
  subjects: {
    about: "Classes and subjects",
    hint: "For example: Do you have a Kannada tutor for Class 5?",
    trains: [
      { board: "TUITION SERVICES", text: "Every subject and class", to: "/tuition-services" },
      { board: "BOARDS COMPARED", text: "CBSE, ICSE, IB and more", to: "/boards" },
      { board: "PARENT FAQS", text: "Answers for parents", to: "/parent-faqs" },
    ],
  },
  online: {
    about: "Online classes",
    hint: "For example: What do we need at home for online classes?",
    trains: [
      { board: "ONLINE TUITION", text: "How the video classes run", to: "/online-tuition-bangalore" },
      { board: "PLANS AND FEES", text: "Online fees", to: "/plans-and-fees" },
      { board: "PARENT FAQS", text: "Answers for parents", to: "/parent-faqs" },
    ],
  },
  areas: {
    about: "Areas you serve",
    hint: "For example: Do you have tutors near Hoodi?",
    trains: [
      { board: "AREAS WE SERVE", text: "Where our tutors teach", to: "/areas-we-serve" },
      { board: "HOME TUITION", text: "A tutor at your home", to: "/home-tuition-bangalore" },
      { board: "ONLINE TUITION", text: "If no tutor is near you", to: "/online-tuition-bangalore" },
    ],
  },
  classes: {
    about: "Classes we already have with you",
    hint: "For example: We are travelling next week. Can the classes be moved?",
    trains: [
      { board: "PARENT LOGIN", text: "Classes and attendance", to: "/parent/login" },
      { board: "PARENT FAQS", text: "Missed classes, tests, tutors", to: "/parent-faqs" },
      { board: "CONTACT DETAILS", text: "Call us about today's class", to: "/contact-details" },
    ],
  },
  teach: {
    about: "Teaching with you",
    hint: "For example: I teach physics for Class 11 and 12. How do I join?",
    trains: [
      { board: "BECOME A TUTOR", text: "Who can apply, and how", to: "/become-a-tutor" },
      { board: "TUTOR BENEFITS", text: "What you get", to: "/tutor-benefits" },
      { board: "TUTOR FAQS", text: "Answers before you register", to: "/tutor-faqs" },
    ],
  },
  other: {
    about: "Something else",
    hint: "Write your question here.",
    trains: [
      { board: "ABOUT US", text: "Who we are", to: "/about-us" },
      { board: "OUR APPROACH", text: "How we work, step by step", to: "/our-approach" },
      { board: "CONTACT DETAILS", text: "Phone, WhatsApp and email", to: "/contact-details" },
    ],
  },
};

const GE_CITIES = [
  {
    name: "Bangalore",
    whatsapp: "https://wa.me/916201167558",
    email: "bangaloretuitionhub@gmail.com",
  },
  {
    name: "Mumbai",
    whatsapp: "https://wa.me/917525864470",
    email: "bangaloretuitionhub@gmail.com",
  },
];

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function setupGeneralEnquiry(cleanup: Cleanup[]) {
  const platform = document.querySelector<HTMLElement>(".rs-platform");
  const slip = document.querySelector<HTMLFormElement>("form.rs-slip");
  const windowEl = document.querySelector<HTMLElement>(".rs-window");
  if (!platform || !slip || !windowEl) return;

  const hourHand = platform.querySelector<SVGPathElement>(".rs-clock-hour");
  const minuteHand = platform.querySelector<SVGPathElement>(".rs-clock-minute");
  const secondHand = platform.querySelector<SVGPathElement>(".rs-clock-second");
  const clockFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const tickClock = () => {
    const [h, m, s] = clockFmt.format(new Date()).split(":").map(Number);
    hourHand?.setAttribute("transform", `rotate(${((h % 12) * 30) + m / 2})`);
    minuteHand?.setAttribute("transform", `rotate(${m * 6})`);
    secondHand?.setAttribute("transform", `rotate(${s * 6})`);
  };
  tickClock();
  const clockTimer = window.setInterval(tickClock, 1000);
  cleanup.push(() => window.clearInterval(clockTimer));

  const topicInputs = Array.from(
    platform.querySelectorAll<HTMLInputElement>("input[name='rs-topic']")
  );
  const slipHeader = slip.querySelector("header p b");
  const nameInput = slip.querySelector<HTMLInputElement>("#rs-name");
  const questionInput = slip.querySelector<HTMLTextAreaElement>("#rs-question");
  const hintEl = slip.querySelector<HTMLElement>("#rs-hint");
  const personInputs = Array.from(
    slip.querySelectorAll<HTMLInputElement>("input[name='rs-person']")
  );
  const cityInputs = Array.from(slip.querySelectorAll<HTMLInputElement>("input[name='rs-city']"));
  if (!nameInput || !questionInput) return;

  const ticket = windowEl.querySelector<HTMLElement>(".rs-ticket");
  const sendBox = windowEl.querySelector<HTMLElement>(".rs-send");
  const waLink = sendBox?.querySelector<HTMLAnchorElement>("a.is-green");
  const mailLink = sendBox?.querySelector<HTMLAnchorElement>("a:not(.is-green)");
  const statusEl = windowEl.querySelector<HTMLElement>("[role='status']");
  const noteEl = windowEl.querySelector<HTMLElement>(".rs-note");
  const board = document.querySelector<HTMLElement>(".rs-board");
  const ticketDate = new Date()
    .toLocaleDateString("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();

  let topicId = "fees";
  let person = "Parent";
  let city = GE_CITIES[0];
  let sent: null | "whatsapp" | "email" = null;
  let attempted = false;
  let copied = false;
  let copyTimer: number | undefined;

  const nameValue = () => nameInput.value.trim().replace(/\s+/g, " ");
  const questionValue = () => questionInput.value.trim();

  const errors = () => {
    const name = nameValue();
    const question = questionValue();
    return {
      name: name.length < 2 ? "Write your name, so we know who is asking." : "",
      question: question.length < 10 ? "Write your question in a few words." : "",
      nameTrimmed: name,
      questionTrimmed: question,
    };
  };

  const links = () => {
    const topic = GE_TOPICS[topicId];
    const { nameTrimmed, questionTrimmed } = errors();
    const subject = `General enquiry: ${topic.about}`;
    const lines = [
      `Name: ${nameTrimmed}${person === "Someone else" ? "" : ` (${person.toLowerCase()})`}`,
      `City: ${city.name}`,
      "",
      questionTrimmed,
    ];
    return {
      subject,
      lines,
      wa: `${city.whatsapp}?text=${encodeURIComponent([subject, ...lines].join("\n"))}`,
      mail: `mailto:${city.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
        lines.join("\r\n")
      )}`,
      copyText: [subject, ...lines].join("\n"),
    };
  };

  const renderTicketAndBoard = () => {
    const topic = GE_TOPICS[topicId];
    const { nameTrimmed, questionTrimmed } = errors();

    topicInputs.forEach((input) => {
      input.checked = input.value === topicId;
    });
    if (slipHeader) slipHeader.textContent = topic.about;
    if (hintEl) hintEl.textContent = topic.hint;

    if (board) {
      const headerP = board.querySelector("header p");
      if (headerP) headerP.textContent = topic.about;
      const ul = board.querySelector("ul");
      if (ul) {
        ul.innerHTML = topic.trains
          .map((train) => {
            const chars = train.board
              .padEnd(18)
              .split("")
              .map(
                (ch, idx) =>
                  `<i style="animation-delay:${idx * 24}ms">${escapeHtml(ch)}</i>`
              )
              .join("");
            return `<li><a href="${train.to}" data-discover="true"><span class="rs-flaps"><span class="sr-only">${escapeHtml(
              train.board
            )}</span><span aria-hidden="true">${chars}</span></span><small>${escapeHtml(
              train.text
            )}</small>${ARROW_SVG}</a></li>`;
          })
          .join("");
      }
    }

    if (ticket) {
      ticket.classList.toggle("is-punched", !!sent);
      const headSpans = ticket.querySelectorAll(".rs-ticket-head span");
      if (headSpans[0]) headSpans[0].textContent = "Bangalore Tuition Hub";
      if (headSpans[1]) headSpans[1].textContent = ticketDate;
      const routeSpans = ticket.querySelectorAll(".rs-ticket-route span");
      if (routeSpans[0]) routeSpans[0].textContent = nameTrimmed || "Your name";
      if (routeSpans[1]) routeSpans[1].textContent = city.name;
      const topicEl = ticket.querySelector(".rs-ticket-topic");
      if (topicEl) topicEl.textContent = topic.about;
      const textEl = ticket.querySelector<HTMLElement>(".rs-ticket-text");
      if (textEl) {
        textEl.classList.toggle("is-empty", !questionTrimmed);
        textEl.textContent = questionTrimmed || "Your question is printed here as you write it.";
      }
      const footSpans = ticket.querySelectorAll(".rs-ticket-foot span");
      if (footSpans[0]) footSpans[0].textContent = person;
      if (footSpans[1]) footSpans[1].textContent = "One question";
      if (footSpans[2]) footSpans[2].textContent = "₹0";
      const stamp = ticket.querySelector(".rs-ticket-stamp");
      if (sent) {
        if (stamp) {
          stamp.textContent = `${sent === "email" ? "Email" : "WhatsApp"} opened`;
        } else {
          const b = document.createElement("b");
          b.className = "rs-ticket-stamp";
          b.textContent = `${sent === "email" ? "Email" : "WhatsApp"} opened`;
          ticket.appendChild(b);
        }
      } else if (stamp) {
        stamp.remove();
      }
    }
  };

  const renderForm = () => {
    const { name, question } = errors();
    const showNameError = attempted && !!name;
    const showQuestionError = attempted && !!question;

    nameInput.setAttribute("aria-invalid", String(showNameError));
    if (showNameError) nameInput.setAttribute("aria-describedby", "rs-name-error");
    else nameInput.removeAttribute("aria-describedby");

    const oldNameError = slip.querySelector("#rs-name-error");
    if (oldNameError) oldNameError.remove();
    if (showNameError) {
      const p = document.createElement("p");
      p.className = "rs-error";
      p.id = "rs-name-error";
      p.textContent = name;
      nameInput.closest(".rs-field")?.appendChild(p);
    }

    questionInput.setAttribute("aria-invalid", String(showQuestionError));
    questionInput.setAttribute(
      "aria-describedby",
      `rs-hint${showQuestionError ? " rs-question-error" : ""}`
    );

    const oldQuestionError = slip.querySelector("#rs-question-error");
    if (oldQuestionError) oldQuestionError.remove();
    if (showQuestionError) {
      const p = document.createElement("p");
      p.className = "rs-error";
      p.id = "rs-question-error";
      p.textContent = question;
      questionInput.closest(".rs-field")?.appendChild(p);
    }

    const oldCount = slip.querySelector(".rs-question-count");
    if (questionInput.value.length > 480) {
      const p = document.createElement("p");
      p.className = "rs-hint rs-question-count";
      p.textContent = `${600 - questionInput.value.length} letters left`;
      questionInput.closest(".rs-field")?.appendChild(p);
    } else if (oldCount) {
      oldCount.remove();
    }

    personInputs.forEach((input) => {
      const label = input.closest("label")?.querySelector("span")?.textContent?.trim() ?? "";
      input.checked = label === person;
    });
    cityInputs.forEach((input) => {
      const label = input.closest("label")?.querySelector("span")?.textContent?.trim() ?? "";
      input.checked = label === city.name;
    });

    const { wa, mail, copyText } = links();
    if (waLink) waLink.href = wa;
    if (mailLink) mailLink.href = mail;

    if (statusEl) {
      statusEl.innerHTML = "";
      if (sent) {
        const sentEl = document.createElement("div");
        sentEl.className = "rs-sent";
        const p = document.createElement("p");
        const b = document.createElement("b");
        b.textContent = "One more step.";
        p.appendChild(b);
        p.appendChild(
          document.createTextNode(
            ` ${sent === "email" ? "Your email app" : "WhatsApp"} should be open now, with your question written in. Press send there, and it reaches us.`
          )
        );
        const buttons = document.createElement("div");

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.className = "rs-button is-plain";
        copyButton.innerHTML = `${copied ? CHECK_SVG : COPY_SVG}<span aria-live="polite">${
          copied ? "Copied" : "Didn't open? Copy it"
        }</span>`;
        copyButton.addEventListener("click", () => {
          const done = (ok: boolean) => {
            copied = ok;
            window.clearTimeout(copyTimer);
            copyTimer = window.setTimeout(() => {
              copied = false;
              renderForm();
              renderTicketAndBoard();
            }, 2200);
            renderForm();
            renderTicketAndBoard();
          };
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(copyText).then(() => done(true), () => done(false));
          } else {
            done(false);
          }
        });

        const askButton = document.createElement("button");
        askButton.type = "button";
        askButton.className = "rs-button is-plain";
        askButton.textContent = "Ask another";
        askButton.addEventListener("click", () => {
          questionInput.value = "";
          sent = null;
          attempted = false;
          copied = false;
          renderForm();
          renderTicketAndBoard();
          questionInput.focus();
        });

        buttons.appendChild(copyButton);
        buttons.appendChild(askButton);
        sentEl.appendChild(p);
        sentEl.appendChild(buttons);
        statusEl.appendChild(sentEl);
      }
    }
    if (noteEl) noteEl.style.display = sent ? "none" : "";
    renderTicketAndBoard();
  };

  const handleSend = (kind: "whatsapp" | "email") => (e: MouseEvent) => {
    const { name, question } = errors();
    if (name || question) {
      e.preventDefault();
      attempted = true;
      renderForm();
      if (name) nameInput.focus();
      else questionInput.focus();
      return;
    }
    sent = kind;
    copied = false;
    renderForm();
  };

  waLink?.addEventListener("click", handleSend("whatsapp"));
  mailLink?.addEventListener("click", handleSend("email"));

  topicInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      topicId = input.value;
      renderTicketAndBoard();
    });
  });

  nameInput.addEventListener("input", () => {
    sent = null;
    renderForm();
  });
  questionInput.addEventListener("input", () => {
    sent = null;
    renderForm();
  });
  personInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      person = input.closest("label")?.querySelector("span")?.textContent?.trim() ?? "Parent";
      sent = null;
      renderForm();
    });
  });
  cityInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const label = input.closest("label")?.querySelector("span")?.textContent?.trim();
      city = GE_CITIES.find((c) => c.name === label) ?? GE_CITIES[0];
      sent = null;
      renderForm();
    });
  });

  renderForm();
}

function setupBecomeTutor(cleanup: Cleanup[]) {
  const register = document.querySelector<HTMLElement>(".cr-register");
  if (register) {
    const buttons = Array.from(register.querySelectorAll<HTMLButtonElement>(".cr-roll button"));
    const items = buttons.map((b) => b.closest("li"));
    const pen = register.querySelector<HTMLElement>(".cr-pen");
    const responses = [
      "Welcome, teacher. Families on our higher plans ask for experienced tutors, so your experience counts.",
      "Teach the subjects you are strongest in, for Classes 1 to 12.",
      "Start with the younger classes. You can register with no teaching experience.",
      "A few free hours a week is enough. Days and times are agreed with each family.",
      "No experience needed. You teach a demo class, and the family decides.",
    ];
    let selected: number | null = null;

    const render = () => {
      buttons.forEach((btn, idx) => {
        const on = selected === idx;
        btn.setAttribute("aria-pressed", String(on));
        items[idx]?.classList.toggle("is-me", on);
      });
      if (pen) {
        pen.textContent = selected === null ? "All present. Freshers too." : responses[selected];
        pen.classList.toggle("is-tip", selected !== null);
      }
      let go = register.querySelector<HTMLAnchorElement>(".cr-roll-go");
      if (selected === null) {
        go?.remove();
      } else if (!go) {
        go = document.createElement("a");
        go.className = "cr-roll-go";
        go.href = "/tutor-verification";
        go.setAttribute("data-discover", "true");
        go.textContent = "That's me: register";
        register.appendChild(go);
      }
    };

    buttons.forEach((btn, idx) => {
      on(btn, "click", () => {
        selected = selected === idx ? null : idx;
        render();
      }, cleanup);
    });
  }

  const chart = document.querySelector<HTMLElement>(".cr-chart");
  if (chart) {
    const boxes = Array.from(chart.querySelectorAll<HTMLInputElement>("ul input[type='checkbox']"));
    const bar = chart.querySelector<HTMLElement>(".cr-pencil span");
    const label = chart.querySelector<HTMLElement>(".cr-progress p");
    const total = 5;

    const render = () => {
      const count = boxes.slice(0, total).filter((b) => b.checked).length;
      const ready = count === total;
      if (bar) bar.style.width = `${Math.max(8, (count / total) * 100)}%`;
      if (label) label.textContent = ready ? "You're ready to register." : `${count} of ${total} ready`;
      let readyEl = chart.querySelector<HTMLElement>(".cr-ready");
      if (ready) {
        if (!readyEl) {
          readyEl = document.createElement("div");
          readyEl.className = "cr-ready";
          readyEl.innerHTML =
            '<span class="cr-stamp" aria-hidden="true">Ready</span><a class="cr-button is-small" href="/tutor-verification" data-discover="true">Register as a tutor</a>';
          chart.appendChild(readyEl);
        }
      } else {
        readyEl?.remove();
      }
    };

    boxes.forEach((box) => {
      on(box, "change", render, cleanup);
    });
    render();
  }

  const after = document.querySelector<HTMLElement>(".cr-after");
  if (after) {
    const ring = after.querySelector<HTMLButtonElement>(".cr-ring");
    const bell = after.querySelector<HTMLElement>(".cr-bell");
    const periods = after.querySelector<HTMLElement>(".cr-periods");
    const items = periods ? Array.from(periods.querySelectorAll<HTMLElement>(":scope > li")) : [];
    const live = after.querySelector<HTMLElement>(".cr-tt p[aria-live]");
    const roman = ["I", "II", "III", "IV"];
    let current: number | null = null;
    let ringCount = 0;
    let lastRing = 0;
    let timer: number | undefined;

    const render = () => {
      if (ring) ring.textContent = current === null ? "Ring the bell" : "Ring it again";
      if (bell) {
        if (ringCount > 0) {
          if (ringCount !== lastRing) {
            bell.classList.remove("is-ringing");
            void bell.getBoundingClientRect();
          }
          bell.classList.add("is-ringing");
        } else {
          bell.classList.remove("is-ringing");
        }
        lastRing = ringCount;
      }
      periods?.classList.toggle("is-running", current !== null);
      items.forEach((li, idx) => {
        const on = current === idx;
        li.classList.toggle("is-now", on);
        li.classList.toggle("is-done", current !== null && idx < current);
        const btn = li.querySelector<HTMLButtonElement>(".cr-period button");
        btn?.setAttribute("aria-pressed", String(on));
        const p = li.querySelector<HTMLElement>(".cr-period");
        const existing = p?.querySelector(".cr-now");
        if (on && p && !existing) {
          const span = document.createElement("span");
          span.className = "cr-now";
          span.textContent = "Now";
          p.appendChild(span);
        } else if (!on && existing) {
          existing.remove();
        }
      });
      if (live) {
        if (current === null) live.textContent = "";
        else {
          const title = items[current]?.querySelector("h3")?.textContent?.trim() ?? "";
          live.textContent = `Period ${roman[current]}: ${title}`;
        }
      }
    };

    on(ring, "click", () => {
      window.clearInterval(timer);
      let n = 0;
      current = 0;
      ringCount += 1;
      render();
      timer = window.setInterval(() => {
        n += 1;
        if (n >= items.length) {
          window.clearInterval(timer);
          return;
        }
        current = n;
        ringCount += 1;
        render();
      }, 1800);
    }, cleanup);

    items.forEach((li, idx) => {
      const btn = li.querySelector<HTMLButtonElement>(".cr-period button");
      on(btn, "click", () => {
        window.clearInterval(timer);
        current = idx;
        render();
      }, cleanup);
    });

    cleanup.push(() => window.clearInterval(timer));
    render();
  }
}

function setupTutorBenefits(cleanup: Cleanup[]) {
  const board = document.querySelector<HTMLElement>(".nb-notes");
  const boardBar = document.querySelector<HTMLElement>(".nb-board-bar");
  if (board) {
    const notes = Array.from(board.querySelectorAll<HTMLElement>(":scope > li.nb-note"));
    const offsets = notes.map(() => ({ x: 0, y: 0 }));
    let drag: {
      index: number;
      from: { x: number; y: number };
      x: number;
      y: number;
      left: number;
      right: number;
      top: number;
      bottom: number;
    } | null = null;
    let lifted: number | null = null;
    let tidyButton: HTMLButtonElement | null = null;
    const clamp = (a: number, t: number, d: number) => Math.min(d, Math.max(t, a));

    const renderBar = () => {
      const moved = offsets.some((o) => o.x || o.y);
      if (!boardBar) return;
      if (moved && !tidyButton) {
        tidyButton = document.createElement("button");
        tidyButton.type = "button";
        tidyButton.textContent = "Tidy the board";
        tidyButton.addEventListener("click", () => {
          offsets.forEach((o, idx) => {
            o.x = 0;
            o.y = 0;
            notes[idx].style.setProperty("--x", "0px");
            notes[idx].style.setProperty("--y", "0px");
            notes[idx].style.zIndex = "";
            notes[idx].classList.remove("is-lifted");
          });
          drag = null;
          lifted = null;
          tidyButton?.remove();
          tidyButton = null;
        });
        boardBar.appendChild(tidyButton);
      } else if (!moved && tidyButton) {
        tidyButton.remove();
        tidyButton = null;
      }
    };

    const renderLift = () => {
      notes.forEach((li, idx) => {
        li.classList.toggle("is-lifted", lifted === idx);
        li.style.zIndex = drag && drag.index === idx ? "3" : "";
      });
    };

    notes.forEach((li, idx) => {
      on(li, "pointerdown", (e) => {
        if (e.button !== 0) return;
        if (e.pointerType !== "mouse" && !(e.target as Element).closest(".nb-pin")) return;
        const boardRect = board.getBoundingClientRect();
        const itemRect = li.getBoundingClientRect();
        const o = offsets[idx];
        drag = {
          index: idx,
          from: { x: o.x, y: o.y },
          x: e.clientX,
          y: e.clientY,
          left: o.x + boardRect.left - itemRect.left,
          right: o.x + boardRect.right - itemRect.right,
          top: o.y + boardRect.top - itemRect.top - 30,
          bottom: o.y + boardRect.bottom - itemRect.bottom + 30,
        };
        try {
          li.setPointerCapture(e.pointerId);
        } catch {
          // pointer capture can fail for synthetic events
        }
        e.preventDefault();
        lifted = idx;
        renderLift();
      }, cleanup);

      on(li, "pointermove", (e) => {
        if (!drag || drag.index !== idx) return;
        const o = offsets[idx];
        o.x = clamp(drag.from.x + e.clientX - drag.x, drag.left, drag.right);
        o.y = clamp(drag.from.y + e.clientY - drag.y, drag.top, drag.bottom);
        li.style.setProperty("--x", `${o.x}px`);
        li.style.setProperty("--y", `${o.y}px`);
        renderBar();
      }, cleanup);

      const end = () => {
        if (!drag || drag.index !== idx) return;
        drag = null;
        lifted = null;
        renderLift();
      };
      on(li, "pointerup", end, cleanup);
      on(li, "pointercancel", end, cleanup);
    });
  }

  const maker = document.querySelector<HTMLElement>(".nb-maker");
  if (maker) {
    const idCard = maker.querySelector<HTMLElement>(".nb-id");
    const form = maker.querySelector<HTMLElement>(".nb-form");
    const reach = maker.querySelector<HTMLElement>(".nb-reach");
    const svg = reach?.querySelector<SVGSVGElement>("svg");
    const groups = svg ? Array.from(svg.querySelectorAll("g")) : [];
    const caption = reach?.querySelector("figcaption");
    const dds = idCard ? Array.from(idCard.querySelectorAll<HTMLElement>("dl dd")) : [];
    const fieldsets = form ? Array.from(form.querySelectorAll<HTMLFieldSetElement>("fieldset")) : [];
    const fieldsetBy = (legend: string) =>
      fieldsets.find((f) => f.querySelector("legend")?.textContent?.trim() === legend);
    const subjectBoxes = fieldsetBy("I teach")
      ? Array.from(fieldsetBy("I teach")!.querySelectorAll<HTMLInputElement>("input[type='checkbox']"))
      : [];
    const classBoxes = fieldsetBy("Classes")
      ? Array.from(fieldsetBy("Classes")!.querySelectorAll<HTMLInputElement>("input[type='checkbox']"))
      : [];
    const cityRadios = fieldsetBy("City")
      ? Array.from(fieldsetBy("City")!.querySelectorAll<HTMLInputElement>("input[type='radio']"))
      : [];
    const whereRadios = fieldsetBy("Where")
      ? Array.from(fieldsetBy("Where")!.querySelectorAll<HTMLInputElement>("input[type='radio']"))
      : [];
    const kmFieldset = fieldsetBy("How far you travel");
    const kmRadios = kmFieldset
      ? Array.from(kmFieldset.querySelectorAll<HTMLInputElement>("input[type='radio']"))
      : [];
    const kmOptions = ["5 km", "10 km", "15 km", "20+ km"];
    let km = "10 km";

    const labelText = (input: HTMLInputElement) =>
      input.closest("label")?.querySelector("span")?.textContent?.trim() ?? "";

    const render = () => {
      const subjects = subjectBoxes.filter((b) => b.checked).map(labelText);
      const classes = classBoxes.filter((b) => b.checked).map(labelText);
      const city = cityRadios.find((r) => r.checked) ? labelText(cityRadios.find((r) => r.checked)!) : "Bangalore";
      const online = whereRadios.find((r) => r.checked)
        ? labelText(whereRadios.find((r) => r.checked)!) === "Online"
        : false;
      if (kmFieldset) kmFieldset.disabled = online;

      const subjectText =
        subjects.length > 3
          ? `${subjects.slice(0, 3).join(", ")} +${subjects.length - 3}`
          : subjects.join(", ");
      if (dds[1]) dds[1].textContent = subjectText || "Pick a subject";
      if (dds[2]) dds[2].textContent = classes.join(", ") || "Pick a class";
      if (dds[3]) dds[3].textContent = city;
      const selectedIndex = Math.max(0, kmOptions.indexOf(km));
      const isLast = selectedIndex === kmOptions.length - 1;
      if (dds[4]) {
        dds[4].textContent = online
          ? "Online, from home"
          : isLast
            ? "At home, 20 km or more"
            : `At home, up to ${km}`;
      }

      reach?.classList.toggle("is-online", online);
      if (svg) {
        svg.setAttribute(
          "aria-label",
          online
            ? "Online: no travel."
            : `Families within ${isLast ? "20 km or more" : km} of your home.`
        );
      }
      groups.forEach((g, idx) => {
        const on = idx <= selectedIndex;
        g.setAttribute("class", on ? "is-in" : "");
        const circle = g.querySelector("circle");
        if (circle) circle.setAttribute("class", idx === selectedIndex ? "is-edge" : "");
      });
      if (caption) {
        caption.textContent = online
          ? "Online: no travel at all. You teach from your own home."
          : isLast
            ? "You can travel 20 km or more, so we can match you with families further away."
            : `We only match you with families within ${km} of your home.`;
      }
    };

    on(form, "change", (e) => {
      const target = e.target as HTMLInputElement;
      if (target && target.type === "radio" && target.name === "nb-km") {
        km = labelText(target);
      }
      render();
    }, cleanup);
    render();
  }
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayNumber(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
}
function isoDay(n: number) {
  return new Date(n * 86400000).toISOString().slice(0, 10);
}
function addDays(day: string, amount: number) {
  return isoDay(dayNumber(day) + amount);
}
function daysBetween(from: string, to: string) {
  return dayNumber(to) - dayNumber(from);
}
function validDay(day: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(day || "") && isoDay(dayNumber(day)) === day;
}
function todayISO() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function formatDay(day: string, opts: { weekday?: boolean; year?: boolean } = {}) {
  const { weekday = true, year = false } = opts;
  const d = new Date(dayNumber(day) * 86400000);
  const base = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${year ? ` ${d.getUTCFullYear()}` : ""}`;
  return weekday ? `${WEEKDAYS[d.getUTCDay()]}, ${base}` : base;
}
function plural(n: number, noun: string) {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}
function clampRange(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), Math.max(min, max));
}

type PlanPhaseId = "finish" | "revise" | "papers" | "light";
type PlanPhase = {
  id: PlanPhaseId;
  days: number;
  from: string;
  to: string;
  chaptersADay?: number;
  daysAChapter?: number;
  rushed?: boolean;
  papers?: number;
};

function makeStudyPlan(today: string, exam: string, chaptersInput: string | number = 0) {
  const daysLeft = daysBetween(today, exam);
  if (daysLeft < 0) return { daysLeft, status: "past" as const, phases: [] as PlanPhase[] };
  if (daysLeft === 0) return { daysLeft, status: "today" as const, phases: [] as PlanPhase[] };
  const chapters = Math.max(0, Math.floor(Number(chaptersInput) || 0));
  const openDays = daysLeft - 1;
  let finishDays = 0;
  let paperDays = 0;
  if (openDays > 3) {
    paperDays = Math.max(2, Math.round(openDays * 0.25));
    if (chapters) {
      finishDays = clampRange(
        Math.round(openDays * 0.5),
        Math.min(chapters, 2),
        Math.min(chapters * 3, openDays - paperDays - 1)
      );
    }
  }
  const reviseDays = openDays - finishDays - paperDays;
  const phases: PlanPhase[] = [];
  let cursor = today;
  const push = (id: PlanPhaseId, days: number, extra: Partial<PlanPhase> = {}) => {
    if (days <= 0) return;
    phases.push({ id, days, from: cursor, to: addDays(cursor, days - 1), ...extra });
    cursor = addDays(cursor, days);
  };
  push("finish", finishDays, {
    chaptersADay: finishDays ? Math.ceil(chapters / finishDays) : 0,
    daysAChapter: chapters ? Math.floor(finishDays / chapters) : 0,
    rushed: chapters > finishDays * 2,
  });
  push("revise", reviseDays);
  push("papers", paperDays, { papers: clampRange(Math.floor(paperDays / 2), 1, 8) });
  push("light", 1);
  return { daysLeft, status: "ahead" as const, phases };
}

const PLAN_PHASE_COLORS: Record<PlanPhaseId, string> = {
  finish: "var(--d-blue)",
  revise: "var(--d-green)",
  papers: "var(--d-yellow)",
  light: "var(--d-red)",
};

const PLAN_PHASE_META: Record<PlanPhaseId, { title: string }> = {
  finish: { title: "Finish the chapters" },
  revise: { title: "Revise everything once" },
  papers: { title: "Write full papers" },
  light: { title: "The day before" },
};

function planSay(phase: PlanPhase) {
  if (phase.id === "finish") {
    const aDay = phase.chaptersADay ?? 0;
    const aChapter = phase.daysAChapter ?? 0;
    if (phase.rushed) {
      return `${plural(aDay, "chapter")} a day is too much to study well. Choose the chapters with the most marks and leave the rest.`;
    }
    if (aDay > 1) return `${aDay} chapters a day. Three past questions at the end of each.`;
    if (aChapter > 1) return `One chapter every ${aChapter} days. Three past questions at the end of each.`;
    return "One chapter a day. Three past questions at the end of each.";
  }
  if (phase.id === "revise") {
    return "Answer from memory first, then open the book. Keep a one-page sheet for each chapter.";
  }
  if (phase.id === "papers") {
    return `${plural(phase.papers ?? 1, "full paper")}, each in one sitting. Use the day after to mark it and fix the mistakes.`;
  }
  return "Read the one-page sheets once. Pack the bag and sleep early.";
}

const EXAM_PAPERS: { id: string; date: string }[] = [
  { id: "cbse10|Mathematics", date: "2027-02-17" },
  { id: "cbse10|Science", date: "2027-02-22" },
  { id: "cbse10|English", date: "2027-02-26" },
  { id: "cbse10|Kannada", date: "2027-02-27" },
  { id: "cbse10|Hindi", date: "2027-03-03" },
  { id: "cbse10|Social Science", date: "2027-03-08" },
  { id: "cbse12|Physics", date: "2027-02-16" },
  { id: "cbse12|Accountancy", date: "2027-02-23" },
  { id: "cbse12|Chemistry", date: "2027-02-27" },
  { id: "cbse12|English", date: "2027-03-05" },
  { id: "cbse12|Mathematics", date: "2027-03-09" },
  { id: "cbse12|Economics", date: "2027-03-16" },
  { id: "cbse12|Biology", date: "2027-03-25" },
  { id: "cbse12|Computer Science", date: "2027-03-31" },
  { id: "cbse12|Business Studies", date: "2027-04-01" },
  { id: "puc|Kannada", date: "2027-02-27" },
  { id: "puc|English", date: "2027-03-01" },
  { id: "puc|Physics", date: "2027-03-04" },
  { id: "puc|Accountancy", date: "2027-03-05" },
  { id: "puc|Chemistry", date: "2027-03-08" },
  { id: "puc|Economics", date: "2027-03-09" },
  { id: "puc|Mathematics, Business Studies", date: "2027-03-12" },
  { id: "puc|Biology, Computer Science", date: "2027-03-15" },
  { id: "sslc|First language", date: "2027-03-22" },
  { id: "sslc|Science", date: "2027-03-25" },
  { id: "sslc|Second language", date: "2027-03-27" },
  { id: "sslc|Mathematics", date: "2027-03-30" },
  { id: "sslc|Third language", date: "2027-04-02" },
  { id: "sslc|Social Science", date: "2027-04-05" },
  { id: "ssc|First language", date: "2027-02-15" },
  { id: "ssc|English", date: "2027-02-22" },
  { id: "ssc|Hindi", date: "2027-02-24" },
  { id: "ssc|Maths 1, Algebra", date: "2027-03-02" },
  { id: "ssc|Maths 2, Geometry", date: "2027-03-04" },
  { id: "ssc|Science 1", date: "2027-03-08" },
  { id: "ssc|Science 2", date: "2027-03-11" },
  { id: "ssc|History and Civics", date: "2027-03-13" },
  { id: "ssc|Geography", date: "2027-03-15" },
  { id: "hsc|English", date: "2027-02-08" },
  { id: "hsc|Marathi", date: "2027-02-10" },
  { id: "hsc|Physics", date: "2027-02-12" },
  { id: "hsc|Chemistry", date: "2027-02-16" },
  { id: "hsc|Economics (3 pm)", date: "2027-02-17" },
  { id: "hsc|Mathematics", date: "2027-02-20" },
  { id: "hsc|Biology", date: "2027-02-23" },
  { id: "hsc|Accountancy", date: "2027-02-25" },
];

function setupExamPreparation(cleanup: Cleanup[]) {
  const dates = document.querySelector<HTMLElement>("#dates");
  if (dates) {
    const buttons = Array.from(dates.querySelectorAll<HTMLButtonElement>(".desk-choice button"));
    const boards = Array.from(dates.querySelectorAll<HTMLElement>(".desk-board-dates"));
    buttons.forEach((btn, idx) => {
      on(btn, "click", () => {
        buttons.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
        boards.forEach((b, i) => b.classList.toggle("is-picked", i === idx));
      }, cleanup);
    });
  }

  const plan = document.querySelector<HTMLElement>("#plan");
  if (plan) {
    const select = plan.querySelector<HTMLSelectElement>("select");
    const dateInput = plan.querySelector<HTMLInputElement>("input[type='date']");
    const chaptersInput = plan.querySelector<HTMLInputElement>("input[type='number']");
    const output = plan.querySelector<HTMLElement>("[aria-live='polite']");
    const today = todayISO();
    let paperId = select?.value ?? "cbse10|Mathematics";
    let customDate = "";
    let chapters = chaptersInput?.value ?? "6";
    if (dateInput) dateInput.min = today;
    if (select) {
      const paper = EXAM_PAPERS.find((p) => p.id === select.value);
      if (paper && dateInput) dateInput.value = paper.date;
    }

    const render = () => {
      if (!output) return;
      const paper = EXAM_PAPERS.find((p) => p.id === paperId);
      const examDate = paper ? paper.date : customDate;
      if (dateInput) dateInput.value = examDate;
      const result = validDay(examDate) ? makeStudyPlan(today, examDate, chapters) : null;
      if (!result) {
        output.innerHTML =
          '<p class="desk-hand text-[23px]" style="color:var(--pen)">Choose the exam date to see the plan.</p>';
        return;
      }
      if (result.status === "past") {
        output.innerHTML =
          '<p class="desk-hand text-[23px]" style="color:var(--pen)">That date has passed. Choose the next paper.</p>';
        return;
      }
      if (result.status === "today") {
        output.innerHTML =
          '<p class="desk-hand text-[23px]" style="color:var(--pen)">The exam is today. Read your one-page sheet once, and go with a calm head.</p>';
        return;
      }
      const bar = result.phases
        .map(
          (p) =>
            `<div class="desk-slot min-w-[8px]" style="--hatch:${PLAN_PHASE_COLORS[p.id]};flex-grow:${p.days};flex-basis:0;transition:flex-grow .5s cubic-bezier(.2,.8,.2,1)"></div>`
        )
        .join("");
      const cards = result.phases
        .map((p) => {
          const range = `${formatDay(p.from, { weekday: false })}${
            p.days > 1 ? ` to ${formatDay(p.to, { weekday: false })}` : ""
          }, ${plural(p.days, "day")}`;
          return `<li class="border-t-4 pt-4" style="border-color:${PLAN_PHASE_COLORS[p.id]}"><p class="text-[14px] font-bold tabular-nums" style="color:var(--ink-2)">${escapeHtml(
            range
          )}</p><h3 class="mt-1 text-[18.5px] font-extrabold tracking-tight">${
            PLAN_PHASE_META[p.id].title
          }</h3><p class="mt-2 text-[15.5px] leading-relaxed" style="color:var(--ink-2)">${escapeHtml(
            planSay(p)
          )}</p></li>`;
        })
        .join("");
      output.innerHTML = `<p class="desk-hand text-[26px] leading-snug" style="color:var(--pen)">${escapeHtml(
        plural(result.daysLeft, "day")
      )} from today to the exam</p><div class="mt-5 flex h-11 gap-1" aria-hidden="true">${bar}</div><ol class="mt-7 grid gap-x-9 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">${cards}</ol>`;
    };

    on(select, "change", () => {
      paperId = select?.value ?? "cbse10|Mathematics";
      render();
    }, cleanup);
    on(dateInput, "change", () => {
      customDate = dateInput?.value ?? "";
      if (select) select.value = "own";
      paperId = "own";
      render();
    }, cleanup);
    on(chaptersInput, "input", () => {
      if (!chaptersInput) return;
      chaptersInput.value = chaptersInput.value.replace(/\D/g, "").slice(0, 2);
      chapters = chaptersInput.value;
      render();
    }, cleanup);
    render();
  }

  const bag = document.querySelector<HTMLElement>("#bag");
  if (bag) {
    const boxes = Array.from(bag.querySelectorAll<HTMLInputElement>(".desk-check input[type='checkbox']"));
    const labels = boxes.map(
      (b) => b.closest("label")?.querySelector("span")?.textContent?.trim() ?? ""
    );
    const header = bag.querySelector<HTMLElement>("p[aria-live='polite']");
    const key = "examBag";
    let packed: string[] = [];
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) packed = saved.filter((item) => labels.includes(item));
    } catch {
      packed = [];
    }
    const render = () => {
      boxes.forEach((box, idx) => {
        box.checked = packed.includes(labels[idx]);
      });
      if (header) {
        const left = labels.length - packed.filter((x) => labels.includes(x)).length;
        header.textContent = left ? `${plural(left, "thing")} to pack` : "All packed. Sleep well.";
      }
    };
    boxes.forEach((box, idx) => {
      on(box, "change", () => {
        if (box.checked) packed = [...packed.filter((x) => x !== labels[idx]), labels[idx]];
        else packed = packed.filter((x) => x !== labels[idx]);
        try {
          localStorage.setItem(key, JSON.stringify(packed));
        } catch {
          // storage can be unavailable in private mode
        }
        render();
      }, cleanup);
    });
    render();
  }

  const bars = Array.from(document.querySelectorAll<HTMLElement>(".desk-chalkbar"));
  if (bars.length) {
    if (typeof IntersectionObserver === "undefined") {
      bars.forEach((bar) => {
        bar.style.transform = "scaleX(1)";
      });
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target as HTMLElement;
            const idx = bars.indexOf(el);
            el.style.transition = `transform .55s cubic-bezier(.2,.8,.2,1) ${idx * 0.12}s`;
            el.style.transform = "scaleX(1)";
            observer.unobserve(el);
          });
        },
        { threshold: 0.6 }
      );
      bars.forEach((bar) => observer.observe(bar));
      cleanup.push(() => observer.disconnect());
    }
  }
}

const REVISION_RING_SVG =
  '<svg viewBox="0 0 260 100" class="desk-doodle " aria-hidden="true" focusable="false"><use href="/assets/doodles-P7jki-lE.svg#ring" width="260" height="100"></use></svg>';
const DOODLE_TICK =
  '<svg viewBox="0 0 64 56" class="desk-doodle " aria-hidden="true" focusable="false"><use href="/assets/doodles-P7jki-lE.svg#tick" width="64" height="56"></use></svg>';

const STUDY_CLASSES = [
  {
    id: "1-5",
    study: "About 1 hour",
    sleep: "9 to 12 hours of sleep",
    note: "Play comes first. A child who has run around for an hour sits down more easily.",
    slots: [
      { at: "4:00", minutes: 90, what: "Snack and outdoor play", kind: "rest" },
      { at: "5:30", minutes: 40, what: "Homework", kind: "study" },
      { at: "6:10", minutes: 20, what: "Read aloud to a parent", kind: "study" },
      { at: "6:30", minutes: 90, what: "Drawing, games, family", kind: "rest" },
      { at: "8:00", minutes: 40, what: "Dinner, pack the bag", kind: "food" },
      { at: "8:40", minutes: 20, what: "A story", kind: "rest" },
      { at: "9:00", minutes: 90, what: "Lights out", kind: "sleep" },
    ],
  },
  {
    id: "6-8",
    study: "About 2 hours",
    sleep: "8 to 10 hours of sleep",
    note: "Finish homework before the second break, then use the fresh half hour for Maths.",
    slots: [
      { at: "4:00", minutes: 75, what: "Snack and play", kind: "rest" },
      { at: "5:15", minutes: 45, what: "Homework", kind: "study" },
      { at: "6:00", minutes: 10, what: "Break", kind: "rest" },
      { at: "6:10", minutes: 40, what: "Today's chapter, steps 1 to 3", kind: "study" },
      { at: "6:50", minutes: 10, what: "Break", kind: "rest" },
      { at: "7:00", minutes: 30, what: "Five Maths sums", kind: "study" },
      { at: "7:30", minutes: 60, what: "Dinner with family", kind: "food" },
      { at: "8:30", minutes: 20, what: "One old chapter", kind: "study" },
      { at: "8:50", minutes: 40, what: "Free time, pack the bag", kind: "rest" },
      { at: "9:30", minutes: 60, what: "Lights out", kind: "sleep" },
    ],
  },
  {
    id: "9-10",
    study: "About 3 hours",
    sleep: "8 to 10 hours of sleep",
    note: "Put the subject you avoid in the first slot, while you still have energy.",
    slots: [
      { at: "4:00", minutes: 75, what: "Snack, rest, some sport", kind: "rest" },
      { at: "5:15", minutes: 50, what: "The hardest subject", kind: "study" },
      { at: "6:05", minutes: 15, what: "Break", kind: "rest" },
      { at: "6:20", minutes: 50, what: "Second subject, written", kind: "study" },
      { at: "7:10", minutes: 70, what: "Dinner and a walk", kind: "food" },
      { at: "8:20", minutes: 50, what: "Past questions", kind: "study" },
      { at: "9:10", minutes: 20, what: "Revision due today", kind: "study" },
      { at: "9:30", minutes: 30, what: "Phone away, pack the bag", kind: "rest" },
      { at: "10:00", minutes: 30, what: "Lights out", kind: "sleep" },
    ],
  },
  {
    id: "11-12",
    study: "About 3 and a half hours",
    sleep: "8 to 10 hours of sleep",
    note: "Solve problems early in the evening and keep reading subjects for after dinner.",
    slots: [
      { at: "4:00", minutes: 60, what: "Snack and rest", kind: "rest" },
      { at: "5:00", minutes: 60, what: "Problems: Maths, Physics or Accounts", kind: "study" },
      { at: "6:00", minutes: 15, what: "Break", kind: "rest" },
      { at: "6:15", minutes: 60, what: "Second subject, written", kind: "study" },
      { at: "7:15", minutes: 60, what: "Dinner and a walk", kind: "food" },
      { at: "8:15", minutes: 60, what: "Chemistry, Biology or Economics", kind: "study" },
      { at: "9:15", minutes: 25, what: "Revision due today", kind: "study" },
      { at: "9:40", minutes: 20, what: "Phone away", kind: "rest" },
      { at: "10:00", minutes: 30, what: "Lights out", kind: "sleep" },
    ],
  },
];

const STUDY_SUBJECTS = [
  {
    id: "maths",
    name: "Mathematics",
    tips: [
      "Cover the solution of every solved example in the textbook and try it yourself first.",
      "Write what is given, then the formula, then each step on its own line. Board marking schemes give marks for steps as well as for the answer.",
      "Keep one page of formulas for each chapter. Write it from memory every Sunday.",
      "Check the sign at each step. Most lost marks in algebra are a plus that became a minus.",
    ],
    sampleTitle: "Solve x² − 5x + 6 = 0",
    sample: [
      "x² − 2x − 3x + 6 = 0",
      "x(x − 2) − 3(x − 2) = 0",
      "(x − 2)(x − 3) = 0",
      "/ x = 2 or x = 3",
    ],
    note: "Put both answers back in the equation to check.",
  },
  {
    id: "science",
    name: "Science",
    tips: [
      "Draw each diagram from memory and label it: the heart, the eye, ray diagrams, an electrolytic cell.",
      "After every definition, write one example you can see at home or on the street.",
      "Balance five chemical equations a day for two weeks. It becomes automatic.",
      "In numericals, write the unit at every step and in the answer.",
    ],
    sampleTitle: "Burning magnesium ribbon",
    sample: ["x Mg + O₂ → MgO", "Mg: 1 and 1    O: 2 and 1", "/ 2Mg + O₂ → 2MgO", "Mg: 2 and 2    O: 2 and 2"],
    note: "Count the atoms on both sides before you move on.",
  },
  {
    id: "social",
    name: "Social Science",
    tips: [
      "Make one long timeline for History and stick it on the wall. Add to it after each chapter.",
      "Practise maps for ten minutes a week on blank outline maps.",
      "Write answers in points. For a 3-mark question, give three clear points.",
      "Read one news report a week that connects with your Civics or Economics chapter.",
    ],
    sampleTitle: "The road to 1947",
    sample: [
      "1885  Indian National Congress formed",
      "1905  Partition of Bengal",
      "1930  Dandi March",
      "1942  Quit India Movement",
      "/ 1947  Independence",
    ],
    note: "Learn the order first, then the exact years.",
  },
  {
    id: "english",
    name: "English",
    tips: [
      "Read aloud for ten minutes a day. A newspaper page or a storybook both work.",
      "Learn a new word inside a sentence of your own, never as a list.",
      "Write one letter, notice or paragraph a week with a clock in front of you.",
      "Read the questions before the passage, so you know what to look for.",
    ],
    sampleTitle: "Correct the sentence",
    sample: [
      "x She don't like mangoes.",
      "/ She doesn't like mangoes.",
      "x I am having two brothers.",
      "/ I have two brothers.",
    ],
    note: "He, she, it: the verb takes an s.",
  },
  {
    id: "languages",
    name: "Kannada and Hindi",
    tips: [
      "Copy half a page neatly every day. It fixes spelling and handwriting together.",
      "Ask someone at home to dictate ten words. Correct them yourself.",
      "Speak the language at dinner, even if the sentences are short.",
      "Look for words the two languages share. There are many.",
    ],
    sampleTitle: "Words that travel together",
    sample: [
      "ಪುಸ್ತಕ   पुस्तक   book",
      "ಸೂರ್ಯ   सूर्य   sun",
      "ವಿದ್ಯಾರ್ಥಿ   विद्यार्थी   student",
      "ಭಾಷೆ   भाषा   language",
    ],
    note: "One word learnt, two languages done.",
  },
];

function setupStudyTips(cleanup: Cleanup[]) {
  const revision = document.querySelector<HTMLElement>("#revision-dates");
  if (revision) {
    const chapterInput = revision.querySelector<HTMLInputElement>("input[placeholder='Light: reflection']");
    const dateInput = revision.querySelector<HTMLInputElement>("input[type='date']");
    const heading = revision.querySelector<HTMLElement>("[aria-live] > p.desk-hand");
    const dayCards = Array.from(revision.querySelectorAll<HTMLElement>(".desk-day"));
    const waLink = revision.querySelector<HTMLAnchorElement>("a.desk-button");
    const copyButton = revision.querySelector<HTMLButtonElement>("button.desk-button");
    const gaps = [1, 3, 7, 21];
    let chapter = "";
    let studiedOn = todayISO();
    if (dateInput) dateInput.value = studiedOn;
    let copied = false;
    let copyTimer: number | undefined;

    const message = () => {
      const isDate = validDay(studiedOn);
      const name = chapter.trim() || "this chapter";
      if (!isDate) return "";
      const dates = gaps.map((gap) => addDays(studiedOn, gap));
      return `Revision dates for ${name}:\n${dates
        .map((d) => formatDay(d, { year: true }))
        .join("\n")}\n10 minutes each, book closed first.`;
    };

    const render = () => {
      const isDate = validDay(studiedOn);
      const name = chapter.trim() || "this chapter";
      if (heading) {
        heading.textContent = isDate ? `Come back to ${name} on` : "Choose the day you studied it";
      }
      dayCards.forEach((card, idx) => {
        const gap = gaps[idx];
        const date = isDate ? addDays(studiedOn, gap) : null;
        const spans = card.querySelectorAll("span");
        const strong = card.querySelector("strong");
        if (spans[0]) spans[0].textContent = `Day ${gap}`;
        if (strong) {
          strong.innerHTML = `${escapeHtml(date ? formatDay(date, { weekday: false }) : "-- ---")}${REVISION_RING_SVG}`;
        }
        if (spans[1]) spans[1].textContent = date ? formatDay(date).slice(0, 3) : "\u00a0";
      });
      const text = message();
      if (waLink) {
        if (isDate) waLink.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
        else waLink.removeAttribute("href");
        waLink.setAttribute("aria-disabled", String(!isDate));
      }
      if (copyButton) {
        copyButton.disabled = !isDate;
        copyButton.textContent = copied ? "Copied" : "Copy the dates";
      }
    };

    const copy = () => {
      const text = message();
      if (!text) return;
      const done = (ok: boolean) => {
        copied = ok;
        window.clearTimeout(copyTimer);
        if (ok) {
          copyTimer = window.setTimeout(() => {
            copied = false;
            render();
          }, 1800);
        }
        render();
      };
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).then(() => done(true), () => done(false));
      } else {
        done(false);
      }
    };

    on(chapterInput, "input", () => {
      chapter = chapterInput?.value ?? "";
      render();
    }, cleanup);
    on(dateInput, "input", () => {
      studiedOn = dateInput?.value ?? "";
      render();
    }, cleanup);
    on(copyButton, "click", copy, cleanup);
    cleanup.push(() => window.clearTimeout(copyTimer));
    render();
  }

  const timetable = document.querySelector<HTMLElement>("#timetable");
  if (timetable) {
    const buttons = Array.from(timetable.querySelectorAll<HTMLButtonElement>(".desk-choice button"));
    const ids = ["1-5", "6-8", "9-10", "11-12"];
    const blocks = timetable.querySelector<HTMLElement>(".desk-ruler-blocks");
    const scale = timetable.querySelector<HTMLElement>(".desk-ruler-scale");
    const dayList = timetable.querySelector<HTMLElement>(".desk-day-list");
    const summary = timetable.querySelector<HTMLElement>(".desk-wrap > div:last-child");
    const TOTAL = 390;
    const startMin = (at: string) => {
      const [h, m] = at.split(":").map(Number);
      return (h - 4) * 60 + m;
    };
    const pct = (t: number) => `${(t / TOTAL) * 100}%`;
    let classId = "9-10";

    const render = () => {
      const current = STUDY_CLASSES.find((c) => c.id === classId) ?? STUDY_CLASSES[2];
      buttons.forEach((btn, idx) => btn.setAttribute("aria-pressed", String(ids[idx] === current.id)));
      if (blocks) {
        blocks.innerHTML = current.slots
          .map(
            (slot) =>
              `<div class="desk-slot is-${slot.kind} ${slot.minutes <= 25 ? "is-slim" : ""}" style="left:${pct(
                startMin(slot.at)
              )};width:calc(${pct(slot.minutes)} - 4px)"><span class="desk-ruler-label">${
                slot.minutes < 15 ? "" : escapeHtml(slot.what)
              }</span></div>`
          )
          .join("");
      }
      if (scale) {
        const ticks = Array.from({ length: 38 }, (_, n) => (n + 1) * 10)
          .map((n) => `<i class="${n % 60 === 0 ? "is-hour" : ""}" style="left:${pct(n)}"></i>`)
          .join("");
        const labels = [5, 6, 7, 8, 9, 10]
          .map((h) => `<b style="left:${pct((h - 4) * 60)}">${h} pm</b>`)
          .join("");
        scale.innerHTML = ticks + labels;
      }
      if (dayList) {
        dayList.innerHTML = current.slots
          .map(
            (slot) =>
              `<li><time class="whitespace-nowrap pt-2 text-[14.5px] font-bold tabular-nums" style="color:var(--ink-2)">${
                slot.at
              } pm</time><div class="desk-slot is-${slot.kind}" style="min-height:${
                34 + Math.min(slot.minutes, 90) * 0.45
              }px"><span>${escapeHtml(slot.what)}</span></div></li>`
          )
          .join("");
      }
      if (summary) {
        summary.innerHTML = `<p class="text-[16px] font-bold">${escapeHtml(
          current.study
        )} of study</p><p class="text-[16px] font-bold">${escapeHtml(
          current.sleep
        )}</p><p class="desk-hand text-[20px] leading-snug" style="color:var(--pen)">${escapeHtml(
          current.note
        )}</p>`;
      }
    };

    buttons.forEach((btn, idx) => {
      on(btn, "click", () => {
        classId = ids[idx];
        render();
      }, cleanup);
    });
    render();
  }

  const subjects = document.querySelector<HTMLElement>("#subjects");
  if (subjects) {
    const books = subjects.querySelector<HTMLElement>(".desk-books");
    const buttons = books ? Array.from(books.querySelectorAll<HTMLButtonElement>("[role='tab']")) : [];
    const panel = subjects.querySelector<HTMLElement>("#open-book");
    let currentId = "maths";

    const renderSampleLine = (line: string) => {
      const wrong = line.startsWith("x ");
      const right = line.startsWith("/ ");
      const text = wrong || right ? line.slice(2) : line;
      const icon =
        wrong || right
          ? `<svg viewBox="0 0 ${right ? "64 56" : "56 56"}" class="desk-doodle absolute right-0 top-1 w-6" aria-hidden="true" focusable="false"><use href="/assets/doodles-P7jki-lE.svg#${
              right ? "tick" : "cross"
            }" width="${right ? "64" : "56"}" height="${right ? "56" : "56"}"></use></svg>`
          : "";
      return `<div class="relative whitespace-pre-wrap pr-9">${escapeHtml(text)}${icon}</div>`;
    };

    const renderBook = () => {
      const subject = STUDY_SUBJECTS.find((s) => s.id === currentId) ?? STUDY_SUBJECTS[0];
      buttons.forEach((btn) => {
        const selected = btn.id === `book-${subject.id}`;
        btn.setAttribute("aria-selected", String(selected));
        btn.setAttribute("tabindex", selected ? "0" : "-1");
      });
      if (!panel) return;
      panel.setAttribute("aria-labelledby", `book-${subject.id}`);
      panel.innerHTML = `<div><h3 class="text-[23px] font-extrabold tracking-tight">${escapeHtml(
        subject.name
      )}</h3><ul class="desk-ticks mt-5">${subject.tips
        .map((tip) => `<li>${DOODLE_TICK}<span>${escapeHtml(tip)}</span></li>`)
        .join("")}</ul></div><div><p class="text-[15px] font-bold" style="color:var(--ink-2)">${escapeHtml(
        subject.sampleTitle
      )}</p><div class="desk-ruled desk-note desk-hand mt-3"${
        subject.id === "languages" ? ' lang="kn"' : ""
      }>${subject.sample.map(renderSampleLine).join("")}</div><p class="desk-hand mt-5 text-[19px] leading-snug" style="color:var(--red)">${escapeHtml(
        subject.note
      )}</p></div>`;
    };

    buttons.forEach((btn) => {
      const id = btn.id.replace(/^book-/, "");
      on(btn, "click", () => {
        currentId = id;
        renderBook();
      }, cleanup);
    });
    on(books, "keydown", (e) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const idx = STUDY_SUBJECTS.findIndex((s) => s.id === currentId);
      const next = STUDY_SUBJECTS[(idx + step + STUDY_SUBJECTS.length) % STUDY_SUBJECTS.length];
      currentId = next.id;
      renderBook();
      document.getElementById(`book-${next.id}`)?.focus();
    }, cleanup);
    renderBook();
  }
}

const BLOG_TOPIC_IDS = ["tutors", "exams", "habits", "parents"];
const BLOG_TOPIC_LABELS: Record<string, string> = {
  "Choosing a tutor": "tutors",
  "Board exams": "exams",
  "Study habits": "habits",
  "For parents": "parents",
};

function setupBlogs(cleanup: Cleanup[]) {
  const index = document.querySelector<HTMLElement>("#index");
  if (!index) return;
  const topicCards = Array.from(index.querySelectorAll<HTMLButtonElement>(".desk-topic"));
  const filterButtons = Array.from(index.querySelectorAll<HTMLButtonElement>(".desk-choice button"));
  const search = index.querySelector<HTMLInputElement>("#blog-search");
  const sheet = index.querySelector<HTMLElement>(".desk-wrap > .desk-sheet");
  const footer = index.querySelector<HTMLElement>(".desk-wrap > .mt-6");
  const status = footer?.querySelector<HTMLElement>("p");
  const moreButton = footer?.querySelector<HTMLButtonElement>("button");
  const table = sheet?.querySelector<HTMLTableElement>("table.desk-index");
  if (!sheet || !table || !footer || !status || !moreButton) return;

  const theadHtml = table.querySelector("thead")?.outerHTML ?? "";
  const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tbody tr")).map((row) => {
    const link = row.querySelector<HTMLAnchorElement>(".is-title a");
    const topicLabel = row.querySelectorAll("td")[2]?.textContent?.trim() ?? "";
    const meta = row.querySelector(".is-meta")?.textContent?.trim() ?? "";
    return {
      node: row.cloneNode(true) as HTMLTableRowElement,
      href: link?.getAttribute("href") ?? "",
      title: link?.textContent?.trim() ?? "",
      meta,
      topicId: BLOG_TOPIC_LABELS[topicLabel] ?? "",
    };
  });
  const total = rows.length;
  const counts: Record<string, number> = {};
  rows.forEach((r) => {
    counts[r.topicId] = (counts[r.topicId] ?? 0) + 1;
  });
  topicCards.forEach((card, idx) => {
    const label = card.querySelector("strong")?.textContent?.trim() ?? "";
    const countEl = card.querySelector("span:last-child");
    if (countEl) countEl.textContent = `${counts[BLOG_TOPIC_IDS[idx]] ?? 0} articles`;
    void label;
  });

  let corpus: Record<string, string> = {};
  let cancelled = false;
  cleanup.push(() => {
    cancelled = true;
  });
  fetch("/blog-search.json")
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (cancelled || !data || typeof data !== "object") return;
      corpus = data as Record<string, string>;
      if (search?.value.trim()) render();
    })
    .catch(() => undefined);

  const initialTopic = new URLSearchParams(window.location.search).get("topic");
  let topic = BLOG_TOPIC_IDS.includes(initialTopic ?? "") ? (initialTopic as string) : "";
  let limit = 12;

  const textFor = (row: (typeof rows)[number]) =>
    `${row.title} ${row.meta} ${corpus[row.href] ?? ""}`.toLowerCase();

  const setTopic = (next: string) => {
    topic = next;
    limit = 12;
    const url = next ? `${window.location.pathname}?topic=${next}` : window.location.pathname;
    window.history.replaceState(window.history.state, "", url);
    render();
  };

  function render() {
    topicCards.forEach((card, idx) =>
      card.setAttribute("aria-pressed", String(topic === BLOG_TOPIC_IDS[idx]))
    );
    filterButtons.forEach((btn, idx) => {
      const on = idx === 0 ? !topic : topic === BLOG_TOPIC_IDS[idx - 1];
      btn.setAttribute("aria-pressed", String(on));
    });
    const terms = (search?.value ?? "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const filtered = rows.filter((row) => {
      if (topic && row.topicId !== topic) return false;
      if (!terms.length) return true;
      const text = textFor(row);
      return terms.every((term) => text.includes(term));
    });
    const shown = Math.min(filtered.length, limit);
    const head =
      '<p class="desk-hand border-b px-5 py-3 text-center text-[27px] font-bold leading-snug" style="border-color:var(--rule)">Index</p>';
    if (shown === 0) {
      sheet!.innerHTML = `${head}<div class="px-6 py-14 text-center"><p class="text-[19px] font-bold">No article matches that</p><p class="mt-2" style="color:var(--ink-2)">Try a shorter word, or choose All topics.</p></div>`;
    } else {
      sheet!.innerHTML = head;
      const nextTable = document.createElement("table");
      nextTable.className = "desk-index";
      nextTable.innerHTML = `${theadHtml}<tbody></tbody>`;
      const tbody = nextTable.querySelector("tbody") as HTMLTableSectionElement;
      filtered.forEach((row, idx) => {
        const tr = row.node.cloneNode(true) as HTMLTableRowElement;
        tr.hidden = idx >= limit;
        const no = tr.querySelector("td.is-no");
        if (no) no.textContent = String(idx + 1);
        tbody.appendChild(tr);
      });
      sheet!.appendChild(nextTable);
    }
    status!.textContent = `Showing ${shown} of ${filtered.length}${
      filtered.length < total ? ` (${total} in all)` : ""
    }`;
    if (shown < filtered.length) {
      if (!moreButton!.isConnected) footer!.appendChild(moreButton!);
    } else {
      moreButton!.remove();
    }
  }

  on(search, "input", () => {
    limit = 12;
    render();
  }, cleanup);
  topicCards.forEach((card, idx) => {
    on(card, "click", () => {
      const id = BLOG_TOPIC_IDS[idx];
      const next = topic === id ? "" : id;
      setTopic(next);
      if (next) {
        document.getElementById("index")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      }
    }, cleanup);
  });
  filterButtons.forEach((btn, idx) => {
    on(btn, "click", () => setTopic(idx === 0 ? "" : BLOG_TOPIC_IDS[idx - 1]), cleanup);
  });
  on(moreButton, "click", () => {
    limit += 12;
    render();
  }, cleanup);
  render();
}


const X_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
const FILE_QUESTION_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-file-question-mark" aria-hidden="true"><path d="M12 17h.01"></path><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"></path><path d="M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3"></path></svg>';
const ROTATE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>';
const LAYERS_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-layers" aria-hidden="true"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"></path><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"></path><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"></path></svg>';
const LAYOUT_GRID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-layout-grid" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="14" rx="1"></rect><rect width="7" height="7" x="3" y="14" rx="1"></rect></svg>';
const SHUFFLE_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shuffle" aria-hidden="true"><path d="m18 14 4 4-4 4"></path><path d="m18 2 4 4-4 4"></path><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"></path><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"></path><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"></path></svg>';
const CHEVRON_LEFT_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
const CHEVRON_RIGHT_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>';

function setupParentFaqs(cleanup: Cleanup[]) {
  const office = document.querySelector<HTMLElement>(".fc-office");
  if (!office) return;
  const openEl = office.querySelector<HTMLElement>(".fc-open");
  const searchLabel = office.querySelector<HTMLElement>(".fc-search");
  const searchInput = office.querySelector<HTMLInputElement>(".fc-search input");
  const anyButton = office.querySelector<HTMLButtonElement>(".fc-any");
  const countEl = office.querySelector<HTMLElement>(".fc-count");
  const drawersEl = office.querySelector<HTMLElement>(".fc-drawers");
  const drawerButtons = Array.from(
    office.querySelectorAll<HTMLButtonElement>(".fc-drawers [role='tab']")
  );
  if (!openEl || !searchLabel || !searchInput || !anyButton || !countEl || !drawersEl || !drawerButtons.length) return;

  const panels = Array.from(openEl.querySelectorAll<HTMLElement>(":scope > .fc-tray"));
  const drawerLabels = drawerButtons.map(
    (btn) => btn.querySelector<HTMLElement>(".fc-label b")?.textContent?.trim() ?? ""
  );
  type Faq = {
    q: string;
    answerHtml: string;
    answerText: string;
    topicIndex: number;
    tabLabel: string;
  };
  const allFaqs: Faq[] = [];
  panels.forEach((panel, topicIdx) => {
    Array.from(panel.querySelectorAll<HTMLDetailsElement>("details.fc-folder")).forEach((detail, idx) => {
      const q = detail.querySelector<HTMLElement>(".fc-q")?.textContent?.trim() ?? "";
      const sheet = detail.querySelector<HTMLElement>(".fc-sheet");
      if (!sheet) return;
      const clone = sheet.cloneNode(true) as HTMLElement;
      clone.querySelector(".fc-sheet-q")?.remove();
      clone.querySelector(".fc-stamp")?.remove();
      allFaqs.push({
        q,
        answerHtml: clone.innerHTML.trim(),
        answerText: clone.textContent ?? "",
        topicIndex: topicIdx,
        tabLabel: `File ${topicIdx + 1}.${idx + 1}`,
      });
    });
  });
  if (!allFaqs.length) return;

  let openFaq: string | null = allFaqs[0].q;
  let picked = 0;
  let search = "";
  let searchTray: HTMLDivElement | null = null;
  let lastSearchKey = "";

  const folderHtml = (faq: Faq, open: boolean) =>
    `<details class="fc-folder"${open ? " open" : ""}><summary><span class="fc-tab">${escapeHtml(
      faq.tabLabel
    )}</span><span class="fc-q">${escapeHtml(faq.q)}</span></summary><div class="fc-sheet"><p class="fc-sheet-q">${escapeHtml(
      faq.q
    )}</p>${faq.answerHtml}<span class="fc-stamp" aria-hidden="true">Answered</span></div></details>`;

  const syncDetails = () => {
    openEl.querySelectorAll<HTMLDetailsElement>("details.fc-folder").forEach((detail) => {
      const q = detail.querySelector<HTMLElement>(".fc-q")?.textContent?.trim() ?? "";
      const should = q === openFaq;
      if (detail.open !== should) detail.open = should;
    });
  };

  function render() {
    const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const searchActive = terms.length > 0;
    const results = searchActive
      ? allFaqs.filter((faq) =>
          terms.every((term) => `${faq.q} ${faq.answerText}`.toLowerCase().includes(term))
        )
      : null;
    countEl!.textContent = results
      ? `${results.length} ${results.length === 1 ? "file" : "files"} found`
      : `${allFaqs.length} files in ${drawersEl!.querySelectorAll("[role='tab']").length} drawers`;
    drawerButtons.forEach((btn, idx) => {
      const selected = idx === picked;
      btn.setAttribute("aria-selected", String(selected));
      btn.setAttribute("tabindex", selected ? "0" : "-1");
      btn.classList.toggle("is-out", selected && !results);
    });
    panels.forEach((panel, idx) => {
      panel.hidden = !!results || idx !== picked;
    });

    if (results) {
      if (!searchTray) {
        searchTray = document.createElement("div");
        searchTray.className = "fc-tray";
        searchTray.dataset.fcSearch = "true";
        lastSearchKey = "";
      }
      if (openEl!.firstChild !== searchTray) openEl!.insertBefore(searchTray, openEl!.firstChild);
      const key = `${search}|${results.map((f) => f.q).join("|")}`;
      if (key !== lastSearchKey) {
        lastSearchKey = key;
        if (results.length) {
          searchTray.innerHTML = `<p class="fc-tray-head">${FILE_QUESTION_SVG}Search results</p>${results
            .map((faq) => folderHtml(faq, openFaq === faq.q))
            .join("")}`;
        } else {
          searchTray.innerHTML = `<p class="fc-tray-head">${FILE_QUESTION_SVG}Search results</p><p class="fc-empty">No file matches. Try another word, or ask us: <a href="tel:+916201167558" class="fc-link">+91 62011 67558</a> or <a href="https://wa.me/916201167558" target="_blank" rel="noopener noreferrer" class="fc-link">WhatsApp</a>.</p>`;
        }
      }
    } else if (searchTray) {
      searchTray.remove();
      searchTray = null;
      lastSearchKey = "";
    }

    const clearBtn = searchLabel!.querySelector<HTMLButtonElement>(
      "button[aria-label='Clear the search']"
    );
    if (search) {
      if (!clearBtn) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "Clear the search");
        btn.innerHTML = X_SVG;
        searchLabel!.appendChild(btn);
      }
    } else if (clearBtn) {
      clearBtn.remove();
    }
    syncDetails();
  }

  const onDetailsToggle = (e: Event) => {
    const detail = e.target;
    if (!(detail instanceof HTMLDetailsElement) || !detail.classList.contains("fc-folder")) return;
    if (!detail.isConnected) return;
    const q = detail.querySelector<HTMLElement>(".fc-q")?.textContent?.trim() ?? "";
    if (detail.open) openFaq = q;
    else if (openFaq === q) openFaq = null;
    syncDetails();
  };
  openEl.addEventListener("toggle", onDetailsToggle, true);
  cleanup.push(() => openEl.removeEventListener("toggle", onDetailsToggle, true));

  on(searchInput, "input", () => {
    search = searchInput.value;
    render();
  }, cleanup);
  on(searchLabel, "click", (e) => {
    if ((e.target as Element | null)?.closest("button[aria-label='Clear the search']")) {
      searchInput.value = "";
      search = "";
      render();
    }
  }, cleanup);
  on(anyButton, "click", () => {
    const faq = allFaqs[Math.floor(Math.random() * allFaqs.length)];
    searchInput.value = "";
    search = "";
    picked = faq.topicIndex;
    openFaq = faq.q;
    render();
  }, cleanup);
  drawerButtons.forEach((btn, idx) => {
    on(btn, "click", () => {
      picked = idx;
      render();
    }, cleanup);
  });
  on(drawersEl, "keydown", (e) => {
    const n = drawerButtons.length;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (picked + 1) % n;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (picked - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next === null) return;
    e.preventDefault();
    picked = next;
    render();
    drawerButtons[next].focus();
  }, cleanup);

  render();
}

function setupTutorFaqs(cleanup: Cleanup[]) {
  const section = document.querySelector<HTMLElement>("#cards");
  if (!section) return;
  const cardsList = section.querySelector<HTMLOListElement>("ol.rv-cards");
  const tabs = Array.from(section.querySelectorAll<HTMLButtonElement>(".rv-tabs .rv-tab"));
  const searchInput = section.querySelector<HTMLInputElement>(".rv-search input");
  const statusP = section.querySelector<HTMLElement>(".rv-status > p");
  const tools = Array.from(section.querySelectorAll<HTMLButtonElement>(".rv-status-tools button"));
  const turnAllBtn = tools[0];
  const deckBtn = tools[1];
  if (!cardsList || !tabs.length || !searchInput || !statusP || !turnAllBtn || !deckBtn) return;
  const list = cardsList;

  type Card = {
    el: HTMLLIElement;
    topic: string;
    topicLabel: string;
    q: string;
    answerHtml: string;
    answerText: string;
    globalIndex: number;
    frontBtn: HTMLButtonElement;
    backBtn: HTMLButtonElement;
  };
  const allCards = Array.from(cardsList.querySelectorAll<HTMLLIElement>(":scope > li.rv-card"))
    .map((el, i): Card | null => {
      const topic = ["joining", "students", "pay"].find((t) => el.classList.contains(`is-${t}`)) ?? "all";
      const frontBtn = el.querySelector<HTMLButtonElement>(".rv-front h3 button");
      const backBtn = el.querySelector<HTMLButtonElement>(".rv-turn-back");
      const answerEl = el.querySelector<HTMLElement>(".rv-answer");
      if (!frontBtn || !backBtn || !answerEl) return null;
      const q = frontBtn.textContent?.trim() ?? el.querySelector<HTMLElement>(".rv-back-q")?.textContent?.trim() ?? "";
      const topicLabel =
        el.querySelector<HTMLElement>(".rv-front .rv-meta span:last-child")?.textContent?.trim() ?? "";
      return {
        el,
        topic,
        topicLabel,
        q,
        answerHtml: answerEl.innerHTML,
        answerText: answerEl.textContent ?? "",
        globalIndex: i,
        frontBtn,
        backBtn,
      };
    })
    .filter((c): c is Card => c !== null);
  if (!allCards.length) return;

  const tabIds = tabs.map((btn, idx) => {
    const id = ["all", "joining", "students", "pay"].find((t) => btn.classList.contains(`is-${t}`));
    return id ?? (idx === 0 ? "all" : "");
  });
  let topic = tabIds[0] ?? "all";
  let search = "";
  const turned = new Set<string>();
  let deckOpen = false;
  let deckEl: HTMLDivElement | null = null;
  let deckOrder: number[] = [];
  let deckIndex = 0;
  let deckFlipped = false;
  let emptyEl: HTMLParagraphElement | null = null;
  let filtered: Card[] = [];
  let lastFilterKey: string | null = null;

  const matches = (card: Card, terms: string[]) =>
    (topic === "all" || card.topic === topic) &&
    terms.every((term) => `${card.q} ${card.answerText}`.toLowerCase().includes(term));

  const resetDeckState = () => {
    deckOrder = filtered.map((_, i) => i);
    deckIndex = 0;
    deckFlipped = false;
  };

  const shuffleDeck = () => {
    const order = deckOrder.slice();
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    deckOrder = order;
    deckIndex = 0;
    deckFlipped = false;
  };

  function deckHtml() {
    const n = filtered.length;
    const finished = deckIndex >= n;
    const card = finished ? null : filtered[deckOrder[deckIndex]];
    const num = card ? String(card.globalIndex + 1).padStart(2, "0") : "";
    const stage = finished
      ? `<div class="rv-deck-done"><p class="rv-deck-big">Well done!</p><p>You have read all ${n} ${
          n === 1 ? "card" : "cards"
        }. Ready to teach with us?</p><div class="rv-actions"><a class="rv-button" href="/tutor-verification" data-discover="true">Register as a tutor</a><button type="button" class="rv-plain" data-rv-action="again">Shuffle and go again</button></div></div>`
      : card
      ? `<div class="rv-card rv-deck-card is-${card.topic} ${
          deckFlipped ? "is-turned" : ""
        }"><div class="rv-inner"><div class="rv-face rv-front"><p class="rv-meta"><span>Q.${num}</span><span>${escapeHtml(
          card.topicLabel
        )}</span></p><p class="rv-deck-q">${escapeHtml(card.q)}</p><p class="rv-hint" aria-hidden="true">${ROTATE_SVG} Tap the card to turn it over</p></div><div class="rv-face rv-back"><p class="rv-meta"><span>A.${num}</span><span>${escapeHtml(
          card.topicLabel
        )}</span></p><p class="rv-back-q">${escapeHtml(
          card.q
        )}</p><p class="rv-answer">${card.answerHtml}</p></div></div></div>`
      : "";
    return `<div class="rv-deck-top"><p aria-live="polite">${
      finished ? `All ${n} cards read` : `Card ${deckIndex + 1} of ${n}`
    }</p><div class="rv-progress" aria-hidden="true"><span style="width:${
      n ? (deckIndex / n) * 100 : 0
    }%"></span></div><div class="rv-deck-tools"><button type="button" data-rv-action="shuffle">${SHUFFLE_SVG} Shuffle</button><button type="button" data-rv-action="close">${LAYOUT_GRID_SVG} Show all cards</button></div></div><div class="rv-deck-stage${
      finished ? " is-done" : ""
    }">${stage}</div>${
      finished
        ? ""
        : `<div class="rv-deck-nav"><button type="button" class="rv-step" data-rv-action="back" ${
            deckIndex === 0 ? "disabled" : ""
          }>${CHEVRON_LEFT_SVG} Back</button><button type="button" class="rv-button" data-rv-action="flip">${
            deckFlipped ? "Show the question" : "Show the answer"
          }</button><button type="button" class="rv-step" data-rv-action="next">${
            deckIndex === n - 1 ? "Finish" : "Next"
          } ${CHEVRON_RIGHT_SVG}</button></div>`
    }`;
  }

  const restoreDeckFocus = (action: string) => {
    deckEl?.querySelector<HTMLElement>(`[data-rv-action="${action}"]`)?.focus({ preventScroll: true });
  };

  const stepDeck = (delta: number) => {
    deckFlipped = false;
    deckIndex = Math.min(deckOrder.length, Math.max(0, deckIndex + delta));
    renderAll();
  };

  const createDeck = () => {
    const el = document.createElement("div");
    el.className = "rv-deck";
    el.tabIndex = -1;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Revise one card at a time");
    cardsList.parentNode?.insertBefore(el, cardsList);
    deckEl = el;

    on(el, "keydown", (e) => {
      const finished = deckIndex >= deckOrder.length;
      if (e.key === "ArrowRight" && !finished) {
        e.preventDefault();
        stepDeck(1);
      } else if (e.key === "ArrowLeft" && deckIndex > 0) {
        e.preventDefault();
        stepDeck(-1);
      }
    }, cleanup);

    on(el, "click", (e) => {
      const target = e.target as Element | null;
      if (!target) return;
      const actionEl = target.closest<HTMLElement>("[data-rv-action]");
      if (actionEl) {
        const action = actionEl.dataset.rvAction;
        if (action === "shuffle") {
          shuffleDeck();
          renderAll();
          restoreDeckFocus("shuffle");
        } else if (action === "again") {
          shuffleDeck();
          renderAll();
        } else if (action === "close") {
          deckOpen = false;
          renderAll();
        } else if (action === "back") {
          stepDeck(-1);
          restoreDeckFocus("back");
        } else if (action === "next") {
          stepDeck(1);
          restoreDeckFocus("next");
        } else if (action === "flip") {
          deckFlipped = !deckFlipped;
          renderAll();
          restoreDeckFocus("flip");
        }
        return;
      }
      const face = target.closest(".rv-deck-card .rv-face");
      if (face && !target.closest("a")) {
        deckFlipped = !deckFlipped;
        renderAll();
      }
    }, cleanup);
  };

  function renderAll(options?: { focusDeck?: boolean }) {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    filtered = allCards.filter((card) => matches(card, terms));
    const filterKey = `${topic}|${search}`;
    const filterChanged = filterKey !== lastFilterKey;
    if (filterChanged) {
      lastFilterKey = filterKey;
      resetDeckState();
    }
    const matchSet = new Set(filtered);
    const allTurned = filtered.length > 0 && filtered.every((card) => turned.has(card.q));

    tabs.forEach((btn, idx) => btn.setAttribute("aria-pressed", String(topic === tabIds[idx])));
    statusP!.textContent =
      filtered.length === allCards.length
        ? `${allCards.length} cards`
        : `${filtered.length} of ${allCards.length} cards`;

    turnAllBtn!.hidden = deckOpen;
    turnAllBtn!.disabled = !filtered.length;
    turnAllBtn!.innerHTML = `${ROTATE_SVG}${allTurned ? "Turn them all back" : "Turn them all over"}`;
    deckBtn!.disabled = !filtered.length;
    deckBtn!.classList.toggle("is-strong", !deckOpen);
    deckBtn!.innerHTML = `${deckOpen ? LAYOUT_GRID_SVG : LAYERS_SVG}${
      deckOpen ? "Show all cards" : "Revise one by one"
    }`;

    allCards.forEach((card) => {
      card.el.hidden = !matchSet.has(card);
      const isTurned = turned.has(card.q);
      card.el.classList.toggle("is-turned", isTurned);
      card.frontBtn.setAttribute("aria-expanded", String(isTurned));
    });

    const deckVisible = deckOpen && filtered.length > 0;
    list.hidden = deckVisible;
    if (deckVisible) {
      if (deckOrder.length !== filtered.length) resetDeckState();
      if (!deckEl) createDeck();
      if (deckEl && deckEl.parentNode !== list.parentNode) {
        list.parentNode?.insertBefore(deckEl, list);
      }
      if (deckEl) {
        deckEl.innerHTML = deckHtml();
        if (options?.focusDeck) deckEl.focus({ preventScroll: true });
      }
    } else if (deckEl) {
      deckEl.remove();
      deckEl = null;
    }

    if (filtered.length === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement("p");
        emptyEl.className = "rv-empty";
        emptyEl.innerHTML = `No card says that. Call or WhatsApp <a class="rv-link" href="tel:+916201167558">+91 62011 67558</a>, and we will answer it.`;
        list.insertAdjacentElement("afterend", emptyEl);
      }
    } else if (emptyEl) {
      emptyEl.remove();
      emptyEl = null;
    }
  }

  tabs.forEach((btn, idx) => {
    on(btn, "click", () => {
      topic = tabIds[idx];
      renderAll({ focusDeck: deckOpen });
    }, cleanup);
  });
  on(searchInput, "input", () => {
    search = searchInput.value;
    renderAll();
  }, cleanup);
  on(turnAllBtn, "click", () => {
    const allTurned = filtered.length > 0 && filtered.every((card) => turned.has(card.q));
    filtered.forEach((card) => {
      if (allTurned) turned.delete(card.q);
      else turned.add(card.q);
    });
    renderAll();
  }, cleanup);
  on(deckBtn, "click", () => {
    if (!deckOpen) {
      deckOpen = true;
      const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
      filtered = allCards.filter((card) => matches(card, terms));
      resetDeckState();
      renderAll({ focusDeck: true });
    } else {
      deckOpen = false;
      renderAll();
    }
  }, cleanup);

  allCards.forEach((card) => {
    on(card.frontBtn, "click", (e) => {
      if (turned.has(card.q)) turned.delete(card.q);
      else turned.add(card.q);
      renderAll();
      if (e.detail === 0) {
        requestAnimationFrame(() => card.backBtn.focus());
      }
    }, cleanup);
    on(card.backBtn, "click", (e) => {
      if (turned.has(card.q)) turned.delete(card.q);
      else turned.add(card.q);
      renderAll();
      if (e.detail === 0) {
        requestAnimationFrame(() => card.frontBtn.focus());
      }
    }, cleanup);
    on(card.el, "pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = card.el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.el.style.setProperty("--tilt-x", `${(-y * 7).toFixed(2)}deg`);
      card.el.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
    }, cleanup);
    on(card.el, "pointerleave", () => {
      card.el.style.removeProperty("--tilt-x");
      card.el.style.removeProperty("--tilt-y");
    }, cleanup);
  });

  renderAll();
}

function setupWhyChooseUs(cleanup: Cleanup[]) {
  const ticks = Array.from(
    document.querySelectorAll<HTMLInputElement>(".rc-ticks input[type='checkbox']")
  );
  const count = document.querySelector<HTMLElement>(".rc-count");
  if (!ticks.length || !count) return;
  const total = ticks.length;
  const render = () => {
    const n = ticks.filter((tick) => tick.checked).length;
    count.textContent =
      n === total ? "All six asked. Now compare the answers." : `${n} of ${total} asked`;
  };
  ticks.forEach((tick) => on(tick, "change", render, cleanup));
  render();
}

function setupBoards(cleanup: Cleanup[]) {
  const sel0 = document.querySelector<HTMLSelectElement>("#board-0");
  const sel1 = document.querySelector<HTMLSelectElement>("#board-1");
  const table = document.querySelector<HTMLTableElement>("table.desk-marksheet");
  if (!sel0 || !sel1 || !table) return;
  const ids = ["cbse", "icse", "igcse", "ib", "karnataka", "nios"];
  const state: [string, string] = ["cbse", "icse"];
  const render = () => {
    sel0.value = state[0];
    sel1.value = state[1];
    table.querySelectorAll<HTMLTableCellElement>("thead th").forEach((th, idx) => {
      th.classList.toggle("is-picked", state.includes(ids[idx]));
    });
    table.querySelectorAll<HTMLTableRowElement>("tbody tr").forEach((row) => {
      Array.from(row.querySelectorAll<HTMLTableCellElement>("td")).forEach((td, idx) => {
        td.classList.toggle("is-picked", state.includes(ids[idx]));
      });
    });
  };
  const change = (which: 0 | 1, value: string) => {
    if (which === 0) {
      if (value === state[1]) state.splice(0, 2, value, state[0]);
      else state[0] = value;
    } else {
      if (value === state[0]) state.splice(0, 2, state[1], value);
      else state[1] = value;
    }
    render();
  };
  on(sel0, "change", () => change(0, sel0.value), cleanup);
  on(sel1, "change", () => change(1, sel1.value), cleanup);
  render();
}

function setupHowItWorks(cleanup: Cleanup[]) {
  const track = document.querySelector<HTMLOListElement>(".bg-board .bg-track");
  const pawn = document.querySelector<HTMLElement>(".bg-board .bg-pawn");
  const rollBtn = document.querySelector<HTMLButtonElement>(".bg-roll");
  const card = document.querySelector<HTMLElement>(".bg-side .bg-card");
  if (!track || !pawn || !rollBtn || !card) return;
  const squares = Array.from(track.querySelectorAll<HTMLLIElement>("li.bg-square"));
  const ruleItems = Array.from(document.querySelectorAll<HTMLElement>(".bg-rulebook ol > li"));
  if (squares.length !== 9 || ruleItems.length < 7) return;

  const ids = ["ask", "shortlist", "demo", "confirm", "classes", "tests", "adjust"];
  const links: Record<string, { to: string; label: string }> = {
    ask: { to: "/find-a-tutor", label: "Write what your child needs" },
    shortlist: { to: "/parent-faqs", label: "What the profiles show" },
    demo: { to: "/parent-enquiry", label: "Book the free demo" },
    confirm: { to: "/plans-and-fees", label: "See the monthly fee" },
    classes: { to: "/parent-dashboard", label: "See the Parents Dashboard" },
    tests: { to: "/plans-and-fees", label: "Compare the plans" },
    adjust: { to: "/terms-conditions", label: "Read the terms" },
  };
  const positions = [
    { col: 0, row: 0 },
    { col: 1, row: 0 },
    { col: 2, row: 0 },
    { col: 2, row: 1 },
    { col: 1, row: 1 },
    { col: 0, row: 1 },
    { col: 0, row: 2 },
    { col: 1, row: 2 },
    { col: 2, row: 2 },
  ];
  const pips: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };
  const steps = ruleItems.slice(0, 7).map((li, idx) => {
    const title = li.querySelector<HTMLElement>("h3")?.textContent?.trim() ?? "";
    const ps = Array.from(li.querySelectorAll<HTMLElement>("div > p"));
    const grab = (p?: HTMLElement) => {
      if (!p) return "";
      const clone = p.cloneNode(true) as HTMLElement;
      clone.querySelector("b")?.remove();
      return clone.innerHTML.replace(/<!--[\s\S]*?-->/g, "").trim();
    };
    const mark = squares[idx + 1]?.querySelector<HTMLElement>(".bg-mark")?.textContent?.trim() ?? "";
    return { id: ids[idx], mark, title, youHtml: grab(ps[0]), weHtml: grab(ps[1]) };
  });

  let step = 0;
  let dieFace = 1;
  let rolling = false;
  let rollTimer: number | null = null;

  const dieHtml = (face: number, isRolling: boolean) =>
    `<span class="bg-die${isRolling ? " is-rolling" : ""}" aria-hidden="true">${Array.from(
      { length: 9 },
      (_, i) => `<i class="${pips[face].includes(i) ? "is-pip" : ""}"></i>`
    ).join("")}</span>`;

  const render = () => {
    squares.forEach((sq, idx) => {
      sq.className = `bg-square ${
        idx === 0 ? "is-start" : idx === 8 ? "is-finish" : `is-c${idx % 4}`
      }${idx === step ? " is-here" : ""}${idx < step ? " is-done" : ""}`;
      const btn = sq.querySelector<HTMLButtonElement>("button");
      if (btn) {
        if (idx === step) btn.setAttribute("aria-current", "step");
        else btn.removeAttribute("aria-current");
      }
    });
    const pos = positions[step];
    pawn.style.setProperty("--x", String(pos.col));
    pawn.style.setProperty("--y", String(pos.row));
    rollBtn.disabled = rolling;
    if (step === 8) {
      rollBtn.innerHTML = `${ROTATE_SVG}<span>Play again</span>`;
    } else {
      rollBtn.innerHTML = `${dieHtml(dieFace, rolling)}<span>${
        step === 0 ? "Roll to start" : "Roll the dice"
      }</span>`;
    }
    card.className = `bg-card ${
      step === 0 ? "is-start" : step === 8 ? "is-finish" : `is-c${step % 4}`
    }`;
    if (step === 0) {
      card.innerHTML =
        '<p class="bg-card-top">Start</p><h3>Seven squares to regular classes</h3><p>Roll the dice, or tap any square on the board, to see what happens there.</p>';
    } else if (step === 8) {
      card.innerHTML =
        '<p class="bg-card-top">Finish</p><h3>Classes every week, and every one logged</h3><p>That\'s the whole game. The first move is yours.</p><a class="bg-button" href="/parent-enquiry">Make the first move</a>';
    } else {
      const item = steps[step - 1];
      const link = links[item.id];
      card.innerHTML = `<p class="bg-card-top">Step ${step} of 7 · ${escapeHtml(
        item.mark
      )}</p><h3>${escapeHtml(item.title)}</h3><dl><div><dt>You</dt><dd>${
        item.youHtml
      }</dd></div><div><dt>We</dt><dd>${item.weHtml}</dd></div></dl>${
        link
          ? `<a class="bg-card-link" href="${link.to}">${escapeHtml(link.label)} →</a>`
          : ""
      }`;
    }
  };

  on(
    rollBtn,
    "click",
    () => {
      if (rolling) return;
      if (step === 8) {
        step = 0;
        render();
        return;
      }
      rolling = true;
      dieFace = 1 + Math.floor(Math.random() * 6);
      render();
      rollTimer = window.setTimeout(() => {
        rollTimer = null;
        rolling = false;
        step = Math.min(8, step + 1);
        render();
      }, 600);
    },
    cleanup
  );
  cleanup.push(() => {
    if (rollTimer !== null) clearTimeout(rollTimer);
  });
  squares.forEach((sq, idx) => {
    on(
      sq.querySelector<HTMLButtonElement>("button"),
      "click",
      () => {
        step = idx;
        render();
      },
      cleanup
    );
  });
  render();
}

const VOLUME_X_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-x" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><line x1="22" x2="16" y1="9" y2="15"></line><line x1="16" x2="22" y1="9" y2="15"></line></svg>';
const VOLUME_2_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-volume-2" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path></svg>';

function setupContactDetails(cleanup: Cleanup[]) {
  const booth = document.querySelector<HTMLElement>(".pc-booth");
  const phoneEl = document.querySelector<HTMLElement>(".pc-phone");
  const rates = document.querySelector<HTMLElement>(".pc-rates");
  if (!booth || !phoneEl || !rates) return;

  const keys = Array.from(phoneEl.querySelectorAll<HTMLButtonElement>(".pc-key"));
  const soundBtn = phoneEl.querySelector<HTMLButtonElement>(".pc-sound");
  const ledSvg = phoneEl.querySelector<SVGSVGElement>(".pc-led");
  const ledPaths = ledSvg ? Array.from(ledSvg.querySelectorAll<SVGPathElement>("path")) : [];
  const lineItems = Array.from(rates.querySelectorAll<HTMLElement>(":scope > ol > li"));
  type Line = {
    key: string;
    button: HTMLButtonElement;
    li: HTMLElement;
    panel: HTMLElement | null;
    phoneLabel: string | null;
  };
  const lines: Line[] = lineItems
    .map((li) => {
      const button = li.querySelector<HTMLButtonElement>("button");
      if (!button) return null;
      const key = button.querySelector("b")?.textContent?.trim() ?? "";
      const panelId = button.getAttribute("aria-controls") || `pc-line-${key}`;
      const panel = document.getElementById(panelId) as HTMLElement | null;
      const phoneLabel = panel?.querySelector<HTMLElement>(".pc-number")?.textContent?.trim() ?? null;
      return { key, button, li, panel, phoneLabel };
    })
    .filter((line): line is Line => !!line && !!line.key);
  if (!lines.length) return;

  const LED_META: Record<string, { led: string; led2: string }> = {
    "1": { led: "BANGALORE", led2: "" },
    "2": { led: "MUMBAI", led2: "" },
    "3": { led: "EMAIL", led2: "WRITE TO US" },
    "4": { led: "NEW STUDENT", led2: "ENQUIRY FORM" },
    "5": { led: "PARENT", led2: "LOGIN" },
    "6": { led: "TUTOR", led2: "REGISTRATION" },
    "7": { led: "ANY QUESTION", led2: "ASK US" },
  };
  const KEYPAD = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  const SPECIAL: Record<string, string> = { "*": "Star", "#": "Hash" };
  const ROW_TONES = [697, 770, 852, 941];
  const COL_TONES = [1209, 1336, 1477];
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let selectedKey = lines.some((line) => line.key === "1") ? "1" : lines[0].key;
  let dialedCount = 99;
  let noLine: string | null = null;
  let activeKey: string | null = null;
  let soundOn = false;
  let audioCtx: AudioContext | null = null;
  let dialTimer: number | null = null;
  let upTimer: number | null = null;
  const copyTimers = new Set<number>();

  const playSound = (key: string) => {
    const index = KEYPAD.indexOf(key);
    if (!soundOn || !audioCtx || index < 0) return;
    const t = audioCtx.currentTime;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.14);
    gain.connect(audioCtx.destination);
    [ROW_TONES[Math.floor(index / 3)], COL_TONES[index % 3]].forEach((freq) => {
      const osc = audioCtx!.createOscillator();
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  };

  const stopDial = () => {
    if (dialTimer !== null) {
      clearInterval(dialTimer);
      dialTimer = null;
    }
    if (upTimer !== null) {
      clearTimeout(upTimer);
      upTimer = null;
    }
    activeKey = null;
  };

  const render = () => {
    const activeLine = lines.find((line) => line.key === selectedKey);
    const meta = LED_META[selectedKey] ?? { led: "", led2: "" };
    const dialText = activeLine?.phoneLabel ? activeLine.phoneLabel.replace("+91 ", "") : "";
    const dialing = !noLine && dialedCount < dialText.length;
    const firstText = noLine
      ? `NO LINE ON ${(SPECIAL[noLine] || noLine).toUpperCase()}`
      : meta.led;
    const secondText = noLine
      ? "PRESS 1 TO 7"
      : activeLine?.phoneLabel
      ? `${dialText.slice(0, dialedCount)}${dialing ? "_" : ""}`
      : meta.led2;

    phoneEl.classList.toggle("is-dialling", dialing);
    if (ledPaths[0]) ledPaths[0].setAttribute("d", P.ledPath(firstText, 0));
    if (ledPaths[1]) ledPaths[1].setAttribute("d", P.ledPath(secondText, 12));

    keys.forEach((btn) => {
      const key = btn.textContent?.trim() ?? "";
      const line = lines.find((item) => item.key === key);
      btn.className = `pc-key${line ? " has-line" : ""}${
        !noLine && key === selectedKey ? " is-chosen" : ""
      }${key === activeKey ? " is-down" : ""}`;
    });
    soundBtn?.setAttribute("aria-pressed", String(soundOn));
    if (soundBtn) {
      soundBtn.innerHTML = `${soundOn ? VOLUME_2_SVG : VOLUME_X_SVG} Key sounds ${
        soundOn ? "on" : "off"
      }`;
    }
    lines.forEach((line) => {
      const open = line.key === selectedKey;
      line.li.classList.toggle("is-open", open);
      line.button.setAttribute("aria-expanded", String(open));
      if (line.panel) {
        if (open) line.panel.removeAttribute("hidden");
        else line.panel.setAttribute("hidden", "");
      }
    });
  };

  const startDial = (text: string, withSound?: (key: string) => void) => {
    stopDial();
    if (!text || reduced()) {
      dialedCount = 99;
      return;
    }
    let pos = 0;
    dialedCount = 0;
    dialTimer = window.setInterval(() => {
      const ch = text[pos];
      pos += 1;
      dialedCount = pos;
      activeKey = /\d/.test(ch) ? ch : null;
      if (/\d/.test(ch)) withSound?.(ch);
      if (pos >= text.length) {
        if (dialTimer !== null) {
          clearInterval(dialTimer);
          dialTimer = null;
        }
        upTimer = window.setTimeout(() => {
          upTimer = null;
          activeKey = null;
          render();
        }, 160);
      }
      render();
    }, 115);
  };

  const selectLine = (key: string) => {
    playSound(key);
    const line = lines.find((item) => item.key === key);
    if (!line) {
      stopDial();
      noLine = key;
      render();
      return;
    }
    noLine = null;
    selectedKey = key;
    startDial(line.phoneLabel ? line.phoneLabel.replace("+91 ", "") : "", playSound);
    render();
  };

  const toggleSound = () => {
    if (!soundOn && !audioCtx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      audioCtx = new Ctor();
    }
    audioCtx?.resume();
    soundOn = !soundOn;
    render();
  };

  keys.forEach((btn) => {
    const key = btn.textContent?.trim() ?? "";
    on(btn, "click", () => selectLine(key), cleanup);
  });
  on(
    phoneEl,
    "keydown",
    (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!KEYPAD.includes(e.key)) return;
      e.preventDefault();
      selectLine(e.key);
    },
    cleanup
  );
  on(soundBtn, "click", toggleSound, cleanup);

  const firstLine = lines.find((line) => line.key === "1") ?? lines[0];
  selectedKey = firstLine.key;
  startDial(firstLine.phoneLabel ? firstLine.phoneLabel.replace("+91 ", "") : "", playSound);
  render();

  const copyButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(".pc-copy, .pc-button.is-plain")
  );
  copyButtons.forEach((btn) => {
    const originalLabel = btn.getAttribute("aria-label");
    let text = "";
    if (btn.classList.contains("is-plain")) {
      text =
        originalLabel && originalLabel.startsWith("Copy ")
          ? originalLabel.slice(5)
          : originalLabel ?? "";
    } else {
      const dd = btn.closest("dd");
      const link = dd?.querySelector<HTMLAnchorElement>("a");
      const dt = btn.closest("div")?.querySelector("dt")?.textContent?.trim() ?? "";
      if (link) {
        text = dt === "Website" ? link.getAttribute("href") ?? "" : link.textContent?.trim() ?? "";
      }
    }
    if (!text) return;
    let status: "ready" | "copied" | "failed" = "ready";
    let timer: number | null = null;
    const renderCopy = () => {
      btn.innerHTML = `${
        status === "copied" ? CHECK_SVG : COPY_SVG
      }<span aria-live="polite">${
        status === "copied" ? "Copied" : status === "failed" ? "Couldn't copy" : "Copy"
      }</span>`;
      if (status === "ready" && originalLabel) btn.setAttribute("aria-label", originalLabel);
      else btn.removeAttribute("aria-label");
    };
    on(
      btn,
      "click",
      async () => {
        let ok = true;
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          ok = false;
        }
        status = ok ? "copied" : "failed";
        renderCopy();
        if (timer !== null) {
          clearTimeout(timer);
          copyTimers.delete(timer);
        }
        timer = window.setTimeout(() => {
          if (timer !== null) copyTimers.delete(timer);
          timer = null;
          status = "ready";
          renderCopy();
        }, 2200);
        copyTimers.add(timer);
      },
      cleanup
    );
  });

  const saveButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(".pc-entry footer button.pc-button.is-dark")
  );
  saveButtons.forEach((btn) => {
    on(
      btn,
      "click",
      () => {
        const entry = btn.closest<HTMLElement>(".pc-entry");
        if (!entry) return;
        const city = entry.querySelector("header h3")?.textContent?.trim() ?? "";
        const tels = Array.from(
          entry.querySelectorAll<HTMLAnchorElement>("dl a[href^='tel:']")
        ).map((a) => (a.getAttribute("href") ?? "").replace(/^tel:/, ""));
        const email = (
          entry.querySelector<HTMLAnchorElement>("dl a[href^='mailto:']")?.getAttribute("href") ?? ""
        ).replace(/^mailto:/, "");
        let siteHref = "";
        entry.querySelectorAll<HTMLElement>("dl > div").forEach((row) => {
          if (row.querySelector("dt")?.textContent?.trim() === "Website") {
            siteHref = row.querySelector("a")?.getAttribute("href") ?? "";
          }
        });
        const vcard = [
          "BEGIN:VCARD",
          "VERSION:3.0",
          `N:;Bangalore Tuition Hub ${city};;;`,
          `FN:Bangalore Tuition Hub ${city}`,
          "ORG:Bangalore Tuition Hub",
          ...tels.map((tel) => `TEL;TYPE=WORK,VOICE:${tel}`),
          `EMAIL;TYPE=WORK:${email}`,
          `URL:${siteHref}`,
          "END:VCARD",
        ].join("\r\n");
        const url = URL.createObjectURL(
          new Blob([vcard], { type: "text/vcard;charset=utf-8" })
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = `Bangalore-Tuition-Hub-${city}.vcf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      },
      cleanup
    );
  });

  cleanup.push(() => {
    stopDial();
    copyTimers.forEach((id) => clearTimeout(id));
    copyTimers.clear();
    audioCtx?.close().catch(() => {});
    audioCtx = null;
  });
}

const SUBJECT_LABS: Record<string, string[]> = {
  "/maths-home-tuition-bangalore": ["dr", "wr"],
  "/physics-home-tuition-bangalore": ["mr"],
  "/chemistry-home-tuition-bangalore": ["br", "kr"],
  "/biology-home-tuition-bangalore": ["Ar", "Er"],
  "/english-tuition-bangalore": ["Gr", "Ur", "Kr"],
  "/science-tuition-bangalore": ["tl", "il", "rl"],
  "/social-science-tuition-bangalore": ["jl", "wl", "Nl", "Tl"],
  "/hindi-tuition-bangalore": ["Pl", "Ll", "Hl", "Ol"],
  "/kannada-tuition-bangalore": ["Dl", "Gl", "Vl", "Jl", "Ql", "Ul"],
  "/accounts-tuition-bangalore": ["ac", "nc", "ic", "rc", "lc", "dc"],
  "/economics-tuition-bangalore": ["bc", "yc", "kc", "wc", "vc", "Nc"],
  "/business-studies-tuition-bangalore": ["Ac", "Pc", "Ic", "Lc", "Bc", "Hc"],
};

type RefRoot = { render: (node: unknown) => void; unmount: () => void };
type RefRuntime = {
  React: { createElement: (type: unknown, props?: unknown) => unknown };
  ReactDOM: { createRoot: (el: Element) => RefRoot };
};
let refLabsPromise: Promise<Record<string, unknown>> | null = null;

function loadRefLabs() {
  if (!refLabsPromise) {
    const dynImport = new Function("u", "return import(u)") as (
      url: string
    ) => Promise<Record<string, unknown>>;
    refLabsPromise = dynImport("/assets/__labs.js");
  }
  return refLabsPromise;
}

function setupSubjectLabs(route: string, cleanup: Cleanup[]) {
  const names = SUBJECT_LABS[route];
  if (!names) return;
  const boxes = Array.from(document.querySelectorAll<HTMLElement>("main .sx-lab-box"));
  if (!boxes.length) return;
  let cancelled = false;
  const roots: RefRoot[] = [];
  cleanup.push(() => {
    cancelled = true;
    roots.forEach((root) => {
      try {
        root.unmount();
      } catch {
        // root may already be unmounted by navigation
      }
    });
  });
  loadRefLabs()
    .then((labs) => {
      if (cancelled) return;
      const runtime = (window as unknown as { __BTH_REF?: RefRuntime }).__BTH_REF;
      if (!runtime) return;
      boxes.forEach((box, idx) => {
        const name = names[idx];
        const Component = name ? labs[`__${name}`] : null;
        if (typeof Component !== "function") return;
        const mount = document.createElement("div");
        mount.className = "bth-ref-mount";
        box.replaceWith(mount);
        const root = runtime.ReactDOM.createRoot(mount);
        roots.push(root);
        root.render(runtime.React.createElement(Component));
      });
    })
    .catch(() => {});
}

function mountRefNode(url: string, name: string, target: Element, cleanup: Cleanup[]) {
  let cancelled = false;
  let root: RefRoot | null = null;
  cleanup.push(() => {
    cancelled = true;
    if (root) {
      try {
        root.unmount();
      } catch {
        // root may already be unmounted by navigation
      }
    }
  });
  const dynImport = new Function("u", "return import(u)") as (
    moduleUrl: string
  ) => Promise<Record<string, unknown>>;
  dynImport(url)
    .then((mod) => {
      if (cancelled) return;
      const runtime = (window as unknown as { __BTH_REF?: RefRuntime }).__BTH_REF;
      const Component = mod[name];
      if (!runtime || typeof Component !== "function") return;
      const mount = document.createElement("div");
      mount.className = "bth-ref-mount";
      target.replaceWith(mount);
      root = runtime.ReactDOM.createRoot(mount);
      root.render(runtime.React.createElement(Component));
    })
    .catch(() => {});
}

const BOARD_WIDGETS: Record<string, { url: string; name: string; anchor: string }> = {
  "/icse-tuition-bangalore": {
    url: "/assets/__bth_icse.js",
    name: "__BthIcseSlips",
    anchor: "main section.lib-paper",
  },
  "/karnataka-state-board-tuition-bangalore": {
    url: "/assets/__bth_karnataka.js",
    name: "__BthKsPlatform",
    anchor: "main section.ks-platform",
  },
  "/ib-tuition-bangalore": {
    url: "/assets/__bth_ib.js",
    name: "__BthIbPoints",
    anchor: "main .bp-points",
  },
  "/igcse-tuition-bangalore": {
    url: "/assets/__bth_igcse.js",
    name: "__BthIgcseQuiz",
    anchor: "main .omr-quiz",
  },
  "/nios-tuition-bangalore": {
    url: "/assets/__bth_nios.js",
    name: "__BthNiosPlanner",
    anchor: "main section.cal-planner",
  },
};

function setupBoardWidgets(route: string, cleanup: Cleanup[]) {
  const config = BOARD_WIDGETS[route];
  if (!config) return;
  const anchor = document.querySelector<HTMLElement>(config.anchor);
  if (!anchor) return;
  const target = anchor.tagName === "SECTION" ? anchor : anchor.closest("section");
  if (!target) return;
  let cancelled = false;
  let root: RefRoot | null = null;
  cleanup.push(() => {
    cancelled = true;
    if (root) {
      try {
        root.unmount();
      } catch {
        // root may already be unmounted by navigation
      }
    }
  });
  const dynImport = new Function("u", "return import(u)") as (
    url: string
  ) => Promise<Record<string, unknown>>;
  dynImport(config.url)
    .then((mod) => {
      if (cancelled) return;
      const runtime = (window as unknown as { __BTH_REF?: RefRuntime }).__BTH_REF;
      const Component = mod[config.name];
      if (!runtime || typeof Component !== "function") return;
      const mount = document.createElement("div");
      mount.className = "bth-ref-mount";
      target.replaceWith(mount);
      root = runtime.ReactDOM.createRoot(mount);
      root.render(runtime.React.createElement(Component));
    })
    .catch(() => {});
}

function setupCbse(cleanup: Cleanup[]) {
  const navLinks = Array.from(
    document.querySelectorAll<HTMLAnchorElement>("main .tb-contents a[href^='#']")
  );
  if (navLinks.length && typeof IntersectionObserver === "function") {
    const ids = ["start", ...navLinks.map((a) => a.getAttribute("href")!.slice(1))];
    const setActive = (id: string) => {
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-25% 0px -65% 0px" }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    cleanup.push(() => observer.disconnect());
  }

  const bars = Array.from(document.querySelectorAll<HTMLElement>("main .tb-bar > div"));
  const rows = Array.from(
    document.querySelectorAll<HTMLElement>("main .tb-table.is-paper tbody tr")
  );
  if (!bars.length || !rows.length) return;
  const letters = bars.map((bar) => bar.querySelector("b")?.textContent?.trim() ?? "");
  const activate = (letter: string | null) => {
    bars.forEach((bar, idx) => bar.classList.toggle("is-active", letters[idx] === letter));
    rows.forEach((row, idx) => row.classList.toggle("is-active", letters[idx] === letter));
  };
  bars.forEach((bar, idx) => {
    const enter = () => activate(letters[idx]);
    const leave = () => activate(null);
    bar.addEventListener("mouseenter", enter);
    bar.addEventListener("mouseleave", leave);
    cleanup.push(() => {
      bar.removeEventListener("mouseenter", enter);
      bar.removeEventListener("mouseleave", leave);
    });
  });
  rows.forEach((row, idx) => {
    const enter = () => activate(letters[idx]);
    const leave = () => activate(null);
    row.addEventListener("mouseenter", enter);
    row.addEventListener("mouseleave", leave);
    cleanup.push(() => {
      row.removeEventListener("mouseenter", enter);
      row.removeEventListener("mouseleave", leave);
    });
  });
}

function setupAboutUs(cleanup: Cleanup[]) {
  const map = document.querySelector<HTMLElement>("main .ab-map");
  if (map) mountRefNode("/assets/__bth_about.js", "__BthAboutMap", map, cleanup);

  const stage = document.querySelector<HTMLElement>(".ab-vcard-stage");
  if (!stage) return;
  const card = stage.querySelector<HTMLElement>(".ab-vcard");
  const turn = stage.querySelector<HTMLButtonElement>(".ab-turn");
  let turned = false;
  const sync = () => {
    card?.classList.toggle("is-turned", turned);
    if (turn) {
      turn.setAttribute("aria-pressed", String(turned));
      turn.textContent = turned ? "Turn to the front" : "Turn the card over";
    }
  };
  if (turn) {
    on(
      turn,
      "click",
      () => {
        turned = !turned;
        sync();
      },
      cleanup
    );
  }
  const back = stage.querySelector<HTMLElement>(".ab-vcard-back");
  if (back) {
    on(
      back,
      "focusin",
      () => {
        turned = true;
        sync();
      },
      cleanup
    );
  }
}

function setupAreas(cleanup: Cleanup[]) {
  const stage = document.querySelector<HTMLElement>("main .nc-stage");
  if (stage) mountRefNode("/assets/__bth_areas.js", "__BthAreasStage", stage, cleanup);

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  document
    .querySelectorAll<HTMLButtonElement>(".nc-block button, .nc-others li button")
    .forEach((btn) => {
      on(
        btn,
        "click",
        () => {
          const li = btn.closest("li");
          if (!li) return;
          let slug = "";
          if (li.classList.contains("nc-block")) {
            const href = li
              .querySelector<HTMLAnchorElement>("a[href^='/home-tuition-']")
              ?.getAttribute("href");
            slug = href
              ? (href.split("/").filter(Boolean).pop() ?? "").replace(/^home-tuition-/, "")
              : "";
          } else {
            const name = li.querySelector("b")?.textContent?.trim() ?? "";
            slug = slugify(name);
          }
          if (slug) {
            window.dispatchEvent(
              new CustomEvent("bth-area-show", { detail: { id: `bangalore-${slug}` } })
            );
          }
        },
        cleanup
      );
    });
}

function setupBlogDetail(cleanup: Cleanup[]) {
  const btn = document.querySelector<HTMLButtonElement>("main button.desk-link.cursor-pointer");
  if (!btn) return;
  const original = btn.textContent || "Copy link";
  let timer: number | null = null;
  on(
    btn,
    "click",
    () => {
      const share = document.querySelector<HTMLAnchorElement>(
        'main a[href*="facebook.com/sharer"]'
      );
      let url = window.location.href;
      if (share) {
        try {
          const shared = new URL(share.href).searchParams.get("u");
          if (shared) url = shared;
        } catch {
          // keep the current page URL if the share link cannot be parsed
        }
      }
      navigator.clipboard.writeText(url).then(
        () => {
          btn.textContent = "Link copied";
          if (timer !== null) window.clearTimeout(timer);
          timer = window.setTimeout(() => {
            btn.textContent = original;
            timer = null;
          }, 1500);
        },
        () => undefined
      );
    },
    cleanup
  );
  cleanup.push(() => {
    if (timer !== null) window.clearTimeout(timer);
  });
}

export default function CloneEnhancer({ route }: { route: string }) {
  useEffect(() => {
    const cleanup: Cleanup[] = [];
    setupAccordions(cleanup);
    setupFlipCards(cleanup);
    setupTabs(cleanup);
    setupPricingToggle(cleanup);
    if (route === "/") setupHome(cleanup);
    if (route === "/plans-and-fees") setupPlansFees();
    if (route === "/home-tuition-bangalore") setupHomeTuition();
    if (route === "/online-tuition-bangalore") setupOnlineTuition();
    if (route === "/find-a-tutor") setupFindTutor();
    if (route === "/general-enquiry") setupGeneralEnquiry(cleanup);
    if (route === "/testimonials") setupSlamBook(cleanup);
    if (route === "/become-a-tutor") setupBecomeTutor(cleanup);
    if (route === "/tutor-benefits") setupTutorBenefits(cleanup);
    if (route === "/exam-preparation") setupExamPreparation(cleanup);
    if (route === "/study-tips") setupStudyTips(cleanup);
    if (route === "/blogs") setupBlogs(cleanup);
    if (route === "/parent-faqs") setupParentFaqs(cleanup);
    if (route === "/tutor-faqs") setupTutorFaqs(cleanup);
    if (route === "/why-choose-us") setupWhyChooseUs(cleanup);
    if (route === "/boards") setupBoards(cleanup);
    if (route === "/how-it-works") setupHowItWorks(cleanup);
    if (route === "/contact-details") setupContactDetails(cleanup);
    if (route === "/cbse-tuition-bangalore") setupCbse(cleanup);
    if (route === "/about-us") setupAboutUs(cleanup);
    if (route === "/areas-we-serve") setupAreas(cleanup);
    if (route.startsWith("/blogs/")) setupBlogDetail(cleanup);
    setupBoardWidgets(route, cleanup);
    setupSubjectLabs(route, cleanup);
    return () => cleanup.forEach((fn) => fn());
  }, [route]);

  return null;
}
