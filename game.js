
class Joueur {
  /**
   * @param {string} nom  
   */
  constructor(nom) {
    this.nom   = nom;
    this.score = 0;   
  }
}



class Plateau {
  
  constructor() {
    this.cases = new Array(14).fill(5);
  }
}



class Partie {

  constructor() {
    this.plateau       = new Plateau();
    this.joueurSud     = new Joueur("Joueur Sud");
    this.joueurNord    = new Joueur("Joueur Nord");
    this.joueurCourant = this.joueurSud;  
    this.termine       = false;
  }

 
  changerJoueur() {
    this.joueurCourant =
      (this.joueurCourant === this.joueurSud) ? this.joueurNord : this.joueurSud;
  }

 
  caseValide(index) {
    if (this.plateau.cases[index] <= 0) return false;
    if (this.joueurCourant === this.joueurSud)
      return index >= 0 && index <= 6;
    else
      return index >= 7 && index <= 13;
  }

  
  distribuerGraines(index) {
    let graines  = this.plateau.cases[index];
    this.plateau.cases[index] = 0;
    let position = index;

    while (graines > 0) {
      position = (position + 1) % 14;   
      this.plateau.cases[position]++;
      graines--;
    }

    return position;   
  }

  
  capturer(index) {
    const joueurEstSud  = (this.joueurCourant === this.joueurSud);
    const debutAdverse  = joueurEstSud ? 7  : 0;
    const finAdverse    = joueurEstSud ? 13 : 6;

    // La dernière graine doit être dans le camp adverse
    if (index < debutAdverse || index > finAdverse) return 0;

    let total          = 0;
    let casesCapturees = [];
    let i = index;

    
    while (i >= debutAdverse && i <= finAdverse) {
      const v = this.plateau.cases[i];
      if (v < 2 || v > 4) break;   
      total += v;
      casesCapturees.push(i);
      i--;
    }

    if (casesCapturees.length === 0) return 0;

    
    const copie = [...this.plateau.cases];
    for (const c of casesCapturees) copie[c] = 0;

    let campAdverseVide = true;
    for (let j = debutAdverse; j <= finAdverse; j++) {
      if (copie[j] > 0) { campAdverseVide = false; break; }
    }
    if (campAdverseVide) return 0;   

    
    for (const c of casesCapturees) this.plateau.cases[c] = 0;

    if (joueurEstSud) this.joueurSud.score  += total;
    else              this.joueurNord.score += total;

    return total;
  }

  
  campVide(joueur) {
    const start = (joueur === this.joueurSud) ? 0  : 7;
    const end   = (joueur === this.joueurSud) ? 6  : 13;
    for (let i = start; i <= end; i++) {
      if (this.plateau.cases[i] > 0) return false;
    }
    return true;
  }

  
  solidaritePossible() {
    const adversaire = (this.joueurCourant === this.joueurSud)
      ? this.joueurNord : this.joueurSud;

    
    if (!this.campVide(adversaire)) return true;

    const debut = (this.joueurCourant === this.joueurSud) ? 0 : 7;
    const fin   = (this.joueurCourant === this.joueurSud) ? 6 : 13;
    const dA    = (this.joueurCourant === this.joueurSud) ? 7 : 0;
    const fA    = (this.joueurCourant === this.joueurSud) ? 13: 6;

    for (let i = debut; i <= fin; i++) {
      if (this.plateau.cases[i] === 0) continue;
      
      const sim = [...this.plateau.cases];
      let g = sim[i]; sim[i] = 0;
      let pos = i;
      while (g > 0) { pos = (pos + 1) % 14; sim[pos]++; g--; }
      
      for (let j = dA; j <= fA; j++) {
        if (sim[j] > this.plateau.cases[j]) return true;
      }
    }
    return false;
  }

  partieTerminee() {
    if (this.joueurSud.score >= 40)
      return { raison: `${this.joueurSud.nom} a atteint 40 points`,  gagnant: "sud"  };
    if (this.joueurNord.score >= 40)
      return { raison: `${this.joueurNord.nom} a atteint 40 points`, gagnant: "nord" };

    const total = this.plateau.cases.reduce((s, v) => s + v, 0);
    if (total < 10) {
      if (this.joueurSud.score  > this.joueurNord.score)
        return { raison: "Moins de 10 graines sur le plateau", gagnant: "sud"     };
      if (this.joueurNord.score > this.joueurSud.score)
        return { raison: "Moins de 10 graines sur le plateau", gagnant: "nord"    };
      return   { raison: "Moins de 10 graines sur le plateau", gagnant: "egalite" };
    }
    return null; 
  }

  
  jouer(index) {
    
    if (this.termine)
      return { ok: false, msg: "La partie est terminée." };
    if (!this.caseValide(index))
      return { ok: false, msg: "Case invalide — choisissez une case de votre camp avec des graines." };
    if (!this.solidaritePossible()) {
      this.termine = true;
      return { ok: false, msg: "Aucun coup possible — la partie s'arrête." };
    }

    
    const derniere = this.distribuerGraines(index);

    
    const pts = this.capturer(derniere);
    const msgCapture = pts > 0 ? `  ✦ +${pts} graine(s) capturée(s)` : "";

    // 4. Fin de partie ?
    const fin = this.partieTerminee();
    if (fin) {
      this.termine = true;
      return { ok: true, fin, type: "win" };
    }

    
    this.changerJoueur();
    return {
      ok  : true,
      msg : `Tour de ${this.joueurCourant.nom}.${msgCapture}`,
      type: "ok"
    };
  }
}




let partie = new Partie();


function renderDots(n) {
  if (n === 0)
    return `<span style="color:#5C3317;font-size:12px;">·</span>`;
  if (n <= 9) {
    let html = '<div class="seeds-dots">';
    for (let i = 0; i < n; i++) html += '<div class="dot"></div>';
    return html + '</div>';
  }
  return `<div class="seeds-num">${n}</div>`;
}


function render() {
  const p     = partie.plateau.cases;
  const isSud = (partie.joueurCourant === partie.joueurSud);

  const rowNord = document.getElementById('row-nord');
  const rowSud  = document.getElementById('row-sud');
  rowNord.innerHTML = '';
  rowSud.innerHTML  = '';

  
  for (let i = 7; i <= 13; i++) {
    const cell     = document.createElement('div');
    const isActive = !isSud && p[i] > 0 && !partie.termine;
    cell.className = 'cell' + (isActive ? '' : ' disabled');
    cell.innerHTML = renderDots(p[i]);
    cell.title     = `Case ${i} : ${p[i]} graine(s)`;
    if (isActive) cell.onclick = () => play(i);
    rowNord.appendChild(cell);
  }

  
  for (let i = 0; i <= 6; i++) {
    const cell     = document.createElement('div');
    const isActive = isSud && p[i] > 0 && !partie.termine;
    cell.className = 'cell' + (isActive ? '' : ' disabled');
    cell.innerHTML = renderDots(p[i]);
    cell.title     = `Case ${i} : ${p[i]} graine(s)`;
    if (isActive) cell.onclick = () => play(i);
    rowSud.appendChild(cell);
  }

  
  document.getElementById('score-nord').textContent = partie.joueurNord.score;
  document.getElementById('score-sud').textContent  = partie.joueurSud.score;
  document.getElementById('total-info').textContent =
    partie.plateau.cases.reduce((s, v) => s + v, 0) + ' graines';

  
  if (!partie.termine) {
    document.getElementById('lbl-nord').className =
      'player-label ' + (isSud ? 'inactive' : 'active');
    document.getElementById('lbl-sud').className  =
      'player-label ' + (isSud ? 'active'   : 'inactive');
  }
}


function setStatus(msg, type) {
  const el   = document.getElementById('status');
  el.textContent = msg;
  el.className   = type || '';
}


function showVictory(fin) {
  const g  = fin.gagnant;
  const sN = partie.joueurNord.score;
  const sS = partie.joueurSud.score;

  document.getElementById('v-score-nord').textContent = sN;
  document.getElementById('v-score-sud').textContent  = sS;
  document.getElementById('v-reason').textContent     = fin.raison;

  const vsNord = document.getElementById('vs-nord');
  const vsSud  = document.getElementById('vs-sud');
  vsNord.classList.remove('winner');
  vsSud.classList.remove('winner');

  if (g === 'nord') {
    document.getElementById('v-icon').textContent  = '🏆';
    document.getElementById('v-tag').textContent   = 'Victoire';
    document.getElementById('v-title').textContent = `${partie.joueurNord.nom} gagne !`;
    vsNord.classList.add('winner');
  } else if (g === 'sud') {
    document.getElementById('v-icon').textContent  = '🏆';
    document.getElementById('v-tag').textContent   = 'Victoire';
    document.getElementById('v-title').textContent = `${partie.joueurSud.nom} gagne !`;
    vsSud.classList.add('winner');
  } else {
    document.getElementById('v-icon').textContent  = '🤝';
    document.getElementById('v-tag').textContent   = 'Fin de partie';
    document.getElementById('v-title').textContent = 'Égalité !';
  }

  document.getElementById('victory-overlay').classList.add('show');
}



function play(index) {
  const result = partie.jouer(index);
  if (result.fin) {
    render();
    setStatus('Partie terminée !', 'win');
    setTimeout(() => showVictory(result.fin), 300);
  } else {
    setStatus(result.msg, result.type || (result.ok ? 'ok' : 'err'));
    render();
  }
}


function resetGame() {
  partie = new Partie();
  document.getElementById('victory-overlay').classList.remove('show');
  setStatus(`Tour de ${partie.joueurSud.nom} — cliquez une case`, '');
  render();
}

document.getElementById('btn-reset').onclick     = resetGame;
document.getElementById('btn-play-again').onclick = resetGame;


render();
setStatus(`Tour de ${partie.joueurSud.nom} — cliquez une case`, '');
