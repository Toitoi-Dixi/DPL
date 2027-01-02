const supabaseUrl =
    "https://wosxlwsnkssergfvbzla.supabase.co";

const supabaseKey =
    "sb_publishable_6tO_oqxyRqx241aeypFqTw_JArFTo3-";

const supabaseClient =
    supabase.createClient(
        supabaseUrl,
        supabaseKey
    );
supabaseClient.auth.onAuthStateChange((event, session) => {

  // Passwort-Wiederherstellung erkennen
if (event === "PASSWORD_RECOVERY" && session) {

    document.getElementById("loginBereich")
        .style.display = "none";

    document.getElementById("dienstplanBereich")
        .style.display = "none";

    document.getElementById("passwortResetBereich")
        .style.display = "block";

    return;
}


    if (!aktuelleBenutzerId) {
        return;
    }

    if (
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT"
    ) {
        setTimeout(() => {
            pruefeBenutzerSitzung();
        }, 0);
    }
});
let aktuelleBenutzerRolle = null;
let aktuelleBenutzerStandorte = [];
let aktuelleBenutzerId = null;
let realtimeGestartet = false;
let realtimeKanal = null;
async function pruefeBenutzerSitzung() {

    const { data, error } =
        await supabaseClient.auth.getUser();

    const user = data?.user;

    if (
        error ||
        !user ||
        !aktuelleBenutzerId ||
        user.id !== aktuelleBenutzerId
    ) { 
        await stoppeRealtime();
        
        aktuelleBenutzerId = null;
        aktuelleBenutzerRolle = null;
        aktuelleBenutzerStandorte = [];

        document.getElementById("dienstplanBereich")
            .style.display = "none";

        document.getElementById("loginBereich")
            .style.display = "block";
document.getElementById("loginEmail").value = "";
document.getElementById("loginPasswort").value = "";
  document.getElementById("loginFehler").textContent =
    "⚠️ Benutzeranmeldung hat sich geändert. Bitte neu anmelden.";

        return false;
    }

    return true;
}
async function neuesPasswortSpeichern() {

    const passwort =
        document.getElementById("neuesPasswort").value;

    const wiederholung =
        document.getElementById("neuesPasswortWiederholen").value;

    const meldung =
        document.getElementById("passwortResetMeldung");

 if (
    passwort.length < 8 ||
    !/[A-Z]/.test(passwort) ||
    !/[a-z]/.test(passwort) ||
    !/[0-9]/.test(passwort)
) {
    meldung.textContent =
        "Das Passwort muss mindestens 8 Zeichen, " +
        "einen Großbuchstaben, einen Kleinbuchstaben " +
        "und eine Zahl enthalten.";
    return;
}

    if (passwort !== wiederholung) {
        meldung.textContent =
            "Die beiden Passwörter stimmen nicht überein.";
        return;
    }

    const { error } = await supabaseClient.auth.updateUser({
        password: passwort
    });

    if (error) {
        console.error("Passwortänderung:", error);

        meldung.textContent =
            "Das Passwort konnte nicht gespeichert werden.";
        return;
    }

    document.getElementById("neuesPasswort").value = "";
    document.getElementById("neuesPasswortWiederholen").value = "";

   const { error: abmeldeFehler } =
    await supabaseClient.auth.signOut();

if (abmeldeFehler) {
    console.error("Abmeldung nach Passwortänderung:", abmeldeFehler);
    meldung.textContent =
        "Passwort gespeichert. Bitte die Seite neu laden und anmelden.";
    return;
}

document.getElementById("passwortResetBereich")
    .style.display = "none";

document.getElementById("dienstplanBereich")
    .style.display = "none";

document.getElementById("loginBereich")
    .style.display = "block";

document.getElementById("loginPasswort").value = "";

document.getElementById("loginFehler").textContent =
    "Passwort erfolgreich geändert. Bitte neu anmelden.";
}
async function passwortVergessen() {
    const email = document.getElementById("loginEmail").value.trim();
    const meldung = document.getElementById("loginFehler");

    if (!email) {
        meldung.textContent =
            "Bitte zuerst deine E-Mail-Adresse eingeben.";
        return;
    }

    const { error } = await supabaseClient.auth.resetPasswordForEmail(
        email,
        {
            redirectTo: "https://toitoi-dixi.github.io/DPL/"
        }
    );

    if (error) {
        console.error("Passwort-Wiederherstellung:", error);
        meldung.textContent =
            "Die Anfrage konnte nicht gesendet werden. Bitte später erneut versuchen.";
        return;
    }

    meldung.textContent =
        "Falls die E-Mail-Adresse registriert ist, erhältst du einen Link zum Zurücksetzen deines Passworts.";
}
async function benutzerAnmelden() {
    if (
    document.getElementById("passwortResetBereich")
        .style.display === "block"
) {
    return;
}
    const email = document.getElementById("loginEmail").value.trim();
    const passwort = document.getElementById("loginPasswort").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: passwort
    });

    if (error) {
        document.getElementById("loginFehler").textContent =
            "Anmeldung fehlgeschlagen. Bitte Zugangsdaten prüfen.";
        return;
    }

    document.getElementById("loginFehler").textContent = "";
    

const { data: { user } } = await supabaseClient.auth.getUser();

const { data: rollenDaten, error: rollenFehler } = await supabaseClient
    .from("benutzer_rollen")
    .select("rolle, standort")
    .eq("user_id", user.id)
    .single();

if (rollenFehler || !rollenDaten) {
    document.getElementById("loginFehler").textContent =
        "Keine Benutzerberechtigung vorhanden.";
    await supabaseClient.auth.signOut();
    return;
}

aktuelleBenutzerRolle = rollenDaten.rolle;
   aktuelleBenutzerStandorte =
    rollenDaten.standort || [];
 aktuelleBenutzerId = user.id;
document.getElementById("btnFuhrpark").style.display =
    (aktuelleBenutzerRolle === "fuhrpark" ||
     aktuelleBenutzerRolle === "admin")
        ? "block"
        : "none";

document.getElementById("btnAdmin").style.display =
    aktuelleBenutzerRolle === "admin"
        ? "block"
        : "none";
     document.getElementById("loginBereich").style.display = "none";
document.getElementById("dienstplanBereich").style.display = "block";
await initialisiereDienstplan();

}

document.addEventListener("DOMContentLoaded", function() {
    document.getElementById("loginButton")
        .addEventListener("click", benutzerAnmelden);
});
let aktuellerFahrer = "";
let aktuellesDatum = "";

/* ==========================
   STAMMDATEN
========================== */
let alleFahrer = [];
let fahrerStammdaten = [];
let fahrzeugStammdaten = [];
let wochenmatrix = [];
let offeneWocheStart = null;
let abwesenheitsarten = [];
let plan = {};
let konfliktCallback = null;
let dienste = [];
let fehlzeiten = [];
let ausgewaehlteFehlzeitId = null;
const standortReihenfolge = [
    "Liesing",
    "Raasdorf",
    "Graz/Spittal",
    "Wels",
    "Hall",
    "Dispo/ Fuhrpark"
];

/* ==========================
   HILFSFUNKTIONEN
========================== */

function getKey(fahrerName, datum) {
    return fahrerName + "_" + datum;
}

function findeStammdaten(name)
{
    return fahrerStammdaten.find(function (f) {
        return f.name === name;
    });
}
function istAbwesenheit(art) {

    return abwesenheitsarten.some(
        a =>
            a.bezeichnung === art
    );

}
function findeFehlzeit(fahrerName, datum) {
    return fehlzeiten.find(
        fehlzeit =>
            fehlzeit.fahrer === fahrerName &&
            fehlzeit.von <= datum &&
            fehlzeit.bis >= datum
    ) || null;
}
function findeFahrzeugKonflikt(fahrzeug, datum, aktuellerFahrer) {

    if (!fahrzeug) {
        return null;
    }

    const wochentag = [
        "Sonntag", "Montag", "Dienstag",
        "Mittwoch", "Donnerstag",
        "Freitag", "Samstag"
    ][new Date(datum + "T00:00:00").getDay()];

    for (const fahrer of fahrerStammdaten) {
// Mitarbeiter aus Dispo/Fuhrpark nicht prüfen
if (fahrer.standort?.trim() === "Dispo/ Fuhrpark") {
    continue;
}
        if (fahrer.name === aktuellerFahrer) {
            continue;
        }

        const eintrag = plan[getKey(fahrer.name, datum)];

        if (eintrag) {

            if (
                eintrag.art === "Dienst" &&
                String(eintrag.fahrzeug) === String(fahrzeug)
            ) {
                return fahrer.name;
            }

        } else {

            if (findeFehlzeit(fahrer.name, datum)) {
                continue;
            }

            const matrix = wochenmatrix.find(w =>
                w.fahrer === fahrer.name &&
                w.wochentag === wochentag
            );

            if (
                matrix?.fahrzeug &&
                String(matrix.fahrzeug) === String(fahrzeug)
            ) {
                return fahrer.name;
            }
        }
    }

    return null;
}
function findeDienstKonflikt(dienst, datum, aktuellerFahrer) {
const aktiveTeilung = aktiveDienstteilungen.find(t =>
    t.datum === datum &&
    t.dienst === dienst &&
    t.status === "Aktiv"
);

if (aktiveTeilung) {
    return (
        aktiveTeilung.fahrer1 +
        " / " +
        aktiveTeilung.fahrer2 +
        " (geteilter Dienst)"
    );
}
    const aktiverZusatzdienst = aktiveZusatzdienste.find(z =>
    z.datum === datum &&
    z.dienst === dienst &&
    z.status === "Aktiv"
);

if (aktiverZusatzdienst) {
    return (
        aktiverZusatzdienst.fahrer +
        " (Zusatzdienst)"
    );
}
    for (const key in plan) {

    const eintrag = plan[key];

    const trenner = key.lastIndexOf("_");
    const fahrerName = key.slice(0, trenner);
    const planDatum = key.slice(trenner + 1);

    if (
        planDatum === datum &&
        fahrerName !== aktuellerFahrer &&
        eintrag.art === "Dienst" &&
        eintrag.dienst === dienst &&
        !findeFehlzeit(fahrerName, datum)
    ) {
        return fahrerName;
    }
}
    const wochentag = [
        "Sonntag", "Montag", "Dienstag",
        "Mittwoch", "Donnerstag",
        "Freitag", "Samstag"
    ][new Date(datum + "T00:00:00").getDay()];

    for (const fahrer of fahrerStammdaten) {

        if (fahrer.name === aktuellerFahrer) {
            continue;
        }

        if (findeFehlzeit(fahrer.name, datum)) {
            continue;
        }

const eintrag = plan[getKey(fahrer.name, datum)];

if (
    !eintrag &&
    !oesterreichischerFeiertag(
        new Date(datum + "T00:00:00")
    )
) {

            const matrix = wochenmatrix.find(
                w =>
                    w.fahrer === fahrer.name &&
                    w.wochentag === wochentag
            );

            if (matrix?.dienst === dienst) {
                return fahrer.name;
            }
        }
    }

    return null;
}
function istDienstVerplant(
    dienst,
    datum
) {
    // Aktive Zusatzdienste berücksichtigen
const istZusatzdienst = aktiveZusatzdienste.some(z =>
    z.datum === datum &&
    z.dienst === dienst &&
    z.status === "Aktiv"
);

if (istZusatzdienst) {
    return true;
}
const istGeteilt = aktiveDienstteilungen.some(
    teilung =>
        teilung.datum === datum &&
        teilung.dienst === dienst &&
        teilung.status === "Aktiv"
);

if (istGeteilt) {
    return true;
}
    for (const key in plan) {

        const eintrag =
            plan[key];

        const trenner =
            key.lastIndexOf("_");

        const fahrer =
            key.slice(
                0,
                trenner
            );

        const planDatum =
            key.slice(
                trenner + 1
            );

        if (
            planDatum === datum &&
            eintrag.art === "Dienst" &&
            eintrag.dienst === dienst &&
            !findeFehlzeit(
                fahrer,
                planDatum
            )
        ) {

            return true;

        }

    }
const wochentag = [
    "Sonntag", "Montag", "Dienstag",
    "Mittwoch", "Donnerstag",
    "Freitag", "Samstag"
][new Date(datum + "T00:00:00").getDay()];

const matrixVerplant = wochenmatrix.some(m => {
    if (oesterreichischerFeiertag(
    new Date(datum + "T00:00:00")
)) {
    return false;
}

  if (
        m.wochentag !== wochentag ||
        m.dienst !== dienst
    ) {
        return false;
    }

    const eintrag = plan[getKey(m.fahrer, datum)];

    if (findeFehlzeit(m.fahrer, datum)) {
        return false;
    }

    if (eintrag) {
        return (
            eintrag.art === "Dienst" &&
            eintrag.dienst === dienst
        );
    }

    return true;
});

if (matrixVerplant) {
    return true;
}
    return false;

}
function zeigeMeldung(text) {

    const meldung =
        document.getElementById(
            "meldung"
        );

    meldung.textContent =
        text;

    meldung.style.display =
        "block";

    setTimeout(() => {

        meldung.style.display =
            "none";

    }, 4000);
}
function toggleErweitert() {
    const menu = document.getElementById("erweitertMenu");

    if (!menu) return;

    menu.style.display =
        menu.style.display === "none"
            ? "block"
            : "none";
}
function toggleAdmin() {
    if (aktuelleBenutzerRolle !== "admin") {
        return;
    }

    const menu =
        document.getElementById(
            "adminMenu"
        );

    if (
        menu.style.display ===
        "none"
    ) {

        menu.style.display =
            "block";

    } else {

        menu.style.display =
            "none";

    }

}
function toggleFuhrpark() {
    if (
        aktuelleBenutzerRolle !== "fuhrpark" &&
        aktuelleBenutzerRolle !== "admin"
    ) {
        return;
    }
    const menu =
        document.getElementById(
            "fuhrparkMenu"
        );

    if (
        menu.style.display ===
        "none"
    ) {

        menu.style.display =
            "block";

    } else {

        menu.style.display =
            "none";

    }

}

function zeigeKonflikt(
    titel,
    text,
    buttonText,
    callback
) {

    konfliktCallback =
        callback;

    document.getElementById(
        "konfliktTitel"
    ).textContent =
        titel;

    document.getElementById(
        "konfliktText"
    ).innerHTML =
        text;

    document.getElementById(
        "konfliktButton"
    ).textContent =
        buttonText;

    document.getElementById(
        "konfliktOverlay"
    ).style.display =
        "flex";

}
function bestaetigeDplAenderung(
    fahrer,
    datum,
    alterWert,
    neuerWert,
    callback
) {

    const text =
        "Fahrer: " + fahrer + "<br>" +
        "Datum: " + datum + "<br><br>" +
        "Bisher: " + alterWert + "<br>" +
        "Neu: " + neuerWert + "<br><br>" +
        "Änderung wirklich speichern?";

    zeigeKonflikt(
        "Dienstplanänderung bestätigen",
        text,
        "Änderung speichern",
        callback
    );
}
function konfliktFortfahren() {

    document.getElementById(
        "konfliktOverlay"
    ).style.display = "none";

    if (konfliktCallback) {

        konfliktCallback();

    }

}

async function konfliktAbbrechen() {
    if (zellenInfoBestaetigungOffen) {
    zellenInfoBestaetigungOffen = false;
    konfliktCallback = null;

    document.getElementById("konfliktOverlay")
        .style.display = "none";

    document.getElementById("zellenInfoOverlay")
        .style.display = "flex";

    return;
}
if (teilungBestaetigungOffen) {
    teilungBestaetigungOffen = false;
konfliktCallback = null;
    if (zusatzdienstAufhebenSperre) {
    const sperre = zusatzdienstAufhebenSperre;
    zusatzdienstAufhebenSperre = null;

    await supabaseClient.rpc(
        "dpl_zelle_freigeben",
        {
            p_fahrer: sperre.fahrer,
            p_datum: sperre.datum
        }
    );
}
    document.getElementById("konfliktOverlay")
        .style.display = "none";

    await teilungSperrenFreigeben();

    document.getElementById("dienstteilungOverlay")
        .style.display = "flex";

    return;
}

    document.getElementById(
        "konfliktOverlay"
    ).style.display = "none";

    konfliktCallback = null;
    if (kontextEntfernenAktiv) {
    kontextEntfernenAktiv = false;

    await supabaseClient.rpc(
        "dpl_zelle_freigeben",
        {
            p_fahrer: aktuellerFahrer,
            p_datum: aktuellesDatum
        }
    );
}
if (teilungSperren.length > 0) {
    await teilungSperrenFreigeben();
}
if (dragDropDaten) {
    await dragDropAbbrechen();
}

if (verschiebeSperren.length > 0) {
    await verschiebeSperrenFreigeben();
}
}
/* ==========================
   FAHRER
========================== */
async function fahrerHinzufuegen() {
    const standortSelect =
        document.getElementById("neuFahrerStandort");

    standortSelect.innerHTML =
        '<option value="">Standort auswählen</option>';

    const { data, error } =
        await supabaseClient
            .from("Standorte")
            .select("name")
            .eq("aktiv", true);

    if (error) {
        console.log(error);
        zeigeMeldung("❌ Standorte konnten nicht geladen werden");
        return;
    }

    const standorte =
        (data || []).sort((a, b) => {
            const indexA = standortReihenfolge.indexOf(a.name);
            const indexB = standortReihenfolge.indexOf(b.name);

            return (
                (indexA === -1 ? 999 : indexA) -
                (indexB === -1 ? 999 : indexB)
            );
        });

    standorte.forEach(standort => {
        const option =
            document.createElement("option");

        option.value = standort.name;
        option.textContent = standort.name;

        standortSelect.appendChild(option);
    });

    document.getElementById("neuSortierung").value = "";
    document.getElementById("fahrerNeuOverlay").style.display = "flex";
}

async function aktualisiereNeuFahrerSortierung() {
    const standort =
        document.getElementById("neuFahrerStandort").value;

    const sortierungFeld =
        document.getElementById("neuSortierung");

    if (!standort) {
        sortierungFeld.value = "";
        return;
    }

    const { data, error } =
        await supabaseClient
            .from("Fahrer_Stammdaten")
            .select("sortierung")
            .eq("standort", standort);

    if (error) {
        console.log(error);
        sortierungFeld.value = "";
        zeigeMeldung("❌ Sortierung konnte nicht geladen werden");
        return;
    }

    const positionen =
        (data || [])
            .map(fahrer => Number(fahrer.sortierung))
            .filter(Number.isFinite);

    const letztePosition =
        positionen.length > 0
            ? Math.max(...positionen)
            : 0;

    sortierungFeld.value = letztePosition + 10;
}

function schliesseNeuenFahrer() {
    document.getElementById("fahrerNeuOverlay").style.display = "none";
}

async function fahrerSpeichern() {
    const familienname =
        document.getElementById("neuFamilienname").value.trim();

    const vorname =
        document.getElementById("neuVorname").value.trim();

    const chip =
        document.getElementById("neuChip").value.trim();

    const standort =
        document.getElementById("neuFahrerStandort").value;

    if (!familienname || !vorname || !chip || !standort) {
        zeigeMeldung("⚠️ Alle Felder ausfüllen");
        return;
    }

    const chipVorhanden =
        fahrerStammdaten.find(f => f.chip === chip);

    if (chipVorhanden) {
        zeigeMeldung("❌ Chipnummer bereits vergeben");
        return;
    }

    const fahrerVorhanden =
        fahrerStammdaten.find(
            f =>
                f.vorname?.toLowerCase() === vorname.toLowerCase() &&
                f.familienname?.toLowerCase() === familienname.toLowerCase()
        );

    if (fahrerVorhanden) {
        zeigeMeldung("❌ Fahrer existiert bereits");
        return;
    }

    // Vor dem Speichern nochmals berechnen, damit die Position aktuell ist.
    await aktualisiereNeuFahrerSortierung();

    const sortierung =
        Number(document.getElementById("neuSortierung").value);

    if (!Number.isFinite(sortierung)) {
        zeigeMeldung("❌ Sortierung konnte nicht berechnet werden");
        return;
    }

    const { error } =
        await supabaseClient
            .from("Fahrer_Stammdaten")
            .insert([
                {
                    familienname: familienname,
                    vorname: vorname,
                    chip: chip,
                    standort: standort,
                    sortierung: sortierung,
                    status: "Aktiv"
                }
            ]);

    if (error) {
        console.log(error);
        zeigeMeldung("❌ Fehler beim Speichern");
        return;
    }

    document.getElementById("neuFamilienname").value = "";
    document.getElementById("neuVorname").value = "";
    document.getElementById("neuChip").value = "";
    document.getElementById("neuFahrerStandort").value = "";
    document.getElementById("neuSortierung").value = "";

    schliesseNeuenFahrer();

    await ladeFahrer();
    fuelleStandorte();
    await ladeAlleFahrer();
    ladePlan();

    zeigeMeldung(
        `✅ Fahrer gespeichert · ${standort} · Position ${sortierung}`
    );
}

function fahrerStatusAendern() {

    const select =
        document.getElementById(
            "fahrerStatusSelect"
        );

    select.innerHTML = "";
    alleFahrer.forEach(
        fahrer => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                fahrer.familienname;

            option.textContent =
    fahrer.vorname +
    " " +
    fahrer.familienname;

            select.appendChild(
                option
            );

        }
    );

    document.getElementById(
        "fahrerStatusOverlay"
    ).style.display = "flex";

}
function schliesseFahrerStatus() {

    document.getElementById(
        "fahrerStatusOverlay"
    ).style.display = "none";

}
async function fahrerStatusSpeichern() {

    const fahrerName =
        document.getElementById(
            "fahrerStatusSelect"
        ).value;

    const neuerStatus =
        document.getElementById(
            "fahrerStatusNeu"
        ).value;
    const statusDatum =
        document.getElementById(
            "fahrerStatusDatum").value;

    const { error } =
        await supabaseClient
            .from("Fahrer_Stammdaten")
            .update({

    status: neuerStatus,

    aktiv_ab:
        neuerStatus === "Aktiv"
            ? statusDatum
            : null,

    inaktiv_ab:
        neuerStatus === "Inaktiv"
            ? statusDatum
            : null

})
            .eq(
                "familienname",
                fahrerName
            );

    if (error) {

        console.log(error);

        zeigeMeldung(
            "❌ Fehler"
        );

        return;

    }

    await ladeFahrer();
await ladeAlleFahrer();
    zeigeMeldung(
        "✅ Status geändert"
    );

    schliesseFahrerStatus();

}

function fahrerInfo() {

    const select =
        document.getElementById(
            "fahrerInfoSelect"
        );

    select.innerHTML = "";
    document.getElementById(
    "fahrerInfoDaten"
).innerHTML = "";
    
const leerOption =
    document.createElement(
        "option"
    );

leerOption.value = "";

leerOption.textContent =
    "Bitte Fahrer auswählen";

select.appendChild(
    leerOption
);
    fahrerStammdaten.forEach(
        fahrer => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                fahrer.familienname;

            option.textContent =
                fahrer.name;

            select.appendChild(
                option
            );

        }
    );

document.getElementById(
    "fahrerInfoOverlay"
).style.display = "flex";
}

function aktualisiereFahrerInfo() {

    const familienname =
          document.getElementById(
            "fahrerInfoSelect"
        ).value;
      
    const fahrer =
        fahrerStammdaten.find(
            f =>
                f.familienname === familienname
        );

    if (!fahrer) return;

document.getElementById(
    "fahrerInfoDaten"
).innerHTML =

    "<b>Vorname:</b> " +
    (fahrer.vorname || "") +

    "<br><br><b>Nachname:</b> " +
    (fahrer.familienname || "") +

    "<br><br><b>Chip:</b> " +
    (fahrer.chip || "") +

    "<br><br><b>Telefon privat:</b> " +
    (fahrer.telefon_privat || "-") +

    "<br><br><b>Telefon dienstlich:</b> " +
    (fahrer.telefon_dienstlich || "-") +

    "<br><br><b>E-Mail:</b> " +
    (fahrer.email || "-") +

    "<br><br><b>Adresse:</b> " +
    (fahrer.adresse || "-") +

    "<br><br><b>PLZ:</b> " +
    (fahrer.plz || "-") +

    "<br><br><b>Ort:</b> " +
    (fahrer.ort || "-") +

    "<br><br><b>Qualifikationen:</b> " +
    (fahrer.qualifikationen || "-") +

    "<br><br><b>Status:</b> " +
    (fahrer.status || "-");
}
function schliesseFahrerInfo() {

    document.getElementById(
        "fahrerInfoOverlay"
    ).style.display = "none";

    document.getElementById(
        "fahrerInfoDaten"
    ).innerHTML = "";

}
function fahrzeugInfo() {

    const select =
        document.getElementById(
            "fahrzeugInfoSelect"
        );

    select.innerHTML = "";

    const leerOption =
        document.createElement(
            "option"
        );

    leerOption.value = "";

    leerOption.textContent =
        "Bitte Fahrzeug auswählen";

    select.appendChild(
        leerOption
    );

    fahrzeugStammdaten.forEach(
        fahrzeug => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                fahrzeug.interne_ID;

            option.textContent =
                fahrzeug.kennzeichen +
                " - " +
                fahrzeug.interne_ID;

            select.appendChild(
                option
            );

        }
    );

    document.getElementById(
        "fahrzeugInfoDaten"
    ).innerHTML = "";

    document.getElementById(
        "fahrzeugInfoOverlay"
    ).style.display = "flex";

}
function ladeDragDropFahrzeuge(bisherigesFahrzeug = "") {

    const select =
        document.getElementById("dragDropFahrzeug");

    if (!select) return;

    select.innerHTML = "";

    const leerOption = document.createElement("option");
    leerOption.value = "";
    leerOption.textContent = "Kein Fahrzeug ausgewählt";
    select.appendChild(leerOption);

    fahrzeugStammdaten.forEach(fahrzeug => {

        const option = document.createElement("option");

        option.value = fahrzeug.interne_ID;

        option.textContent =
            fahrzeug.kennzeichen +
            " - " +
            fahrzeug.interne_ID;

        select.appendChild(option);

    });

    select.value = bisherigesFahrzeug || "";
}
function aktualisiereFahrzeugInfo() {

    const fahrzeugID =
        document.getElementById(
            "fahrzeugInfoSelect"
        ).value;

    const fahrzeug =
        fahrzeugStammdaten.find(
            f =>
                String(
                    f.interne_ID
                ) === fahrzeugID
        );

    if (!fahrzeug) return;

    document.getElementById(
        "fahrzeugInfoDaten"
    ).innerHTML =

        "<b>Kennzeichen:</b> " +
        (fahrzeug.kennzeichen || "") +

        "<br><br><b>Interne ID:</b> " +
        (fahrzeug.interne_ID || "") +

        "<br><br><b>Kategorie:</b> " +
        (fahrzeug.kategorie || "") +

        "<br><br><b>Sitzplätze:</b> " +
        (fahrzeug.sitzplaetze || "-") +

        "<br><br><b>Ladeplätze:</b> " +
        (fahrzeug.ladeplaetze || "-") +
       
        "<br><br><b>Standort:</b> " +
        (fahrzeug.standort || "-") +

        "<br><br><b>Anhängerkupplung:</b> " +
        (
            fahrzeug.anhaengerkupplung
                ? "Ja"
                : "Nein"
        ) +

        "<br><br><b>Status:</b> " +
        (fahrzeug.status || "-");

}
function schliesseFahrzeugInfo() {
      document.getElementById(
            "fahrerInfoSelect"
        ).value;


    document.getElementById(
        "fahrzeugInfoOverlay"
    ).style.display = "none";

    document.getElementById(
        "fahrzeugInfoDaten"
    ).innerHTML = "";

}
document.getElementById(
    "fahrzeugInfoSelect"
).value = "";

/* ==========================
   MODAL
========================== */
let sperrIntervall = null;
let teilungSperren = [];
let verschiebeSperren = [];
let verschiebeSperrIntervall = null;
let verschiebeSperrenGueltig = false;
let teilungBestaetigungOffen = false;
let kontextEntfernenAktiv = false;
let zusatzdienstAufhebenSperre = null;
let zellenInfoBestaetigungOffen = false;
let teilungSperrIntervall = null;

let urspruenglicherPlanStand = null;
function starteSperrVerlaengerung(fahrer, datum) {

    if (sperrIntervall !== null) {
        clearInterval(sperrIntervall);
    }

    sperrIntervall = setInterval(async function () {

        const { data, error } = await supabaseClient.rpc(
            "dpl_zelle_sperren",
            {
                p_fahrer: fahrer,
                p_datum: datum
            }
        );

        if (error || data !== true) {
            clearInterval(sperrIntervall);
            sperrIntervall = null;

            zeigeMeldung(
                "⚠️ Bearbeitungssperre konnte nicht verlängert werden"
            );
        }

    }, 120000);
}
function starteTeilungSperrVerlaengerung() {
    if (teilungSperrIntervall !== null) {
        clearInterval(teilungSperrIntervall);
    }

    teilungSperrIntervall = setInterval(async function () {
        for (const sperre of teilungSperren) {
            const { data, error } = await supabaseClient.rpc(
                "dpl_zelle_sperren",
                {
                    p_fahrer: sperre.fahrer,
                    p_datum: sperre.datum
                }
            );

            if (error || data !== true) {
                clearInterval(teilungSperrIntervall);
                teilungSperrIntervall = null;

                zeigeMeldung(
                    "⚠️ Sperre der Dienstteilung konnte nicht verlängert werden"
                );
                break;
            }
        }
    }, 120000);
}
function starteVerschiebeSperrVerlaengerung() {

    if (verschiebeSperrIntervall !== null) {
        clearInterval(verschiebeSperrIntervall);
    }

    verschiebeSperrIntervall = setInterval(async function () {

        if (!verschiebeSperrenGueltig) {
            clearInterval(verschiebeSperrIntervall);
            verschiebeSperrIntervall = null;
            return;
        }

        for (const sperre of verschiebeSperren) {

            const { data, error } = await supabaseClient.rpc(
                "dpl_zelle_sperren",
                {
                    p_fahrer: sperre.fahrer,
                    p_datum: sperre.datum
                }
            );

            if (error || data !== true) {
                verschiebeSperrenGueltig = false;

                clearInterval(verschiebeSperrIntervall);
                verschiebeSperrIntervall = null;

                zeigeMeldung(
                    "⚠️ Fehler! Bitte Vorgang abbrechen."
                );

                break;
            }
        }

    }, 120000);
}
async function verschiebeSperrenSetzen(fahrer1, fahrer2, datum) {
    if (verschiebeSperren.length > 0) {
        zeigeMeldung(
            "⚠️ Bitte zuerst die laufende Dienstverschiebung abschließen."
        );
        return false;
    }
    if (!fahrer1 || !fahrer2 || fahrer1 === fahrer2 || !datum) {
        return false;
    }

    const zellen = [
        { fahrer: fahrer1, datum },
        { fahrer: fahrer2, datum }
    ].sort((a, b) => a.fahrer.localeCompare(b.fahrer));

    verschiebeSperrenGueltig = false;

    for (const zelle of zellen) {

        const { data, error } = await supabaseClient.rpc(
            "dpl_zelle_sperren",
            {
                p_fahrer: zelle.fahrer,
                p_datum: zelle.datum
            }
        );

        if (error || data !== true) {
            await verschiebeSperrenFreigeben();

            zeigeMeldung(
                "🔒 Mindestens eine Fahrerzelle ist gesperrt"
            );

            return false;
        }

        verschiebeSperren.push(zelle);
    }

    verschiebeSperrenGueltig = true;
starteVerschiebeSperrVerlaengerung();
    return true;
}
async function verschiebeSperrenFreigeben() {

    verschiebeSperrenGueltig = false;

    if (verschiebeSperrIntervall !== null) {
        clearInterval(verschiebeSperrIntervall);
        verschiebeSperrIntervall = null;
    }

    const sperren = [...verschiebeSperren];
    verschiebeSperren = [];

    for (const sperre of sperren) {
        const { error } = await supabaseClient.rpc(
            "dpl_zelle_freigeben",
            {
                p_fahrer: sperre.fahrer,
                p_datum: sperre.datum
            }
        );

        if (error) {
            console.error(
                "Dienstverschiebung: Sperre konnte nicht freigegeben werden",
                error
            );
        }
    }
}
async function teilungSperrenFreigeben() {

    if (teilungSperrIntervall !== null) {
        clearInterval(teilungSperrIntervall);
        teilungSperrIntervall = null;
    }

    const sperren = [...teilungSperren];
    teilungSperren = [];

    for (const sperre of sperren) {
        const { error } = await supabaseClient.rpc(
            "dpl_zelle_freigeben",
            {
                p_fahrer: sperre.fahrer,
                p_datum: sperre.datum
            }
        );

        if (error) {
            console.error(
                "Dienstteilung: Sperre konnte nicht freigegeben werden",
                error
            );
        }
    }
}
async function zelleBearbeiten(name, datum) {
    const { data: sperreErhalten, error: sperrFehler } =
        await supabaseClient.rpc("dpl_zelle_sperren", {
            p_fahrer: name,
            p_datum: datum
        });

    if (sperrFehler) {
        console.error(sperrFehler);
        zeigeMeldung("❌ Bearbeitungssperre konnte nicht geprüft werden");
        return;
    }

if (!sperreErhalten) {

    const { data: sperrInfo, error: infoFehler } =
        await supabaseClient.rpc("dpl_sperre_info", {
            p_fahrer: name,
            p_datum: datum
        });

    if (infoFehler) {
        console.error(infoFehler);
    }

    const benutzer =
        sperrInfo?.[0]?.benutzer_name ||
        "einem anderen Disponenten";

    zeigeMeldung(
        "🔒 Diese Zelle wird bereits von " +
        benutzer +
        " bearbeitet."
    );

    return;
}
    aktuellerFahrer = name;
    aktuellesDatum = datum;
   starteSperrVerlaengerung(name, datum); 
await ladeDienste();
    const k = getKey(name, datum);
const wochentagMatrix = [
    "Sonntag",
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag"
][new Date(datum + "T00:00:00").getDay()];

const matrixStand = wochenmatrix.find(
    w =>
        w.fahrer === name &&
        w.wochentag === wochentagMatrix
);

urspruenglicherPlanStand = {
    id: plan[k]?.id || null,
    updated_at: plan[k]?.updated_at || null,
    matrix_updated_at: matrixStand?.updated_at || null
};
    const stamm =
        findeStammdaten(name);

    const wochentag =
        [
            "Sonntag",
            "Montag",
            "Dienstag",
            "Mittwoch",
            "Donnerstag",
            "Freitag",
            "Samstag"
        ][new Date(datum).getDay()];

    if (!plan[k]) {

        const eintrag =
            wochenmatrix.find(
                w =>
                    w.fahrer === name &&
                    w.wochentag === wochentag
            );

        plan[k] = {
            art: "Dienst",
            dienst: eintrag?.dienst || "",
            fahrzeug: eintrag?.fahrzeug || ""
        };
    }

    document.getElementById("dienstInput").value =
        plan[k].dienst || "";

    document.getElementById("fahrzeugInput").value =
        plan[k].fahrzeug || "";

document.getElementById("artInput").value =
    plan[k].art === "Frei"
        ? "Frei"
        : "Dienst";

artGeaendert();
    document.getElementById(
        "modalOverlay"
    ).style.display = "flex";
}

async function schliessenModal() {
    if (sperrIntervall !== null) {
        clearInterval(sperrIntervall);
        sperrIntervall = null;
    }
    document.getElementById(
        "modalOverlay"
    ).style.display = "none";

    if (aktuellerFahrer && aktuellesDatum) {

        const { error } = await supabaseClient.rpc(
            "dpl_zelle_freigeben",
            {
                p_fahrer: aktuellerFahrer,
                p_datum: aktuellesDatum
            }
        );

        if (error) {
            console.error(
                "Fehler beim Freigeben der Zelle:",
                error
            );
        }
    }
    urspruenglicherPlanStand = null;
}

function artGeaendert() {

    const art =
        document.getElementById(
            "artInput"
        ).value;

    const block =
        document.getElementById(
            "dienstBlock"
        );

    if (
        art === "Frei"
    ) {

        block.style.display =
            "none";

    } else {

        block.style.display =
            "block";

    }

}
function zellenInfoZaehlen() {
    const text =
        document.getElementById("zellenInfoText").value;

    document.getElementById("zellenInfoZaehler")
        .textContent = text.length + " / 500";
}
async function zellenInfoOeffnen() {
    document.getElementById("zellenKontextmenue")
        .style.display = "none";

    const fahrer = aktuellerFahrer;
    const datum = aktuellesDatum;

    const { data, error } = await supabaseClient
        .from("DPL_Zelleninfo")
        .select("info")
        .eq("fahrer", fahrer)
        .eq("datum", datum)
        .maybeSingle();

    if (error) {
        console.error(error);
        zeigeMeldung("❌ Zellinformation konnte nicht geladen werden");
        return;
    }

    document.getElementById("zellenInfoTitel")
        .textContent = fahrer + " | " + datum;

    document.getElementById("zellenInfoText")
        .value = data?.info || "";

    zellenInfoZaehlen();

    document.getElementById("zellenInfoOverlay")
        .style.display = "flex";
}
function zellenInfoSchliessen() {
    document.getElementById("zellenInfoOverlay")
        .style.display = "none";
}
async function zellenInfoSpeichern() {
    const fahrer = aktuellerFahrer;
    const datum = aktuellesDatum;

    const info = document
        .getElementById("zellenInfoText")
        .value.trim();

    if (info.length > 500) {
        zeigeMeldung("⚠️ Maximal 500 Zeichen erlaubt");
        return;
    }
document.getElementById("zellenInfoOverlay")
    .style.display = "none";
    zellenInfoBestaetigungOffen = true;
 bestaetigeDplAenderung(
    fahrer,
    datum,
    "Bisherige Zellinformation",
    "Zellinformation speichern (" + info.length + " Zeichen)",
  async function () {
      zellenInfoBestaetigungOffen = false;
    try {
        const { error } = await supabaseClient
            .from("DPL_Zelleninfo")
            .upsert(
                {
                    fahrer: fahrer,
                    datum: datum,
                    info: info,
                    updated_at: new Date().toISOString()
                },
                {
                    onConflict: "fahrer,datum"
                }
            );

        if (error) throw error;
await ladeZellenInformationen();
ladePlan();
        zellenInfoSchliessen();

        zeigeMeldung("✅ Zellinformation gespeichert");

  } catch (error) {
    console.error(error);

    document.getElementById("zellenInfoOverlay")
        .style.display = "flex";

    zeigeMeldung(
        "❌ Zellinformation konnte nicht gespeichert werden"
    );
}

}
);
}

function zellenKontextmenueOeffnen(event, fahrer, datum) {
    event.preventDefault();
    event.stopPropagation();
// Alte Zusatzdienst-Auswahlliste entfernen
const alteZusatzListe =
    document.getElementById("zusatzdienstAuswahl");

if (alteZusatzListe) {
    alteZusatzListe.remove();
}
    aktuellerFahrer = fahrer;
    aktuellesDatum = datum;
const teilung = aktiveDienstteilungen.find(t =>
    t.datum === datum &&
    t.status === "Aktiv" &&
    (t.fahrer1 === fahrer || t.fahrer2 === fahrer)
);

const teilungButton =
    document.getElementById("kontextTeilungAufheben");

teilungButton.style.display =
    teilung ? "block" : "none";
    const hatZusatzdienst = aktiveZusatzdienste.some(z =>
    z.fahrer === fahrer &&
    z.datum === datum &&
    z.status === "Aktiv"
);

const zusatzButton =
    document.getElementById("kontextZusatzdienstEntfernen");

if (zusatzButton) {
    zusatzButton.style.display =
        hatZusatzdienst ? "block" : "none";
}
    const menue = document.getElementById("zellenKontextmenue");

    menue.style.left = Math.min(
        event.clientX,
        window.innerWidth - 220
    ) + "px";

    menue.style.top = Math.min(
        event.clientY,
        window.innerHeight - 60
    ) + "px";

    menue.style.display = "block";
}
function kontextZusatzdienstAuswaehlen() {
    const zusatzdienste = aktiveZusatzdienste.filter(z =>
        z.fahrer === aktuellerFahrer &&
        z.datum === aktuellesDatum &&
        z.status === "Aktiv"
    );

    if (zusatzdienste.length === 0) {
        zeigeMeldung("❌ Kein aktiver Zusatzdienst vorhanden");
        return;
    }
async function kontextZusatzdienstAufheben(zusatz) {
    if (!zusatz || zusatz.status !== "Aktiv") {
        zeigeMeldung("❌ Kein aktiver Zusatzdienst ausgewählt");
        return;
    }

    const { data, error } = await supabaseClient.rpc(
        "dpl_zelle_sperren",
        {
            p_fahrer: zusatz.fahrer,
            p_datum: zusatz.datum
        }
    );

    if (error || data !== true) {
        zeigeMeldung("🔒 Fahrerzelle ist bereits gesperrt");
        return;
    }
zusatzdienstAufhebenSperre = {
    fahrer: zusatz.fahrer,
    datum: zusatz.datum
};
    bestaetigeDplAenderung(
    zusatz.fahrer,
    zusatz.datum,
    "➕ Zusatzdienst: " + zusatz.dienst,
    "Zusatzdienst aufheben: " + zusatz.dienst +
        "<br>Dienst wird wieder offen",
    async function () {
        try {
            const { error } = await supabaseClient.rpc(
                "dpl_zusatzdienst_aufheben",
                {
                    p_zusatzdienst_id: zusatz.id
                }
            );

            if (error) throw error;

            await ladePlanung();
            await ladeGespeicherteOffeneDienste();
            await ladeAktiveZusatzdienste();

            ladePlan();
            offeneDiensteAnzeigen();

            zeigeMeldung("✅ Zusatzdienst aufgehoben");

        } catch (error) {
            console.error(error);
            zeigeMeldung("❌ Zusatzdienst konnte nicht aufgehoben werden");

    } finally {
    try {
        const { error: freigabeFehler } =
            await supabaseClient.rpc(
                "dpl_zelle_freigeben",
                {
                    p_fahrer: zusatz.fahrer,
                    p_datum: zusatz.datum
                }
            );

        if (freigabeFehler) {
            console.error(
                "Zusatzdienst-Sperre konnte nicht freigegeben werden:",
                freigabeFehler
            );
        }
    } finally {
        zusatzdienstAufhebenSperre = null;
    }
        }   
    }
);
}
    const menue = document.getElementById("zellenKontextmenue");

    const alteListe =
    document.getElementById("zusatzdienstAuswahl");

if (alteListe) {
    alteListe.remove();
}

const liste = document.createElement("div");
liste.id = "zusatzdienstAuswahl";

liste.style.borderTop = "1px solid #ccc";
liste.style.marginTop = "6px";
liste.style.paddingTop = "6px";

menue.appendChild(liste);

    zusatzdienste.forEach(z => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "🗑️ " + z.dienst;
        button.style.display = "block";

  button.onclick = function () {
    menue.style.display = "none";
    kontextZusatzdienstAufheben(z);
};
     liste.appendChild(button);
    });
}
async function kontextEintragEntfernen() {
    document.getElementById("zellenKontextmenue")
        .style.display = "none";

    const { data, error } = await supabaseClient.rpc(
        "dpl_zelle_sperren",
        {
            p_fahrer: aktuellerFahrer,
            p_datum: aktuellesDatum
        }
    );

    if (error || data !== true) {
        zeigeMeldung("🔒 Diese Zelle wird bereits bearbeitet");
        return;
    }
kontextEntfernenAktiv = true;
    entferneEintrag();
}
document.addEventListener("click", function (event) {
    const menue = document.getElementById("zellenKontextmenue");

    if (menue && !menue.contains(event.target)) {
        menue.style.display = "none";
    }
});
async function entfernenAuswahl(aktion) {

    if (!["dienst", "fahrzeug", "beides"].includes(aktion)) {
        return;
    }

    const key = getKey(
        aktuellerFahrer,
        aktuellesDatum
    );

const eintrag = plan[key];

const tag = new Date(aktuellesDatum + "T00:00:00");

const wochentag = [
    "Sonntag", "Montag", "Dienstag",
    "Mittwoch", "Donnerstag",
    "Freitag", "Samstag"
][tag.getDay()];

const matrixEintrag = wochenmatrix.find(m =>
    m.fahrer === aktuellerFahrer &&
    m.wochentag === wochentag
);

const istFeiertag = !!oesterreichischerFeiertag(tag);

let dienst = "";
let fahrzeug = "";

if (eintrag?.art === "Dienst") {

    dienst = eintrag.dienst || "";
    fahrzeug = eintrag.fahrzeug || "";

} else if (eintrag?.art === "Leer") {

    // Bereits entfernter Dienst bleibt gespeichert,
    // darf aber nicht erneut als eingeteilt gelten.
    dienst = "";
    fahrzeug = eintrag.fahrzeug || "";

} else if (!eintrag && !istFeiertag) {

    dienst = matrixEintrag?.dienst || "";
    fahrzeug = matrixEintrag?.fahrzeug || "";

}


const hatDienst = !!dienst;
const hatFahrzeug = !!fahrzeug;
// Dienstbezeichnung für die offene-Dienste-Ermittlung erhalten
const urspruenglicherDienst =
    eintrag?.dienst ||
    dienst ||
    "";
if (aktion === "dienst" && !hatDienst) {
    zeigeMeldung("Kein Dienst vorhanden.");
    await entfernenAuswahlAbbrechen();
    return;
}

if (aktion === "fahrzeug" && !hatFahrzeug) {
    zeigeMeldung("Kein Fahrzeug vorhanden.");
    await entfernenAuswahlAbbrechen();
    return;
}

if (aktion === "beides" && !hatDienst && !hatFahrzeug) {
    zeigeMeldung("Kein Eintrag vorhanden.");
    await entfernenAuswahlAbbrechen();
    return;
}

// Vor jeder Änderung bestehende Zellensperre prüfen
const { data: hatSperre, error: sperrFehler } =
    await supabaseClient.rpc("dpl_hat_sperre", {
        p_fahrer: aktuellerFahrer,
        p_datum: aktuellesDatum
    });

if (sperrFehler || hatSperre !== true) {
    console.error("Sperrprüfung:", sperrFehler);

    zeigeMeldung(
        "Entfernen nicht möglich: Bearbeitungssperre fehlt."
    );

    await entfernenAuswahlAbbrechen();
    return;
}
    // Neue Zellwerte entsprechend der Auswahl
const daten = {
    fahrer: aktuellerFahrer,
    datum: aktuellesDatum,
    art: aktion === "fahrzeug" && hatDienst ? "Dienst" : "Leer",
    dienst: urspruenglicherDienst,
    fahrzeug: aktion === "dienst" ? fahrzeug : ""
};
   try {

    let ergebnis;

    if (eintrag?.id) {

        ergebnis = await supabaseClient
            .from("Planung")
            .update(daten)
            .eq("id", eintrag.id);

    } else {

        ergebnis = await supabaseClient
            .from("Planung")
            .insert([daten]);

    }

    if (ergebnis.error) {
        console.error(
            "Fehler beim Entfernen:",
            ergebnis.error
        );

        zeigeMeldung(
            "Entfernen konnte nicht gespeichert werden."
        );

        return;
    }

    await ladePlanung();
    await ladeGespeicherteOffeneDienste();
    ladePlan();

    document.getElementById("entfernenAuswahlOverlay")
        .style.display = "none";

    schliessenModal();

    const meldungen = {
        dienst: "Dienst entfernt.",
        fahrzeug: "Fahrzeug entfernt.",
        beides: "Dienst und Fahrzeug entfernt."
    };

    zeigeMeldung(meldungen[aktion]);

} catch (error) {

    console.error("Entfernen fehlgeschlagen:", error);

    zeigeMeldung(
        "Fehler beim Entfernen. Bitte erneut versuchen."
    );

} finally {

    await entfernenSperreFreigeben();

}
}
async function entfernenSperreFreigeben() {

    if (!kontextEntfernenAktiv) {
        return;
    }

    kontextEntfernenAktiv = false;

    const { error } = await supabaseClient.rpc(
        "dpl_zelle_freigeben",
        {
            p_fahrer: aktuellerFahrer,
            p_datum: aktuellesDatum
        }
    );

    if (error) {
        console.error(
            "Sperre konnte nicht freigegeben werden:",
            error
        );
    }
}
async function entfernenAuswahlAbbrechen() {

    document.getElementById("entfernenAuswahlOverlay")
        .style.display = "none";

    await entfernenSperreFreigeben();
}
function entferneEintrag() {
// Gespeicherte Abwesenheiten nur über die Fehlzeitenverwaltung entfernen
const fehlzeit = findeFehlzeit(
    aktuellerFahrer,
    aktuellesDatum
);

if (fehlzeit) {
    zeigeMeldung(
        "Abwesenheit kann hier nicht entfernt werden. " +
        "Bitte die Fehlzeitenverwaltung verwenden."
    );
       if (kontextEntfernenAktiv) {
        kontextEntfernenAktiv = false;

        supabaseClient.rpc(
            "dpl_zelle_freigeben",
            {
                p_fahrer: aktuellerFahrer,
                p_datum: aktuellesDatum
            }
        ).then(({ error }) => {
            if (error) {
                console.error(
                    "Sperre konnte nicht freigegeben werden:",
                    error
                );
            }
        });
    }
    return;
}
    const key = getKey(
        aktuellerFahrer,
        aktuellesDatum
    );

    const eintrag = plan[key];

    const istFrei = eintrag?.art === "Frei";
// Bei normalen Einträgen Entfernen-Auswahl anzeigen
if (!istFrei) {
    document.getElementById("entfernenAuswahlOverlay")
        .style.display = "flex";
    return;
}
    zeigeKonflikt(
        istFrei ? "Frei entfernen" : "Eintrag entfernen",
        istFrei
            ? "Frei entfernen und vorherigen Dienst wiederherstellen?"
            : "Eintrag wirklich entfernen?",
        "Entfernen",

        async function () {
            try {
const { data: hatSperre, error: sperrFehler } =
    await supabaseClient.rpc("dpl_hat_sperre", {
        p_fahrer: aktuellerFahrer,
        p_datum: aktuellesDatum
    });

if (sperrFehler || hatSperre !== true) {
    console.error("Sperrprüfung:", sperrFehler);

    zeigeMeldung(
        "🔒 Entfernen nicht möglich: Bearbeitungssperre fehlt"
    );

    return;
}
            if (istFrei && eintrag.dienst) {

                const { error } =
                    await supabaseClient
                        .from("Planung")
                        .update({
                            art: "Dienst"
                        })
                        .eq("fahrer", aktuellerFahrer)
                        .eq("datum", aktuellesDatum);

                if (error) {
                    console.log(error);
                    zeigeMeldung("❌ Fehler beim Wiederherstellen");
                    return;
                }

            } else {
const wochentag = [
    "Sonntag", "Montag", "Dienstag",
    "Mittwoch", "Donnerstag",
    "Freitag", "Samstag"
][new Date(aktuellesDatum + "T00:00:00").getDay()];

const matrixEintrag = wochenmatrix.find(m =>
    m.fahrer === aktuellerFahrer &&
    m.wochentag === wochentag
);

const istFeiertag = !!oesterreichischerFeiertag(
    new Date(aktuellesDatum + "T00:00:00")
);

const matrixDienstVerfuegbar =
    !istFeiertag &&
    !!matrixEintrag?.dienst &&
    !findeDienstKonflikt(
        matrixEintrag.dienst,
        aktuellesDatum,
        aktuellerFahrer
    );

const entfernterDienst =
    eintrag?.dienst ||
    (matrixDienstVerfuegbar ? matrixEintrag.dienst : "") ||
    "";
const daten = {
    fahrer: aktuellerFahrer,
    datum: aktuellesDatum,
    art: "Leer",
   dienst: entfernterDienst,
    fahrzeug: ""
};

let ergebnis;

if (eintrag?.id) {

    ergebnis = await supabaseClient
        .from("Planung")
        .update(daten)
        .eq("id", eintrag.id);

} else {

    ergebnis = await supabaseClient
        .from("Planung")
        .insert([daten]);

}

const error = ergebnis.error;

                if (error) {
                    console.log(error);
                    zeigeMeldung("❌ Fehler beim Entfernen");
                    return;
                }

            }

            await ladePlanung();
            await ladeFehlzeiten();

            ladePlan();
            schliessenModal();

            zeigeMeldung(
                istFrei && eintrag?.dienst
                    ? "✅ Dienst wiederhergestellt"
                    : "✅ Eintrag entfernt"
            );

            } finally {
                if (kontextEntfernenAktiv) {
                    kontextEntfernenAktiv = false;

                    const { error } = await supabaseClient.rpc(
                        "dpl_zelle_freigeben",
                        {
                            p_fahrer: aktuellerFahrer,
                            p_datum: aktuellesDatum
                        }
                    );

                    if (error) {
                        console.error(
                            "Sperre konnte nicht freigegeben werden:",
                            error
                        );
                    }
                }
            }
        }
    );
}
async function kontextDienstteilungAufheben() {
    document.getElementById("zellenKontextmenue")
        .style.display = "none";

    const teilung = aktiveDienstteilungen.find(t =>
        t.datum === aktuellesDatum &&
        t.status === "Aktiv" &&
        (
            t.fahrer1 === aktuellerFahrer ||
            t.fahrer2 === aktuellerFahrer
        )
    );

    if (!teilung) {
        zeigeMeldung("❌ Keine aktive Dienstteilung gefunden");
        return;
    }

   const sperrenErfolgreich = await teilungSperrenSetzen(
    teilung.fahrer1,
    teilung.fahrer2,
    teilung.datum
);

if (!sperrenErfolgreich) {
    return;
}

 bestaetigeDplAenderung(
    teilung.fahrer1 + " / " + teilung.fahrer2,
    teilung.datum,
    "✂️ Geteilter Dienst: " + teilung.dienst,
    "Teilung aufheben: " + teilung.dienst +
        "<br>Vollständiger Dienst wird wieder offen",
    async function () {
        try {
            const { error } = await supabaseClient.rpc(
                "dpl_dienstteilung_aufheben",
                {
                    p_teilung_id: teilung.id
                }
            );

            if (error) throw error;

            await ladePlanung();
            await ladeGespeicherteOffeneDienste();
            await ladeAktiveDienstteilungen();

            ladePlan();
            offeneDiensteAnzeigen();
            zeigeMeldung("✅ Dienstteilung aufgehoben");

        } catch (error) {
            console.error(error);
            zeigeMeldung("❌ Dienstteilung konnte nicht aufgehoben werden");

        } finally {
            await teilungSperrenFreigeben();
        }
    }
);
}
async function pruefePlanStand() {

    if (!urspruenglicherPlanStand) {
        return false;
    }

    const { data, error } = await supabaseClient
        .from("Planung")
        .select("id, updated_at")
        .eq("fahrer", aktuellerFahrer)
        .eq("datum", aktuellesDatum);

    if (error) {
        console.error(error);
        return false;
    }

    const eintrag = data?.find(
        e => e.id === urspruenglicherPlanStand.id
    );

    if (urspruenglicherPlanStand.id === null) {
        return data.length === 0;
    }

    if (!eintrag) {
        return false;
    }

    return eintrag.updated_at ===
        urspruenglicherPlanStand.updated_at;
}
async function speicherePlanEintrag(
    key,
    art,
    dienst,
    fahrzeug,
    alterEintrag
) {
    const { data: hatSperre, error: sperrFehler } =
        await supabaseClient.rpc("dpl_hat_sperre", {
            p_fahrer: aktuellerFahrer,
            p_datum: aktuellesDatum
        });

    if (sperrFehler || hatSperre !== true) {
        console.error("Sperrprüfung:", sperrFehler);

        zeigeMeldung(
            "🔒 Speichern nicht möglich: Bearbeitungssperre fehlt"
        );

        return;
    }
    const planStandAktuell = await pruefePlanStand();

if (!planStandAktuell) {
    zeigeMeldung(
        "⚠️ Die Planung wurde zwischenzeitlich verändert. Bitte neu laden."
    );
    return;
}
    const daten = {
        fahrer: aktuellerFahrer,
        datum: aktuellesDatum,
        art: art,
        dienst: dienst || alterEintrag?.dienst || "",
        fahrzeug: fahrzeug || alterEintrag?.fahrzeug || ""
    };
if (
    art === "Dienst" &&
    dienst &&
    alterEintrag?.art === "Dienst" &&
    alterEintrag.dienst !== dienst
) {

    const { error } = await supabaseClient.rpc(
        "dpl_aenderung_speichern",
        {
            p_fahrer: aktuellerFahrer,
            p_datum: aktuellesDatum,
            p_neuer_dienst: dienst,
            p_fahrzeug: fahrzeug,
            p_plan_id: urspruenglicherPlanStand?.id || null,
            p_plan_updated_at:
                urspruenglicherPlanStand?.updated_at || null,
            p_matrix_updated_at:
                urspruenglicherPlanStand?.matrix_updated_at || null
        }
    );

if (error) {
    console.error(error);

    if (
        error.code === "23505" &&
        error.message?.includes(
            "dpl_planung_datum_dienst_unique"
        )
    ) {
        zeigeMeldung(
            "❌ ACHTUNG! Doppelzuweisung nicht möglich."
        );
    } else {
        zeigeMeldung(
            "❌ Dienstwechsel konnte nicht gespeichert werden"
        );
    }

    return;
}

    await ladePlanung();
    await ladeGespeicherteOffeneDienste();

    await schliessenModal();
    ladePlan();

    zeigeMeldung("✅ Dienst gespeichert");
    return;
}
    let ergebnis;

    if (alterEintrag?.id) {

        // Vorhandenen Datensatz aktualisieren
        ergebnis = await supabaseClient
            .from("Planung")
            .update(daten)
            .eq("id", alterEintrag.id)
        .select("id");

    } else {

        // Neuen Datensatz anlegen
        ergebnis = await supabaseClient
            .from("Planung")
            .insert([daten]);

    }
if (
    !ergebnis.error &&
    alterEintrag?.id &&
    (!ergebnis.data || ergebnis.data.length === 0)
) {
    zeigeMeldung(
        "❌ Kein Planungseintrag aktualisiert"
    );
    return;
}
  if (ergebnis.error) {
    console.error(ergebnis.error);

    if (
        ergebnis.error.code === "23505" &&
        ergebnis.error.message?.includes(
            "dpl_planung_datum_dienst_unique"
        )
    ) {
        zeigeMeldung(
            "❌  ACHTUNG! Doppelzuweisung nicht möglich."
        );
    } else {
        zeigeMeldung(
            "❌ Fehler beim Speichern"
        );
    }

    return;
}
    // Aktuelle Planung aus Supabase neu laden
    await ladePlanung();

    schliessenModal();

    ladePlan();

    zeigeMeldung(
        "✅ Dienst gespeichert"
    );
}
async function speichernZelle() {

    const art =
        document.getElementById("artInput").value;
if (art !== "Dienst" && art !== "Frei") {
    zeigeMeldung(
        "❌ Ungültige Einteilungsart. Bitte Dienst oder Frei auswählen."
    );
    return;
}
    const dienst =
        document.getElementById("dienstInput").value;

    const fahrzeug =
        document.getElementById("fahrzeugInput").value;

    const key =
        getKey(aktuellerFahrer, aktuellesDatum);

    const alterEintrag = plan[key];
const vorhandeneFehlzeit = findeFehlzeit(
    aktuellerFahrer,
    aktuellesDatum
);

if (vorhandeneFehlzeit) {
    zeigeMeldung(
        "⚠️ Bitte die Abwesenheit über den Fehlzeit-Button entfernen."
    );
    return;
}
   const alterWert =
    alterEintrag?.art === "Dienst"
        ? "Dienst: " + (alterEintrag.dienst || "") +
          " | Fahrzeug: " + (alterEintrag.fahrzeug || "")
        : (alterEintrag?.art || "Leer");

const neuerWert =
    art === "Dienst"
        ? "Dienst: " + dienst +
          " | Fahrzeug: " + fahrzeug
        : art;

    if (alterWert === neuerWert) {
        zeigeMeldung("Keine Änderung vorhanden");
        return;
    }

    const speichern = async function () {

        await speicherePlanEintrag(
            key,
            art,
            dienst,
            fahrzeug,
            alterEintrag
        );

    };

    const bestaetigen = function () {

        bestaetigeDplAenderung(
            aktuellerFahrer,
            aktuellesDatum,
            alterWert,
            neuerWert,
            speichern
        );

    };
if (art === "Dienst" && fahrzeug) {

    const fahrzeugKonflikt = findeFahrzeugKonflikt(
        fahrzeug,
        aktuellesDatum,
        aktuellerFahrer
    );

if (fahrzeugKonflikt) {
    zeigeKonflikt(
        "⚠️ Fahrzeug bereits zugeordnet",
        "Dieses Fahrzeug ist am " +
        aktuellesDatum +
        " bereits bei " +
        fahrzeugKonflikt +
        " eingeteilt.<br><br>" +
        "Eine Doppelzuweisung ist nicht erlaubt.",
        "Verstanden",
        () => {}
    );
    return;
}
}
    if (art === "Dienst" && dienst) {

        const konflikt = findeDienstKonflikt(
            dienst,
            aktuellesDatum,
            aktuellerFahrer
        );

if (konflikt) {

    zeigeMeldung(
        "❌ Dienst " + dienst +
        " ist am " + aktuellesDatum +
        " bereits bei " + konflikt +
        " eingeteilt. Doppelzuweisung nicht erlaubt."
    );

    return;
}
    }

    bestaetigen();
}
/* ==========================
   OFFENE DIENSTE
========================== */
let gespeicherteOffeneDienste = [];
let aktiveDienstteilungen = [];
let aktiveZusatzdienste = [];
let zellenInformationen = [];

async function ladeZellenInformationen() {
    const { data, error } = await supabaseClient
        .from("DPL_Zelleninfo")
        .select("fahrer, datum, info");

    if (error) {
        console.error(
            "Fehler beim Laden der Zellinformationen:",
            error
        );
        return;
    }

    zellenInformationen = data || [];
}
async function ladeAktiveZusatzdienste() {
    const { data, error } = await supabaseClient
        .from("DPL_Zusatzdienste")
        .select("*")
        .eq("status", "Aktiv");

    if (error) {
        console.error(
            "Fehler beim Laden der Zusatzdienste:",
            error
        );
        return;
    }

    aktiveZusatzdienste = data || [];
}
async function ladeAktiveDienstteilungen() {

    const { data, error } = await supabaseClient
        .from("Dienstteilungen")
        .select("*")
        .eq("status", "Aktiv");

    if (error) {
        console.error(
            "Fehler beim Laden der Dienstteilungen:",
            error
        );
        return;
    }

    aktiveDienstteilungen = data || [];
}
async function ladeGespeicherteOffeneDienste() {

    const { data, error } =
        await supabaseClient
            .from("Offene_Dienste")
            .select("datum, dienst");

    if (error) {
        console.log(error);

        zeigeMeldung(
            "Fehler beim Laden offener Dienste"
        );

        return;
    }

    gespeicherteOffeneDienste = data || [];

}
function offeneDiensteErmitteln() {

    const liste = [];
const vonDatum = document.getElementById("von").value;
const bisDatum = document.getElementById("bis").value;

const von = new Date(vonDatum + "T00:00:00");
const bis = new Date(bisDatum + "T00:00:00");
    if (!isNaN(von.getTime()) && !isNaN(bis.getTime())) {

    const tag = new Date(von);

    while (tag <= bis) {

        if (oesterreichischerFeiertag(tag)) {

            const datum =
                tag.getFullYear() + "-" +
                String(tag.getMonth() + 1).padStart(2, "0") + "-" +
                String(tag.getDate()).padStart(2, "0");

            const wochentag = [
                "Sonntag", "Montag", "Dienstag",
                "Mittwoch", "Donnerstag",
                "Freitag", "Samstag"
            ][tag.getDay()];

            wochenmatrix
                .filter(m => m.wochentag === wochentag && m.dienst)
                .forEach(m => {

                    if (!istDienstVerplant(m.dienst, datum)) {
                        liste.push({
                            datum: datum,
                            dienst: m.dienst
                        });
                    }

                });
        }

        tag.setDate(tag.getDate() + 1);
    }
}
    for (const key in plan) {

        const eintrag = plan[key];

        const fahrerName =
            key.split("_")[0];

        const datum =
            key.split("_")[1];

        const datumObj =
            new Date(datum);

        const wochentag =
            [
                "Sonntag",
                "Montag",
                "Dienstag",
                "Mittwoch",
                "Donnerstag",
                "Freitag",
                "Samstag"
            ][datumObj.getDay()];

        const wmEintrag =
            wochenmatrix.find(
                w =>
                    w.fahrer === fahrerName &&
                    w.wochentag === wochentag
            );

        let dienstName =
            eintrag?.dienst;

        if (!dienstName) {

            dienstName =
                wmEintrag?.dienst || "";

        }

if (
    istAbwesenheit(eintrag.art) ||
    eintrag.art === "Leer"
) {

    if (
        wmEintrag?.dienst &&
        !istDienstVerplant(
            wmEintrag.dienst,
            datum
        )
    ) {

        liste.push({
            datum: datum,
            dienst: wmEintrag.dienst
        });

    }

    if (
        eintrag.dienst &&
        eintrag.dienst !== wmEintrag?.dienst &&
        !istDienstVerplant(
            eintrag.dienst,
            datum
        )
    ) {

        liste.push({
            datum: datum,
            dienst: eintrag.dienst
        });

    }

}
    else if (
    eintrag.art === "Dienst" &&
    wmEintrag?.dienst &&
    wmEintrag.dienst !== eintrag.dienst &&
    !istDienstVerplant(
        wmEintrag.dienst,
        datum
    )
)      
     {

            liste.push({
                datum: datum,
                dienst: wmEintrag.dienst
            });

        }

    }
fehlzeiten.forEach(fehlzeit => {
    let datum = new Date(`${fehlzeit.von}T00:00:00`);
    const bis = new Date(`${fehlzeit.bis}T00:00:00`);

    while (datum <= bis) {
        const datumText =
            datum.getFullYear() +
            "-" +
            String(datum.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(datum.getDate()).padStart(2, "0");

        const planEintrag =
            plan[getKey(fehlzeit.fahrer, datumText)];

        const wochentag = [
            "Sonntag",
            "Montag",
            "Dienstag",
            "Mittwoch",
            "Donnerstag",
            "Freitag",
            "Samstag"
        ][datum.getDay()];

        const wochenEintrag =
            wochenmatrix.find(
                eintrag =>
                    eintrag.fahrer === fehlzeit.fahrer &&
                    eintrag.wochentag === wochentag
            );

        const betroffeneDienste = [
            planEintrag?.art === "Dienst"
                ? planEintrag.dienst
                : "",
            wochenEintrag?.dienst || ""
        ];

        betroffeneDienste.forEach(dienst => {
            if (
                dienst &&
                !istDienstVerplant(dienst, datumText)
            ) {
                liste.push({
                    datum: datumText,
                    dienst: dienst
                });
            }
        });

        datum.setDate(datum.getDate() + 1);
    }
});
    // Gespeicherte offene Dienste ergänzen
gespeicherteOffeneDienste.forEach(eintrag => {

    if (
        eintrag.dienst &&
        !istDienstVerplant(
            eintrag.dienst,
            eintrag.datum
        )
    ) {

        liste.push({
            datum: eintrag.datum,
            dienst: eintrag.dienst
        });

    }

});
const eindeutig = [];

liste.forEach(eintrag => {

    const vorhanden =
        eindeutig.find(
            e =>
                e.datum === eintrag.datum &&
                e.dienst === eintrag.dienst
        );

    if (!vorhanden) {

        eindeutig.push(
            eintrag
        );

    }

});


return eindeutig;

}
function offeneWocheZurueck() {

    if (!offeneWocheStart) return;

    const vonWert =
        document.getElementById("von").value;

    const ersterMontag = ermittleWochenMontag(
        new Date(vonWert + "T00:00:00")
    );

    const vorherigerMontag = new Date(offeneWocheStart);
    vorherigerMontag.setDate(
        vorherigerMontag.getDate() - 7
    );

    if (vorherigerMontag < ersterMontag) {
        return;
    }

    offeneWocheStart = vorherigerMontag;
    offeneDiensteAnzeigen();
}
function offeneWocheWeiter() {

    if (!offeneWocheStart) return;

    const bisWert =
        document.getElementById("bis").value;

    const letzterMontag = ermittleWochenMontag(
        new Date(bisWert + "T00:00:00")
    );

    const naechsterMontag = new Date(offeneWocheStart);
    naechsterMontag.setDate(
        naechsterMontag.getDate() + 7
    );

    if (naechsterMontag > letzterMontag) {
        return;
    }

    offeneWocheStart = naechsterMontag;
    offeneDiensteAnzeigen();
}

function offeneDiensteAnzeigen() {

    const container =
        document.getElementById("offeneDienste");

    if (!container) return;

    container.innerHTML = "";

    const standort =
    document.getElementById("offeneDiensteStandort").value;
const vonWert = document.getElementById("von").value;
const bisWert = document.getElementById("bis").value;

const vonDatum = new Date(vonWert + "T00:00:00");
const bisDatum = new Date(bisWert + "T00:00:00");

if (
    isNaN(vonDatum.getTime()) ||
    isNaN(bisDatum.getTime()) ||
    vonDatum > bisDatum
) {
    return;
}

const ersterMontag = ermittleWochenMontag(vonDatum);
const letzterMontag = ermittleWochenMontag(bisDatum);

if (
    !offeneWocheStart ||
    offeneWocheStart < ersterMontag ||
    offeneWocheStart > letzterMontag
) {
    offeneWocheStart = ersterMontag;
}
    const wochenEnde = new Date(offeneWocheStart);
wochenEnde.setDate(wochenEnde.getDate() + 6);

const datumFormat = datum =>
    datum.toLocaleDateString("de-AT", {
        day: "2-digit",
        month: "2-digit"
    });

document.getElementById("offeneWocheAnzeige").textContent =
    "KW " + getKW(offeneWocheStart) +
    " (" + datumFormat(offeneWocheStart) +
    " - " + datumFormat(wochenEnde) + ")";
const liste = offeneDiensteErmitteln().filter(eintrag => {
const dienstDatum = new Date(
    eintrag.datum + "T00:00:00"
);

if (
    dienstDatum < offeneWocheStart ||
    dienstDatum > wochenEnde
) {
    return false;
}
    if (standort === "Alle") {
        return true;
    }

    const dienst = dienste.find(d =>
        d.bezeichnung === eintrag.dienst
    );

    return dienst?.standort === standort;
});
const wochenContainer = document.createElement("div");
wochenContainer.className = "offeneWoche";

const wochentage = [
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag",
    "Sonntag"
];

wochentage.forEach(wochentag => {
    const spalte = document.createElement("div");
    spalte.className = "offenerTag";

    const titel = document.createElement("div");
    titel.className = "offenerTagTitel";
    titel.textContent = wochentag;

    spalte.appendChild(titel);
    wochenContainer.appendChild(spalte);
});

container.appendChild(wochenContainer);
    liste.forEach(eintrag => {

        const element =
            document.createElement("div");

        element.className = "offen";

        element.draggable = true;

        const datumObj =
            new Date(eintrag.datum + "T00:00:00");

        const datumText =
            datumObj.toLocaleDateString("de-DE");

        const datumAnzeige =
            document.createElement("div");

        datumAnzeige.textContent = datumText;

        const dienstAnzeige =
            document.createElement("div");

        dienstAnzeige.textContent = eintrag.dienst;

        element.appendChild(datumAnzeige);
        element.appendChild(dienstAnzeige);
element.addEventListener("dragstart", function(event) {

    event.dataTransfer.setData(
        "text/plain",
        JSON.stringify({
            datum: eintrag.datum,
            dienst: eintrag.dienst
        })
    );

    event.dataTransfer.effectAllowed = "move";

    // Dienst wurde aufgenommen
    document.body.classList.add("dienst-wird-gezogen");

});

element.addEventListener("dragend", function() {

    // Drag-and-drop beendet oder abgebrochen
    document.body.classList.remove("dienst-wird-gezogen");

});

 const datumObjekt = new Date(
    eintrag.datum + "T00:00:00"
);

const wochentagIndex =
    (datumObjekt.getDay() + 6) % 7;

const zielSpalte =
    wochenContainer.children[wochentagIndex];

zielSpalte.appendChild(element);

    });

}
let dragDropDaten = null;
let dienstVerschiebeDaten = null;
function dienstVerschiebenStarten(event, quellfahrer, datum, dienst) {

    if (!quellfahrer || !datum || !dienst) {
        event.preventDefault();
        return;
    }

    event.dataTransfer.setData(
        "text/plain",
        JSON.stringify({
            typ: "dienstverschiebung",
            quellfahrer: quellfahrer,
            datum: datum,
            dienst: dienst
        })
    );

    event.dataTransfer.effectAllowed = "move";
}
async function dienstAblegen(event, fahrer, datum) {

    event.preventDefault();
    event.stopPropagation();
if (
    document.getElementById("modalOverlay").style.display === "flex"
) {
    zeigeMeldung(
        "⚠️ Bitte zuerst die geöffnete Zellenbearbeitung schließen"
    );
    return;
}
    if (
    document.getElementById("dragDropOverlay").style.display === "flex"
) {
    zeigeMeldung(
        "⚠️ Bitte zuerst die aktuelle Dienstzuweisung abschließen"
    );
    return;
}
    const datenText =
        event.dataTransfer.getData("text/plain");

    if (!datenText) return;

    let daten;

    try {
        daten = JSON.parse(datenText);
    } catch (error) {
        zeigeMeldung("Ungültige Dienstdaten");
        return;
    }

    if (!daten.dienst || !daten.datum) {
        return;
    }
        if (daten.datum !== datum) {
        zeigeMeldung(
            "Dienst gehört zu einem anderen Datum"
        );
        return;
    }
    if (daten.typ === "dienstverschiebung") {
if (daten.quellfahrer === fahrer) {
    zeigeMeldung(
        "⚠️ Der Dienst ist diesem Fahrer bereits zugewiesen."
    );
    return;
}

        const sperrenErfolgreich = await verschiebeSperrenSetzen(
    daten.quellfahrer,
    fahrer,
    datum
);

if (!sperrenErfolgreich) {
    return;
}
        dienstVerschiebeDaten = {
    quellfahrer: daten.quellfahrer,
    zielfahrer: fahrer,
    datum: datum,
    dienst: daten.dienst
};
 const zielKey = getKey(fahrer, datum);
const zielPlan = plan[zielKey];

const zielWochentag = [
    "Sonntag",
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag"
][new Date(datum + "T00:00:00").getDay()];

const zielMatrix = wochenmatrix.find(w =>
    w.fahrer === fahrer &&
    w.wochentag === zielWochentag
);

let zielDienst = "";

if (zielPlan) {
    if (zielPlan.art === "Dienst") {
        zielDienst = zielPlan.dienst || "";
    }
} else if (!oesterreichischerFeiertag(
    new Date(datum + "T00:00:00")
)) {
    zielDienst = zielMatrix?.dienst || "";
}       
if (zielDienst) {

    dienstVerschiebeDaten.bisherigerDienst = zielDienst;
    dienstVerschiebeDaten.zielPlanId =
        zielPlan?.id || null;

    document.getElementById("dragDropInfo").textContent =
        "Von: " + daten.quellfahrer +
        " | Zu: " + fahrer +
        " | Bisher: " + zielDienst +
        " | Neu: " + daten.dienst;

    document.getElementById("dragDropFahrzeugBereich")
        .style.display = "none";

    document.getElementById("dragDropOverlay")
        .style.display = "flex";

    return;
}
bestaetigeDplAenderung(
    daten.quellfahrer,
    datum,
    "Dienst: " + daten.dienst,
    "Verschieben zu: " + fahrer,
    async function () {

try {
    const { error } = await supabaseClient.rpc(
        "dpl_dienst_verschieben",
        {
            p_quellfahrer: daten.quellfahrer,
            p_zielfahrer: fahrer,
            p_datum: datum,
            p_dienst: daten.dienst
        }
    );

    if (error) {
        console.error(
            "Dienstverschiebung:",
            error
        );

     zeigeMeldung(
    "Dienst konnte nicht verschoben werden: " +
    (error.message || "Unbekannter Fehler.")
);

        return;
    }

    await ladePlanung();
    await ladeGespeicherteOffeneDienste();
    await ladeAktiveDienstteilungen();
    ladePlan();

    zeigeMeldung("✅ Dienst verschoben");

} catch (error) {
    console.error(error);

    zeigeMeldung(
        "❌ Fehler bei der Dienstverschiebung"
    );

} finally {
    await verschiebeSperrenFreigeben();
    dienstVerschiebeDaten = null;
}
    }
);

return;
    }

    const dienstKonflikt = findeDienstKonflikt(
    daten.dienst,
    datum,
    fahrer
);

if (dienstKonflikt) {
    zeigeMeldung(
        "❌ Dienst " + daten.dienst +
        " ist am " + datum +
        " bereits bei " + dienstKonflikt +
        " eingeteilt. Doppelzuweisung nicht erlaubt."
    );
    return;
}
const key = getKey(fahrer, datum);

const planEintrag = plan[key];

const wochentag = [
    "Sonntag",
    "Montag",
    "Dienstag",
    "Mittwoch",
    "Donnerstag",
    "Freitag",
    "Samstag"
][new Date(datum + "T00:00:00").getDay()];

const matrixEintrag = wochenmatrix.find(
    w =>
        w.fahrer === fahrer &&
        w.wochentag === wochentag
);
const aktuelleFehlzeit =
    findeFehlzeit(fahrer, datum);

const istFrei =
    planEintrag?.art === "Frei";

const istAbwesend =
    aktuelleFehlzeit !== null &&
    aktuelleFehlzeit !== undefined;
let bestehenderDienst = "";

if (planEintrag) {

    if (planEintrag.art === "Dienst") {
        bestehenderDienst = planEintrag.dienst || "";
    }

} else {
    const istFeiertag = !!oesterreichischerFeiertag(
        new Date(datum + "T00:00:00")
    );

    bestehenderDienst = istFeiertag
        ? ""
        : (matrixEintrag?.dienst || "");
}
console.log("Bestehender Dienst:", bestehenderDienst);
if (istAbwesend && !istFrei) {
    zeigeMeldung(
        "⚠️ Bitte die Abwesenheit über den Aktuell Abwesend - Button entfernen."
    );
    return;
}
 if (bestehenderDienst && !istFrei) {
const { data: sperreErhalten, error: sperrFehler } =
    await supabaseClient.rpc("dpl_zelle_sperren", {
        p_fahrer: fahrer,
        p_datum: datum
    });

if (sperrFehler || sperreErhalten !== true) {
    console.error("Drag & Drop Sperrprüfung:", sperrFehler);

    zeigeMeldung(
        "🔒 Diese Zelle wird bereits bearbeitet"
    );

    return;
}
     starteSperrVerlaengerung(fahrer, datum);
dragDropDaten = {
    fahrer: fahrer,
    datum: datum,
    dienst: daten.dienst,
    bisherigerDienst: bestehenderDienst,
    plan_id: planEintrag?.id || null,
    plan_updated_at: planEintrag?.updated_at || null,
    matrix_updated_at: matrixEintrag?.updated_at || null
};


const bisherigesFahrzeug =
    plan[key]?.fahrzeug ||
    matrixEintrag?.fahrzeug ||
    "";

ladeDragDropFahrzeuge(bisherigesFahrzeug);

document.getElementById("dragDropFahrzeugBereich")
    .style.display = "block";
    document.getElementById("dragDropInfo").textContent =
        "Fahrer: " + fahrer +
        " | Bisher: " + bestehenderDienst +
        " | Neu: " + daten.dienst;

    document.getElementById("dragDropOverlay")
        .style.display = "flex";

    return;
}

const { data: sperreLeer, error: fehlerLeer } =
    await supabaseClient.rpc("dpl_zelle_sperren", {
        p_fahrer: fahrer,
        p_datum: datum
    });

if (fehlerLeer || sperreLeer !== true) {
    console.error("Sperrprüfung:", fehlerLeer);

    zeigeMeldung(
        "🔒 Diese Zelle wird bereits bearbeitet"
    );

    return;
}
    dragDropDaten = {
    fahrer: fahrer,
    datum: datum,
    dienst: daten.dienst
};

starteSperrVerlaengerung(fahrer, datum);
const leerZellenDaten = {
    fahrer: fahrer,
    datum: datum,
    dienst: daten.dienst,
    fahrzeug: String(
        planEintrag?.fahrzeug ||
        matrixEintrag?.fahrzeug ||
        ""
    ),
    plan_id: planEintrag?.id || null,
    plan_updated_at: planEintrag?.updated_at || null,
    matrix_updated_at: matrixEintrag?.updated_at || null
};
bestaetigeDplAenderung(
    fahrer,
    datum,
    istFrei ? "Frei" : "Leer",
   "Dienst: " + daten.dienst +
" | Fahrzeug: " + (leerZellenDaten.fahrzeug || "-"),

    async function () {

        try {
            const { error } = await supabaseClient.rpc(
                "dpl_aenderung_speichern",
                {
                    p_fahrer: leerZellenDaten.fahrer,
                    p_datum: leerZellenDaten.datum,
                    p_neuer_dienst: leerZellenDaten.dienst,
                p_fahrzeug: leerZellenDaten.fahrzeug,
                    p_plan_id: leerZellenDaten.plan_id,
                    p_plan_updated_at: leerZellenDaten.plan_updated_at,
                    p_matrix_updated_at: leerZellenDaten.matrix_updated_at
                }
            );

            if (error) {
                console.error(error);
                zeigeMeldung("❌ Dienst konnte nicht zugewiesen werden");
                return;
            }

            await ladePlanung();
            await ladeGespeicherteOffeneDienste();
            await ladeAktiveDienstteilungen();
            ladePlan();

            zeigeMeldung("✅ Dienst zugewiesen");

        } catch (error) {
            console.error(error);
            zeigeMeldung("❌ Fehler bei der Dienstzuweisung");

        } finally {
            if (sperrIntervall !== null) {
                clearInterval(sperrIntervall);
                sperrIntervall = null;
            }

            await supabaseClient.rpc(
                "dpl_zelle_freigeben",
                {
                    p_fahrer: fahrer,
                    p_datum: datum
                }
            );

            dragDropDaten = null;
        }
    }
);
}

async function dragDropAbbrechen() {
if (sperrIntervall !== null) {
    clearInterval(sperrIntervall);
    sperrIntervall = null;
}
    document.getElementById("dragDropOverlay")
        .style.display = "none";

    if (dragDropDaten) {

        const { error } = await supabaseClient.rpc(
            "dpl_zelle_freigeben",
            {
                p_fahrer: dragDropDaten.fahrer,
                p_datum: dragDropDaten.datum
            }
        );

        if (error) {
            console.error(
                "Drag & Drop Sperre konnte nicht freigegeben werden:",
                error
            );
        }
    }
    dragDropDaten = null;

    if (dienstVerschiebeDaten) {
        await verschiebeSperrenFreigeben();
        dienstVerschiebeDaten = null;
    }
}
  
async function dragDropErsetzen() {
if (dienstVerschiebeDaten) {

    const daten = { ...dienstVerschiebeDaten };

    document.getElementById("dragDropOverlay")
        .style.display = "none";

    bestaetigeDplAenderung(
        daten.quellfahrer,
        daten.datum,
        "Dienst: " + daten.dienst,
        "Ersetzen bei " + daten.zielfahrer +
        " | Bisher: " + daten.bisherigerDienst,
        async function () {
     try {
    const { error } = await supabaseClient.rpc(
        "dpl_dienst_verschieben",
        {
            p_quellfahrer: daten.quellfahrer,
            p_zielfahrer: daten.zielfahrer,
            p_datum: daten.datum,
            p_dienst: daten.dienst,
            p_ersetzen: true
        }
    );

    if (error) {
        console.error("Dienst ersetzen:", error);
        zeigeMeldung(
            "Dienst ersetzen noch nicht freigegeben."
        );
        return;
    }

    await ladePlanung();
    await ladeGespeicherteOffeneDienste();
    await ladeAktiveDienstteilungen();
    await ladeAktiveZusatzdienste();

    ladePlan();
    offeneDiensteAnzeigen();

    zeigeMeldung("✅ Dienst ersetzt");

} catch (error) {
    console.error(error);
    zeigeMeldung("❌ Fehler beim Dienst ersetzen");

} finally {
    await verschiebeSperrenFreigeben();
    dienstVerschiebeDaten = null;
}
        }
    );

    return;
}
    if (!dragDropDaten) {
        return;
    }

    const daten = { ...dragDropDaten };

    const neuesFahrzeug =
        document.getElementById("dragDropFahrzeug").value;

    // Drag-&-Drop-Fenster ausblenden
    document.getElementById("dragDropOverlay")
        .style.display = "none";

    // Sicherheitsabfrage anzeigen
    bestaetigeDplAenderung(
        daten.fahrer,
        daten.datum,
        "Dienst: " + (daten.bisherigerDienst || "Leer"),
        "Dienst: " + daten.dienst +
            " | Fahrzeug: " + (neuesFahrzeug || "-"),

        async function () {
            try {
                const { error } = await supabaseClient.rpc(
                    "dpl_aenderung_speichern",
                    {
                        p_fahrer: daten.fahrer,
                        p_datum: daten.datum,
                        p_neuer_dienst: daten.dienst,
                        p_fahrzeug: neuesFahrzeug,
                        p_plan_id: daten.plan_id,
                        p_plan_updated_at: daten.plan_updated_at,
                        p_matrix_updated_at: daten.matrix_updated_at
                    }
                );

                if (error) {
                    throw error;
                }

                await ladePlanung();
                await ladeGespeicherteOffeneDienste();
                await ladeAktiveDienstteilungen();
                await ladeAktiveZusatzdienste();

                ladePlan();
                offeneDiensteAnzeigen();

                zeigeMeldung("✅ Dienstwechsel gespeichert");

            } catch (error) {
                console.error(error);

                zeigeMeldung(
                    "❌ Dienstwechsel konnte nicht gespeichert werden"
                );

            } finally {
                await dragDropAbbrechen();
            }
        }
    );
}
async function dragDropZusaetzlich() {
        if (dienstVerschiebeDaten) {
        await dragDropAbbrechen();

        zeigeMeldung(
            "ℹ️ Bitte den Dienst über die Zellenbearbeitung zusätzlich zuweisen."
        );

        return;
    }
    if (!dragDropDaten) {
        zeigeMeldung("❌ Kein Dienst ausgewählt");
        return;
    }

    const daten = { ...dragDropDaten };

    const fahrzeug =
        document.getElementById("dragDropFahrzeug").value;
document.getElementById("dragDropOverlay")
    .style.display = "none";
    bestaetigeDplAenderung(
        daten.fahrer,
        daten.datum,
        "Bestehender Dienst bleibt erhalten",
        "Zusätzlicher Dienst: " + daten.dienst,
        async function () {
            try {
                const { error } = await supabaseClient.rpc(
                    "dpl_zusatzdienst_speichern",
                    {
                        p_fahrer: daten.fahrer,
                        p_datum: daten.datum,
                        p_dienst: daten.dienst,
                        p_fahrzeug: fahrzeug
                    }
                );

           if (error) throw error;

await ladePlanung();
await ladeGespeicherteOffeneDienste();
await ladeAktiveDienstteilungen();
await ladeAktiveZusatzdienste();
ladePlan();
offeneDiensteAnzeigen();

zeigeMeldung("✅ Zusatzdienst gespeichert");   

            } catch (error) {
                console.error(error);
                zeigeMeldung(
                    "❌ Zusatzdienst konnte nicht gespeichert werden"
                );

            } finally {
                await dragDropAbbrechen();
            }
        }
    );
}
async function dragDropTeilen() {
        if (dienstVerschiebeDaten) {
        await dragDropAbbrechen();

        zeigeMeldung(
            "ℹ️ Bitte den Dienst über die Zellenbearbeitung teilen."
        );

        return;
    }
    if (!dragDropDaten) {
        zeigeMeldung("Kein Dienst ausgewählt");
        return;
    }
if (sperrIntervall !== null) {
    clearInterval(sperrIntervall);
    sperrIntervall = null;
}
    document.getElementById("teilungDatum").value =
        dragDropDaten.datum;
teilungSperren = [{
    fahrer: dragDropDaten.fahrer,
    datum: dragDropDaten.datum
}];

starteTeilungSperrVerlaengerung();
    dienstteilungOeffnen();

    document.getElementById("dragDropOverlay")
        .style.display = "none";
}
/* ==========================
   MATRIX
========================== */
function oesterreichischerFeiertag(datum) {

    const monat = datum.getMonth() + 1;
    const tag = datum.getDate();

    const festeFeiertage = {
        "1-1": "Neujahr",
        "1-6": "Heilige Drei Könige",
        "5-1": "Staatsfeiertag",
        "8-15": "Mariä Himmelfahrt",
        "10-26": "Nationalfeiertag",
        "11-1": "Allerheiligen",
        "12-8": "Mariä Empfängnis",
        "12-25": "Christtag",
        "12-26": "Stefanitag"
    };

    const festerFeiertag =
    festeFeiertage[monat + "-" + tag];

if (festerFeiertag) {
    return festerFeiertag;
}

const ostern =
    berechneOstersonntag(datum.getFullYear());

const beweglicheFeiertage = [
    [1, "Ostermontag"],
    [39, "Christi Himmelfahrt"],
    [50, "Pfingstmontag"],
    [60, "Fronleichnam"]
];

for (const [tage, name] of beweglicheFeiertage) {

    const feiertag = new Date(ostern);
    feiertag.setDate(feiertag.getDate() + tage);

    if (
        feiertag.getMonth() === datum.getMonth() &&
        feiertag.getDate() === datum.getDate()
    ) {
        return name;
    }
}

return "";
}
function berechneOstersonntag(jahr) {
    const a = jahr % 19;
    const b = Math.floor(jahr / 100);
    const c = jahr % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k + 7) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);

    const monat = Math.floor(
        (h + l - 7 * m + 114) / 31
    );

    const tag =
        ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(jahr, monat - 1, tag);
}
function ermittleWochenMontag(datum) {

    const montag = new Date(datum);
    montag.setHours(0, 0, 0, 0);

    const wochentag = montag.getDay();

    const differenz =
        wochentag === 0
            ? -6
            : 1 - wochentag;

    montag.setDate(
        montag.getDate() + differenz
    );

    return montag;
}
function getKW(datum) {

    const d =
        new Date(datum);

    d.setHours(0, 0, 0, 0);

    d.setDate(
        d.getDate() +
        4 -
        (d.getDay() || 7)
    );

    const jahrStart =
        new Date(
            d.getFullYear(),
            0,
            1
        );

    return Math.ceil(
        (
            (
                (d - jahrStart) /
                86400000
            ) + 1
        ) / 7
    );

}
function ladePlan() {

    const von =
    new Date(
        document.getElementById("von").value + "T00:00:00"
    );

const bis =
    new Date(
        document.getElementById("bis").value + "T23:59:59"
    );

if (isNaN(von) || isNaN(bis))
        return;
const matrixKonflikte = [];
    const tage = [];

    const d =
        new Date(von);

    while (d <= bis) {

        tage.push(
            new Date(d)
        );

        d.setDate(
            d.getDate() + 1
        );
    }

    const thead =
        document.getElementById("thead");

    const tbody =
        document.getElementById("tbody");

    thead.innerHTML = "";
    tbody.innerHTML = "";

    let header =
        "<tr><th class='fahrerkopf'>Fahrer</th>";
    
let kwHeader =
    "<tr><th></th>";
    for (let i = 0; i < tage.length; i++) {

        const tag =
            tage[i];
        if (tag.getDay() === 1) {

    const kw =
        getKW(tag);

    kwHeader +=
        "<th colspan='7'>KW " +
        kw +
        "</th>";

}

        const wd =
            tag.toLocaleDateString(
                "de-DE",
                { weekday: "short" }
            );
const feiertag = oesterreichischerFeiertag(tag);
        let headerKlasse = "";

        if (tag.getDay() === 6) {
            headerKlasse = "samstag";
        }

        if (tag.getDay() === 0 || oesterreichischerFeiertag(tag)) {
            headerKlasse = "sonntag";
        }


header +=
    "<th class='" +
    headerKlasse +
    "'>" +
    wd +
    "<br>" +
    String(tag.getDate()).padStart(2, "0") +
    "." +
    String(tag.getMonth() + 1).padStart(2, "0") +
    (feiertag
        ? "<br><span style='font-size:13px; font-weight:bold;'>" +
          feiertag +
          "</span>"
        : "") +
    "</th>";
    }

    header += "</tr>";

  kwHeader += "</tr>";

thead.innerHTML =
    kwHeader +
    header;
let letzterStandort = "";

    fahrerStammdaten.length;

    for (let f = 0; f < fahrerStammdaten.length; f++) {
        const fahrer =
            fahrerStammdaten[f];
const standortFilter =
    document.getElementById(
        "standortFilter"
    ).value;

if (
    standortFilter !==
        "Alle"
    &&
    fahrer.standort !==
        standortFilter
) {

    continue;

}
        let standortZeile = "";

if (
    fahrer.standort !==
    letzterStandort
) {

    letzterStandort =
        fahrer.standort;

    standortZeile =

        "<tr class='standortZeile'>" +

        "<td colspan='" +
        (tage.length + 1) +
        "'>" +

        "📍 " +
        fahrer.standort +

        "</td>" +

        "</tr>";

}
       let row =
           standortZeile +
    "<tr>" +
    "<td class='fahrer'>" +

    "<div class='fahrername'>" +
    fahrer.name +
    "</div>" +

    "<div class='fahrerchip'>" +
    fahrer.chip +
    "</div>" +

    "</td>";


        for (let t = 0; t < tage.length; t++) {

            const tag =
                tage[t];
const datum =
    tag.getFullYear() +
    "-" +
    String(tag.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(tag.getDate()).padStart(2, "0");
   

            let daten =
                plan[
                    getKey(
                        fahrer.name,
                        datum
                    )
                ];
const matrixZellenEintrag = daten;
const matrixKonfliktPruefen =
    !matrixZellenEintrag &&
    !findeFehlzeit(fahrer.name, datum) &&
    !oesterreichischerFeiertag(tag);

            const matrixWochentag = [
    "Sonntag", "Montag", "Dienstag",
    "Mittwoch", "Donnerstag",
    "Freitag", "Samstag"
][tag.getDay()];

const matrixEintragAktuell = wochenmatrix.find(w =>
    w.fahrer === fahrer.name &&
    w.wochentag === matrixWochentag
);
            const istFeiertag = !!oesterreichischerFeiertag(tag);
                let matrixDienstKonflikt = false;     
if (matrixKonfliktPruefen && matrixEintragAktuell?.dienst) {


    const konflikt = Object.entries(plan).find(([key, p]) => {
        const trenner = key.lastIndexOf("_");
        const andererFahrer = key.slice(0, trenner);
        const planDatum = key.slice(trenner + 1);

        return (
            planDatum === datum &&
            andererFahrer !== fahrer.name &&
            p.art === "Dienst" &&
            p.dienst === matrixEintragAktuell.dienst &&
            !findeFehlzeit(andererFahrer, datum)
        );
    });

    if (konflikt) {
        matrixDienstKonflikt = true;
        const trenner = konflikt[0].lastIndexOf("_");

        matrixKonflikte.push({
            datum: datum,
            dienst: matrixEintragAktuell.dienst,
            matrixFahrer: fahrer.name,
            planFahrer: konflikt[0].slice(0, trenner)
        });
    }
}
if (!daten) {
    daten = {
        art: "Dienst",
        dienst: (matrixDienstKonflikt || istFeiertag)
            ? ""
            : (matrixEintragAktuell?.dienst || ""),
        fahrzeug: (matrixDienstKonflikt || istFeiertag)
            ? ""
            : (matrixEintragAktuell?.fahrzeug || "")
    };
}
      const planEintrag =
    plan[
        getKey(
            fahrer.name,
            datum
        )
    ];

const abwesenheit =
    findeFehlzeit(
        fahrer.name,
        datum
    );

if (abwesenheit) {

    daten = {
        art: abwesenheit.art,
        dienst: daten.dienst || "",
        fahrzeug: daten.fahrzeug || ""
    };

}
else if (planEintrag?.art === "Leer") {

    daten = {
        art: "",
        dienst: "",
        fahrzeug: planEintrag.fahrzeug || ""
    };

}
else if (planEintrag?.art === "Frei") {

    daten = {
        art: "Frei",
        dienst: "",
        fahrzeug: ""
    };

}
            let text1 = "";
            let text2 = "";
            let klasse = "";

      if (
    daten.art &&
    daten.art !== "Dienst"
) {

    text1 =
        daten.art;

    klasse =
        "urlaub";

}
else {
     
    text1 = daten.dienst;
// Reservedienst in der Fahrerzelle kennzeichnen
const istReserve = dienste.some(d =>
    d.bezeichnung === daten.dienst &&
    d.status === "Reserve"
);

if (istReserve) {
    text1 =
        "<span style='font-size:11px; color:#b8860b;'>" +
        "🟡 Reserve" +
        "</span><br>" +
        text1;
}
    if (!daten.fahrzeug) {

        text2 = "";

    } else {

        const fahrzeug =
            fahrzeugStammdaten.find(
                f =>
                    String(
                        f.interne_ID
                    ) ===
                    String(
                        daten.fahrzeug
                    )
            );

    if (!fahrzeug) {

   text2 =
    "<span class='warnung'>" +
    "⚠ Werkstatt" +
    "</span>";

}
else if (

    fahrzeug.status ===
    "Werkstatt"

    &&

    fahrzeug.werkstatt_ab

    &&

    datum >=
    fahrzeug.werkstatt_ab

) {

   text2 =
    "<span class='warnung'>" +
    "⚠ Werkstatt - " +
       fahrzeug.kennzeichen + 
    "</span>";

}
else if (

    fahrzeug.status ===
    "Inaktiv"

    &&

    fahrzeug.inaktiv_ab

    &&

    datum >=
    fahrzeug.inaktiv_ab

) {

    text2 =
        "<span class='warnung'>" +
        "⚠ Inaktiv" +
        "</span>";

}
        else if (
            fahrzeug.status ===
            "Ausgeschieden"
        ) {

           text2 =
    "<span class='warnung'>" +
    "⚠ Ausgeschieden" +
    "</span>";


        }
 else {
    text2 =
        fahrzeug.kennzeichen +
        " | " +
        fahrzeug.interne_ID;
}

    }

}
const teilung = aktiveDienstteilungen.find(t =>
    t.datum === datum &&
    (t.fahrer1 === fahrer.name ||
     t.fahrer2 === fahrer.name)
);
const dienstVerschiebbar =
    daten.art === "Dienst" &&
    !!daten.dienst &&
    !abwesenheit &&
    !teilung;
if (teilung) {
    const istReserveTeilung = dienste.some(d =>
    d.bezeichnung === teilung.dienst &&
    d.status === "Reserve"
);

const reserveTeilungText = istReserveTeilung
    ? "🟡 Reserve | "
    : "";
    const geteilterDienst =
        "<div style='font-size:11px; font-weight:normal;'>" +
   "✂️ + " + reserveTeilungText + "Geteilter Dienst" +
        "</div>" +
        "<div style='font-size:12px;'>" +
        teilung.dienst +
        "</div>";

    if (text1 && text1 !== teilung.dienst) {
        text1 += "<br>" + geteilterDienst;
    } else {
        text1 = geteilterDienst;
    }
}
const zusatzdienste = aktiveZusatzdienste.filter(z =>
    z.fahrer === fahrer.name &&
    z.datum === datum &&
    z.status === "Aktiv"
);

zusatzdienste.forEach(z => {
    const istReserveZusatz = dienste.some(d =>
    d.bezeichnung === z.dienst &&
    d.status === "Reserve"
);

const reserveText = istReserveZusatz
    ? "🟡 Reserve | "
    : "";
    text1 +=
        "<div style='font-size:11px; margin-top:4px;'>" +
        "➕ " + reserveText + "Zusatzdienst" +
        "</div>" +
        "<div style='font-size:12px;'>" +
        z.dienst +
        "</div>";
});
          // Prüfen, ob die Fahrerzelle eine Information enthält
const hatZellenInfo = zellenInformationen.some(z =>
    z.fahrer === fahrer.name &&
    z.datum === datum &&
    z.info &&
    z.info.trim() !== ""
);

const infoSymbol = hatZellenInfo
    ? "<span style='color:red; font-size:14px; font-weight:bold;' title='Zellinformation vorhanden'>ⓘ</span>"
    : "";
 let tagesKlasse = "";

            if (tag.getDay() === 6) {
                tagesKlasse = "samstag";
            }

            if (tag.getDay() === 0 || oesterreichischerFeiertag(tag)) {
                tagesKlasse = "sonntag";
            }

          row +=
    "<td class='zelle " +
    klasse +
    " " +
    tagesKlasse +
    "' ondragover=\"event.preventDefault()\"" +
    " ondrop=\"dienstAblegen(event, '" +
    fahrer.name +
    "', '" +
    datum +
    "')\"" +
       " oncontextmenu=\"zellenKontextmenueOeffnen(event, '" +
fahrer.name +
"', '" +
datum +
"'); return false;\"" +       
    " onclick=\"zelleBearbeiten('" +
    fahrer.name +
    "','" +
    datum +
    "')\">" +

"<div class='dienst' " +
"draggable='" + (dienstVerschiebbar ? "true" : "false") + "' " +
"ondragstart=\"dienstVerschiebenStarten(event, " +
JSON.stringify(fahrer.name).replace(/"/g, "&quot;") + ", " +
JSON.stringify(datum).replace(/"/g, "&quot;") + ", " +
JSON.stringify(daten.dienst || "").replace(/"/g, "&quot;") +
")\" " +

"style='position:relative;'>" +
text1 +
(infoSymbol
    ? "<span style='position:absolute; top:0; right:2px;'>" +
      infoSymbol +
      "</span>"
    : "") +
"</div>" +

                "<div class='fahrzeug'>" +
                text2 +
                "</div>" +

                "</td>";
        }

        row += "</tr>";

        tbody.innerHTML += row;
    }
if (
    matrixKonflikte.length > 0 &&
    document.getElementById("konfliktOverlay").style.display !== "flex"
) {

    const meldung = matrixKonflikte.map(k => {
        return (
            "<b>Datum:</b> " + k.datum + "<br>" +
            "<b>Dienst:</b> " + k.dienst + "<br>" +
            "<b>Matrixfahrer:</b> " + k.matrixFahrer + "<br>" +
            "<b>Manuell eingeteilt:</b> " + k.planFahrer
        );
    }).join("<hr>");

    zeigeKonflikt(
        "⚠️ Wochenmatrix-Konflikte",
        "Folgende Matrixdienste sind bereits manuell verplant:<br><br>" +
        meldung +
        "<br><br>Bitte die Einteilungen überprüfen." +
        "<br>Nach der Behebung den DPL mit F5 neu laden.",
        "Verstanden",
        () => {}
    );
}
    offeneDiensteAnzeigen();
}

async function ladePlanung() {

    const { data, error } =
        await supabaseClient
            .from("Planung")
            .select("*")
            .order("id", {
                ascending: true
            });

    if (error) {
        console.log(error);
        return;
    }

    plan = {};

    data.forEach(eintrag => {

        const key = getKey(
            eintrag.fahrer,
            eintrag.datum
        );

plan[key] = {
    id: eintrag.id,
    art: eintrag.art,
    dienst: eintrag.dienst || "",
    fahrzeug: eintrag.fahrzeug || "",
    updated_at: eintrag.updated_at
};

    });

}
/* ==========================
   START
========================== */

async function initialisiereDienstplan() {

const heute = new Date();

const vonDatum =
    heute.getFullYear() +
    "-" +
    String(heute.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(heute.getDate()).padStart(2, "0");

document.getElementById("von").value =
    vonDatum;
const bis = new Date();
bis.setDate(bis.getDate() + 14);

const bisDatum =
    bis.getFullYear() +
    "-" +
    String(bis.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(bis.getDate()).padStart(2, "0");

document.getElementById("bis").value =
    bisDatum;
 await ladeAbwesenheitsarten();
await ladeDienste();
await ladeFahrzeuge();
await ladeWochenmatrix();
await ladePlanung();
  await ladeGespeicherteOffeneDienste(); 
    await ladeAktiveDienstteilungen();
await ladeAktiveZusatzdienste();   
    await ladeZellenInformationen();
await ladeFehlzeiten(); 
await ladeFahrer();
    fuelleStandorte();
await ladeAlleFahrer();
    
 ladePlan ();
    starteRealtime();
};
async function ladeWochenmatrix() {

    const { data, error } =
        await supabaseClient
            .from("Wochenmatrix")
            .select("*");

    if (error) {
        console.error(error);
        return;
    }

    wochenmatrix = data || [];
}

async function ladeFahrer() {

    const { data, error } =
        await supabaseClient
            .from("Fahrer_Stammdaten")
            .select("*")
            .eq("status", "Aktiv")
            .order("sortierung", {
                ascending: true,
                nullsFirst: false
            });

    if (error) {
        console.log(error);
        return;
    }


    
fahrerStammdaten = data.map(
    fahrer => ({

        name:
            fahrer.vorname +
            " " +
            fahrer.familienname,

        vorname:
            fahrer.vorname,

        familienname:
            fahrer.familienname,

        chip:
            fahrer.chip,
        
        telefon_privat:
            fahrer.telefon_privat,

        telefon_dienstlich:
            fahrer.telefon_dienstlich,

        email:
            fahrer.email,

        adresse:
            fahrer.adresse,

        plz:
            fahrer.plz,

        ort:
            fahrer.ort,

        qualifikationen:
            fahrer.qualifikationen,

        status:
            fahrer.status,
        standort:
            fahrer.standort,
        sortierung:
            fahrer.sortierung

    })
);
fahrerStammdaten.sort((a, b) => {
    const standortA =
        standortReihenfolge.indexOf(a.standort);

    const standortB =
        standortReihenfolge.indexOf(b.standort);

    const positionA =
        standortA === -1
            ? standortReihenfolge.length
            : standortA;

    const positionB =
        standortB === -1
            ? standortReihenfolge.length
            : standortB;

    if (positionA !== positionB) {
        return positionA - positionB;
    }

    return (
        (a.sortierung || 0) -
        (b.sortierung || 0)
    );
});
}
async function ladeAlleFahrer() {

    const { data, error } =
        await supabaseClient
            .from("Fahrer_Stammdaten")
            .select("*")
            .order("standort", { ascending: true })
            .order("sortierung", {
                ascending: true,
                nullsFirst: false
            });

    if (error) {
        console.log(error);
        return;
    }

    alleFahrer = data;
}
function fuelleStandorte() {

    const select =
        document.getElementById(
            "standortFilter"
        );

    select.innerHTML =
        "<option value='Alle'>Alle Standorte</option>";

    const standorte =
        [...new Set(
            fahrerStammdaten
                .map(
                    f =>
                        f.standort
                )
                .filter(Boolean)
        )];
const standortReihenfolge = [
    "Liesing",
    "Raasdorf",
    "Graz/Spittal",
    "Wels",
    "Hall",
    "Dispo/Fuhrpark"
];

standorte.sort((a, b) => {
    const normalisieren = wert =>
        wert.trim().replace(/\s*\/\s*/g, "/");

    const positionA = standortReihenfolge.indexOf(
        normalisieren(a)
    );

    const positionB = standortReihenfolge.indexOf(
        normalisieren(b)
    );

    return (positionA < 0 ? 999 : positionA) -
           (positionB < 0 ? 999 : positionB);
});
    standorte.forEach(
        standort => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                standort;

            option.textContent =
                standort;

            select.appendChild(
                option
            );

        }
    );

}
async function ladeAbwesenheitsarten() {

    const { data, error } =
        await supabaseClient
            .from("Abwesenheitsarten")
            .select("*");

    if (error) {

        console.log(error);

        return;

    }

    abwesenheitsarten =
        data;

}
function istDienstAktiv(dienstName, datum) {
    const dienst = dienste.find(
        d => d.bezeichnung === dienstName
    );

    if (!dienst) {
        return true;
    }

    if (
        dienst.status === "Inaktiv" &&
        dienst.inaktiv_ab &&
        datum >= dienst.inaktiv_ab
    ) {
        return false;
    }

    return true;
}
async function ladeDienste() {

    const dienstSelect =
        document.getElementById(
            "dienstInput"
        );

    dienstSelect.innerHTML = "";
const offene =
    offeneDiensteErmitteln().filter(
        d =>
            d.datum === aktuellesDatum
    );

const offeneGruppe =
    document.createElement(
        "optgroup"
    );

offeneGruppe.label =
    "🔴 Offene Dienste";
    offene.forEach(
    eintrag => {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            eintrag.dienst;

        option.textContent =
            eintrag.dienst;

        offeneGruppe.appendChild(
            option
        );

    }
);

dienstSelect.appendChild(
    offeneGruppe
);
    const { data, error } =
       
        await supabaseClient
            .from("Dienste")
            .select("*")
            .order("bezeichnung");

    if (error) {

        console.log(error);
        return;
    }
     dienste =data;
const dienstGruppe =
    document.createElement(
        "optgroup"
    );

dienstGruppe.label =
    "📋 Reguläre Dienste";
data.filter(dienst =>
    istDienstAktiv(
        dienst.bezeichnung,
        aktuellesDatum
    ) &&
    !offene.some(eintrag =>
        eintrag.dienst === dienst.bezeichnung
    )
).forEach(dienst => {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            dienst.bezeichnung;

      option.textContent =
    dienst.status === "Reserve"
        ? "🟡 Reserve | " + dienst.bezeichnung
        : dienst.bezeichnung;

        dienstGruppe.appendChild(
            option
        );

    });
    dienstSelect.appendChild(
    dienstGruppe
);
}
async function ladeFahrzeuge() {

    const result =
        await supabaseClient
            .from("Fahrzeug_Stammdaten")
            .select("*");
 fahrzeugStammdaten = result.data;
const fahrzeugSelect =
    document.getElementById(
        "fahrzeugInput"
    );
fahrzeugSelect.innerHTML = "";
fahrzeugStammdaten
    .filter(
        fahrzeug =>
            fahrzeug.status ===
            "Aktiv"
    )
    .forEach(
    fahrzeug => {

     const option =
            document.createElement(
                "option"
            );
option.value = String(fahrzeug.interne_ID);
      option.textContent =
    (fahrzeug.kennzeichen || "-") +
    " | " +
    fahrzeug.interne_ID;

        fahrzeugSelect.appendChild(
            option
        );

    }
);
}
function fahrzeugAnlegen() {

    document.getElementById(
        "fahrzeugNeuOverlay"
    ).style.display = "flex";

}
function schliesseNeuesFahrzeug() {

    document.getElementById(
        "fahrzeugNeuOverlay"
    ).style.display = "none";

}
async function fahrzeugSpeichern() {

    const kennzeichen =
        document.getElementById(
            "neuKennzeichen"
        ).value.trim();

    const fahrzeugnummer =
        document.getElementById(
            "neuFahrzeugnummer"
        ).value.trim();

    const kategorie =
        document.getElementById(
            "neuKategorie"
        ).value.trim();
const standort =
        document.getElementById(
            "neuFahrzeugStandort"
        ).value.trim();
if (
    !kennzeichen ||
    !fahrzeugnummer ||
    !kategorie  ||
    !standort 
) {

    zeigeMeldung(
        "⚠️ Alle Felder ausfüllen"
    );

    return;
}

const { error } =
    await supabaseClient
        .from("Fahrzeug_Stammdaten")
        .insert([
            {
                kennzeichen:
                    kennzeichen,

                interne_ID:
                    fahrzeugnummer,

                kategorie:
                    kategorie,
                standort:
                    standort,

                status:
                    "Aktiv"
            }
        ]);

if (error) {

    console.log(error);

    zeigeMeldung(
        "❌ Fehler beim Speichern"
    );

    return;
}
 zeigeMeldung(
        "✅ Fahrzeug gespeichert"
    );

    document.getElementById(
        "neuKennzeichen"
    ).value = "";

    document.getElementById(
        "neuFahrzeugnummer"
    ).value = "";

    document.getElementById(
        "neuKategorie"
    ).value = "";
       document.getElementById(
        "neuFahrzeugStandort"
    ).value = "";

    schliesseNeuesFahrzeug();

}

async function fahrzeugStatusAendern() {
    await ladeFahrzeuge();
   
const select =
    document.getElementById(
        "fahrzeugStatusSelect"
    );

select.innerHTML = "";

    fahrzeugStammdaten.forEach(
    fahrzeug => {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            fahrzeug.interne_ID;

      option.text =
    fahrzeug.kennzeichen +
    " | " +
    fahrzeug.interne_ID +
    " | " +
    (fahrzeug.status || "Unbekannt");

        select.appendChild(
            option
        );

    }
);
    document.getElementById(
        "fahrzeugStatusOverlay"
    ).style.display = "flex";

}
function schliesseFahrzeugStatus() {

    document.getElementById(
        "fahrzeugStatusOverlay"
    ).style.display = "none";

}
async function matrixVerwaltungSpeichern(
    matrixBestaetigt = false,
    bestaetigteAuswahl = null
) {
    const fahrer = bestaetigteAuswahl
        ? bestaetigteAuswahl.fahrer
        : document.getElementById("matrixFahrer").value;

    const wochentag = bestaetigteAuswahl
        ? bestaetigteAuswahl.wochentag
        : document.getElementById("matrixWochentag").value;

    const dienst = bestaetigteAuswahl
        ? bestaetigteAuswahl.dienst
        : document.getElementById("matrixDienst").value;

    if (!fahrer || !wochentag || !dienst) {
        zeigeMeldung("❌ Bitte Fahrer, Wochentag und Dienst auswählen");
        return;
    }
const konflikt = wochenmatrix.find(m =>
    m.wochentag === wochentag &&
    m.dienst === dienst &&
    m.fahrer !== fahrer
);

if (konflikt) {
    zeigeMeldung(
        "❌ Dienst " + dienst +
        " ist am " + wochentag +
        " bereits " + konflikt.fahrer +
        " zugeordnet."
    );
    return;
}
    const bestehenderEintrag = wochenmatrix.find(m =>
    m.fahrer === fahrer &&
    m.wochentag === wochentag
);

if (
    bestehenderEintrag &&
    bestehenderEintrag.dienst === dienst
) {
    zeigeMeldung("ℹ️ Dieser Dienst ist bereits zugeordnet.");
    return;
}
if (bestehenderEintrag && !matrixBestaetigt) {

    const text =
        "<b>Fahrer:</b> " + fahrer + "<br>" +
        "<b>Wochentag:</b> " + wochentag + "<br><br>" +
        "<b>Bisheriger Dienst:</b> " +
        (bestehenderEintrag.dienst || "Keiner") + "<br>" +
        "<b>Neuer Dienst:</b> " + dienst;

    zeigeKonflikt(
        "⚠️ Wochenmatrix ändern?",
        text,
        "Änderung bestätigen",
() => matrixVerwaltungSpeichern(true, {
    fahrer: fahrer,
    wochentag: wochentag,
    dienst: dienst,
    bisherigeId: bestehenderEintrag.id,
    bisherigerDienst: bestehenderEintrag.dienst
})
    );

    return;
}
  if (bestehenderEintrag) {

   const { data, error } = await supabaseClient
    .from("Wochenmatrix")
    .update({
        dienst: dienst,
        status: "Aktiv"
    })
  .eq("id", bestehenderEintrag.id)
.eq(
    "dienst",
    bestaetigteAuswahl?.bisherigerDienst ??
        bestehenderEintrag.dienst
)
.select("id");

    if (error) {
        console.error(error);
        zeigeMeldung("❌ Matrixeintrag konnte nicht geändert werden.");
        return;
    }
if (!data || data.length !== 1) {
    zeigeMeldung(
        "❌ Keine eindeutige Aktualisierung möglich. Bitte Berechtigung prüfen."
    );
    return;
}
    await ladeWochenmatrix();
    matrixEintragAnzeigen();

    zeigeMeldung("✅ Wochenmatrix erfolgreich aktualisiert.");
    return;
}  
const { data, error } = await supabaseClient
    .from("Wochenmatrix")
    .insert({
        fahrer: fahrer,
        wochentag: wochentag,
        dienst: dienst,
        fahrzeug: null,
        status: "Aktiv"
    })
    .select("id");

if (error) {
    console.error(error);
    zeigeMeldung("❌ Matrixeintrag konnte nicht gespeichert werden.");
    return;
}
if (!data || data.length !== 1) {
    zeigeMeldung(
        "❌ Speicherung konnte nicht eindeutig bestätigt werden."
    );
    return;
}
await ladeWochenmatrix();
matrixEintragAnzeigen();

zeigeMeldung("✅ Wochenmatrix erfolgreich gespeichert.");   
}
async function matrixVerwaltungEntfernen() {

    const fahrer =
        document.getElementById("matrixFahrer").value;

    const wochentag =
        document.getElementById("matrixWochentag").value;

    const eintrag = wochenmatrix.find(m =>
        m.fahrer === fahrer &&
        m.wochentag === wochentag
    );

    if (!eintrag) {
        zeigeMeldung(
            "ℹ️ Für diesen Fahrer und Wochentag ist kein Matrixdienst vorhanden."
        );
        return;
    }
const text =
    "<b>⚠️ Achtung!</b><br><br>" +
    "Der Matrixdienst <b>" + eintrag.dienst +
    "</b> wird dauerhaft aus der Wochenmatrix entfernt!<br><br>" +
    "<b>Hinweis:</b> Einen einzelnen Dienst " +
    "direkt in der DPL-Zelle entfernen.<br><br>" +
    "Fortfahren?";

zeigeKonflikt(
    "Dienst aus Wochenmatrix entfernen?",
    text,
    "Fortfahren",
async () => {

    const { data, error } = await supabaseClient
        .from("Wochenmatrix")
        .delete()
        .eq("id", eintrag.id)
        .eq("fahrer", eintrag.fahrer)
        .eq("wochentag", eintrag.wochentag)
        .eq("dienst", eintrag.dienst)
        .select("id");

    if (error) {
        console.error(error);
        zeigeMeldung(
            "❌ Matrixdienst konnte nicht entfernt werden."
        );
        return;
    }

    if (!data || data.length !== 1) {
        zeigeMeldung(
            "❌ Matrixeintrag wurde nicht entfernt. Bitte Planung aktualisieren."
        );
        return;
    }

    await ladeWochenmatrix();
    matrixEintragAnzeigen();
    ladePlan();

    zeigeMeldung(
        "✅ Matrixdienst erfolgreich entfernt."
    );
}

);
}
// Abschlussprüfung: Ergebnisfenster öffnen
function abschlusspruefungOeffnen() {
    document.getElementById("abschlusspruefungOverlay")
        .style.display = "flex";
}

// Abschlussprüfung: Ergebnisfenster schließen
function abschlusspruefungSchliessen() {
    document.getElementById("abschlusspruefungOverlay")
        .style.display = "none";
}
function abschlusspruefungPdfSpeichern() {
    abschlusspruefungDrucken();
}
function abschlusspruefungDrucken() {

    const ergebnis = document.getElementById(
        "abschlusspruefungErgebnis"
    );

    if (!ergebnis) {
        zeigeMeldung("Kein Prüfergebnis vorhanden.");
        return;
    }

  if (!letzteAbschlusspruefung) {
    zeigeMeldung("Noch keine Abschlussprüfung durchgeführt.");
    return;
}

const standort = letzteAbschlusspruefung.standort;
const von = letzteAbschlusspruefung.von;
const bis = letzteAbschlusspruefung.bis;
const datumDrucken = wert => {
    const [jahr, monat, tag] = wert.split("-");
    return `${tag}.${monat}.${jahr}`;
};

const zeitpunkt = new Date(
    letzteAbschlusspruefung.zeitpunkt
).toLocaleString("de-AT", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Vienna"
});

    const druckFenster = window.open("", "_blank");

    if (!druckFenster) {
        zeigeMeldung(
            "Druckfenster wurde vom Browser blockiert."
        );
        return;
    }

    druckFenster.document.write(`
        <!DOCTYPE html>
        <html lang="de">
        <head>
            <meta charset="UTF-8">
            <title>DPL Abschlussprüfung</title>

            <style>
                body {
                    font-family: Arial, sans-serif;
                    margin: 25px;
                    color: #222;
                }

                h1 {
                    font-size: 22px;
                    color: #245c46;
                }

                .druckInfo {
                    padding: 12px;
                    background: #e8f5e9;
                    margin-bottom: 20px;
                    border-radius: 5px;
                }

                #inhalt {
                    font-size: 14px;
                }

                @media print {
                    button {
                        display: none;
                    }
                }
            </style>
        </head>

        <body>

            <h1>DPL V_2027 – Abschlussprüfung</h1>

            <div class="druckInfo">
                <b>Prüfung durchgeführt:</b> ${zeitpunkt}<br>
                <b>Standort:</b> ${standort}<br>
             <b>Zeitraum:</b> ${datumDrucken(von)} bis ${datumDrucken(bis)}
            </div>

            <div id="inhalt">
                ${ergebnis.innerHTML}
            </div>

        </body>
        </html>
    `);

    druckFenster.document.close();

    druckFenster.onload = function () {
        druckFenster.focus();
        druckFenster.print();
    };
}
async function abschlusspruefungOffeneDiensteLaden(von, bis) {

    const { data, error } = await supabaseClient
        .from("Offene_Dienste")
        .select("datum, dienst")
        .gte("datum", von)
        .lte("datum", bis)
        .order("datum", { ascending: true })
        .order("dienst", { ascending: true });

    if (error) {
        console.error(error);
        throw new Error(
            "Offene Dienste konnten nicht geladen werden."
        );
    }

    return data || [];
}
function abschlusspruefungFahrerOhneFahrzeug(von, bis) {

    const ergebnisse = [];

    const standort =
        document.getElementById("standortFilter").value;

    const start = new Date(von + "T00:00:00");
    const ende = new Date(bis + "T00:00:00");

    const hatFahrzeug = wert =>
        wert !== null &&
        wert !== undefined &&
        String(wert).trim() !== "";

    for (
        let tag = new Date(start);
        tag <= ende;
        tag.setDate(tag.getDate() + 1)
    ) {

        const datum =
            tag.getFullYear() + "-" +
            String(tag.getMonth() + 1).padStart(2, "0") + "-" +
            String(tag.getDate()).padStart(2, "0");

        const wochentag = [
            "Sonntag", "Montag", "Dienstag",
            "Mittwoch", "Donnerstag",
            "Freitag", "Samstag"
        ][tag.getDay()];

        const istFeiertag =
            !!oesterreichischerFeiertag(tag);

        for (const fahrer of fahrerStammdaten) {

            if (
                standort !== "Alle" &&
                fahrer.standort !== standort
            ) {
                continue;
            }

            // Abwesenheiten ausschließen
            if (findeFehlzeit(fahrer.name, datum)) {
                continue;
            }

            const eintrag =
                plan[getKey(fahrer.name, datum)];

            if (
                eintrag?.art === "Frei" ||
                istAbwesenheit(eintrag?.art)
            ) {
                continue;
            }

            const matrix = wochenmatrix.find(m =>
                m.fahrer === fahrer.name &&
                m.wochentag === wochentag
            );

            // Reguläre Einteilung feststellen
            let hatRegulaerenDienst = false;
            let fahrzeug = "";

            if (eintrag) {

                hatRegulaerenDienst =
                    eintrag.art === "Dienst" &&
                    !!eintrag.dienst;

                fahrzeug = eintrag.fahrzeug || "";

            } else if (!istFeiertag) {

                hatRegulaerenDienst =
                    !!matrix?.dienst;

                fahrzeug = matrix?.fahrzeug || "";
            }

            // Aktive Dienstteilung berücksichtigen
            const teilung = aktiveDienstteilungen.find(t =>
                t.datum === datum &&
                t.status === "Aktiv" &&
                (
                    t.fahrer1 === fahrer.name ||
                    t.fahrer2 === fahrer.name
                )
            );

            if (teilung) {

                const teilungsFahrzeug =
                    teilung.fahrer1 === fahrer.name
                        ? teilung.fahrzeug1
                        : teilung.fahrzeug2;

                // Fahrzeug aus Teilung oder Fahrerzelle
                if (
                    !hatFahrzeug(teilungsFahrzeug) &&
                    !hatFahrzeug(fahrzeug)
                ) {
                    ergebnisse.push({
                        datum: datum,
                        fahrer: fahrer.name
                    });
                }

                continue;
            }

            // Nur reguläre Dienste prüfen
            if (
                hatRegulaerenDienst &&
                !hatFahrzeug(fahrzeug)
            ) {
                ergebnisse.push({
                    datum: datum,
                    fahrer: fahrer.name
                });
            }
        }
    }

    return ergebnisse;
}
function abschlusspruefungFahrerOhneDienst(von, bis) {

    const ergebnisse = [];

    const standort =
        document.getElementById("standortFilter").value;

    const start = new Date(von + "T00:00:00");
    const ende = new Date(bis + "T00:00:00");

    for (
        let tag = new Date(start);
        tag <= ende;
        tag.setDate(tag.getDate() + 1)
    ) {

        const datum =
            tag.getFullYear() + "-" +
            String(tag.getMonth() + 1).padStart(2, "0") + "-" +
            String(tag.getDate()).padStart(2, "0");

        const wochentagNummer = tag.getDay();

        // Samstag und Sonntag nicht prüfen
        if (wochentagNummer === 0 || wochentagNummer === 6) {
            continue;
        }

        // Feiertage nicht prüfen
        if (oesterreichischerFeiertag(tag)) {
            continue;
        }

        const wochentag = [
            "Sonntag", "Montag", "Dienstag",
            "Mittwoch", "Donnerstag",
            "Freitag", "Samstag"
        ][wochentagNummer];

        for (const fahrer of fahrerStammdaten) {
// Mitarbeiter aus Dispo/Fuhrpark nicht prüfen
if (fahrer.standort?.trim() === "Dispo/ Fuhrpark") {
    continue;
}

            // Standort berücksichtigen
            if (
                standort !== "Alle" &&
                fahrer.standort !== standort
            ) {
                continue;
            }

            // Eingetragene Fehlzeiten ausschließen
            if (findeFehlzeit(fahrer.name, datum)) {
                continue;
            }

            const eintrag =
                plan[getKey(fahrer.name, datum)];

            // Frei und andere Abwesenheiten ausschließen
            if (
                eintrag?.art === "Frei" ||
                istAbwesenheit(eintrag?.art)
            ) {
                continue;
            }

            // Regulären Dienst prüfen
            let hatDienst = false;

            if (eintrag) {
                hatDienst =
                    eintrag.art === "Dienst" &&
                    !!eintrag.dienst;
            } else {
                const matrix = wochenmatrix.find(m =>
                    m.fahrer === fahrer.name &&
                    m.wochentag === wochentag
                );

                hatDienst = !!matrix?.dienst;
            }

            // Aktive Zusatzdienste berücksichtigen
            if (!hatDienst) {
                hatDienst = aktiveZusatzdienste.some(z =>
                    z.fahrer === fahrer.name &&
                    z.datum === datum &&
                    z.status === "Aktiv"
                );
            }

            // Aktive Dienstteilungen berücksichtigen
            if (!hatDienst) {
                hatDienst = aktiveDienstteilungen.some(t =>
                    t.datum === datum &&
                    t.status === "Aktiv" &&
                    (
                        t.fahrer1 === fahrer.name ||
                        t.fahrer2 === fahrer.name
                    )
                );
            }

            // Nur Fahrer ohne Einteilung melden
            if (!hatDienst) {
                ergebnisse.push({
                    datum: datum,
                    fahrer: fahrer.name
                });
            }
        }
    }

    return ergebnisse;
}
let letzteAbschlusspruefung = null;
async function abschlusspruefungStarten() {

    const von = document.getElementById("pruefungVon").value;
    const bis = document.getElementById("pruefungBis").value;

    if (!von || !bis) {
        zeigeMeldung("Bitte beide Datumsfelder ausfüllen.");
        return;
    }

    if (von > bis) {
        zeigeMeldung(
            "Das Von-Datum darf nicht nach dem Bis-Datum liegen."
        );
        return;
    }

    const ergebnis = document.getElementById(
        "abschlusspruefungErgebnis"
    );
letzteAbschlusspruefung = {
    von: von,
    bis: bis,
    standort: document.getElementById("standortFilter").value,
    zeitpunkt: new Date().toISOString()
};

    ergebnis.textContent = "Offene Dienste werden geladen ...";
    abschlusspruefungOeffnen();

    try {
       const standort =
    document.getElementById("standortFilter").value;

const offeneDienste = offeneDiensteErmitteln()
    .filter(eintrag => {

        // Zeitraum prüfen
        if (
            eintrag.datum < von ||
            eintrag.datum > bis
        ) {
            return false;
        }

        // Alle Standorte anzeigen
        if (standort === "Alle") {
            return true;
        }

        // Standort des Dienstes ermitteln
        const dienst = dienste.find(d =>
            d.bezeichnung === eintrag.dienst
        );

        return dienst?.standort === standort;
    });

        // HTML-Sonderzeichen absichern
        const htmlSicher = wert =>
            String(wert ?? "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
const fahrerOhneDienst =
    abschlusspruefungFahrerOhneDienst(von, bis);
        const fahrerOhneFahrzeug =
    abschlusspruefungFahrerOhneFahrzeug(von, bis);
        // Dienste nach Datum gruppieren
   // Ergebnisse gemeinsam nach Datum gruppieren
const gruppen = {};
function gruppeAnlegen(datum) {
    if (!gruppen[datum]) {
        gruppen[datum] = {
            offeneDienste: [],
            fahrerOhneDienst: [],
            fahrerOhneFahrzeug: []
        };
    }
}


// Offene Dienste übernehmen
for (const eintrag of offeneDienste) {
    gruppeAnlegen(eintrag.datum);

    gruppen[eintrag.datum].offeneDienste.push(
        eintrag.dienst
    );
}

// Fahrer ohne Dienst übernehmen
for (const eintrag of fahrerOhneDienst) {
    gruppeAnlegen(eintrag.datum);

    gruppen[eintrag.datum].fahrerOhneDienst.push(
        eintrag.fahrer
    );
}
// Fahrer ohne Fahrzeug übernehmen
for (const eintrag of fahrerOhneFahrzeug) {
    gruppeAnlegen(eintrag.datum);

    gruppen[eintrag.datum].fahrerOhneFahrzeug.push(
        eintrag.fahrer
    );
}

// Datum im österreichischen Format
const datumFormatieren = datum => {
    const [jahr, monat, tag] = datum.split("-");
    return `${tag}.${monat}.${jahr}`;
};

// Überschrift
let html = `
    <div style="
        display:flex;
        align-items:center;
        justify-content:flex-start;
        gap:20px;
        margin-bottom:10px;
        flex-wrap:wrap;
    ">
        <b style="
            font-size:18px;
            color:#245c46;
        ">
            Ergebnis
        </b>

        <span style="
            font-size:16px;
            font-weight:600;
            color:#245c46;
        ">
            ${datumFormatieren(von)} bis ${datumFormatieren(bis)}
        </span>
    </div>
`;

const tage = Object.keys(gruppen).sort();

if (tage.length === 0) {

    html += `
        <p style="
            color:#245c46;
            font-size:16px;
        ">
            Keine Auffälligkeiten im gewählten Zeitraum.
        </p>
    `;

} else {

    for (const datum of tage) {

        const datumText = new Date(
            datum + "T12:00:00"
        ).toLocaleDateString("de-AT", {
            weekday: "long",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });

        html += `
            <div style="
                margin-top:6px;
                padding:8px 12px;
                font-size:16px;
                background:#e8f5e9;
                border-left:4px solid #4caf50;
                border-radius:5px;
            ">

                <div style="
                    font-size:17px;
                    font-weight:700;
                    color:#245c46;
                    margin-bottom:6px;
                ">
                    ${htmlSicher(datumText)}
                </div>
        `;

        // Offene Dienste anzeigen
        if (gruppen[datum].offeneDienste.length > 0) {

            html += `
                <b>Offene Dienste:</b>
                <ul style="
                    margin:4px 0 8px;
                    padding-left:22px;
                ">
            `;

            for (const dienst of gruppen[datum].offeneDienste) {
                html += `
                    <li>${htmlSicher(dienst)}</li>
                `;
            }

            html += `</ul>`;
        }

        // Fahrer ohne Dienst anzeigen
        if (gruppen[datum].fahrerOhneDienst.length > 0) {

            html += `
                <b>Fahrer ohne Dienst:</b>
                <ul style="
                    margin:4px 0 2px;
                    padding-left:22px;
                ">
            `;

            for (const fahrer of gruppen[datum].fahrerOhneDienst) {
                html += `
                    <li>${htmlSicher(fahrer)}</li>
                `;
            }

            html += `</ul>`;
        }
// Fahrer ohne Fahrzeug anzeigen
if (gruppen[datum].fahrerOhneFahrzeug.length > 0) {

    html += `
        <b>Fahrer ohne Fahrzeug:</b>
        <ul style="
            margin:4px 0 2px;
            padding-left:22px;
        ">
    `;

    for (const fahrer of gruppen[datum].fahrerOhneFahrzeug) {
        html += `
            <li>${htmlSicher(fahrer)}</li>
        `;
    }

    html += `</ul>`;
}
        html += `</div>`;
    }
}

ergebnis.innerHTML = html;

    } catch (error) {
        console.error(error);

        ergebnis.textContent =
            "Die offenen Dienste konnten nicht geladen werden.";

        zeigeMeldung(
            "❌ Fehler bei der Abschlussprüfung."
        );
    }
}
function letzteAktionSchliessen() {
    document.getElementById("letzteAktionOverlay")
        .style.display = "none";
}
async function meineLetzteAktionAnzeigen() {

    const { data, error } = await supabaseClient.rpc(
        "dpl_meine_letzte_aktion"
    );

    if (error) {
        console.error(error);
        zeigeMeldung(
            "❌ Aktionen konnten nicht geladen werden."
        );
        return;
    }

    if (!data || data.length === 0) {
        zeigeMeldung(
            "ℹ️ Noch keine eigenen Aktionen vorhanden."
        );
        return;
    }

    const htmlSicher = wert => {
        return String(wert ?? "-")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    };

    const eintraege = data.map(eintrag => {

        const zeitpunkt = new Date(eintrag.zeitpunkt)
            .toLocaleString("de-AT", {
                dateStyle: "short",
                timeStyle: "short",
                timeZone: "Europe/Vienna"
            });

        const vorher = eintrag.alter_wert || {};
        const nachher = eintrag.neuer_wert || {};

        const dienstName =
            nachher.dienst || vorher.dienst || "";

        let aktionText = "Planung geändert";

        if (nachher.art === "Leer") {
            aktionText = dienstName
                ? 'Dienst "' + dienstName + '" entfernt'
                : "Eintrag entfernt";
        }
        else if (nachher.art === "Dienst") {
            aktionText = dienstName
                ? 'Dienst "' + dienstName + '" zugewiesen'
                : "Dienst zugewiesen";
        }
        else if (nachher.art === "Frei") {
            aktionText = "Frei eingetragen";
        }

        return `
            <div style="
                padding: 10px 0;
                border-bottom: 1px solid #ddd;
            ">
                <b>${htmlSicher(zeitpunkt)}</b><br>
                Fahrer: ${htmlSicher(eintrag.fahrer)}<br>
                Datum: ${htmlSicher(eintrag.plan_datum)}<br>
                ${htmlSicher(aktionText)}
            </div>
        `;
    });

    document.getElementById("letzteAktionText").innerHTML =
        eintraege.join("");

    document.getElementById("letzteAktionOverlay")
        .style.display = "flex";
}
function matrixVerwaltungSchliessen() {
    document.getElementById("matrixVerwaltungOverlay")
        .style.display = "none";
}
function matrixEintragAnzeigen() {
    const fahrer =
        document.getElementById("matrixFahrer").value;

    const wochentag =
        document.getElementById("matrixWochentag").value;

    const dienstSelect =
        document.getElementById("matrixDienst");

    const eintrag = wochenmatrix.find(m =>
        m.fahrer === fahrer &&
        m.wochentag === wochentag
    );

    if (!eintrag) {
        dienstSelect.value = "";
        return;
    }

    dienstSelect.value = eintrag.dienst || "";
}
function matrixDiensteFuellen() {
    const select =
        document.getElementById("matrixDienst");

    select.innerHTML = "";

    const standort =
        document.getElementById("matrixStandort").value;

    const optionLeer =
        document.createElement("option");

    optionLeer.value = "";
    optionLeer.textContent = "Bitte Dienst auswählen";
    select.appendChild(optionLeer);

    dienste
     .filter(d =>
    d.standort === standort &&
    d.status !== "Reserve" &&
    istDienstAktiv(
        d.bezeichnung,
        aktuellesDatum
    )
)
        .forEach(dienst => {
            const option =
                document.createElement("option");

            option.value = dienst.bezeichnung;
            option.textContent = dienst.bezeichnung;

            select.appendChild(option);
        });
}
function matrixFahrerFuellen() {
    const standort =
        document.getElementById("matrixStandort").value;

    const select =
        document.getElementById("matrixFahrer");

    select.innerHTML = "";

const fahrerListe = fahrerStammdaten.filter(f =>
    f.standort === standort &&
    f.standort !== "Dispo/Fuhrpark" &&
    f.status === "Aktiv"
);
    fahrerListe.forEach(fahrer => {
        const option = document.createElement("option");

        option.value = fahrer.name;
        option.textContent = fahrer.name;

        select.appendChild(option);
    });
}
function matrixStandorteFuellen() {
    const select =
        document.getElementById("matrixStandort");

    select.innerHTML = "";

    const reihenfolge = [
        "Liesing",
        "Raasdorf",
        "Graz/Spittal",
        "Wels",
        "Hall"
    ];

    const erlaubteStandorte =
        aktuelleBenutzerRolle === "admin"
            ? reihenfolge
            : reihenfolge.filter(standort =>
                aktuelleBenutzerStandorte.includes(standort)
            );

    erlaubteStandorte.forEach(standort => {
        const option = document.createElement("option");

        option.value = standort;
        option.textContent = standort;

        select.appendChild(option);
    });
}
function matrixVerwaltungOeffnen() {
    const overlay =
        document.getElementById("matrixVerwaltungOverlay");

    if (!overlay) {
        zeigeMeldung("❌ Wochenmatrix-Fenster nicht gefunden");
        return;
    }
matrixStandorteFuellen();

const standortSelect =
    document.getElementById("matrixStandort");

if (standortSelect.options.length === 0) {
    zeigeMeldung("🔒 Keine Berechtigung zur Matrixverwaltung");
    return;
}
matrixFahrerFuellen();
matrixDiensteFuellen();
matrixEintragAnzeigen();

standortSelect.onchange = function () {
    matrixFahrerFuellen();
    matrixDiensteFuellen();
    matrixEintragAnzeigen();
};

document.getElementById("matrixFahrer").onchange =
    matrixEintragAnzeigen;

document.getElementById("matrixWochentag").onchange =
    matrixEintragAnzeigen;

    overlay.style.display = "flex";
}
async function fahrzeugStatusSpeichern() {

    const fahrzeugID =
        document.getElementById(
            "fahrzeugStatusSelect"
        ).value;

    const neuerStatus =
        document.getElementById(
            "fahrzeugStatusNeu"
        ).value;
     const statusDatum =
        document.getElementById(
            "fahrzeugStatusDatum").value;

    const {data, error } =
        await supabaseClient
            .from("Fahrzeug_Stammdaten")
            .update({
                status: neuerStatus,
     aktiv_ab:
        neuerStatus === "Aktiv"
            ? statusDatum
            : null,

    inaktiv_ab:
        neuerStatus === "Inaktiv"
            ? statusDatum
            : null,
    werkstatt_ab:
        neuerStatus === "Werkstatt"
            ? statusDatum
            : null,
 ausgeschieden_seit:
        neuerStatus === "Ausgeschieden"
            ? statusDatum
            : null
})
      .eq(
    "interne_ID",
    fahrzeugID
)
.select("interne_ID, status");  

    if (error) {

        console.log(error);

        zeigeMeldung(
            "❌ Fehler"
        );

        return;

    }


await ladeFahrzeuge();

await fahrzeugStatusAendern();

document.getElementById("fahrzeugStatusSelect").value =
    fahrzeugID;

zeigeMeldung("✅ Fahrzeugstatus geändert");
}
function dienstStatusAendern() {

    const select =
        document.getElementById(
            "dienstStatusSelect"
        );

    select.innerHTML = "";

    dienste.forEach(
        dienst => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                dienst.bezeichnung;

          option.textContent =
    dienst.bezeichnung +
    " | " +
    (dienst.status || "Unbekannt");

            select.appendChild(
                option
            );

        }
    );

    document.getElementById(
        "dienstStatusOverlay"
    ).style.display = "flex";

}
function schliesseDienstStatus() {

    document.getElementById(
        "dienstStatusOverlay"
    ).style.display = "none";

}
async function dienstStatusSpeichern() {

const dienst =
    document.getElementById(
        "dienstStatusSelect"
    ).value;
const neuerStatus =
    document.getElementById(
        "dienstStatusNeu"
    ).value;

const statusDatum =
    document.getElementById(
        "dienstStatusDatum"
    ).value;

const test =
    await supabaseClient
        .from("Dienste")
        .select("*")
        .eq(
            "bezeichnung",
            dienst
        );

const { data, error } =
    await supabaseClient
        .from("Dienste")
        .update({

            status:
                neuerStatus,

            aktiv_ab:
                neuerStatus === "Aktiv"
                    ? statusDatum
                    : null,

            inaktiv_ab:
                neuerStatus === "Inaktiv"
                    ? statusDatum
                    : null

        })
        .eq(
            "bezeichnung",
            dienst
        )
        .select();

await ladeDienste();

document.getElementById(
    "dienstStatusDatum"
).value = "";

document.getElementById(
    "dienstStatusSelect"
).selectedIndex = 0;

schliesseDienstStatus();

zeigeMeldung(
    "✅ Status geändert"
);
}
async function ladeStandorte(selectId = "neuStandort") {
    const select =
        document.getElementById(selectId);

    select.innerHTML =
        '<option value="">Standort auswählen</option>';

    const { data, error } =
        await supabaseClient
            .from("Standorte")
            .select("name")
            .eq("aktiv", true)
            .order("name");

    if (error) {
        console.log(error);
        return false;
    }

    data.forEach(standort => {
        const option =
            document.createElement("option");

        option.value = standort.name;
        option.textContent = standort.name;

        select.appendChild(option);
    });

    return true;
}

async function dienstAnlegen() {
    const erfolgreich = await ladeStandorte();

    if (erfolgreich) {
        document.getElementById(
            "dienstNeuOverlay"
        ).style.display = "flex";
    }
}

function schliesseNeuenDienst() {
    document.getElementById(
        "dienstNeuOverlay"
    ).style.display = "none";
}

async function dienstSpeichern() {
    const bezeichnung =
        document.getElementById("neuBezeichnung").value.trim();

    const standort =
        document.getElementById("neuStandort").value;

    const art =
        document.getElementById("neuArt").value;

    if (!bezeichnung || !standort || !art) {
        zeigeMeldung("⚠️ Alle Felder ausfüllen");
        return;
    }

    const dienstVorhanden =
        dienste.find(d =>
            d.bezeichnung
                ?.toLowerCase()
                .replace(/\s+/g, " ")
                .trim() ===
            bezeichnung
                .toLowerCase()
                .replace(/\s+/g, " ")
                .trim()
        );

    if (dienstVorhanden) {
        zeigeMeldung("❌ Dienst existiert bereits");
        return;
    }

    const { error } =
        await supabaseClient
            .from("Dienste")
            .insert([{
                bezeichnung: bezeichnung,
                standort: standort,
                art: art,
                status: "Aktiv"
            }]);

    if (error) {
        console.error(error);
        zeigeMeldung("❌ Fehler beim Speichern");
        return;
    }

    document.getElementById("neuBezeichnung").value = "";
    document.getElementById("neuStandort").selectedIndex = 0;
    document.getElementById("neuArt").selectedIndex = 0;

    await ladeDienste();
    schliesseNeuenDienst();
    zeigeMeldung("✅ Dienst gespeichert");
}
function fehlzeitErfassen() {

    const fahrerSelect =
        document.getElementById(
            "fehlzeitFahrer"
        );

    const artSelect =
        document.getElementById(
            "fehlzeitArt"
        );

   fahrerSelect.innerHTML = "";
artSelect.innerHTML = "";

fahrerStammdaten.forEach(
    fahrer => {

        const option =
            document.createElement(
                "option"
            );

        option.value =
            fahrer.name;

        option.textContent =
            fahrer.name;

        fahrerSelect.appendChild(
            option
        );

    }
);

    abwesenheitsarten.forEach(
        art => {

     const option =
    document.createElement(
        "option"
    );

option.value =
 art.bezeichnung;

option.textContent =
   art.bezeichnung;

artSelect.appendChild(
    option
);     

        }
);

    document.getElementById(
        "fehlzeitOverlay"
    ).style.display = "flex";


}
function schliesseFehlzeit() {

    document.getElementById(
        "fehlzeitOverlay"
    ).style.display = "none";

}
async function fehlzeitSpeichern() {

    const fahrer =
        document.getElementById(
            "fehlzeitFahrer"
        ).value;

    const von =
        document.getElementById(
            "fehlzeitVon"
        ).value;

    const bis =
        document.getElementById(
            "fehlzeitBis"
        ).value;

    const art =
        document.getElementById(
            "fehlzeitArt"
        ).value;

    const bemerkung =
        document.getElementById(
            "fehlzeitBemerkung"
        ).value.trim();

    if (
        !fahrer ||
        !von ||
        !bis ||
        !art
    ) {

        zeigeMeldung(
            "⚠️ Alle Pflichtfelder ausfüllen"
        );

        return;

    }
const konflikt =
    fehlzeiten.find(
        f =>

            f.fahrer === fahrer &&

            (
                new Date(von) <=
                new Date(f.bis)
            ) &&

            (
                new Date(bis) >=
                new Date(f.von)
            )
    );

if (konflikt) {

    zeigeMeldung(
        "❌ Für diesen Fahrer existiert bereits eine Fehlzeit im gewählten Zeitraum"
    );

    return;

}
    const tage =
        Math.floor(
            (
                new Date(bis) -
                new Date(von)
            ) / 86400000
        ) + 1;
const betroffeneDienste = [];

const tag = new Date(von + "T00:00:00");
const letzterTag = new Date(bis + "T00:00:00");

while (tag <= letzterTag) {

    const datum =
        tag.getFullYear() + "-" +
        String(tag.getMonth() + 1).padStart(2, "0") + "-" +
        String(tag.getDate()).padStart(2, "0");

    const wochentag = [
        "Sonntag", "Montag", "Dienstag",
        "Mittwoch", "Donnerstag",
        "Freitag", "Samstag"
    ][tag.getDay()];

    const eintrag = plan[getKey(fahrer, datum)];

    const matrix = wochenmatrix.find(
        w =>
            w.fahrer === fahrer &&
            w.wochentag === wochentag
    );

    let dienst = "";

    if (eintrag) {
        if (eintrag.art === "Dienst") {
            dienst = eintrag.dienst || "";
        }
    } else {
        dienst = matrix?.dienst || "";
    }

    if (dienst) {
        betroffeneDienste.push(
            datum + " | " + dienst
        );
    }

    tag.setDate(tag.getDate() + 1);
}

const bisherigeEinteilung =
    betroffeneDienste.length > 0
        ? betroffeneDienste.join("<br>")
        : "Keine Dienste betroffen";

bestaetigeDplAenderung(
    fahrer,
    von + " bis " + bis,
    bisherigeEinteilung,
    art,
    async function () {
    const { error } =
        await supabaseClient
            .from("Fehlzeiten_Log")
            .insert([
                {
                    fahrer:
                        fahrer,

                    von:
                        von,

                    bis:
                        bis,

                    art:
                        art,

                    tage:
                        tage,

                    bemerkung:
                        bemerkung,

                    erstellt_am:
                        new Date()
                            .toISOString()
                            .split("T")[0]
                }
            ]);

    if (error) {

        console.log(error);

        zeigeMeldung(
            "❌ Fehler beim Speichern"
        );

        return;

    }

    document.getElementById(
        "fehlzeitVon"
    ).value = "";

    document.getElementById(
        "fehlzeitBis"
    ).value = "";

    document.getElementById(
        "fehlzeitBemerkung"
    ).value = "";
await ladeFehlzeiten();

ladePlan();
    schliesseFehlzeit();

    zeigeMeldung(
        "✅ Fehlzeit gespeichert"
    );

    }
);
}
async function fehlzeitLoeschen(id) {

    const fehlzeit = fehlzeiten.find(
        f => String(f.id) === String(id)
    );

    if (!fehlzeit) {
        zeigeMeldung("Fehlzeit nicht gefunden");
        return;
    }

   bestaetigeDplAenderung(
        fehlzeit.fahrer,
        fehlzeit.von + " bis " + fehlzeit.bis,
        fehlzeit.art,
        "Fehlzeit aufheben",

        async function () {

            const { data, error } = await supabaseClient
                .from("Fehlzeiten_Log")
                .update({
                    status: "Aufgehoben"
                })
                .eq("id", id)
                .eq("status", "Aktiv")
                .select("id");

            if (error) {
                console.error(error);
                zeigeMeldung(
                    "❌ Fehlzeit konnte nicht aufgehoben werden"
                );
                return;
            }

            if (!data || data.length === 0) {
                zeigeMeldung(
                    "❌ Keine aktive Fehlzeit gefunden"
                );
                return;
            }

            await ladePlanung();
            await ladeFehlzeiten();

            ladePlan();

            aktuelleAbwesenheiten();

            zeigeMeldung(
                "✅ Fehlzeit aufgehoben"
            );
        }
    );
}
async function ladeFehlzeiten() {

    const { data, error } =
        await supabaseClient
            .from("Fehlzeiten_Log")
            .select("*")
            .eq("status", "Aktiv");

    if (error) {
        console.log(error);
        fehlzeiten = [];
        return;
    }

    fehlzeiten = data || [];
}
function aktuellAbwesendeAnzeigen() {

    const container =
        document.getElementById(
            "aktuellAbwesend"
        );

    if (!container) return;

    container.innerHTML = "";

    const heute =
        new Date();

    fehlzeiten.forEach(
        eintrag => {

            const von =
                new Date(
                    eintrag.von
                );

            const bis =
                new Date(
                    eintrag.bis
                );

            if (
                heute >= von &&
                heute <= bis
            ) {

                container.innerHTML +=

                    "<div class='offen'>" +

                    "<b>" +
                    eintrag.fahrer +
                    "</b><br>" +

                    eintrag.art +
                    "<br>" +

                    eintrag.von +
                    " bis " +
                    eintrag.bis +

                    "</div>";

            }

        }
    );

}
function schliesseAktuellAbwesend() {

    document.getElementById(
        "aktuellAbwesendOverlay"
    ).style.display = "none";

}
function aktuelleAbwesenheiten() {
    const container =
        document.getElementById("aktuellAbwesendListe");

    container.innerHTML = "";

    const heute = new Date();
    const heuteText =
        `${heute.getFullYear()}-` +
        `${String(heute.getMonth() + 1).padStart(2, "0")}-` +
        `${String(heute.getDate()).padStart(2, "0")}`;

    const aktiveFehlzeiten =
        fehlzeiten.filter(eintrag => eintrag.bis >= heuteText);

    if (aktiveFehlzeiten.length === 0) {
        container.textContent =
            "Derzeit keine aktiven Abwesenheiten.";
    } else {
        aktiveFehlzeiten.forEach(eintrag => {
            const karte = document.createElement("div");
            karte.className = "offen";
            karte.style.display = "flex";
            karte.style.flexDirection = "column";
            karte.style.gap = "8px";

            const kopf = document.createElement("div");
            kopf.style.display = "flex";
            kopf.style.justifyContent = "space-between";
            kopf.style.alignItems = "center";
            kopf.style.gap = "12px";

            const fahrer = document.createElement("strong");
            fahrer.textContent = eintrag.fahrer;

            const loeschenButton =
                document.createElement("button");

            loeschenButton.type = "button";
            loeschenButton.textContent = "Löschen";
            loeschenButton.addEventListener("click", () => {
                fehlzeitLoeschen(eintrag.id);
            });

            const details = document.createElement("div");
            details.textContent =
                `${eintrag.art} · ${eintrag.von} bis ${eintrag.bis}`;

            kopf.appendChild(fahrer);
            kopf.appendChild(loeschenButton);
            karte.appendChild(kopf);
            karte.appendChild(details);
            container.appendChild(karte);
        });
    }

    document.getElementById(
        "aktuellAbwesendOverlay"
    ).style.display = "flex";
}
async function stoppeRealtime() {

    if (realtimeKanal) {
        await supabaseClient.removeChannel(realtimeKanal);
        realtimeKanal = null;
    }

    realtimeGestartet = false;
}
function starteRealtime() {
    if (realtimeGestartet) {
        return;
    }

    realtimeGestartet = true;
    realtimeKanal = supabaseClient
        .channel(
            "planung-realtime"
        )
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public"
            },
            async () => {

                await ladePlanung();
                await ladeWochenmatrix();
                await ladeFehlzeiten();
                await ladeFahrzeuge();
                await ladeGespeicherteOffeneDienste();
                await ladeAktiveDienstteilungen();
                await ladeAktiveZusatzdienste();
                await ladeZellenInformationen();
                ladePlan();

            }
        )
        .subscribe();

}
function dienstteilungOeffnen() {

    const fahrer1 =
        document.getElementById("teilungFahrer1");

    const fahrer2 =
        document.getElementById("teilungFahrer2");

    fahrer1.innerHTML = "";
    fahrer2.innerHTML = "";

    [fahrer1, fahrer2].forEach(select => {

        const leer = document.createElement("option");
        leer.value = "";
        leer.textContent = "Fahrer auswählen";
        select.appendChild(leer);

        fahrerStammdaten.forEach(fahrer => {

            const option = document.createElement("option");
            option.value = fahrer.name;
            option.textContent = fahrer.name;

            select.appendChild(option);
        });
    });
const fahrzeug1 =
    document.getElementById("teilungFahrzeug1");

const fahrzeug2 =
    document.getElementById("teilungFahrzeug2");

[fahrzeug1, fahrzeug2].forEach(select => {

    select.innerHTML = "";

    const leer = document.createElement("option");
    leer.value = "";
    leer.textContent = "Fahrzeug auswählen";
    select.appendChild(leer);

    fahrzeugStammdaten.forEach(fahrzeug => {

        const option = document.createElement("option");

        option.value = fahrzeug.interne_ID;

        option.textContent =
            fahrzeug.kennzeichen +
            " - " +
            fahrzeug.interne_ID;

        select.appendChild(option);
    });
});
    const dienstSelect =
    document.getElementById("teilungDienst");

dienstSelect.innerHTML = "";

const leerDienst = document.createElement("option");
leerDienst.value = "";
leerDienst.textContent = "Dienst auswählen";
dienstSelect.appendChild(leerDienst);

dienste.forEach(dienst => {

    const option = document.createElement("option");

    option.value = dienst.bezeichnung;
    option.textContent = dienst.bezeichnung;

    dienstSelect.appendChild(option);
});

if (dragDropDaten?.dienst) {

    const dienstVorhanden = Array.from(
        dienstSelect.options
    ).some(option =>
        option.value === dragDropDaten.dienst
    );

    if (!dienstVorhanden) {
        const option = document.createElement("option");
        option.value = dragDropDaten.dienst;
        option.textContent = dragDropDaten.dienst;
        dienstSelect.appendChild(option);
    }

    dienstSelect.value = dragDropDaten.dienst;
}
    if (dragDropDaten?.fahrer) {
    fahrer1.value = dragDropDaten.fahrer;
}
    document.getElementById("dienstteilungOverlay")
        .style.display = "flex";
}

async function dienstteilungSchliessen() {
    document.getElementById("dienstteilungOverlay")
        .style.display = "none";

       await teilungSperrenFreigeben();

    if (dragDropDaten) {
        await dragDropAbbrechen();
    }
}

async function teilungSperrenSetzen(fahrer1, fahrer2, datum) {
    const zellen = [
        { fahrer: fahrer1, datum },
        { fahrer: fahrer2, datum }
    ].sort((a, b) => a.fahrer.localeCompare(b.fahrer));

    for (const zelle of zellen) {
        const bereitsGesperrt = teilungSperren.some(
            s => s.fahrer === zelle.fahrer &&
                 s.datum === zelle.datum
        );

        if (bereitsGesperrt) continue;

        const { data, error } = await supabaseClient.rpc(
            "dpl_zelle_sperren",
            {
                p_fahrer: zelle.fahrer,
                p_datum: zelle.datum
            }
        );

        if (error || data !== true) {
            await teilungSperrenFreigeben();
            zeigeMeldung(
                "🔒 Mindestens eine Fahrerzelle ist gesperrt"
            );
            return false;
        }

        teilungSperren.push(zelle);
    }

    starteTeilungSperrVerlaengerung();
    return true;
}
function teilungInfoUmschalten() {

    const bereich =
        document.getElementById("teilungInfoBereich");

    if (!bereich) return;

    bereich.style.display =
        bereich.style.display === "none"
            ? "block"
            : "none";
}
function teilungTeilInfoUmschalten(teil) {

    const bereich = document.getElementById(
        "teilungInfoBereich" + teil
    );

    if (!bereich) return;

    bereich.style.display =
        bereich.style.display === "none"
            ? "block"
            : "none";
}
async function dienstteilungSpeichern() {

    const datum =
        document.getElementById("teilungDatum").value;

    const dienst =
        document.getElementById("teilungDienst").value;

    const fahrer1 =
        document.getElementById("teilungFahrer1").value;

    const fahrer2 =
        document.getElementById("teilungFahrer2").value;

    const fahrzeug1 =
        document.getElementById("teilungFahrzeug1").value;

    const fahrzeug2 =
        document.getElementById("teilungFahrzeug2").value;

    const info =
        document.getElementById("teilungInfo").value.trim();
    const info1 =
    document.getElementById("teilungInfo1").value.trim();

const info2 =
    document.getElementById("teilungInfo2").value.trim();

    if (!datum || !dienst || !fahrer1 || !fahrer2) {
        zeigeMeldung("⚠️ Bitte Dienst und beide Fahrer auswählen");
        return;
    }

    if (fahrer1 === fahrer2) {
        zeigeMeldung("⚠️ Bitte zwei unterschiedliche Fahrer auswählen");
        return;
    }
    const sperrenErfolgreich =
    await teilungSperrenSetzen(fahrer1, fahrer2, datum);

if (!sperrenErfolgreich) {
    return;
}
    document.getElementById("dienstteilungOverlay")
    .style.display = "none";
    teilungBestaetigungOffen = true;
bestaetigeDplAenderung(

    fahrer1 + " / " + fahrer2,
    datum,
  "Dienst: " + dienst,

"Dienstteilung: " + dienst + "<br><br>" +
"Teil 1: " + fahrer1 + "<br>" +
"Fahrzeug: " + (fahrzeug1 || "-") + "<br><br>" +
"Teil 2: " + fahrer2 + "<br>" +
"Fahrzeug: " + (fahrzeug2 || "-"),
    async function () {
        teilungBestaetigungOffen = false;
        try {
            const { data, error } = await supabaseClient.rpc(
                "dpl_dienstteilung_speichern",
                {
                    p_datum: datum,
                    p_dienst: dienst,
                    p_fahrer1: fahrer1,
                    p_fahrer2: fahrer2,
                    p_fahrzeug1: fahrzeug1,
                    p_fahrzeug2: fahrzeug2,
                    p_info: info,
                    p_info1: info1,
                    p_info2: info2
                }
            );

            if (error) throw error;

            zeigeMeldung("✅ Dienstteilung gespeichert");

            await ladeAktiveDienstteilungen();
            ladePlan();

            await dienstteilungSchliessen();

        } catch (error) {
            console.error(error);
            zeigeMeldung("❌ Dienstteilung konnte nicht gespeichert werden");

        } finally {
            await teilungSperrenFreigeben();
        }
    }
);
    
}
