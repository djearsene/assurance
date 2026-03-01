const express = require("express");
const server = express();

server.listen(8000, "localhost", () => {
  console.log("server en avant");
});

server.set("view engine", "ejs");

server.use(express.urlencoded({ extended: true }));
server.use(express.json());

server.use((req, res, next) => {
  console.log(`${new Date().toUTCString()} ${req.path}`);
  next();
});

server.use(express.static("public"));

server.get("/couleur", macouleur);
server.get("/tarif", montarif);
server.post("/tarif", calcultarif);
server.post("/couleur", calculcouleur);

function getCouleur(tarif) {
  if (tarif === 4) return "bleu";
  if (tarif === 3) return "vert";
  if (tarif === 2) return "orange";
  if (tarif === 1) return "rouge";
  return "refusé";
}

function montarif(req, res) {
  res.render("tarif_vue.ejs", {
    tarif: null,
    couleur: null,
    refuse: false,
    age: "",
    duree: "",
    nbAccident: "",
    anciennete: "",
  });
}

function macouleur(req, res) {
  res.render("couleur_vue.ejs", { couleur: null, lt: "" });
}

function calculcouleur(req, res) {
  const lt = parseInt(req.body.lt);
  const couleur = getCouleur(isNaN(lt) ? -1 : lt);
  res.render("couleur_vue.ejs", { lt: isNaN(lt) ? "" : lt, couleur });
}

function calcultarif(req, res) {
  const age = parseInt(req.body.age);
  const duree = parseInt(req.body.duree);
  const nbAccident = parseInt(req.body.nbAccident);
  const anciennete = parseInt(req.body.anciennete);

  if ([age, duree, nbAccident, anciennete].some(isNaN)) {
    return res.render("tarif_vue.ejs", {
      tarif: null,
      couleur: null,
      refuse: false,
      age: req.body.age,
      duree: req.body.duree,
      nbAccident: req.body.nbAccident,
      anciennete: req.body.anciennete,
    });
  }

  let tarif = 4;

  if (age <= 25 && duree <= 2) tarif -= 3;
  else if (age <= 25 && duree > 2) tarif -= 2;
  else if (age > 25 && duree <= 2) tarif -= 1;

  tarif -= nbAccident;

  if (tarif > 0 && anciennete >= 2) {
    tarif = Math.min(tarif + 1, 4);
  }

  const refuse = tarif <= 0;

  res.render("tarif_vue.ejs", {
    tarif: refuse ? 0 : tarif,
    couleur: refuse ? null : getCouleur(tarif),
    refuse,
    age,
    duree,
    nbAccident,
    anciennete,
  });
}

// Gestion des routes non trouvées
server.use((req, res) => {
  res.status(404).send("Page non trouvée");
});
