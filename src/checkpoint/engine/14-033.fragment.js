        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      // coffre
      if (S.chest && !S.chest.got) {
        const [x, y] = P(S.chest.y, R0);
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#7a4a1a";
        rr(-7, -5, 14, 10, 2);
        ctx.fill();
        ctx.fillStyle = "#e8c040";
        ctx.fillRect(-7, -1, 14, 2);
        ctx.fillRect(-1.5, -2, 3, 4);
        ctx.restore();
        ctx.strokeStyle = "#ffd75e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * S.chest.p);
        ctx.stroke();
      }
      if (S.pending && partie.outfit.rod === CURRENT_ROD) {
        const [x, y] = P(S.pending.y, R0);
        ctx.strokeStyle = "#ffd685";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 7 + S.warn * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      // poisson, orienté le long de l'arc
      {
        const [x, y] = P(S.fy, R0),
          c = RARITY[fish.r].c,
          wig = Math.sin(gameTime * 14) * 0.25;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang(S.fy) + Math.PI / 2 + wig);
        ctx.fillStyle = "rgba(0,0,0,.35)";
        ctx.beginPath();
        ctx.ellipse(1.5, 2, 9, 5, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = `rgb(${c})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5, 0, 0, 7);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-13, -5);
        ctx.lineTo(-13, 5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,.5)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 5, 0, 0, 7);
        ctx.stroke();
        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(5, -1.2, 1.3, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      // anneau intérieur : la prise se remplit
      const c = S.c,
        col = c < 0.33 ? "#e85a3c" : c < 0.66 ? "#f0c040" : "#6ad86a",
        Ri = Math.max(1, R0 - 24);
      ctx.strokeStyle = "rgba(6,32,46,.7)";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(CX, CY, Ri, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, CY, Ri, Math.PI, Math.PI + Math.PI * Math.max(0.001, c));
      ctx.stroke();
      // textes : parfait, tension
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(6,30,45,.85)";
      if (S.perfect && S.t > 1) {
        ctx.font = "900 12px Nunito, system-ui, sans-serif";
        ctx.strokeText("Parfait", CX, CY - R0 - 20);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("Parfait", CX, CY - R0 - 20);
      }
      if (S.holdT > 4.5) {
        const bl = Math.sin(gameTime * 22) > 0;
        ctx.font = "900 15px Nunito, system-ui, sans-serif";
        ctx.strokeText("LÂCHE, la ligne se tend !", CX, CY + 44);
        ctx.fillStyle = bl ? "#ffffff" : "#ff6a50";
        ctx.fillText("LÂCHE, la ligne se tend !", CX, CY + 44);
      } else if (S.pending && partie.outfit.rod === CURRENT_ROD) {
        const cue = S.pending.y > S.fy ? "Ruée →" : "← Ruée";
        ctx.font = "800 14px Nunito, system-ui, sans-serif";
        ctx.strokeText(cue, CX, CY + 44);
        ctx.fillStyle = "#ffd685";
        ctx.fillText(cue, CX, CY + 44);
      } else if (!inZ && S.t > 0.5) {
        const right = S.fy > S.pos + S.Z,
          bl = 0.75 + Math.sin(gameTime * 10) * 0.25;
        ctx.font = "900 16px Nunito, system-ui, sans-serif";
        const tx = right ? "Maintiens  ▶" : "◀  Lâche";
        ctx.strokeText(tx, CX, CY + 44);
        ctx.fillStyle = right ? `rgba(140,240,140,${bl})` : `rgba(255,215,94,${bl})`;
        ctx.fillText(tx, CX, CY + 44); // Aide visuelle
        const ed = right ? S.pos + S.Z : S.pos,
          [ax, ay] = P(ed, R0 + 18),
          aa = ang(ed) + (right ? Math.PI / 2 : -Math.PI / 2);
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(aa);
        ctx.fillStyle = right ? "#8cf08c" : "#ffd75e";
        ctx.beginPath();
        ctx.moveTo(7, 0);
        ctx.lineTo(-4, -6);
        ctx.lineTo(-4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.font = "800 12px Nunito, system-ui, sans-serif";
        const tx = "Maintiens pour mouliner · relâche pour donner du fil";
        ctx.strokeText(tx, CX, CY + 44);
        ctx.fillStyle = "#fff";
        ctx.fillText(tx, CX, CY + 44);
      }
      ctx.restore();
    }
    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function drawGauge() {
      if (fish.mode === "bite") {
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "900 18px Nunito, system-ui, sans-serif";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#153742";
        ctx.fillStyle = "#ffe3a1";
        ctx.strokeText("Touche pour ferrer", W / 2, H * 0.65);
        ctx.fillText("Touche pour ferrer", W / 2, H * 0.65);
        ctx.restore();
      }
      dim += ((fish.mode === "reel" ? 1 : 0) - dim) * 0.12;
      if (dim > 0.01) {
        ctx.fillStyle = `rgba(0,15,30,${0.25 * dim})`;
        ctx.fillRect(0, 0, W, H);
      }
      if (fish.mode !== "reel") {
        if (tutoNow) {
          tutoNow = false;
          tutoSeen = true;
          try {
            lab08LocalStorage.setItem(progressKey("mer-tuto-peche"), "1");
          } catch (e) {
            softErr(e);
          }
        }
        return;
      }
      if (!tutoSeen) tutoNow = true;
      // La jauge reste dans le repère de l'écran pendant la prise.
      const radius = Math.min(86, W * 0.2, H * 0.22),
        cx = W / 2,
        cy = H * 0.52;
      if (perfStreak > 0) {
        ctx.save();
        ctx.font = "900 15px Nunito, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(6,30,45,.85)";
        const ty = cy + 66;
        ctx.strokeText("Série ×" + perfStreak, cx, ty);
        ctx.fillStyle = "#ffd75e";
        ctx.fillText("Série ×" + perfStreak, cx, ty);
        ctx.restore();
      }
      drawFishBar(radius, cx, cy);
      if (tutoNow) drawHand(W * 0.38, H * 0.78);
    }

    // Ce que cette partie montre au reste du jeu
    return {
      fish,
      rodAng,
      rodTip,
      drawFootRod,
      drawBoatFishingGear,
      audio,
      tone,
      noise,
      ICON2,
      CARDS,
      glItems,
      seenCard,
      markCard,
      startAim,
      aimTarget,
      startCast,
      currentRodIndex,
      hasFishingSet,
      hookFish,
      drops,
      ripples,
      splashAt,
      drawWater,
      tryFish,
      cancelFish,
      fmtCm,
      fmtKg,
      drawStar,
      drawSpecies,
      FISH_XP,
      fxpEl,
      flvlEl,
      gainFishXp,
      zoneAt,
      habitat,
      pickSpecies,
      fishPos,
      updateFish,
      drawFishWorld,
      qualityOf,
      drawGauge,
    };
  })();
});