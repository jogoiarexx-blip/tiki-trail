"use strict";

(() => {
  if (typeof i_ === "undefined") {
    console.warn("[Tiki Trail] render-fix-v8: classe do jogo nao encontrada");
    return;
  }

  const originalPlayer = i_.prototype.drawPlayer;

  // Corrige o contato visual do personagem com o collider de piso sem mexer na fisica.
  i_.prototype.drawPlayer = function drawPlayerGrounded(ctx) {
    ctx.save();
    ctx.translate(0, 4);
    originalPlayer.call(this, ctx);
    ctx.restore();
  };

  // Remove completamente os tiles grandes que estavam sendo desenhados por cima
  // dos colliders e apareciam como colunas/blocos voando. Mantemos apenas o
  // renderer procedural original, que respeita x/y/width/height reais da plataforma.
  i_.prototype.drawPlatform = function drawPlatformClean(ctx, platform) {
    return __origDrawPlatform.call(this, ctx, platform);
  };

  i_.prototype.drawSwampPlatform = function drawSwampPlatformClean(ctx, platform) {
    return __origDrawSwampPlatform.call(this, ctx, platform);
  };

  i_.prototype.drawStormPlatform = function drawStormPlatformClean(ctx, platform) {
    return __origDrawStormPlatform.call(this, ctx, platform);
  };

  i_.prototype.drawCavePlatform = function drawCavePlatformClean(ctx, platform) {
    return __origDrawCavePlatform.call(this, ctx, platform);
  };

  // A armadilha usa novamente o desenho original baseado em spikeHeight().
  // A base fica exatamente em trap.y e os espinhos crescem para cima, igual ao collider.
  i_.prototype.drawSpikeTrap = function drawSpikeTrapGrounded(ctx, trap) {
    return __origDrawSpikeTrap.call(this, ctx, trap);
  };

  // Mantem os inimigos terrestres visualmente apoiados na linha fisica do chao.
  i_.prototype.drawGuard = function drawGuardGrounded(ctx, enemy) {
    if (!__tikiIntegratedReady(__tikiIntegratedSprites.guard)) {
      return __origDrawGuard.call(this, ctx, enemy);
    }

    const frame = __tikiAnimFrameV2(this, 6, 5, __tikiPhaseV2(enemy) % 6);
    const bob = Math.sin(this.elapsed * 4 + enemy.baseX) * 1.5;

    ctx.save();
    ctx.fillStyle = "rgba(8,31,37,.18)";
    ctx.beginPath();
    ctx.ellipse(enemy.x, enemy.y + 42, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    __tikiDrawFrame(ctx, __tikiIntegratedSprites.guard, 6, frame, enemy.x, enemy.y + 46 + bob, 82, 82);
    ctx.restore();
  };

  i_.prototype.drawLanternHunter = function drawLanternHunterGrounded(ctx, enemy) {
    if (!__tikiIntegratedReady(__tikiIntegratedSprites.lanternHunter)) {
      return __origDrawLanternHunter.call(this, ctx, enemy);
    }

    const frame = __tikiAnimFrameV2(this, 6, 5, __tikiPhaseV2(enemy) % 6);

    ctx.save();
    ctx.fillStyle = "rgba(6,31,37,.18)";
    ctx.beginPath();
    ctx.ellipse(enemy.x, enemy.y + 42, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    __tikiDrawFrame(ctx, __tikiIntegratedSprites.lanternHunter, 6, frame, enemy.x + 4, enemy.y + 46, 90, 92);
    ctx.restore();
  };

  


  // Acabamento visual da primeira fase: detalhes decorativos ancorados à
  // geometria existente. Não altera plataformas, colisores, posições ou física.
  const tikiDrawPlatformBaseV12 = i_.prototype.drawPlatform;
  i_.prototype.drawPlatform = function drawPlatformJungleFinish(ctx, platform) {
    tikiDrawPlatformBaseV12.call(this, ctx, platform);
    if (!platform || platform.width < 24 || platform.height < 18) return;

    const x = platform.x;
    const y = platform.y;
    const w = platform.width;
    const h = platform.height;
    const bridge = platform.kind === "bridge";
    ctx.save();

    // Linha orgânica de relva: pequenos tufos espaçados e determinísticos.
    if (!bridge) {
      for (let px = x + 13; px < x + w - 7; px += 31) {
        const seed = Math.abs(Math.sin(px * 0.173 + y * 0.071));
        const bladeH = 2 + seed * 3.2;
        ctx.strokeStyle = seed > 0.55 ? "rgba(176,220,119,.88)" : "rgba(42,133,83,.9)";
        ctx.lineWidth = 1.7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(px, y + 5);
        ctx.quadraticCurveTo(px - 1.5, y + 3 - bladeH, px + 2, y + 4 - bladeH);
        ctx.stroke();
      }
    }

    // Pequenas inclusões de terra e pedras na face vertical, sem invadir o topo.
    if (h > 35) {
      for (let px = x + 18; px < x + w - 9; px += 57) {
        const seed = Math.abs(Math.sin(px * 0.119 + y * 0.037));
        const py = y + 25 + seed * Math.max(8, Math.min(46, h - 32));
        ctx.fillStyle = seed > 0.5 ? "rgba(239,190,117,.42)" : "rgba(55,43,34,.28)";
        ctx.beginPath();
        ctx.ellipse(px, py, 2.2 + seed * 1.8, 1.4 + seed, seed * 1.2, 0, Math.PI * 2);
        ctx.fill();
        if (seed > 0.68) {
          ctx.strokeStyle = "rgba(255,220,151,.32)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - 4, py + 8);
          ctx.lineTo(px + 3, py + 6);
          ctx.stroke();
        }
      }
    }

    // Raízes/folhas discretas nas extremidades de plataformas naturais.
    if (!bridge && w > 105) {
      for (const side of [0, 1]) {
        const ex = side ? x + w - 8 : x + 8;
        const dir = side ? -1 : 1;
        ctx.strokeStyle = "rgba(52,111,66,.72)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ex, y + 8);
        ctx.quadraticCurveTo(ex + dir * 5, y + 15, ex + dir * 12, y + 17);
        ctx.stroke();
        ctx.fillStyle = "rgba(112,174,91,.76)";
        ctx.beginPath();
        ctx.ellipse(ex + dir * 8, y + 13, 4.5, 2.2, dir * .45, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  };


  // V13: vegetação de fundo e pequenas transições orgânicas para a fase inicial.
  // Tudo é puramente visual; a rotina original continua responsável pelo cenário.
  const tikiDrawVinesBaseV13 = i_.prototype.drawVines;
  i_.prototype.drawVines = function drawVinesJungleAmbience(ctx) {
    tikiDrawVinesBaseV13.call(this, ctx);
    if (this.selectedStage !== 1) return;

    const start = Math.floor(this.cameraX / 240) * 240 - 240;
    const end = this.cameraX + 1520;
    ctx.save();
    for (let wx = start; wx < end; wx += 240) {
      const seed = Math.abs(Math.sin(wx * 0.013 + 1.7));
      const top = 150 + seed * 150;
      const side = seed > 0.5 ? 1 : -1;
      // Cipós secundários finos, em planos de fundo.
      ctx.strokeStyle = "rgba(20, 91, 62, .48)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx + 52, 0);
      ctx.bezierCurveTo(wx + 62, top * .35, wx + 35, top * .72, wx + 52, top);
      ctx.stroke();

      // Folhagem em pequenos grupos, com espaçamento determinístico.
      for (let k = 0; k < 3; k++) {
        const lx = wx + 45 + k * 12;
        const ly = top - k * 13;
        ctx.fillStyle = k === 1 ? "rgba(76, 166, 91, .58)" : "rgba(39, 127, 79, .62)";
        ctx.beginPath();
        ctx.ellipse(lx + side * 8, ly, 12, 5, side * -.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(161, 205, 105, .42)";
        ctx.beginPath();
        ctx.ellipse(lx + side * 8, ly - 1, 5, 1.5, side * -.48, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const tikiDrawPlatformBaseV13 = i_.prototype.drawPlatform;
  i_.prototype.drawPlatform = function drawPlatformTransitionFinish(ctx, platform) {
    tikiDrawPlatformBaseV13.call(this, ctx, platform);
    if (this.selectedStage !== 1 || !platform || platform.kind === "bridge" || platform.width < 80) return;
    ctx.save();
    const x = platform.x, y = platform.y, w = platform.width;
    // Manchas alternadas de musgo: quebram a repetição sem cobrir o material base.
    for (let px = x + 24; px < x + w - 12; px += 83) {
      const seed = Math.abs(Math.sin(px * .091 + y * .047));
      if (seed < .38) continue;
      ctx.fillStyle = "rgba(119, 177, 87, .25)";
      ctx.beginPath();
      ctx.ellipse(px, y + 7, 8 + seed * 5, 2.5, seed * .25, 0, Math.PI * 2);
      ctx.fill();
      // Pequena flor/folha ocasional como ponto de leitura visual.
      if (seed > .78) {
        ctx.fillStyle = "rgba(239, 211, 139, .78)";
        ctx.beginPath();
        ctx.arc(px + 5, y + 2, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(58, 133, 76, .82)";
        ctx.beginPath();
        ctx.ellipse(px + 1, y + 5, 3.5, 1.7, -.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };
\n  console.info("[Tiki Trail] render-fix-v13 ativo");
})();
