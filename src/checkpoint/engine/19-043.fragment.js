

// Morceau du jeu : son texte est relu par le chargeur et exécuté avec les autres, dans le même espace.
(window.__P = window.__P || []).push(function () {
  // ================= AMBIANCE SONORE (générée, sans fichiers) =================
  // Partie isolée : tout ce qui est déclaré ici reste privé, sauf les noms listés à la fin (return).
  // Noms partagés avec le reste du jeu (modifiés ailleurs ou lus au chargement) :
  let sfxGain = null,
    ambience = null;
  const { volumes, sfxOut, ambTone, updateAmbient } = (() => {
    const volumes = { amb: 0.6, sfx: 1, mus: 0.5 };
    try {
      const v = JSON.parse(lab08LocalStorage.getItem("mer-son") || "null");
      if (v) {
        volumes.amb = +v.amb;
        volumes.sfx = +v.sfx;
        if (isFinite(+v.mus)) volumes.mus = +v.mus;
      }
    } catch (e) {
      softErr(e);
    }
    function sfxOut() {
      const a = audioCtx;
      if (!sfxGain) {
        sfxGain = a.createGain();
        sfxGain.gain.value = volumes.sfx;
        sfxGain.connect(a.destination);
      }
      return sfxGain;
    }
    function noiseBuf(a, brown) {
      const n = a.sampleRate * 3,
        b = a.createBuffer(1, n, a.sampleRate),
        d = b.getChannelData(0);
      let last = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        if (brown) {
          last = (last + 0.02 * w) / 1.02;
          d[i] = last * 3.5;
        } else d[i] = w;
      }
      return b;
    }
    function initAmb() {
      const a = audioCtx;
      if (!a || ambience) return;
      const out = a.createGain();
      out.gain.value = volumes.amb;
      out.connect(a.destination);
      const W = noiseBuf(a, false),
        B = noiseBuf(a, true);
      const layer = (buf, type, f, q) => {
        const src = a.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const fl = a.createBiquadFilter();
        fl.type = type;
        fl.frequency.value = f;
        fl.Q.value = q || 0.7;
        const g = a.createGain();
        g.gain.value = 0;
        src.connect(fl).connect(g).connect(out);
        src.start();
        return { g, fl };
      };
      ambience = {
        out,
        waves: layer(B, "lowpass", 420),
        surf: layer(W, "bandpass", 900, 0.5),
        wind: layer(W, "bandpass", 700, 1.2),
        rumble: layer(B, "lowpass", 110),
        rain: layer(W, "highpass", 2600),
        crowd: layer(B, "bandpass", 600, 0.8),
        fire: layer(B, "bandpass", 320, 0.6),
        nextT: {
          gull: 3,
          cricket: 0,
          frog: 2,
          crack: 5,
          bubble: 2,
          bell: 12,
          insect: 1,
          drip: 1,
          rock: 6,
          reef: 1,
          thunder: 4,
          horn: 6,
          moan: 4,
          bird: 2,
          step: 0,
          crackle: 0,
          tool: 1,
          theme: 2,
        },
      };
    }
    function ambSet(L, v) {
      L.g.gain.setTargetAtTime(v, audioCtx.currentTime, 1.2);
    }
    function ambTone(f, dur, type, vol, delay, slide) {
      const a = audioCtx,
        t0 = a.currentTime + (delay || 0),
        o = a.createOscillator(),
        g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.03, dur / 3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(ambience.out);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    function ambBurst(dur, vol, ftype, f, delay) {
      const a = audioCtx,
        t0 = a.currentTime,
        n = Math.floor(a.sampleRate * dur),
        b = a.createBuffer(1, n, a.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = a.createBufferSource();
      src.buffer = b;
      const fl = a.createBiquadFilter();
      fl.type = ftype;
      fl.frequency.value = f;
      const g = a.createGain();
      g.gain.value = vol;
      src.connect(fl).connect(g).connect(ambience.out);
      src.start(t0 + (delay || 0));
    }
    let ambT = 0;
    let ambLast = { x: 0, y: 0 };
    function updateAmbient(dt) {
      if (!audioCtx) return;
      if (!ambience) {
        initAmb();
        if (!ambience) return;
      }
      ambT -= dt;
      const N = ambience.nextT;
      for (const k in N) N[k] -= dt;
      if (ambT > 0) return;
      const adt = 0.25 - ambT;
      ambT = 0.25;
      // Le son suit le personnage à pied, le bateau en mer, et la mine sous terre
      const inM = mine.on,
        P = foot.on ? foot : boat,
        px = P.x,
        py = P.y,
        b = inM ? -1 : biomeAt(px, py),
        night = isNight(),
        wet = isWet() ? weatherState.k : 0,
        orage = weatherState.cur === "orage" ? weatherState.k : 0,
        storm = weatherState.cur === "storm" ? weatherState.k : 0,
        port = inM ? 0 : Math.max(0, 1 - Math.hypot(px - HOME.x, py - HOME.y) / 700),
        coast = inM ? 0 : foot.on ? 0.7 : Math.max(0, 1 - coastDist(px, py) / 260),
        onF = foot.on && !inM,
        moved = Math.hypot(px - ambLast.x, py - ambLast.y) / Math.max(0.05, adt);
      ambLast.x = px;
      ambLast.y = py;
      const fireK = onF && FIRE.t > 0 ? Math.max(0, 1 - Math.hypot(px - CAMP.x, py - CAMP.y) / 220) : 0,
        ate = null,
        atK = onF && !night && ate ? Math.max(0, 1 - Math.hypot(px - ate.x, py - ate.y) / 240) : 0;
      const sw = 0.6 + 0.4 * Math.sin(gameTime * 0.35),
        sea = inM ? 0 : 1;
      ambSet(ambience.waves, (0.22 + 0.15 * storm) * sw * (night ? 0.8 : 1) * sea * (onF ? 0.6 : 1));
      ambSet(ambience.surf, (0.05 + 0.09 * coast) * (0.5 + 0.5 * Math.sin(gameTime * 0.5 + 1)) * sea);
      ambSet(
        ambience.wind,
        inM
          ? 0
          : (b === 2 ? 0.09 : 0) +
              (b === 5 ? 0.1 : 0) +
              (b === 6 ? 0.035 : 0) +
              0.08 * storm +
              (onF ? 0.05 * (0.6 + 0.4 * Math.sin(gameTime * 0.27)) : 0),
      );
      ambSet(ambience.rumble, inM ? 0.1 : b === 3 ? 0.28 : b === 7 ? 0.3 : 0);
      ambSet(ambience.rain, inM ? 0 : 0.07 * wet + 0.05 * orage);
      ambSet(
        ambience.crowd,
        inM ? 0 : (night ? 0.015 * port : 0.035 * port) + (onF && !night ? 0.04 * port : 0),
      );
      ambSet(ambience.fire, 0.09 * fireK);
      if (inM) {
        // mine : gouttes avec écho, petits éboulements
        // Ambiance de mine — souffle des galeries, grondements lointains, pas sur le gravier, cris de créatures au loin, gouttes avec écho
        const z = mine.map?.z || 0,
          hot = z === 2 || z === 5,
          wetZ = z === 0 || z === 6;
        ambSet(ambience.rumble, (hot ? 0.16 : 0.1) + 0.05 * Math.sin(gameTime * 0.13));
        ambSet(ambience.wind, (z === 1 || z === 4 ? 0.045 : 0.025) + 0.02 * Math.sin(gameTime * 0.21 + 1));
        ambSet(ambience.surf, wetZ ? 0.035 + 0.015 * Math.sin(gameTime * 0.4) : 0);
        ambSet(ambience.fire, hot ? 0.07 + 0.03 * Math.sin(gameTime * 0.9) : 0);
        if (hot && N.bubble <= 0) {
          N.bubble = 1.5 + Math.random() * 3;
          for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++)
            ambTone(70 + Math.random() * 50, 0.22, "sine", 0.035, k * 0.16, 60);
        }
        if (hot && N.crackle <= 0) {
          N.crackle = 4 + Math.random() * 6;
          ambBurst(0.35, 0.06, "highpass", 2500);
        }
        if ((z === 1 || z === 4) && N.bell <= 0) {
          N.bell = 6 + Math.random() * 9;
          const f = z === 4 ? 2600 + Math.random() * 900 : 1400 + Math.random() * 500;
          ambTone(f, 1.2, "sine", 0.01, 0, 0);
          ambTone(f * 1.5, 0.9, "sine", 0.004, 0.05, 0);
        }
        if (z === 1 && N.tool <= 0) {
          N.tool = 3 + Math.random() * 5;
          for (let k = 0; k < 3; k++)
            ambBurst(0.02, 0.025, "highpass", 4200, k * 0.07 + Math.random() * 0.03);
        }
        if (z === 3 && N.frog <= 0) {
          N.frog = 3 + Math.random() * 4;
          ambTone(420 + Math.random() * 80, 0.12, "sine", 0.012, 0, -200);
        }
        // 2.6.256 : son propre au thème de la pièce (une couche de plus, légère)
        const th = mine.room?.theme;
        if (th === "inondee" || th === "lagune") {
          ambSet(ambience.surf, 0.06 + 0.025 * Math.sin(gameTime * 0.5));
          if (N.drip > 0.9) N.drip = 0.4 + Math.random() * 0.6; // gouttes plus fréquentes
        }
        if (th === "lave") ambSet(ambience.rumble, 0.2 + 0.06 * Math.sin(gameTime * 0.2));
        if (th === "forge" || th === "lave") ambSet(ambience.fire, 0.06 + 0.03 * Math.sin(gameTime * 0.9));
        if (th === "ossuaire") ambSet(ambience.wind, 0.06 + 0.03 * Math.sin(gameTime * 0.17));
        if (th && N.theme <= 0) {
          N.theme = 2.5 + Math.random() * 4;
          const r = Math.random;
          if (th === "champignons") {
            ambTone(170 + r() * 30, 1.6, "sine", 0.012, 0, 10);
            ambTone(1900 + r() * 600, 0.25, "sine", 0.006, 0.4, 300);
          } else if (th === "abandonnee") {
            ambTone(110 + r() * 40, 0.7, "sawtooth", 0.008, 0, 40); // bois qui craque
            if (r() < 0.5)
              for (let i = 0; i < 3; i++) ambTone(2400 + r() * 400, 0.05, "triangle", 0.008, 0.8 + i * 0.12);
          } else if (th === "mousse") {
            for (let i = 0; i < 4; i++) ambTone(4300 + r() * 300, 0.04, "sine", 0.006, i * 0.09);
          } else if (th === "recif") {
            ambTone(520 + r() * 80, 1.2, "sine", 0.01, 0, -60);
            ambTone(520, 1, "sine", 0.004, 0.45, -60);
          } else if (th === "cristaux" || th === "obsidienne") {
            const f = (th === "cristaux" ? 2200 : 1300) + r() * 900;
            ambTone(f, 1.4, "sine", 0.008, 0, 0);
            ambTone(f * 1.5, 1, "sine", 0.004, 0.08, 0);
          } else if (th === "ossuaire") {
            for (let i = 0; i < 3; i++) ambBurst(0.03, 0.03, "bandpass", 1800, i * 0.11);
          } else if (th === "lagune") {
            for (let k = 0; k < 3; k++) ambTone(240 + r() * 120, 0.12, "sine", 0.02, k * 0.13, 200);
          } else if (th === "lave") {
            for (let k = 0; k < 3; k++) ambTone(60 + r() * 40, 0.25, "sine", 0.04, k * 0.18, 50);
          } else if (th === "forge") {
            ambTone(1800 + r() * 300, 0.6, "triangle", 0.01, 0, -100); // métal qui tinte au loin
          } else if (th === "soufre") {
            ambBurst(1.1, 0.06, "highpass", 3200); // sifflement de vapeur
          }
        }
        if (N.drip <= 0) {
          N.drip = (hot ? 3 : 1.4) + Math.random() * 2.5;
          const f = 1500 + Math.random() * 900;
          ambTone(f, 0.07, "sine", 0.03, 0, -700);
          ambTone(f, 0.07, "sine", 0.012, 0.28, -700);
          ambTone(f, 0.07, "sine", 0.005, 0.56, -700);
        }
        if (N.rock <= 0) {
          N.rock = 9 + Math.random() * 12;
          ambBurst(0.6, 0.12, "lowpass", 380);
          for (let k = 0; k < 3; k++)
            ambTone(140 + Math.random() * 80, 0.09, "triangle", 0.02, 0.15 + k * 0.12 + Math.random() * 0.05);
        }
        if (N.thunder <= 0) {
          N.thunder = 14 + Math.random() * 16;
          ambBurst(2.2, 0.16, "lowpass", 90);
          ambTone(48 + Math.random() * 10, 2, "sine", 0.05, 0, -8);
        }
        if (N.moan <= 0) {
          N.moan = 11 + Math.random() * 14;
          const ks = mine.mons
              .filter((m) => !m.awake || Math.hypot(m.x - foot.x, m.y - foot.y) > 180)
              .map((m) => m.k),
            k = ks[Math.floor(Math.random() * ks.length)] || "bat";
          if (k === "bat" || k === "firebat" || k === "phalene" || k === "follet") {
            for (let i = 0; i < 3; i++) {
              ambTone(3200 + Math.random() * 900, 0.05, "sine", 0.006, i * 0.09, -500);
              ambTone(3000, 0.05, "sine", 0.0025, 0.35 + i * 0.09, -500);
            }
          } else if (k === "worm" || k === "coalMaw" || k === "beetle" || k === "golemScories") {
            ambTone(95, 0.9, "sawtooth", 0.012, 0, -30);
            ambTone(90, 0.9, "sawtooth", 0.004, 0.45, -30);
          } else if (
            k === "spider" ||
            k === "mante" ||
            k === "quartzWeaver" ||
            k === "crab" ||
            k === "soldatCorail"
          ) {
            for (let i = 0; i < 5; i++) ambBurst(0.03, 0.03, "highpass", 3500, i * 0.05);
          } else {
            ambTone(240, 1.1, "triangle", 0.01, 0, -80);
            ambTone(220, 1.1, "triangle", 0.004, 0.5, -80);
          }
        }
        if (moved > 20 && N.step <= 0) {
          N.step = 0.3;
          const E = mine.map.water,
            w = !!E && foot.y >= E.y0 * MT_TILE && foot.y < (E.y1 + 1) * MT_TILE;
          ambBurst(0.06, w ? 0.05 : 0.08, w ? "lowpass" : "bandpass", w ? 700 : 1500 + Math.random() * 700);
          ambBurst(0.05, 0.025, "bandpass", 1500, 0.22);
        }
        return;
      }
      // sons ponctuels
      if (b === 0 && !night && N.gull <= 0) {
        N.gull = 4 + Math.random() * 6;
        const f = 1300 + Math.random() * 300;
        ambTone(f, 0.35, "sawtooth", 0.012, 0, -450);
        ambTone(f * 0.95, 0.3, "sawtooth", 0.009, 0.4, -380);
      }
      if (night && N.cricket <= 0) {
        N.cricket = 0.35 + Math.random() * 0.3;
        for (let k = 0; k < 3; k++) ambTone(4300 + Math.random() * 300, 0.04, "sine", 0.008, k * 0.06);
      }
      if (b === 1 && N.frog <= 0) {
        N.frog = 1.2 + Math.random() * 2.5;
        ambTone(170 + Math.random() * 40, 0.18, "square", 0.02, 0, -60);
        if (Math.random() < 0.5) ambTone(150, 0.16, "square", 0.016, 0.22, -50);
      }
      if (b === 1 && !night && N.insect <= 0) {
        N.insect = 2 + Math.random() * 3;
        ambTone(5200, 0.8, "sawtooth", 0.004, 0, 200);
      }
      if (b === 2 && N.crack <= 0) {
        N.crack = 5 + Math.random() * 9;
        ambBurst(0.18, 0.12, "highpass", 1800);
      }
      if (b === 3 && N.bubble <= 0) {
        N.bubble = 1 + Math.random() * 2.5;
        for (let k = 0; k < 3; k++) ambTone(300 + Math.random() * 200, 0.08, "sine", 0.02, k * 0.09, 250);
      }
      if (b === 4 && N.reef <= 0) {
        N.reef = 1.5 + Math.random() * 2.5;
        for (let k = 0; k < 4; k++) ambTone(600 + Math.random() * 500, 0.05, "sine", 0.014, k * 0.07, 400);
        if (!night && Math.random() < 0.5) {
          const f = 2400 + Math.random() * 500;
          ambTone(f, 0.09, "sine", 0.012, 0.4, 500);
          ambTone(f * 1.1, 0.09, "sine", 0.01, 0.55, 500);
        }
      }
      if (b === 5 && N.thunder <= 0) {
        N.thunder = 7 + Math.random() * 10;
        ambBurst(2, 0.2, "lowpass", 140);
        ambBurst(1.2, 0.08, "lowpass", 260);
      }
      if (b === 6 && N.horn <= 0) {
        N.horn = 14 + Math.random() * 12;
        ambTone(98, 2.4, "sawtooth", 0.016);
        ambTone(49, 2.4, "sine", 0.03);
      }
      if (b === 7 && N.moan <= 0) {
        N.moan = 9 + Math.random() * 10;
        ambTone(80 + Math.random() * 30, 3.2, "sine", 0.035, 0, -25);
        ambTone(160 + Math.random() * 40, 2.6, "sine", 0.01, 0.4, -40);
      }
      if (onF && !night && N.bird <= 0) {
        N.bird = 3 + Math.random() * 5;
        const f = 2700 + Math.random() * 900;
        for (let k = 0; k < 3; k++) ambTone(f + k * 120, 0.07, "sine", 0.012, k * 0.11, 300);
      }
      if (onF && moved > 20 && onPier(px, py) && N.step <= 0) {
        N.step = 0.3;
        ambBurst(0.05, 0.07, "bandpass", 480);
        ambTone(170, 0.06, "triangle", 0.02);
      }
      // Pas sur le sable, la neige ou l'herbe, et bruissement des feuilles
      else if (onF && moved > 20 && N.step <= 0) {
        N.step = 0.32;
        const snow = b === 2;
        ambBurst(0.07, snow ? 0.06 : 0.04, snow ? "lowpass" : "highpass", snow ? 900 : 3200);
        if (snow) ambBurst(0.05, 0.03, "bandpass", 1800, 0.03);
      }
      if (onF && b !== 2 && b !== 3 && N.insect <= 0 && !night) {
        N.insect = 4 + Math.random() * 6;
        ambBurst(1.4, 0.05, "bandpass", 2600);
      }
      if (fireK > 0.05 && N.crackle <= 0) {
        N.crackle = 0.08 + Math.random() * 0.35;
        ambBurst(0.025, 0.07 * fireK, "highpass", 2400);
      }
      if (atK > 0.05 && N.tool <= 0) {
        N.tool = 1.6 + Math.random() * 3;
        if (Math.random() < 0.7) {
          for (let k = 0; k < 2 + ((Math.random() * 2) | 0); k++) {
            ambBurst(0.05, 0.12 * atK, "bandpass", 900, k * 0.32);
            ambTone(260, 0.05, "square", 0.012 * atK, k * 0.32);
          }
        } else ambBurst(0.9, 0.05 * atK, "bandpass", 2100);
      }
      // En mer, le bois du bateau craque et la voile claque quand le vent forcit
      if (!foot.on && !inM) {
        const spb = Math.hypot(boat.vx, boat.vy);
        if (N.horn <= 0 && b !== 6 && spb > 8) {
          N.horn = 5 + Math.random() * 7;
          const f = 120 + Math.random() * 60;
          ambTone(f, 0.5, "sawtooth", 0.008, 0, -30);
          ambTone(f * 1.5, 0.35, "triangle", 0.005, 0.12, -40);
        }
        if ((storm > 0.2 || orage > 0.2 || b === 5) && N.step <= 0) {
          N.step = 1.2 + Math.random() * 2.5;
          ambBurst(0.12, 0.06, "bandpass", 700);
          ambBurst(0.1, 0.04, "bandpass", 900, 0.14);
        }
      }
      if (port > 0.4 && N.bell <= 0) {
        N.bell = 18 + Math.random() * 14;
        ambTone(880, 1.8, "sine", 0.03);
        ambTone(1318, 1.4, "sine", 0.015, 0.02);
      }
    }
    function setVol() {
      if (music.out) music.out.gain.setTargetAtTime(volumes.mus * 0.5, audioCtx.currentTime, 0.1);
      if (ambience) ambience.out.gain.setTargetAtTime(volumes.amb, audioCtx.currentTime, 0.1);
      if (sfxGain) sfxGain.gain.setTargetAtTime(volumes.sfx, audioCtx.currentTime, 0.1);
      try {
        lab08LocalStorage.setItem("mer-son", JSON.stringify(volumes));
      } catch (e) {
        softErr(e);
      }
    }
    [
      ["volAmb", "vAmb", "amb"],
      ["volSfx", "vSfx", "sfx"],
      ["volMus", "vMus", "mus"],
    ].forEach(([id, out, k]) => {
      const el = document.getElementById(id),
        o = document.getElementById(out);
      el.value = Math.round(volumes[k] * 100);
      o.textContent = el.value + " %";
      el.addEventListener("input", () => {
        volumes[k] = el.value / 100;
        o.textContent = el.value + " %";
        audio();
        setVol();
      });
    });

    // Ce que cette partie montre au reste du jeu
    return { volumes, sfxOut, ambTone, updateAmbient };
  })();
});