export interface ManualEntry {
  title: string;
  url: string;
  modelScope: string;
  isSupplementaryNote: boolean;
  language: string;
  sourceUrl: string;
}

const COOKBOOK_INDEX = "https://www.hawkinscookers.com/cookbook.aspx";

function pdfUrl(path: string): string {
  if (path.startsWith("http")) return path;
  // Encode spaces safely without double-encoding already encoded %20
  const clean = path.replace(/^\/+/, "");
  const encoded = clean
    .split("/")
    .map((seg) => encodeURIComponent(decodeURIComponent(seg)))
    .join("/");
  return `https://www.hawkinscookers.com/${encoded}`;
}

/**
 * Maps a Hawkins product to verified official manuals and required supplementary notes
 * directly from https://www.hawkinscookers.com/cookbook.aspx.
 */
export function resolveManualsForProduct(params: {
  categorySlug: string;
  modelCode: string;
  sourceName: string;
  subcategorySlug?: string | null;
}): ManualEntry[] {
  const name = params.sourceName.toLowerCase();
  const code = params.modelCode.toUpperCase();
  const results: ManualEntry[] = [];

  const add = (
    title: string,
    relPath: string,
    modelScope: string,
    isSupplementaryNote = false
  ) => {
    const url = pdfUrl(relPath);
    if (!results.some((r) => r.url === url)) {
      results.push({
        title,
        url,
        modelScope,
        isSupplementaryNote,
        language: "English",
        sourceUrl: COOKBOOK_INDEX,
      });
    }
  };

  // Pressure Cookers
  if (params.categorySlug === "pressure-cookers") {
    if (code.startsWith("MM") || code.startsWith("IMM") || name.includes("miss mary")) {
      add(
        "Miss Mary Pressure Cooker Cookbook & Instruction Manual",
        "Cookbooks/MissMary_Cookbook.pdf",
        "Miss Mary Pressure Cookers"
      );
      return results;
    }

    if (
      code.startsWith("FP") ||
      code.startsWith("IFP") ||
      code.startsWith("FSS") ||
      name.includes("futura")
    ) {
      add(
        "Futura & Futura Stainless Steel Pressure Cooker Cookbook",
        "Cookbooks/FuturaPC_Eng.pdf",
        "Futura & Futura Stainless Steel Pressure Cookers"
      );
      return results;
    }

    if (
      code.startsWith("IH") ||
      code.startsWith("HSI") ||
      code.startsWith("CXT") ||
      name.includes("hevibase") ||
      name.includes("black xt")
    ) {
      add(
        "Hawkins Hevibase & Contura Black XT Instruction Manual (IM 132)",
        "Cookbooks/Hawkins Hevibase and Contura Black XT - IM 132.pdf",
        "Hawkins Hevibase & Contura Black XT"
      );
      return results;
    }

    if (code.startsWith("QSP") || name.includes("quik")) {
      add(
        "Hawkins Stainless Steel Pressure Cooker Supplementary Note",
        "Cookbooks/Hawkins Stainless Steel.pdf",
        "Stainless Steel Pressure Cookers"
      );
      return results;
    }

    // Core Classic / Contura / Instaa / Ceramic / SS / Bigboy use AllIndianCookbook + specific supplementary note!
    add(
      "New Hawkins Pressure Cooker Cookbook (Classic, Contura, Contura Black & Ceramic Contura)",
      "Cookbooks/AllIndianCookbook.pdf",
      "Hawkins Classic, Contura & Related Pressure Cookers"
    );

    if (code.startsWith("IIH") || name.includes("instaa")) {
      add(
        "Hawkins Instaa — Additional Instructions Note",
        "Cookbooks/Hawkins Instaa.pdf",
        "Hawkins Instaa Pressure Cookers",
        true
      );
    } else if (code.startsWith("ICL") || (name.includes("classic") && name.includes("induction"))) {
      add(
        "Hawkins Classic (Induction Compatible) — Additional Instructions Note",
        "Cookbooks/Hawkins IC Classic.pdf",
        "Induction Compatible Classic Pressure Cookers",
        true
      );
    } else if (code.startsWith("ICC") || name.includes("ceramic nonstick")) {
      add(
        "Hawkins Ceramic Nonstick Pressure Cooker — Additional Instructions Note",
        "Cookbooks/Hawkins Ceramic Nonstick.pdf",
        "Hawkins Ceramic Nonstick Pressure Cookers",
        true
      );
    } else if (
      code.startsWith("HSS") ||
      code.startsWith("SSC") ||
      code.startsWith("HSST") ||
      code.startsWith("SST")
    ) {
      add(
        "Hawkins Stainless Steel Pressure Cooker — Additional Instructions Note",
        "Cookbooks/Hawkins Stainless Steel.pdf",
        "Hawkins Stainless Steel & Tri-Ply Pressure Cookers",
        true
      );
    } else if (code.startsWith("BB") || name.includes("bigboy")) {
      add(
        "Hawkins Bigboy Pressure Cooker — Additional Instructions Note",
        "Cookbooks/Hawkins Bigboy.pdf",
        "Hawkins Bigboy 14L, 18L & 22L",
        true
      );
    }

    return results;
  }

  // Kitchen Electricals & Gas Stoves
  if (params.categorySlug === "kitchen-electricals" || params.categorySlug === "gas-stoves") {
    if (code === "FKTA1") {
      add(
        "Futura Electronic Kettle Instruction Manual (IM 163)",
        "Cookbooks/IM 163 - Futura ELECTRONIC KETTLE.pdf",
        "FKTA1 Electronic Kettle"
      );
    } else if (code === "FKTB1" || code === "FET15") {
      add(
        "Futura Electric Glass Kettle & Fettle Combined Instruction Manual",
        "Cookbooks/Futura Electric Glass Kettle and Fettle Combined IM_Web upload.pdf",
        "FKTB1 & FET15"
      );
    } else if (code === "FIC1A1") {
      add(
        "Futura Single Hob Induction Cooktop Instruction Manual",
        "Cookbooks/Futura Single Hob Induction IM_Final.pdf",
        "FIC1A1 Single Hob Induction Cooktop"
      );
    } else if (code === "FIC2A1") {
      add(
        "Futura Dual Hob Induction Cooktop Instruction Manual",
        "Cookbooks/Futura Dual Hob Induction IM_Final.pdf",
        "FIC2A1 Dual Hob Induction Cooktop"
      );
    } else if (code === "FSP1W") {
      add(
        "Futura Smartpot with Smart App Instruction Manual",
        "Cookbooks/Futura Smartpot with Smart App.pdf",
        "FSP1W Smartpot"
      );
    } else if (code === "GSFS2") {
      add(
        "Hawkins Fuel Saver Gas Stove Instruction Manual",
        "Cookbooks/Hawkins Fuel Saver Gas Stove IM.pdf",
        "GSFS2 2-Burner Gas Stove"
      );
    } else if (code === "HIR1") {
      add(
        "Hawkins Infrared Cooktop Instruction Manual",
        "Cookbooks/Infrared.pdf",
        "HIR1 Infrared Cooktop"
      );
    }
    return results;
  }

  // Accessories (Idli Stands)
  if (params.categorySlug === "accessories-parts" && (name.includes("idli") || code.includes("ID"))) {
    add(
      "Hawkins Idli Stand Instruction Manual (IM 153)",
      "Cookbooks/IM 153 - HAWKINS IDLI STAND.pdf",
      "Hawkins Idli Stands"
    );
    return results;
  }

  // Cookware
  if (params.categorySlug === "cookware") {
    // Aqua / Cerenity / Quik / Qué Cerá Cerá cookware combined
    if (
      name.includes("aqua") ||
      name.includes("cerenity") ||
      name.includes("quik") ||
      name.includes("qué cerá") ||
      name.includes("que cera") ||
      code.startsWith("UBC") ||
      code.startsWith("ICF") ||
      code.startsWith("ICQK") ||
      (code.startsWith("IC") && (name.includes("olive") || name.includes("tomato") || name.includes("mustard") || name.includes("aqua")))
    ) {
      add(
        "Hawkins Quik, Aqua, Que Cera Cera & Cerenity Cookware Combined Manual",
        "Cookbooks/Hawkins Aqua+Que Cera Cera+Cerenity Cookware Combined IM.pdf",
        "Quik, Aqua, Que Cera Cera & Cerenity Cookware"
      );
    }

    // Cast Iron & Ironman
    if (name.includes("ironman") || code.startsWith("NCI")) {
      add(
        "Futura Cast Iron & Ironman Cookware Manual",
        "Cookbooks/Ironman IM.pdf",
        "Futura Cast Iron & Ironman"
      );
    } else if (name.includes("cast iron") || code.startsWith("CI") || code.startsWith("HCI")) {
      add(
        "Hawkins Cast Iron Cookware Combined Instruction Manual",
        "Cookbooks/Hawkins Cast Iron Cookware Combined IM_Web Upload.pdf",
        "Hawkins & Futura Cast Iron Cookware"
      );
    }

    // Die-Cast
    if (name.includes("die cast") || name.includes("die-cast") || code.startsWith("DC")) {
      if (name.includes("frying pan")) {
        add("Hawkins Die-Cast Frying Pan Manual (IM 151)", "Cookbooks/IM 151 - Hawkins Die-Cast Frying Pan.pdf", "Die-Cast Frying Pans");
      } else if (name.includes("kadhai") || name.includes("deep")) {
        add("Hawkins Die-Cast Shallow Kadhai Manual (IM 172)", "Cookbooks/IM 172 - Hawkins Die-Cast Shallow Kadhai.pdf", "Die-Cast Kadhai");
      } else if (name.includes("dutch oven") || name.includes("casserole")) {
        if (name.includes("mini casserole") || code.includes("75")) {
          add("Hawkins Die-Cast Mini Casserole Manual (IM 82)", "Cookbooks/IM 82 - Hawkins Mini Casserole.pdf", "Die-Cast Mini Casseroles");
        } else {
          add("Hawkins Die-Cast Dutch Oven Manual (IM 171)", "Cookbooks/IM 171 - Hawkins Die-Cast Dutch Oven.pdf", "Die-Cast Dutch Ovens");
        }
      } else if (name.includes("grill")) {
        add("Hawkins Die-Cast Grill Pan Manual (IM 168)", "Cookbooks/IM 168 - Hawkins Die-Cast Grill Pan.pdf", "Die-Cast Grill Pans");
      } else if (name.includes("appe")) {
        add("Hawkins Die-Cast Appe Pan Manual (IM 169)", "Cookbooks/IM 169 - Hawkins Die-Cast Appe Pan.pdf", "Die-Cast Appe Pans");
      } else if (name.includes("multi snack") || name.includes("uttapam")) {
        add("Hawkins Die-Cast Multi Snack Pan Manual (IM 167)", "Cookbooks/IM 167 - Hawkins Die-Cast MULTI SNACK PAN.pdf", "Die-Cast Multi Snack Pans");
      } else if (name.includes("pizza") || name.includes("cake")) {
        add("Hawkins Die-Cast Pizza Maker & Cake Baker Manual (IM 173)", "Cookbooks/IM 173 - Hawkins Die-Cast Pizza Maker and Cake Baker.pdf", "Die-Cast Pizza Maker & Cake Baker");
      }
    }

    // Shielded Nonstick / Tri-Ply / Stainless Steel / Olive PRO
    if (name.includes("shielded") || code.startsWith("NSF") || code.startsWith("NSD") || code.startsWith("NSP")) {
      add(
        "Hawkins Shielded Nonstick Pro Cookware Manual (IM 161)",
        "Cookbooks/IM 161 - Hawkins  SHIELDED NS PRO COOKWARE.pdf",
        "Shielded Nonstick Tri-Ply Cookware"
      );
    } else if (name.includes("olive pro") || code.startsWith("POS")) {
      add(
        "Hawkins Stainless Steel Tri-Ply PRO & Olive Cookware Manual",
        "Cookbooks/Hawkins Pro SS Tri-Ply and Olive Cookware Combined IM.pdf",
        "Tri-Ply PRO & Olive Cookware"
      );
    } else if (name.includes("tri-ply") || name.includes("triply") || code.startsWith("SS") || code.startsWith("STP") || code.startsWith("PS")) {
      if (code.startsWith("STP")) {
        add("Hawkins SS Tri-Ply Tadka Pan Instruction Card", "Cookbooks/2.5 CUP SS TADKA PAN INSTRUCTION CARD.pdf", "Tri-Ply Tadka Pans");
      } else if (code.startsWith("PS")) {
        add("Hawkins Stainless Steel Tri-Ply PRO & Olive Cookware Manual", "Cookbooks/Hawkins Pro SS Tri-Ply and Olive Cookware Combined IM.pdf", "Tri-Ply PRO & Olive Cookware");
      } else if (name.includes("tpan") || code.includes("t-pan") || code.startsWith("SST")) {
        add("Hawkins Stainless Steel Tri-Ply Cookware Manual (IM 136)", "Cookbooks/IM 136 - Hawkins Stainless Steel Tri-Ply Cookware.pdf", "Hawkins SS Tri-Ply Cookware");
      } else {
        add("Stainless Steel Cook n Serve & TPAN Instructions (IM 46 / IM 136)", "Cookbooks/IM 46 - Stainless Steel Cook n Serve Pans.pdf", "Stainless Steel Cookware");
      }
    }

    // Pro Nonstick
    if (name.includes("pro nonstick") || (name.includes("pro") && name.includes("nonstick")) || code.startsWith("PN")) {
      add("Futura Pro Nonstick Cookware Manual (IM 145)", "Cookbooks/IM 145 - Futura Pro Nonstick Cookware.pdf", "Futura Pro Nonstick Cookware");
    }

    // Ceramic Nonstick Cookware (non-Cerenity)
    if (name.includes("ceramic nonstick") && !name.includes("cerenity")) {
      add("Hawkins Ceramic Nonstick Cookware Manual (IM 107)", "Cookbooks/IM 107 - Hawkins Ceramic Nonstick Cookware.pdf", "Hawkins Ceramic Nonstick Cookware");
    }

    // Hard Anodised Cookware
    if (name.includes("hard anodised") || code.startsWith("IACB")) {
      if (name.includes("flat tava")) {
        add("Futura Hard Anodised Flat Tava Manual (IM 121)", "Cookbooks/IM 121 - Futura Hard Anodised Flat Tava.pdf", "Hard Anodised Flat Tavas");
      } else if (name.includes("tava")) {
        add("Futura Hard Anodised Tava Manual (IM 117)", "Cookbooks/IM 117 - Futura Hard Anodised Tava.pdf", "Hard Anodised Tavas");
      } else if (name.includes("deep-fry") || name.includes("kadhai") || name.includes("stir-fry") || name.includes("wok")) {
        add("Futura Hard Anodised Deep-Fry Pan Manual (IM 112)", "Cookbooks/IM 112 - Futura Hard Anodised Deep Fry Pan.pdf", "Hard Anodised Deep-Fry Pans & Kadhai");
      } else if (name.includes("frying pan")) {
        add("Futura Hard Anodised Frying Pan Manual (IM 115)", "Cookbooks/IM 115 - Futura Hard Anodised Frying Pan.pdf", "Hard Anodised Frying Pans");
      } else if (name.includes("biryani") || name.includes("bigboy")) {
        add("Futura Hard Anodised Bigboy Biryani Handi Manual (IM 140)", "Cookbooks/IM 140 - Futura Hard Anodised Bigboy Biryani Handi.pdf", "Hard Anodised Biryani Handis");
      } else if (name.includes("handi") && !name.includes("cook-n-serve") && !name.includes("cook n serve")) {
        add("Futura Hard Anodised Handi Manual", "Cookbooks/Handi_IM.pdf", "Hard Anodised Handis");
        if (name.includes("2 litre") || code.includes("20")) {
          add("2 Litre Hard Anodised Handi — Supplementary Note", "Cookbooks/2L Handi-one page note.pdf", "2 Litre Hard Anodised Handi", true);
        }
      } else if (name.includes("cook-n-serve") || name.includes("cook n serve") || name.includes("stewpot") || name.includes("bowl") || name.includes("casserole")) {
        add("Futura Hard Anodised Cook-n-Serve Bowl, Stewpot & Handi Manual", "Cookbooks/Futura HA CNS Bowl,Stewpot and Handi_Web Upload.pdf", "Hard Anodised Cook-n-Serve");
      } else if (name.includes("saucepan") || name.includes("ezeepour")) {
        add("Futura Hard Anodised Ezeepour Saucepans Leaflet", "Cookbooks/Futura HA Ezeepour Saucepans_Combined Leaflet.pdf", "Hard Anodised Saucepans");
      } else if (name.includes("tadka")) {
        add("Futura Hard Anodised Tadka Pan Leaflet", "Cookbooks/HA TADKA PAN COMBINED LEAFLET WITH GC.pdf", "Hard Anodised Tadka Pans");
      }
    }

    // Nonstick Cookware
    if ((name.includes("nonstick") || code.startsWith("INCB")) && !name.includes("ceramic") && !name.includes("shielded") && !name.includes("pro")) {
      if (name.includes("dosa tava")) {
        add("Futura Nonstick Dosa Tava Manual (IM 114)", "Cookbooks/IM 114 - Futura Nonstick Dosa Tava.pdf", "Nonstick Dosa Tavas");
      } else if (name.includes("flat tava")) {
        add("Futura Nonstick Flat Tava Manual (IM 119)", "Cookbooks/IM 119 - Futura Nonstick Flat Tava.pdf", "Nonstick Flat Tavas");
      } else if (name.includes("tava")) {
        add("Futura Nonstick Tava Manual (IM 120)", "Cookbooks/IM 120 - Futura Nonstick Tava.pdf", "Nonstick Tavas");
      } else if (name.includes("uttapam")) {
        add("Futura Nonstick Uttapam Pan Manual (IM 71)", "Cookbooks/IM 71 - Futura Nonstick Uttapam Pan.pdf", "Nonstick Uttapam Pans");
      } else if (name.includes("biryani") || name.includes("bigboy")) {
        add("Futura Nonstick Bigboy Biryani Handi Manual (IM 102)", "Cookbooks/IM 102 - Futura Nonstick Bigboy Biryani Handi.pdf", "Nonstick Biryani Handis");
      } else if (name.includes("frying pan")) {
        add("Futura Nonstick Frying Pan Manual (IM 143)", "Cookbooks/IM 143 - Futura Nonstick Frying Pan.pdf", "Nonstick Frying Pans");
      } else if (name.includes("glass lid")) {
        add("Futura Nonstick Cookware with Glass Lid Manual", "Cookbooks/NSGlassLidsIM_English.pdf", "Nonstick Cookware with Glass Lid");
      } else if (name.includes("deep-fry") || name.includes("deep fry") || name.includes("kadhai") || name.includes("stewpot") || name.includes("stir-fry") || name.includes("curry") || name.includes("appam") || name.includes("appachatty") || name.includes("all purpose") || name.includes("breakfast pan")) {
        add("Futura Nonstick Deep Products Instruction Manual", "Cookbooks/NS%20Deep%20Products%20IM_English.pdf", "Nonstick Deep Products");
        if (name.includes("3 litre") && name.includes("stewpot") && name.includes("induction")) {
          add("3 Litre Induction Compatible Cook-n-Serve Stewpot — Supplementary Note", "Cookbooks/IC%203L%20NS%20Stewpot_2-page%20chapter.pdf", "3L IC Nonstick Stewpot", true);
        } else if (name.includes("3 litre") && name.includes("stir-fry")) {
          add("3 Litre Induction Compatible Stir-Fry Wok — Supplementary Note", "Cookbooks/IC%203L%20NS%20Stir-Fry%20Wok.pdf", "3L IC Stir-Fry Wok", true);
        }
      }
    }
  }

  return results;
}
