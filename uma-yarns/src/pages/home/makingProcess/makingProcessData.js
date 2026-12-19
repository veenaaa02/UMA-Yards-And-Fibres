import p1Vid from '../../../assets/p1.mp4';
import p2Vid from '../../../assets/p2.mp4';
import p3Vid from '../../../assets/p3.mp4';
import p4Vid from '../../../assets/p4.mp4';
import p5Vid from '../../../assets/p5.mp4';

export const PROCESS_STAGES = [
  {
    id: 'fibre-opening',
    step: '01',
    video: p1Vid,
    phase: 'Blowroom & Fibre Opening',
    nav: 'Fibre Opening',
    title: 'Raw Bale Selection & Fibre Opening',
    subtitle: 'Long-staple cotton, bamboo, viscose, and hemp bales opened and cleaned for uniform blending.',
    telemetry: [
      { label: 'Staple Length', value: '29 – 34 mm' },
      { label: 'Trash Removal', value: '99.4% Clean' },
    ],
    specs: [],
  },
  {
    id: 'carding',
    step: '02',
    video: p2Vid,
    phase: 'Carding & Sliver Alignment',
    nav: 'Carding',
    title: 'Precision Carding & Parallel Sliver',
    subtitle: 'High-speed cylinder carding disentangles tufts, removes short fibres, and forms a uniform web.',
    telemetry: [
      { label: 'Nep Reduction', value: '98.5% Clear' },
      { label: 'Sliver Weight', value: '4.5 – 6.0 g/m' },
    ],
    specs: [],
  },
  {
    id: 'ring-spinning',
    step: '03',
    video: p3Vid,
    phase: 'Drafting & Ring-Spinning',
    nav: 'Ring Spinning',
    title: 'Precision Drafting & Compact Yarn Twist',
    subtitle: 'Engineered across 2s to 100s Ne in single and multi-ply counts under controlled mill climate.',
    telemetry: [
      { label: 'Count Range', value: '2s – 100s Ne' },
      { label: 'Mill Climate', value: '65% RH · 22°C' },
    ],
    specs: [],
  },
  {
    id: 'weaving-loom',
    step: '04',
    video: p4Vid,
    phase: 'Warping, Sizing & Weaving Loom',
    nav: 'Weaving Loom',
    title: 'High-Speed Air-Jet & Rapier Loom Interlacing',
    subtitle: '50,000+ metres monthly output in greige, twill, percale, and jacquard weaves up to 120" wide.',
    telemetry: [
      { label: 'Loom Output', value: '50,000+ m / mo' },
      { label: 'Fabric Width', value: '44" – 120" Wide' },
    ],
    specs: [],
  },
  {
    id: 'dyeing',
    step: '05',
    video: p5Vid,
    phase: 'Vat, Reactive & Yarn Dyeing',
    nav: 'Dyeing',
    title: 'Controlled Shade Matching & Dyeing',
    subtitle: 'Uniform yarn and fabric dyeing with AZO-free reactive and vat dyes for lasting colourfastness.',
    telemetry: [
      { label: 'Fastness Std', value: 'ISO 105-C06' },
      { label: 'Shade Match', value: 'Delta-E < 0.8' },
    ],
    specs: [],
  },
];