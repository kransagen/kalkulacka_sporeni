"use strict";
// Kalkulačka spoření - složené úročení (TypeScript)
// pole objektů - jak často se úročí
const obdobi = [
    { nazev: "Ročně", pocet: 1 },
    { nazev: "Čtvrtletně", pocet: 4 },
    { nazev: "Měsíčně", pocet: 12 }
];
const DAN = 0.15; // srážková daň z úroků
// vezmu si prvky ze stránky
const formular = document.getElementById("formular");
const selectObdobi = document.getElementById("obdobi");
const chybaDiv = document.getElementById("chyba");
const vysledekDiv = document.getElementById("vysledek");
const napoveda = document.getElementById("napoveda");
const shrnuti = document.getElementById("shrnuti");
const tabulka = document.getElementById("tabulka");
// naplním select z pole
for (let i = 0; i < obdobi.length; i++) {
    const moznost = document.createElement("option");
    moznost.value = String(i);
    moznost.textContent = obdobi[i].nazev;
    selectObdobi.appendChild(moznost);
}
// pomocná funkce na hezký zápis peněz
function penize(cislo) {
    return cislo.toLocaleString("cs-CZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " Kč";
}
// hlavní výpočet
function spocitej(vklad, sazba, roky, pocetZaRok, odecistDan) {
    const radky = []; // pole objektů, každý objekt je jeden rok
    let stav = vklad;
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
function ukazChybu(zprava) {
    chybaDiv.textContent = zprava;
    chybaDiv.classList.remove("d-none");
    vysledekDiv.classList.add("d-none");
}
formular.addEventListener("submit", function (e) {
    e.preventDefault(); // ať se stránka nenačte znovu
    const vklad = parseFloat(document.getElementById("vklad").value);
    const sazba = parseFloat(document.getElementById("sazba").value);
    const roky = parseInt(document.getElementById("roky").value);
    const index = Number(selectObdobi.value);
    const odecistDan = document.getElementById("dan").checked;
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
document.getElementById("smazat").addEventListener("click", function () {
    vysledekDiv.classList.add("d-none");
    chybaDiv.classList.add("d-none");
    napoveda.classList.remove("d-none");
});
