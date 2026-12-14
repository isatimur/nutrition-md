// Lab: a specification sheet. Graph-paper grid, monospace headings, teal rules.

const INK = '#0c2f31';
const TEAL = '#00968f';
const GRID = 'rgba(0,150,143,.14)';

export default {
  id: 'lab',
  label: 'Lab spec sheet',
  mood: 'Graph paper, monospace headings, teal rules. Precise, technical, measured.',
  fonts: ['IBM+Plex+Mono:wght@400;500;600', 'IBM+Plex+Sans:wght@400;500;600'],
  css: `
.theme-lab{background-color:#f5faf9;color:${INK};font-family:"IBM Plex Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  background-image:linear-gradient(${GRID} 1px,transparent 1px),linear-gradient(90deg,${GRID} 1px,transparent 1px);background-size:calc(var(--k)*5mm) calc(var(--k)*5mm);
  padding:calc(var(--k)*13mm) calc(var(--k)*13mm) calc(var(--k)*8mm)}
.theme-lab .card-head{margin-bottom:calc(var(--k)*8mm);padding:calc(var(--k)*4mm) calc(var(--k)*5mm);background:#f5faf9;border:.12em solid ${INK};border-left:1em solid ${TEAL}}
.theme-lab .card-kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.74em;font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:${TEAL};margin-bottom:.8em}
.theme-lab .card-title{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:600;font-size:2.15em;line-height:1.12;letter-spacing:-.03em}
.theme-lab .card-desc{font-size:1.05em;line-height:1.45;margin-top:.6em;color:#315658}
.theme-lab .nf-us,.theme-lab .nf-eu{box-shadow:.4em .4em 0 ${TEAL}}
.theme-lab .notes{margin-top:2.4em;font-size:.98em;padding:.9em 1.1em;background:#f5faf9;border:.1em solid ${INK}}
.theme-lab .notes b{font-family:"IBM Plex Mono",ui-monospace,monospace;font-weight:600;font-size:.94em}
.theme-lab .card-foot{margin-top:calc(var(--k)*5mm);font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.7em;letter-spacing:.04em;color:#315658}
`,
};
