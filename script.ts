// Kalkulačka spoření - složené úročení (TypeScript)

// typ pro jedno období úročení
interface Obdobi {
  nazev: string;
  pocet: number; // kolikrát za rok se úročí
}

// typ pro jeden řádek tabulky (jeden rok)
interface Radek {
  rok: number;
  zacatek: number;
  urok: number;
  konec: number;
}

// pole objektů - jak často se úročí
const obdobi: Obdobi[] = [
  { nazev: "Ročně", pocet: 1 },
  { nazev: "Čtvrtletně", pocet: 4 },
  { nazev: "Měsíčně", pocet: 12 }
];

const DAN: number = 0.15; // srážková daň z úroků

// vezmu si prvky ze stránky
const formular = document.getElementById("formular") as HTMLFormElement;
const selectObdobi = document.getElementById("obdobi") as HTMLSelectElement;
const chybaDiv = document.getElementById("chyba") as HTMLDivElement;
const vysledekDiv = document.getElementById("vysledek") as HTMLDivElement;
const napoveda = document.getElementById("napoveda") as HTMLParagraphElement;
const shrnuti = document.getElementById("shrnuti") as HTMLDivElement;
const tabulka = document.getElementById("tabulka") as HTMLTableSectionElement;

// naplním select z pole
for (let i = 0; i < obdobi.length; i++) {
  const moznost = document.createElement("option");
  moznost.value = String(i);
  moznost.textContent = obdobi[i].nazev;
  selectObdobi.appendChild(moznost);
}

// pomocná funkce na hezký zápis peněz
function penize(cislo: number): string {
  return cislo.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " Kč";
}

// hlavní výpočet
function spocitej(vklad: number, sazba: number, roky: number, pocetZaRok: number, odecistDan: boolean): Radek[] {
  const radky: Radek[] = []; // pole objektů, každý objekt je jeden rok
  let stav: number = vklad;

  for (let rok = 1; rok <= roky; rok++) {
    const zacatek = stav;

    // vzorec: K * (1 + p/n)^n za jeden rok
    let konec = zacatek * Math.pow(1 + (sazba / 100) / pocetZaRok, pocetZaRok);
    let urok = konec - zacatek;

    if (odecistDan) {
      urok = urok * (1 - DAN);
      konec = zacatek + urok;
    }

    radky.push({ rok: rok, zacatek: zacatek, urok: urok, konec: konec });
    stav = konec;
  }

  return radky;
}

// zobrazení chyby
function ukazChybu(zprava: string): void {
  chybaDiv.textContent = zprava;
  chybaDiv.classList.remove("d-none");
  vysledekDiv.classList.add("d-none");
}

formular.addEventListener("submit", function (e: Event): void {
  e.preventDefault(); // ať se stránka nenačte znovu

  const vklad = parseFloat((document.getElementById("vklad") as HTMLInputElement).value);
  const sazba = parseFloat((document.getElementById("sazba") as HTMLInputElement).value);
  const roky = parseInt((document.getElementById("roky") as HTMLInputElement).value);
  const index = Number(selectObdobi.value);
  const odecistDan = (document.getElementById("dan") as HTMLInputElement).checked;

  // kontrola vstupů
  if (isNaN(vklad) || isNaN(sazba) || isNaN(roky)) {
    ukazChybu("Vyplň všechna pole!");
    return;
  }
  if (vklad < 0 || sazba < 0 || roky < 1 || roky > 50) {
    ukazChybu("Zadej kladná čísla (doba spoření 1 až 50 let).");
    return;
  }

  chybaDiv.classList.add("d-none");

  const radky = spocitej(vklad, sazba, roky, obdobi[index].pocet, odecistDan);

  // vypíšu tabulku
  tabulka.innerHTML = "";
  for (let i = 0; i < radky.length; i++) {
    const r = radky[i];
    tabulka.innerHTML += "<tr>" +
      "<td>" + r.rok + "</td>" +
      "<td>" + penize(r.zacatek) + "</td>" +
      "<td>" + penize(r.urok) + "</td>" +
      "<td>" + penize(r.konec) + "</td>" +
      "</tr>";
  }

  // shrnutí
  const konecna = radky[radky.length - 1].konec;
  const celkemUrok = konecna - vklad;
  shrnuti.innerHTML = "Po <b>" + roky + "</b> letech budeš mít <b>" + penize(konecna) +
    "</b>.<br>Úroky celkem: " + penize(celkemUrok);

  vysledekDiv.classList.remove("d-none");
  napoveda.classList.add("d-none");
});

// tlačítko smazat
(document.getElementById("smazat") as HTMLButtonElement).addEventListener("click", function (): void {
  vysledekDiv.classList.add("d-none");
  chybaDiv.classList.add("d-none");
  napoveda.classList.remove("d-none");
});
