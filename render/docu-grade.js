// Per-theme FFmpeg colour grades and caption styles for documentary renders.
// Each grade is a filtergraph taking [in] and producing [out] at the same size.

export function gradeGraph(theme, w, h, assFile) {
  const subs = assFile ? `,subtitles=${assFile}:fontsdir=assets/fonts` : '';
  const bars = Math.round((h - w / 2.39) / 2);
  switch (theme) {
    case 'comic':
      return `[0:v]eq=contrast=1.16:saturation=1.38:gamma=0.98,unsharp=5:5:0.9,noise=alls=2:allf=t,vignette=PI/6${subs}[out]`;
    case 'cinematic':
      return `[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.55/0 1/1',gblur=sigma=${Math.round(h / 50)}[g];[a][g]blend=all_mode=screen:all_opacity=0.6,` +
        `curves=r='0/0 0.5/0.54 1/1':g='0/0 0.5/0.5 1/0.98':b='0/0.05 0.5/0.46 1/0.92',eq=contrast=1.1:saturation=0.92,vignette=PI/4.5,noise=alls=3:allf=t,` +
        `drawbox=x=0:y=0:w=iw:h=${bars}:color=black:t=fill,drawbox=x=0:y=ih-${bars}:w=iw:h=${bars}:color=black:t=fill${subs}[out]`;
    case 'clay':
      return `[0:v]split[a][b];[b]gblur=sigma=${Math.round(h / 140)}[bl];color=black:s=${w}x${h}:d=1,format=gray,geq=lum='clip((abs(Y-H*0.56)/(H*0.30)-0.35)*1.6,0,1)*255'[m];` +
        `[a][bl][m]maskedmerge,eq=saturation=1.35:gamma=1.08:contrast=1.04,colorbalance=rm=0.04:bm=-0.05:rh=0.03,vignette=PI/5${subs}[out]`;
    default:
      return `[0:v]eq=contrast=1.07:saturation=1.12:gamma=0.97,colorbalance=rs=0.02:bs=-0.03:rh=0.03:bh=-0.02,vignette=PI/5,noise=alls=2:allf=t${subs}[out]`;
  }
}

/** ASS [V4+ Styles] lines for captions (Cap) and title cards per theme. */
export function captionStyles(theme, S) {
  const F = 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding';
  const st = (n, font, size, prim, outl, back, spacing, border, outline, shadow, align, ml, mr, mv) => `Style: ${n},${font},${S(size)},${prim},&H00FFFFFF,${outl},${back},0,0,0,0,100,100,${S(spacing)},0,${border},${S(outline)},${S(shadow)},${align},${S(ml)},${S(mr)},${S(mv)},1`;
  if (theme === 'comic') return [F,
    st('Cap', 'Inter ExtraBold', 24, '&H00101010', '&H0034D8F8', '&H00101010', 0.5, 3, 7, 0, 7, 40, 500, 34),
    st('Hero', 'Inter ExtraBold', 110, '&H0034D8F8', '&H00101010', '&H00101010', 4, 1, 7, 6, 5, 0, 0, 0),
    st('Place', 'Inter ExtraBold', 20, '&H00FFFFFF', '&H00C83A2A', '&H00101010', 3, 3, 6, 0, 1, 40, 0, 40),
    st('EndSmall', 'Inter ExtraBold', 34, '&H00FFFFFF', '&H00101010', '&H00101010', 6, 1, 4, 3, 2, 0, 0, 0),
    st('EndBig', 'Inter ExtraBold', 100, '&H0034D8F8', '&H00101010', '&H00101010', 4, 1, 7, 6, 2, 0, 0, 0),
    st('Label', 'Inter ExtraBold', 18, '&H00FFFFFF', '&H00101010', '&H00101010', 4, 3, 6, 0, 9, 0, 30, 30),
  ];
  if (theme === 'cinematic') return [F,
    st('Cap', 'Inter ExtraBold', 21, '&H00E8E8E8', '&H00000000', '&H00000000', 1, 1, 0, 0, 2, 80, 80, 30),
    st('Hero', 'Cinzel Black', 96, '&H00E8F0F4', '&H00101820', '&H90000000', 18, 1, 1, 3, 5, 0, 0, 0),
    st('Place', 'Cinzel', 20, '&H00DCE6EC', '&H00000000', '&H00000000', 8, 1, 0, 0, 7, 70, 0, 112),
    st('EndSmall', 'Cinzel', 30, '&H00D0DCE4', '&H00000000', '&H90000000', 14, 1, 1, 2, 2, 0, 0, 0),
    st('EndBig', 'Cinzel Black', 88, '&H00F0F4F8', '&H00101820', '&H90000000', 18, 1, 1, 3, 2, 0, 0, 0),
    st('Label', 'Cinzel', 16, '&H00C0C8D0', '&H00000000', '&H00000000', 6, 1, 0, 0, 9, 0, 40, 30),
  ];
  if (theme === 'clay') return [F,
    st('Cap', 'Fredoka', 30, '&H00F8FCFF', '&H00283850', '&H80000000', 0.5, 1, 3.5, 2, 2, 80, 80, 34),
    st('Hero', 'Fredoka', 112, '&H0080D0FF', '&H00203048', '&H90000000', 3, 1, 6, 5, 5, 0, 0, 0),
    st('Place', 'Fredoka', 24, '&H00F8FCFF', '&H00283850', '&H80000000', 1, 1, 3, 2, 7, 50, 0, 40),
    st('EndSmall', 'Fredoka', 36, '&H00F8FCFF', '&H00283850', '&H90000000', 2, 1, 3.5, 3, 2, 0, 0, 0),
    st('EndBig', 'Fredoka', 104, '&H0080D0FF', '&H00203048', '&H90000000', 3, 1, 6, 5, 2, 0, 0, 0),
    st('Label', 'Fredoka', 20, '&H00F8FCFF', '&H00283850', '&H80000000', 1, 1, 3, 1, 9, 0, 30, 30),
  ];
  return [F,
    st('Cap', 'Inter ExtraBold', 30, '&H00F4F4F4', '&H00101010', '&H96000000', 0.5, 1, 2.2, 1.5, 2, 80, 80, 34),
    st('Hero', 'Cinzel Black', 104, '&H00F0F4F2', '&H00142A18', '&H90000000', 14, 1, 3, 4, 5, 0, 0, 0),
    st('Place', 'Inter ExtraBold', 22, '&H00E8F0EA', '&H00101010', '&H80000000', 5, 1, 1.6, 1, 7, 56, 0, 48),
    st('EndSmall', 'Cinzel', 34, '&H00D8E4DC', '&H00101810', '&H90000000', 12, 1, 2, 2, 2, 0, 0, 0),
    st('EndBig', 'Cinzel Black', 96, '&H00F4F8F4', '&H00143A1E', '&H90000000', 14, 1, 3, 4, 2, 0, 0, 0),
    st('Label', 'Inter ExtraBold', 18, '&H00FFFFFF', '&H00101010', '&H80000000', 4, 1, 2, 1, 9, 0, 30, 30),
  ];
}
