// orbit One — B-School Deck generator
// Theme: matches orbit orbit website (teal, Space Grotesk + Inter)

const path = require("path");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const pptxgen = require("pptxgenjs");

const Fa = require("react-icons/fa");
const Hi = require("react-icons/hi");
const Md = require("react-icons/md");

// ── Brand palette (from website theme.js) ───────────────────────────
const C = {
  primary: "00796B",
  primaryDeep: "004D40",
  accent: "26A69A",
  accentLight: "4DB6AC",
  mint: "A7FFEB",
  navy: "0E1C20",
  navySoft: "00332D",
  bg: "F5F7F8",
  surface: "FFFFFF",
  ink: "1A2A30",
  slate: "455A64",
  slateSoft: "ECEFF1",
  muted: "546E7A",
  warning: "F59F00",
  danger: "D64545",
  success: "2E7D57",
};

const FONT_HEAD = "Space Grotesk";
const FONT_BODY = "Inter";

// ── Icon helper: react-icon → base64 PNG ────────────────────────────
async function iconPng(IconComponent, color = "#00796B", size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// Fresh shadow object each call (PptxGenJS mutates options in-place)
const cardShadow = () => ({
  type: "outer",
  blur: 18,
  offset: 4,
  angle: 90,
  color: "0E1C20",
  opacity: 0.08,
});

const softShadow = () => ({
  type: "outer",
  blur: 10,
  offset: 2,
  angle: 90,
  color: "0E1C20",
  opacity: 0.06,
});

// ── Reusable slide chrome ───────────────────────────────────────────
function addBrandMark(slide, opts = {}) {
  const { dark = false, x = 0.45, y = 0.32 } = opts;
  // orbit dot
  slide.addShape("ellipse", {
    x, y, w: 0.28, h: 0.28,
    fill: { color: dark ? C.accentLight : C.primary },
    line: { color: dark ? C.accentLight : C.primary, width: 0 },
  });
  slide.addShape("ellipse", {
    x: x + 0.07, y: y + 0.07, w: 0.14, h: 0.14,
    fill: { color: dark ? C.navy : C.surface },
    line: { color: dark ? C.navy : C.surface, width: 0 },
  });
  slide.addText("orbit One", {
    x: x + 0.36, y: y - 0.02, w: 2.2, h: 0.34,
    fontFace: FONT_HEAD, fontSize: 13, bold: true,
    color: dark ? C.surface : C.navy,
    margin: 0, valign: "middle",
  });
}

function addSlideLabel(slide, text, dark = false) {
  slide.addText(text, {
    x: 0.45, y: 0.78, w: 8, h: 0.3,
    fontFace: FONT_BODY, fontSize: 9.5, bold: true,
    color: dark ? C.accentLight : C.primary,
    charSpacing: 6, margin: 0,
  });
}

function addPageNumber(slide, n, total, dark = false) {
  slide.addText(`${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, {
    x: 12.4, y: 7.05, w: 0.7, h: 0.3,
    fontFace: FONT_BODY, fontSize: 9, color: dark ? C.slateSoft : C.muted,
    align: "right", margin: 0,
  });
  slide.addText("orbit One · B-School Presentation", {
    x: 0.45, y: 7.05, w: 6, h: 0.3,
    fontFace: FONT_BODY, fontSize: 9, color: dark ? C.slateSoft : C.muted,
    margin: 0,
  });
}

function addAccentCorner(slide) {
  // Subtle teal arc in bottom-right corner — tie back to "orbit" identity
  slide.addShape("ellipse", {
    x: 12.2, y: 6.4, w: 1.8, h: 1.8,
    fill: { color: C.primary, transparency: 92 },
    line: { color: C.primary, width: 0 },
  });
  slide.addShape("ellipse", {
    x: 12.65, y: 6.85, w: 0.9, h: 0.9,
    fill: { color: C.accent, transparency: 88 },
    line: { color: C.accent, width: 0 },
  });
}

// ── Build deck ──────────────────────────────────────────────────────
(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333" x 7.5"
  pres.title = "orbit One — B-School Presentation";
  pres.author = "orbit";

  // Pre-render icons we'll reuse
  const icons = {
    folder: await iconPng(Fa.FaFolderOpen, "#" + C.primary),
    bell:   await iconPng(Fa.FaBell,        "#" + C.primary),
    family: await iconPng(Fa.FaUsers,       "#" + C.primary),
    heart:  await iconPng(Fa.FaHeartbeat,   "#" + C.primary),
    doc:    await iconPng(Fa.FaUserMd,      "#" + C.primary),
    home:   await iconPng(Fa.FaHome,        "#" + C.primary),
    chat:   await iconPng(Fa.FaWhatsapp,    "#" + C.primary),
    cal:    await iconPng(Fa.FaCalendarCheck, "#" + C.primary),
    file:   await iconPng(Fa.FaFileMedical, "#" + C.primary),
    star:   await iconPng(Fa.FaStar,        "#" + C.primary),
    chart:  await iconPng(Fa.FaChartLine,   "#" + C.primary),
    bolt:   await iconPng(Fa.FaBolt,        "#" + C.primary),
    shield: await iconPng(Fa.FaShieldAlt,   "#" + C.primary),
    money:  await iconPng(Fa.FaRupeeSign,   "#" + C.primary),
    clock:  await iconPng(Fa.FaClock,       "#" + C.primary),
    check:  await iconPng(Fa.FaCheck,       "#" + C.primary),
    arrow:  await iconPng(Fa.FaArrowRight,  "#" + C.primary),
    target: await iconPng(Md.MdTrackChanges,"#" + C.primary),
    spark:  await iconPng(Hi.HiSparkles,    "#" + C.primary),
    pulse:  await iconPng(Md.MdMonitorHeart,"#" + C.primary),
    bldg:   await iconPng(Fa.FaBuilding,    "#" + C.primary),
  };

  const TOTAL = 7;

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 1 — TITLE
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.navy };

    // Decorative orbit rings (concentric)
    const cx = 11.0, cy = 3.75;
    s.addShape("ellipse", {
      x: cx - 2.6, y: cy - 2.6, w: 5.2, h: 5.2,
      fill: { color: C.navy }, line: { color: C.accentLight, width: 0.75, transparency: 75 },
    });
    s.addShape("ellipse", {
      x: cx - 1.9, y: cy - 1.9, w: 3.8, h: 3.8,
      fill: { color: C.navy }, line: { color: C.accentLight, width: 0.5, transparency: 65 },
    });
    s.addShape("ellipse", {
      x: cx - 1.2, y: cy - 1.2, w: 2.4, h: 2.4,
      fill: { color: C.primary }, line: { color: C.accent, width: 0 },
    });
    s.addShape("ellipse", {
      x: cx - 0.55, y: cy - 0.55, w: 1.1, h: 1.1,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    // Tiny orbiting dot
    s.addShape("ellipse", {
      x: cx + 1.85, y: cy - 0.1, w: 0.18, h: 0.18,
      fill: { color: C.mint }, line: { color: C.mint, width: 0 },
    });

    addBrandMark(s, { dark: true });

    s.addText("B-SCHOOL PRESENTATION  ·  CARE+ INNOVATION", {
      x: 0.6, y: 2.6, w: 8.5, h: 0.35,
      fontFace: FONT_BODY, fontSize: 11, bold: true,
      color: C.accentLight, charSpacing: 8, margin: 0,
    });

    s.addText("orbit One.", {
      x: 0.55, y: 3.0, w: 9, h: 1.5,
      fontFace: FONT_HEAD, fontSize: 88, bold: true,
      color: C.surface, margin: 0,
    });

    s.addText(
      "From the silence between visits to continuous health custody.",
      {
        x: 0.6, y: 4.55, w: 8.5, h: 0.9,
        fontFace: FONT_HEAD, fontSize: 22, color: C.mint,
        margin: 0,
      }
    );

    // Tagline pill
    s.addShape("roundRect", {
      x: 0.6, y: 5.7, w: 4.6, h: 0.55,
      fill: { color: C.surface, transparency: 88 },
      line: { color: C.accentLight, width: 0.75, transparency: 60 },
      rectRadius: 0.27,
    });
    s.addText("A subscription health home for urban families", {
      x: 0.6, y: 5.7, w: 4.6, h: 0.55,
      fontFace: FONT_BODY, fontSize: 12, color: C.surface, bold: true,
      align: "center", valign: "middle", margin: 0,
    });

    s.addText("orbit.in  ·  2026", {
      x: 0.45, y: 7.05, w: 6, h: 0.3,
      fontFace: FONT_BODY, fontSize: 10, color: C.slateSoft, margin: 0,
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 2 — Problem & Customer Insight
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "01  ·  PROBLEM & CUSTOMER INSIGHT");
    addPageNumber(s, 2, TOTAL);

    s.addText("Urban Indians visit clinics when sick.", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.7,
      fontFace: FONT_HEAD, fontSize: 34, bold: true, color: C.ink, margin: 0,
    });
    s.addText("Never when well.", {
      x: 0.45, y: 1.78, w: 12.4, h: 0.7,
      fontFace: FONT_HEAD, fontSize: 34, bold: true, color: C.primary, margin: 0,
    });

    // Insight underline
    s.addShape("rect", {
      x: 0.45, y: 2.55, w: 0.6, h: 0.05,
      fill: { color: C.accent }, line: { color: C.accent, width: 0 },
    });
    s.addText(
      "They didn't leave because they were unhappy — they left because we gave them no reason to return until something went wrong. The real gap isn't inside the clinic. It's the silence between visits.",
      {
        x: 0.45, y: 2.7, w: 7.4, h: 1.2,
        fontFace: FONT_BODY, fontSize: 13, color: C.slate, margin: 0,
      }
    );

    // Left column — Who & What we have
    const leftX = 0.45, leftW = 7.4;
    let y = 4.05;

    // Card 1: who we're talking about
    s.addShape("roundRect", {
      x: leftX, y, w: leftW, h: 1.3,
      fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
      rectRadius: 0.12, shadow: softShadow(),
    });
    s.addText("WHO WE'RE TALKING ABOUT", {
      x: leftX + 0.25, y: y + 0.12, w: leftW - 0.5, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
      charSpacing: 6, margin: 0,
    });
    s.addText(
      [
        { text: "Primary — ", options: { bold: true, color: C.ink } },
        { text: "Existing orbit patients who came once or twice and disappeared. Urban, time-poor, no system for managing the family's health.", options: { color: C.slate, breakLine: true } },
        { text: "Secondary — ", options: { bold: true, color: C.ink } },
        { text: "Chronic patients (diabetes, hypertension, thyroid) splitting care across multiple providers.", options: { color: C.slate } },
      ],
      {
        x: leftX + 0.25, y: y + 0.42, w: leftW - 0.5, h: 0.85,
        fontFace: FONT_BODY, fontSize: 11, margin: 0, valign: "top",
      }
    );

    y += 1.45;
    // Card 2: what orbit already has
    s.addShape("roundRect", {
      x: leftX, y, w: leftW, h: 1.05,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 },
      rectRadius: 0.12, shadow: softShadow(),
    });
    s.addText("WHAT orbit ALREADY HAS ON THEM", {
      x: leftX + 0.25, y: y + 0.12, w: leftW - 0.5, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.mint,
      charSpacing: 6, margin: 0,
    });
    s.addText(
      "Visit history  ·  past diagnostic results  ·  age & gender  ·  locality  ·  phone number.  No new data collection needed to start.",
      {
        x: leftX + 0.25, y: y + 0.42, w: leftW - 0.5, h: 0.6,
        fontFace: FONT_BODY, fontSize: 12, color: C.surface, margin: 0, valign: "top",
      }
    );

    // Right column — three unmet needs
    const rightX = 8.05, rightW = 4.85;
    s.addText("THREE UNMET NEEDS", {
      x: rightX, y: 1.15, w: rightW, h: 0.3,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
      charSpacing: 6, margin: 0,
    });

    const needs = [
      { icon: icons.folder, title: "No single record",   body: "No one place holds their complete health history." },
      { icon: icons.bell,   title: "No proactive nudge", body: "Nobody tells them what to monitor or when." },
      { icon: icons.family, title: "Family-level chaos", body: "Managing health across an entire family is exhausting." },
    ];
    let ny = 1.5;
    for (const n of needs) {
      s.addShape("roundRect", {
        x: rightX, y: ny, w: rightW, h: 1.05,
        fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
        rectRadius: 0.12, shadow: softShadow(),
      });
      // Icon circle
      s.addShape("ellipse", {
        x: rightX + 0.22, y: ny + 0.22, w: 0.6, h: 0.6,
        fill: { color: C.bg }, line: { color: C.accent, width: 0.75 },
      });
      s.addImage({ data: n.icon, x: rightX + 0.36, y: ny + 0.36, w: 0.32, h: 0.32 });
      s.addText(n.title, {
        x: rightX + 0.95, y: ny + 0.18, w: rightW - 1.1, h: 0.32,
        fontFace: FONT_HEAD, fontSize: 14, bold: true, color: C.ink, margin: 0,
      });
      s.addText(n.body, {
        x: rightX + 0.95, y: ny + 0.5, w: rightW - 1.1, h: 0.55,
        fontFace: FONT_BODY, fontSize: 10.5, color: C.slate, margin: 0, valign: "top",
      });
      ny += 1.18;
    }

    // Bottom-spanning callout
    s.addShape("roundRect", {
      x: 0.45, y: 6.55, w: 12.45, h: 0.42,
      fill: { color: C.navy }, line: { color: C.navy, width: 0 }, rectRadius: 0.21,
    });
    s.addText(
      [
        { text: "THE MOMENT WE MUST OWN — ", options: { bold: true, color: C.accentLight, charSpacing: 4 } },
        { text: "the gap between visits.", options: { color: C.surface } },
      ],
      {
        x: 0.45, y: 6.55, w: 12.45, h: 0.42,
        fontFace: FONT_BODY, fontSize: 12, align: "center", valign: "middle", margin: 0,
      }
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 3 — Product Concept (orbit One)
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "02  ·  PRODUCT CONCEPT");
    addPageNumber(s, 3, TOTAL);

    s.addText("A subscription that turns a clinic into your", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, bold: true, color: C.ink, margin: 0,
    });
    s.addText("family's health home.", {
      x: 0.45, y: 1.66, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, bold: true, color: C.primary, margin: 0,
    });
    s.addText(
      "Monthly health membership combining diagnostics, online consultations, home sampling, and a personalized nudge engine — built on orbit's existing clinic network.",
      {
        x: 0.45, y: 2.28, w: 12.4, h: 0.5,
        fontFace: FONT_BODY, fontSize: 12, color: C.slate, margin: 0,
      }
    );

    // ── Two pill chips: convenience & personal
    const pillY = 2.95;
    const pills = [
      { label: "HOW WE DRIVE CONVENIENCE", x: 0.45, w: 6.15, items: [
        { icon: icons.cal,   text: "Free online doctor consultation booking" },
        { icon: icons.home,  text: "Home sample collection for diagnostics" },
        { icon: icons.file,  text: "Digital records — every report in one place" },
        { icon: icons.chat,  text: "WhatsApp + email reminders for checkups" },
      ]},
      { label: "HOW WE MAKE IT PERSONAL", x: 6.75, w: 6.15, items: [
        { icon: icons.target,text: "Diagnostic packages tailored by age and gender" },
        { icon: icons.spark, text: "Nudges based on actual past results — not generic tips" },
        { icon: icons.pulse, text: "Condition-specific monitoring for chronic patients" },
        { icon: icons.shield,text: "Same doctor continuity across visits" },
      ]},
    ];
    for (const col of pills) {
      s.addShape("roundRect", {
        x: col.x, y: pillY, w: col.w, h: 2.1,
        fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
        rectRadius: 0.12, shadow: softShadow(),
      });
      s.addText(col.label, {
        x: col.x + 0.25, y: pillY + 0.15, w: col.w - 0.5, h: 0.28,
        fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
        charSpacing: 6, margin: 0,
      });
      let iy = pillY + 0.5;
      for (const it of col.items) {
        s.addShape("ellipse", {
          x: col.x + 0.25, y: iy, w: 0.32, h: 0.32,
          fill: { color: C.bg }, line: { color: C.accent, width: 0.5 },
        });
        s.addImage({ data: it.icon, x: col.x + 0.32, y: iy + 0.07, w: 0.18, h: 0.18 });
        s.addText(it.text, {
          x: col.x + 0.7, y: iy - 0.02, w: col.w - 0.85, h: 0.36,
          fontFace: FONT_BODY, fontSize: 11, color: C.ink, margin: 0, valign: "middle",
        });
        iy += 0.38;
      }
    }

    // ── Subscription tier table
    const tableY = 5.2;
    const tableData = [
      [
        { text: "PLAN",        options: { bold: true, color: C.surface, fill: { color: C.primaryDeep }, align: "left" } },
        { text: "WHO IT'S FOR",options: { bold: true, color: C.surface, fill: { color: C.primaryDeep } } },
        { text: "MONTHLY",     options: { bold: true, color: C.surface, fill: { color: C.primaryDeep }, align: "center" } },
        { text: "3-MONTH",     options: { bold: true, color: C.surface, fill: { color: C.primaryDeep }, align: "center" } },
        { text: "6-MONTH",     options: { bold: true, color: C.surface, fill: { color: C.primaryDeep }, align: "center" } },
        { text: "12-MONTH",    options: { bold: true, color: C.surface, fill: { color: C.primaryDeep }, align: "center" } },
      ],
      [
        { text: "Individual", options: { bold: true, color: C.ink } },
        { text: "Single adult", options: { color: C.slate } },
        { text: "₹299", options: { color: C.ink, align: "center" } },
        { text: "₹850", options: { color: C.ink, align: "center" } },
        { text: "₹1,599", options: { color: C.ink, align: "center" } },
        { text: "₹2,990", options: { color: C.primary, bold: true, align: "center" } },
      ],
      [
        { text: "Family", options: { bold: true, color: C.ink, fill: { color: C.bg } } },
        { text: "2 adults + 2 children", options: { color: C.slate, fill: { color: C.bg } } },
        { text: "₹699", options: { color: C.ink, align: "center", fill: { color: C.bg } } },
        { text: "₹1,999", options: { color: C.ink, align: "center", fill: { color: C.bg } } },
        { text: "₹3,799", options: { color: C.ink, align: "center", fill: { color: C.bg } } },
        { text: "₹6,990", options: { color: C.primary, bold: true, align: "center", fill: { color: C.bg } } },
      ],
      [
        { text: "Family+", options: { bold: true, color: C.surface, fill: { color: C.primary } } },
        { text: "Above + 1 elderly parent", options: { color: C.mint, fill: { color: C.primary } } },
        { text: "₹1,199", options: { color: C.surface, align: "center", fill: { color: C.primary } } },
        { text: "₹3,399", options: { color: C.surface, align: "center", fill: { color: C.primary } } },
        { text: "₹6,499", options: { color: C.surface, align: "center", fill: { color: C.primary } } },
        { text: "₹11,990", options: { color: C.mint, bold: true, align: "center", fill: { color: C.primary } } },
      ],
    ];
    s.addTable(tableData, {
      x: 0.45, y: tableY, w: 12.45,
      colW: [1.5, 3.2, 1.55, 1.55, 1.55, 3.1],
      rowH: 0.36,
      fontFace: FONT_BODY, fontSize: 10.5,
      border: { type: "solid", pt: 0.5, color: "FFFFFF" },
      valign: "middle",
    });

    s.addText(
      "Age-based diagnostic logic   ·   18-30: CBC + sugar + BMI + eye   ·   31-45: + lipid + TSH + BP   ·   46-60: + HbA1c + ECG + KFT/LFT   ·   60+: + bone density + cardiac panel + B12/D",
      {
        x: 0.45, y: 6.85, w: 12.45, h: 0.3,
        fontFace: FONT_BODY, fontSize: 9, italic: true, color: C.muted, margin: 0,
      }
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 4 — User Journey
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "03  ·  USER JOURNEY");
    addPageNumber(s, 4, TOTAL);

    s.addText("From dormant patient to engaged member", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, bold: true, color: C.ink, margin: 0,
    });
    s.addText("in 5 steps.", {
      x: 0.45, y: 1.66, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, bold: true, color: C.primary, margin: 0,
    });
    s.addText(
      "Meet Ravi, 38 — visited orbit once 14 months ago for a fever. This is how we re-engage him and his family.",
      {
        x: 0.45, y: 2.28, w: 12.4, h: 0.4,
        fontFace: FONT_BODY, fontSize: 12, color: C.slate, italic: true, margin: 0,
      }
    );

    // Horizontal connector line behind cards
    s.addShape("rect", {
      x: 0.85, y: 3.45, w: 11.65, h: 0.04,
      fill: { color: C.accent, transparency: 60 }, line: { color: C.accent, width: 0 },
    });

    const stages = [
      {
        n: "1", title: "Reactivation",
        body: "Personalized WhatsApp from orbit — generated from his actual record: 'Your blood sugar was borderline last visit. Pre-diabetes is reversible if caught early.'",
      },
      {
        n: "2", title: "Frictionless booking",
        body: "Clicks the link. His past records load on the website. Books with the same doctor in under 90 seconds.",
      },
      {
        n: "3", title: "Clinic visit",
        body: "No paperwork — profile pre-loaded. Doctor reviews history, runs tests, flags that his father should also come in. Plain-English summary in 24 hours.",
      },
      {
        n: "4", title: "Subscription",
        body: "Site surfaces: 'Family of 4. orbit One Family+ covers everyone — ₹1,199/month.' No discount. Just clear value.",
      },
      {
        n: "5", title: "Renewal",
        body: "Quarterly nudges per member. App detects his father's missed HbA1c — reminder sent. Doctor catches early glucose elevation. Ravi renews and refers a colleague.",
      },
    ];

    const cardW = 2.39, gap = 0.1;
    const startX = 0.45;
    let cx = startX;
    for (const st of stages) {
      // Number medallion above card
      s.addShape("ellipse", {
        x: cx + cardW / 2 - 0.3, y: 3.15, w: 0.6, h: 0.6,
        fill: { color: C.primary }, line: { color: C.bg, width: 3 },
      });
      s.addText(st.n, {
        x: cx + cardW / 2 - 0.3, y: 3.15, w: 0.6, h: 0.6,
        fontFace: FONT_HEAD, fontSize: 18, bold: true, color: C.surface,
        align: "center", valign: "middle", margin: 0,
      });

      // Card
      s.addShape("roundRect", {
        x: cx, y: 3.95, w: cardW, h: 2.65,
        fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
        rectRadius: 0.12, shadow: cardShadow(),
      });
      s.addText(st.title.toUpperCase(), {
        x: cx + 0.2, y: 4.1, w: cardW - 0.4, h: 0.3,
        fontFace: FONT_HEAD, fontSize: 13, bold: true, color: C.primary, margin: 0,
      });
      // small accent line
      s.addShape("rect", {
        x: cx + 0.2, y: 4.42, w: 0.4, h: 0.04,
        fill: { color: C.accent }, line: { color: C.accent, width: 0 },
      });
      s.addText(st.body, {
        x: cx + 0.2, y: 4.55, w: cardW - 0.4, h: 1.95,
        fontFace: FONT_BODY, fontSize: 10, color: C.slate, margin: 0, valign: "top",
      });

      cx += cardW + gap;
    }

    // Bottom outcome strip
    s.addShape("roundRect", {
      x: 0.45, y: 6.8, w: 12.45, h: 0.4,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 }, rectRadius: 0.2,
    });
    s.addText(
      [
        { text: "OUTCOME — ", options: { bold: true, color: C.mint, charSpacing: 4 } },
        { text: "1 dormant patient becomes a Family+ subscriber, brings in 4 family members, and refers 1 more. ", options: { color: C.surface } },
        { text: "5x lifetime value.", options: { bold: true, color: C.surface } },
      ],
      {
        x: 0.45, y: 6.8, w: 12.45, h: 0.4,
        fontFace: FONT_BODY, fontSize: 11.5, align: "center", valign: "middle", margin: 0,
      }
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 5 — Value Prop & Differentiation
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "04  ·  VALUE PROPOSITION");
    addPageNumber(s, 5, TOTAL);

    s.addText("Apollo is where you go when you're seriously ill.", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 26, color: C.slate, margin: 0,
    });
    s.addText("orbit is where your family's health lives.", {
      x: 0.45, y: 1.7, w: 12.4, h: 0.6,
      fontFace: FONT_HEAD, fontSize: 32, bold: true, color: C.ink, margin: 0,
    });

    // Promise card — center hero
    const promY = 2.65;
    s.addShape("roundRect", {
      x: 0.45, y: promY, w: 12.45, h: 0.85,
      fill: { color: C.navy }, line: { color: C.navy, width: 0 }, rectRadius: 0.18,
    });
    s.addText("OUR PROMISE", {
      x: 0.7, y: promY + 0.13, w: 4, h: 0.25,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.accentLight,
      charSpacing: 6, margin: 0,
    });
    s.addText("“We remember your health so you don't have to.”", {
      x: 0.7, y: promY + 0.36, w: 12, h: 0.45,
      fontFace: FONT_HEAD, fontSize: 22, italic: true, color: C.surface, margin: 0,
    });

    // Three value dimensions
    const cardY = 3.85;
    const cardW = 4.05, cardH = 2.1, gap = 0.15;
    const dims = [
      {
        icon: icons.cal, tag: "FUNCTIONAL",
        head: "Zero coordination burden",
        body: "One place, all records, all family members, proactive reminders — no juggling between providers.",
      },
      {
        icon: icons.heart, tag: "EMOTIONAL",
        head: "Peace of mind, not panic",
        body: "Someone is watching over the family's health between visits — not just during them.",
      },
      {
        icon: icons.money, tag: "FINANCIAL",
        head: "Less than two specialist visits",
        body: "orbit One costs less per year than two unplanned specialist visits — and prevents many of them.",
      },
    ];
    let cx = 0.45;
    for (const d of dims) {
      s.addShape("roundRect", {
        x: cx, y: cardY, w: cardW, h: cardH,
        fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
        rectRadius: 0.12, shadow: cardShadow(),
      });
      s.addShape("ellipse", {
        x: cx + 0.3, y: cardY + 0.3, w: 0.65, h: 0.65,
        fill: { color: C.primary }, line: { color: C.primary, width: 0 },
      });
      s.addImage({ data: d.icon, x: cx + 0.42, y: cardY + 0.42, w: 0.41, h: 0.41 });
      s.addText(d.tag, {
        x: cx + 1.1, y: cardY + 0.32, w: cardW - 1.2, h: 0.28,
        fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
        charSpacing: 6, margin: 0,
      });
      s.addText(d.head, {
        x: cx + 1.1, y: cardY + 0.6, w: cardW - 1.2, h: 0.4,
        fontFace: FONT_HEAD, fontSize: 16, bold: true, color: C.ink, margin: 0,
      });
      s.addText(d.body, {
        x: cx + 0.3, y: cardY + 1.15, w: cardW - 0.6, h: 0.85,
        fontFace: FONT_BODY, fontSize: 11, color: C.slate, margin: 0, valign: "top",
      });
      cx += cardW + gap;
    }

    // Bottom moat callout
    const moatY = 6.2;
    s.addShape("roundRect", {
      x: 0.45, y: moatY, w: 12.45, h: 0.95,
      fill: { color: C.surface }, line: { color: C.primary, width: 1 }, rectRadius: 0.14,
    });
    // Left accent bar
    s.addShape("rect", {
      x: 0.45, y: moatY, w: 0.12, h: 0.95,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 },
    });
    s.addText("WHY orbit WINS WHERE APOLLO CAN'T", {
      x: 0.85, y: moatY + 0.13, w: 11.5, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9.5, bold: true, color: C.primary,
      charSpacing: 6, margin: 0,
    });
    s.addText(
      "Apollo is national. orbit is neighborhood-first. National chains can't consistently offer same-doctor continuity, family-level proactive care, or hyperlocal trust at scale. Continuity is our moat.",
      {
        x: 0.85, y: moatY + 0.4, w: 11.5, h: 0.5,
        fontFace: FONT_BODY, fontSize: 12, color: C.ink, margin: 0,
      }
    );
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 6 — Business Model & Financials
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "05  ·  BUSINESS MODEL & UNIT ECONOMICS");
    addPageNumber(s, 6, TOTAL);

    s.addText("Episodic revenue becomes", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, color: C.slate, margin: 0,
    });
    s.addText("predictable, recurring income.", {
      x: 0.45, y: 1.65, w: 12.4, h: 0.6,
      fontFace: FONT_HEAD, fontSize: 32, bold: true, color: C.primary, margin: 0,
    });

    // Five revenue stream chips
    const streams = ["Subscriptions", "Incremental diagnostics", "Pharmacy", "Corporate wellness", "Referrals"];
    let chipX = 0.45;
    const chipY = 2.55;
    for (let i = 0; i < streams.length; i++) {
      const w = 2.4;
      s.addShape("roundRect", {
        x: chipX, y: chipY, w, h: 0.45,
        fill: { color: i === 0 ? C.primary : C.surface },
        line: { color: i === 0 ? C.primary : C.accent, width: 0.75 },
        rectRadius: 0.22,
      });
      s.addText(streams[i], {
        x: chipX, y: chipY, w, h: 0.45,
        fontFace: FONT_BODY, fontSize: 11,
        bold: i === 0,
        color: i === 0 ? C.surface : C.ink,
        align: "center", valign: "middle", margin: 0,
      });
      chipX += w + 0.12;
    }

    // Left — gross margin chart
    const chartX = 0.45, chartY = 3.3, chartW = 7.0, chartH = 3.05;
    s.addShape("roundRect", {
      x: chartX, y: chartY, w: chartW, h: chartH,
      fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
      rectRadius: 0.12, shadow: cardShadow(),
    });
    s.addText("GROSS MARGIN BY PLAN — 12-MONTH SUBSCRIPTION", {
      x: chartX + 0.25, y: chartY + 0.18, w: chartW - 0.5, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
      charSpacing: 6, margin: 0,
    });
    s.addChart(pres.charts.BAR, [
      {
        name: "Margin %",
        labels: ["Individual", "Family", "Family+"],
        values: [35, 26, 30],
      },
    ], {
      x: chartX + 0.2, y: chartY + 0.55, w: chartW - 0.4, h: chartH - 0.7,
      barDir: "col",
      chartColors: [C.primary],
      chartArea: { fill: { color: "FFFFFF" } },
      catAxisLabelColor: C.muted,
      catAxisLabelFontSize: 10,
      catAxisLabelFontFace: FONT_BODY,
      valAxisLabelColor: C.muted,
      valAxisLabelFontSize: 9,
      valAxisLabelFontFace: FONT_BODY,
      valAxisMaxVal: 50,
      valAxisMinVal: 0,
      valGridLine: { color: C.slateSoft, size: 0.5 },
      catGridLine: { style: "none" },
      showValue: true,
      dataLabelPosition: "outEnd",
      dataLabelColor: C.ink,
      dataLabelFontFace: FONT_BODY,
      dataLabelFontSize: 11,
      dataLabelFormatCode: "0\"%\"",
      showLegend: false,
      barGapWidthPct: 80,
    });

    // Right — cost vs price compact table
    const tX = 7.6, tY = 3.3, tW = 5.3;
    s.addShape("roundRect", {
      x: tX, y: tY, w: tW, h: 3.05,
      fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
      rectRadius: 0.12, shadow: cardShadow(),
    });
    s.addText("COST vs PRICE  ·  12-MONTH PLANS", {
      x: tX + 0.25, y: tY + 0.18, w: tW - 0.5, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.primary,
      charSpacing: 6, margin: 0,
    });
    s.addTable(
      [
        [
          { text: "PLAN",   options: { bold: true, color: C.muted, fontSize: 9 } },
          { text: "COST",   options: { bold: true, color: C.muted, fontSize: 9, align: "right" } },
          { text: "PRICE",  options: { bold: true, color: C.muted, fontSize: 9, align: "right" } },
          { text: "MARGIN",options: { bold: true, color: C.muted, fontSize: 9, align: "right" } },
        ],
        [
          { text: "Individual", options: { color: C.ink, bold: true } },
          { text: "₹1,800-2,200", options: { color: C.slate, align: "right" } },
          { text: "₹2,990", options: { color: C.ink, align: "right" } },
          { text: "30-40%", options: { color: C.success, bold: true, align: "right" } },
        ],
        [
          { text: "Family", options: { color: C.ink, bold: true, fill: { color: C.bg } } },
          { text: "₹5,000-6,000", options: { color: C.slate, align: "right", fill: { color: C.bg } } },
          { text: "₹6,990", options: { color: C.ink, align: "right", fill: { color: C.bg } } },
          { text: "20-28%", options: { color: C.success, bold: true, align: "right", fill: { color: C.bg } } },
        ],
        [
          { text: "Family+", options: { color: C.ink, bold: true } },
          { text: "₹8,000-9,500", options: { color: C.slate, align: "right" } },
          { text: "₹11,990", options: { color: C.ink, align: "right" } },
          { text: "25-33%", options: { color: C.success, bold: true, align: "right" } },
        ],
      ],
      {
        x: tX + 0.25, y: tY + 0.55, w: tW - 0.5,
        colW: [1.4, 1.55, 1.05, 0.85],
        rowH: 0.36,
        fontFace: FONT_BODY, fontSize: 10.5,
        border: { type: "solid", pt: 0.5, color: "FFFFFF" },
        valign: "middle",
      }
    );

    // Cost notes
    s.addText(
      "Costs assume: GP visit ₹300-500  ·  basic panel ₹800-1,200  ·  home collection ₹100-150  ·  CRM ₹10-20/member/mo",
      {
        x: tX + 0.25, y: tY + 2.55, w: tW - 0.5, h: 0.4,
        fontFace: FONT_BODY, fontSize: 8.5, italic: true, color: C.muted, margin: 0,
      }
    );

    // Bottom — unit economics callouts (3 stat blocks)
    const statY = 6.55, statH = 0.6;
    const stats = [
      { big: "₹35L", label: "ARR per clinic  ·  500 Family subscribers" },
      { big: "₹3.5Cr", label: "Subscription ARR  ·  10-clinic network" },
      { big: "₹4.5-5.5Cr", label: "Total Y1 revenue inc. incremental diagnostics" },
    ];
    let sx = 0.45;
    const sw = (12.45 - 0.3) / 3;
    for (const stat of stats) {
      s.addShape("roundRect", {
        x: sx, y: statY, w: sw, h: statH,
        fill: { color: C.navy }, line: { color: C.navy, width: 0 }, rectRadius: 0.12,
      });
      s.addText(stat.big, {
        x: sx + 0.2, y: statY + 0.04, w: 2.5, h: 0.5,
        fontFace: FONT_HEAD, fontSize: 22, bold: true, color: C.mint,
        margin: 0, valign: "middle",
      });
      s.addText(stat.label, {
        x: sx + 2.7, y: statY + 0.08, w: sw - 2.85, h: 0.45,
        fontFace: FONT_BODY, fontSize: 9.5, color: C.surface,
        margin: 0, valign: "middle",
      });
      sx += sw + 0.15;
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  // SLIDE 7 — GTM, Operations & Metrics
  // ═══════════════════════════════════════════════════════════════════
  {
    const s = pres.addSlide();
    s.background = { color: C.bg };
    addBrandMark(s);
    addSlideLabel(s, "06  ·  GO-TO-MARKET & METRICS");
    addPageNumber(s, 7, TOTAL);

    s.addText("Start with who you", {
      x: 0.45, y: 1.15, w: 12.4, h: 0.55,
      fontFace: FONT_HEAD, fontSize: 28, color: C.slate, margin: 0,
    });
    s.addText("already know.", {
      x: 0.45, y: 1.65, w: 12.4, h: 0.6,
      fontFace: FONT_HEAD, fontSize: 32, bold: true, color: C.primary, margin: 0,
    });
    s.addText(
      "No new infrastructure required — built on orbit's existing clinic network. MVP build: 3-4 months (website + WhatsApp Business + unified patient ID).",
      {
        x: 0.45, y: 2.3, w: 12.4, h: 0.4,
        fontFace: FONT_BODY, fontSize: 11.5, color: C.slate, margin: 0,
      }
    );

    // GTM phases — 4 horizontal cards
    const phases = [
      { tag: "MONTH 1-2", title: "Reactivate dormant base", body: "Personalized WhatsApp segmented by last visit, age, and condition. Clinical hook from actual data — booking link CTA." },
      { tag: "MONTH 2-4", title: "Hyperlocal health camps", body: "Free BP / sugar / BMI checks within 3km of each clinic. Camp data feeds the subscription funnel." },
      { tag: "MONTH 3+", title: "Doctor-forward content", body: "Real orbit doctors on Instagram + WhatsApp. Geo-targeted Google ads on 'doctor near me' in catchments." },
      { tag: "MONTH 4-6", title: "Corporate wellness", body: "Approach mid-size employers in catchments. One deal = 50-200 enrolled families against HR wellness budgets." },
    ];
    const phaseY = 2.85;
    const phaseW = 3.05, phaseH = 2.2, phaseGap = 0.12;
    let px = 0.45;
    for (let i = 0; i < phases.length; i++) {
      const p = phases[i];
      s.addShape("roundRect", {
        x: px, y: phaseY, w: phaseW, h: phaseH,
        fill: { color: C.surface }, line: { color: C.slateSoft, width: 0.75 },
        rectRadius: 0.12, shadow: cardShadow(),
      });
      // Phase chip
      s.addShape("roundRect", {
        x: px + 0.2, y: phaseY + 0.2, w: 1.2, h: 0.32,
        fill: { color: C.primary }, line: { color: C.primary, width: 0 }, rectRadius: 0.16,
      });
      s.addText(`PHASE ${i + 1}`, {
        x: px + 0.2, y: phaseY + 0.2, w: 1.2, h: 0.32,
        fontFace: FONT_BODY, fontSize: 8, bold: true, color: C.surface,
        align: "center", valign: "middle", margin: 0, charSpacing: 4,
      });
      s.addText(p.tag, {
        x: px + 1.5, y: phaseY + 0.2, w: phaseW - 1.65, h: 0.32,
        fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.muted,
        valign: "middle", margin: 0, charSpacing: 4,
      });
      s.addText(p.title, {
        x: px + 0.2, y: phaseY + 0.65, w: phaseW - 0.4, h: 0.42,
        fontFace: FONT_HEAD, fontSize: 14, bold: true, color: C.ink, margin: 0,
      });
      s.addText(p.body, {
        x: px + 0.2, y: phaseY + 1.1, w: phaseW - 0.4, h: 1.05,
        fontFace: FONT_BODY, fontSize: 10, color: C.slate, margin: 0, valign: "top",
      });
      // Connector arrow except after last
      if (i < phases.length - 1) {
        s.addShape("rightTriangle", {
          x: px + phaseW + 0.005, y: phaseY + phaseH / 2 - 0.07, w: 0.11, h: 0.14,
          fill: { color: C.accent }, line: { color: C.accent, width: 0 }, rotate: 90,
        });
      }
      px += phaseW + phaseGap;
    }

    // Success metrics row
    const mY = 5.25;
    s.addShape("roundRect", {
      x: 0.45, y: mY, w: 12.45, h: 1.55,
      fill: { color: C.navy }, line: { color: C.navy, width: 0 }, rectRadius: 0.14,
    });
    s.addText("YEAR 1 SUCCESS METRICS", {
      x: 0.7, y: mY + 0.18, w: 6, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.accentLight,
      charSpacing: 6, margin: 0,
    });
    s.addText("North star: Subscription ARR", {
      x: 8.4, y: mY + 0.18, w: 4.4, h: 0.28,
      fontFace: FONT_BODY, fontSize: 9, bold: true, color: C.mint,
      charSpacing: 4, margin: 0, align: "right",
    });

    // Metrics grid: 4 columns
    const metrics = [
      { big: "20%", label: "dormant patient\nreactivation rate" },
      { big: "3+",  label: "avg visits per\nsubscriber / year" },
      { big: "65-70%", label: "subscription renewal\nat 12 months" },
      { big: "80%+", label: "annual checkup\ncompletion rate" },
    ];
    const mW = (12.45 - 0.5) / 4;
    let mx = 0.7;
    for (const m of metrics) {
      s.addText(m.big, {
        x: mx, y: mY + 0.55, w: mW - 0.2, h: 0.55,
        fontFace: FONT_HEAD, fontSize: 28, bold: true, color: C.surface, margin: 0,
      });
      s.addText(m.label, {
        x: mx, y: mY + 1.1, w: mW - 0.2, h: 0.4,
        fontFace: FONT_BODY, fontSize: 9.5, color: C.accentLight, margin: 0,
      });
      mx += mW;
    }

    // Closing line
    s.addShape("roundRect", {
      x: 0.45, y: 6.95, w: 12.45, h: 0.28,
      fill: { color: C.primary }, line: { color: C.primary, width: 0 }, rectRadius: 0.14,
    });
    s.addText(
      "The flywheel  ·  subscription → return visits → diagnostic revenue → richer data → better nudges → higher renewal → word of mouth → new subscribers",
      {
        x: 0.45, y: 6.95, w: 12.45, h: 0.28,
        fontFace: FONT_BODY, fontSize: 9.5, color: C.surface,
        align: "center", valign: "middle", margin: 0,
      }
    );
  }

  const out = path.resolve(
    "/Users/atharva/GLIM/Ideathon/website/orbit_One_BSchool_Deck.pptx"
  );
  await pres.writeFile({ fileName: out });
  console.log("WROTE:", out);
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
