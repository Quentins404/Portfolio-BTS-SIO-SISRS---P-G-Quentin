/* Animations communes (accueil et laboratoire réseau) : révélation au défilement, barre de progression,
   décodage des titres, particules de fond. Aucune dépendance.
   Si l'utilisateur demande moins de mouvement, rien n'est animé : tout est affiché. */
(function () {
  'use strict';

  function tous(selecteur) {
    return Array.prototype.slice.call(document.querySelectorAll(selecteur));
  }

  function borne(valeur, mini, maxi) {
    return Math.min(Math.max(valeur, mini), maxi);
  }

  /* Moins de mouvement : on ne marque rien et on s'arrête. Le contenu reste affiché
     tel quel, sans aucune animation (pas même une transition de 0,01 ms). */
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  /* Marquage des blocs à révéler. Fait ici, et pas dans le HTML, pour deux raisons :
     le balisage reste propre, et sans JavaScript rien n'est masqué (le CSS n'applique
     l'état invisible qu'aux éléments qui portent la classe .apparait). */
  var A_REVELER = '.project-browser > .project-intro, .project-browser > .project-article-link, ' +
                  '.project-browser > .files-toolbar, .project-browser > .project-files, ' +
                  '.labo-article > .labo-lead, .labo-article > .labo-meta, ' +
                  '.labo-article article > *, ' +
                  '.accueil .section-heading, .accueil .profile-grid > *, .accueil .skills-grid, ' +
                  '.accueil .alternance-card, .accueil .timeline-item, .accueil .projects-grid, ' +
                  '.accueil .document-card, .accueil .document-note';
  var cibles = tous(A_REVELER);
  cibles.forEach(function (el, rang) {
    el.classList.add('apparait', 'apparait-' + ((rang % 5) + 1));
  });

  /* 1. Révélation au défilement (repli : tout visible si l'observateur manque) */
  if (!('IntersectionObserver' in window)) {
    cibles.forEach(function (el) { el.classList.add('visible'); });
  } else if (cibles.length) {
    var observateur = new IntersectionObserver(function (entrees, obs) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          obs.unobserve(entree.target);
        }
      });
    }, { root: null, rootMargin: '0px 0px -60px 0px', threshold: 0.15 });
    cibles.forEach(function (el) { observateur.observe(el); });
  }

  /* 2. Barre de progression (un seul recalcul par image, jamais par pixel) */
  var barre = document.getElementById('progression');
  if (barre) {
    var enAttente = false;
    var majBarre = function () {
      var haut = window.pageYOffset || document.documentElement.scrollTop || 0;
      var hauteurDoc = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      var fenetre = window.innerHeight || document.documentElement.clientHeight;
      var defilable = hauteurDoc - fenetre;
      barre.style.transform = 'scaleX(' + (defilable > 0 ? borne(haut / defilable, 0, 1) : 0) + ')';
      enAttente = false;
    };
    var demanderMaj = function () {
      if (!enAttente) {
        enAttente = true;
        window.requestAnimationFrame(majBarre);
      }
    };
    window.addEventListener('scroll', demanderMaj, { passive: true });
    window.addEventListener('resize', demanderMaj);
    majBarre();
  }

  /* 3. Décodage des titres : caractères aléatoires, puis stabilisation de gauche à droite.
     Les espaces restent en place (le titre ne se recompose pas à chaque image), et le vrai
     titre est exposé via aria-label pendant l'animation pour ne pas faire lire du bruit. */
  var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&';
  var DUREE = 700;
  tous('[data-decode]').forEach(function (el) {
    var final = (el.textContent || '').trim();
    if (!final) { return; }
    var longueur = final.length;
    var depart = null;
    var avaitLibelle = el.hasAttribute('aria-label');
    if (!avaitLibelle) { el.setAttribute('aria-label', final); }
    var terminer = function () {
      el.textContent = final;
      if (!avaitLibelle) { el.removeAttribute('aria-label'); }
    };
    var etape = function (horodatage) {
      if (depart === null) { depart = horodatage; }
      var ecoule = horodatage - depart;
      var avancement = borne(ecoule / DUREE, 0, 1);
      var fixees = Math.floor(avancement * longueur);
      var rendu = '';
      for (var j = 0; j < longueur; j++) {
        var car = final.charAt(j);
        rendu += (j < fixees || /\s/.test(car))
          ? car
          : ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
      }
      el.textContent = rendu;
      if (ecoule < DUREE) { window.requestAnimationFrame(etape); }
      else { terminer(); }
    };
    window.requestAnimationFrame(etape);
  });

  /* 4. Particules de fond : créées une seule fois */
  var conteneur = document.querySelector('.fond-motes');
  if (conteneur && !conteneur.childElementCount) {
    for (var p = 0; p < 14; p++) {
      var mote = document.createElement('span');
      mote.className = 'mote';
      mote.setAttribute('aria-hidden', 'true');
      var taille = 2 + Math.round(Math.random() * 2);
      mote.style.left = (Math.random() * 100).toFixed(2) + '%';
      mote.style.width = taille + 'px';
      mote.style.height = taille + 'px';
      mote.style.animationDuration = (16 + Math.random() * 12).toFixed(1) + 's';
      mote.style.animationDelay = (Math.random() * 12).toFixed(1) + 's';
      conteneur.appendChild(mote);
    }
  }
})();
