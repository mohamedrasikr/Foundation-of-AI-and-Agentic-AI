/**
 * ============================================================================
 * AI PRESENTATION — INTERACTIVE VISUALIZATIONS
 * ============================================================================
 * 20 fully-implemented, premium visualization components.
 * Vanilla JS / SVG / Canvas — zero dependencies.
 * ============================================================================
 */

/* ── colour palette & shared helpers ─────────────────────────────────────── */

const VIZ_COLORS = {
    primary:    '#6366f1',
    secondary:  '#8b5cf6',
    accent:     '#06b6d4',
    success:    '#10b981',
    warning:    '#f59e0b',
    danger:     '#ef4444',
    pink:       '#ec4899',
    orange:     '#f97316',
    lime:       '#84cc16',
    bg:         '#0f0f23',
    cardBg:     'rgba(255,255,255,0.05)',
    glassBg:    'rgba(255,255,255,0.08)',
    glassBorder:'rgba(255,255,255,0.12)',
    text:       '#e2e8f0',
    textDim:    '#94a3b8',
};

function _svgEl(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
}

function _el(tag, attrs = {}, text) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
        else el.setAttribute(k, v);
    }
    if (text !== undefined) el.textContent = text;
    return el;
}

function _lerp(a, b, t) { return a + (b - a) * t; }
function _rand(a, b) { return Math.random() * (b - a) + a; }
function _clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function _glowFilter(svg, id, color, stdDev = 4) {
    const defs = svg.querySelector('defs') || svg.insertBefore(_svgEl('defs'), svg.firstChild);
    const f = _svgEl('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' });
    const gb = _svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: String(stdDev), result: 'blur' });
    const merge = _svgEl('feMerge');
    merge.appendChild(_svgEl('feMergeNode', { in: 'blur' }));
    merge.appendChild(_svgEl('feMergeNode', { in: 'SourceGraphic' }));
    f.appendChild(gb);
    f.appendChild(merge);
    defs.appendChild(f);
}

function _animFrames(container, cb) {
    let raf;
    const tick = (t) => { cb(t); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    const obs = new MutationObserver(() => {
        if (!document.body.contains(container)) { cancelAnimationFrame(raf); obs.disconnect(); }
    });
    if (container.parentNode) obs.observe(container.parentNode, { childList: true });
    container._vizCleanup = () => { cancelAnimationFrame(raf); obs.disconnect(); };
}

function _glassCard(w, h) {
    return `background:${VIZ_COLORS.glassBg};border:1px solid ${VIZ_COLORS.glassBorder};border-radius:16px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   1. createNeuralNetwork
   ═══════════════════════════════════════════════════════════════════════════ */
function createNeuralNetwork(container, config = {}) {
    const { layers = [4, 6, 6, 3], animated = true } = config;
    container.innerHTML = '';
    const W = container.clientWidth || 700;
    const H = container.clientHeight || 420;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'nn-glow', VIZ_COLORS.primary, 6);
    _glowFilter(svg, 'nn-signal', VIZ_COLORS.accent, 8);

    const padX = 80, padY = 40;
    const layerX = layers.map((_, i) => padX + i * ((W - 2 * padX) / (layers.length - 1)));
    const nodes = [];

    layers.forEach((count, li) => {
        const layerNodes = [];
        const totalH = H - 2 * padY;
        const gap = totalH / (count + 1);
        for (let ni = 0; ni < count; ni++) {
            layerNodes.push({ x: layerX[li], y: padY + gap * (ni + 1), layer: li, idx: ni });
        }
        nodes.push(layerNodes);
    });

    // draw connections
    const connections = [];
    for (let li = 0; li < nodes.length - 1; li++) {
        for (const src of nodes[li]) {
            for (const dst of nodes[li + 1]) {
                const weight = _rand(0.3, 1);
                const line = _svgEl('line', {
                    x1: src.x, y1: src.y, x2: dst.x, y2: dst.y,
                    stroke: VIZ_COLORS.primary, 'stroke-opacity': weight * 0.35,
                    'stroke-width': (weight * 2.5).toFixed(1),
                });
                svg.appendChild(line);
                connections.push({ src, dst, weight, el: line });
            }
        }
    }

    // draw nodes
    const nodeEls = [];
    const layerLabels = ['Input', ...layers.slice(1, -1).map((_, i) => `Hidden ${i + 1}`), 'Output'];
    nodes.forEach((layer, li) => {
        // label
        const lbl = _svgEl('text', {
            x: layer[0].x, y: H - 8, fill: VIZ_COLORS.textDim,
            'font-size': '11', 'text-anchor': 'middle', 'font-family': 'inherit',
        });
        lbl.textContent = layerLabels[li];
        svg.appendChild(lbl);

        layer.forEach(n => {
            const g = _svgEl('g', { style: 'cursor:pointer' });
            const outerR = li === 0 ? 14 : li === nodes.length - 1 ? 16 : 12;
            const circ = _svgEl('circle', {
                cx: n.x, cy: n.y, r: outerR,
                fill: li === 0 ? VIZ_COLORS.accent : li === nodes.length - 1 ? VIZ_COLORS.success : VIZ_COLORS.primary,
                'fill-opacity': '0.85', filter: 'url(#nn-glow)',
            });
            const inner = _svgEl('circle', {
                cx: n.x, cy: n.y, r: outerR - 4,
                fill: 'rgba(255,255,255,0.15)',
            });
            g.appendChild(circ);
            g.appendChild(inner);
            svg.appendChild(g);
            nodeEls.push({ ...n, el: g, circ });

            // hover tooltip
            g.addEventListener('mouseenter', () => {
                circ.setAttribute('fill-opacity', '1');
                circ.setAttribute('r', outerR + 3);
                let tip = g.querySelector('.nn-tip');
                if (!tip) {
                    tip = _svgEl('text', {
                        class: 'nn-tip', x: n.x, y: n.y - outerR - 10,
                        fill: '#fff', 'font-size': '11', 'text-anchor': 'middle', 'font-family': 'inherit',
                    });
                    tip.textContent = `${layerLabels[li]} #${n.idx + 1}`;
                    g.appendChild(tip);
                }
            });
            g.addEventListener('mouseleave', () => {
                circ.setAttribute('fill-opacity', '0.85');
                circ.setAttribute('r', outerR);
                const tip = g.querySelector('.nn-tip');
                if (tip) tip.remove();
            });
        });
    });

    container.appendChild(svg);

    // Animated signals
    if (animated) {
        const signals = [];
        const spawnSignal = () => {
            const li = Math.floor(Math.random() * (nodes.length - 1));
            const src = nodes[li][Math.floor(Math.random() * nodes[li].length)];
            const dst = nodes[li + 1][Math.floor(Math.random() * nodes[li + 1].length)];
            const dot = _svgEl('circle', {
                r: '3.5', fill: VIZ_COLORS.accent, filter: 'url(#nn-signal)', opacity: '0.9',
            });
            svg.appendChild(dot);
            signals.push({ dot, src, dst, t: 0, speed: _rand(0.008, 0.025) });
        };
        _animFrames(container, () => {
            if (signals.length < 12 && Math.random() < 0.15) spawnSignal();
            for (let i = signals.length - 1; i >= 0; i--) {
                const s = signals[i];
                s.t += s.speed;
                if (s.t >= 1) { s.dot.remove(); signals.splice(i, 1); continue; }
                const x = _lerp(s.src.x, s.dst.x, s.t);
                const y = _lerp(s.src.y, s.dst.y, s.t);
                s.dot.setAttribute('cx', x);
                s.dot.setAttribute('cy', y);
                s.dot.setAttribute('opacity', s.t < 0.1 ? s.t * 10 : s.t > 0.85 ? (1 - s.t) / 0.15 : 0.9);
            }
        });
    }
}

/* ═══════════════════════════════════════════════════════════════════════════
   2. createAttentionViz
   ═══════════════════════════════════════════════════════════════════════════ */
function createAttentionViz(container, sentence = 'The cat chased the mouse') {
    container.innerHTML = '';
    const words = sentence.split(' ');

    // Pre-computed attention weights (rows=query, cols=keys)
    const attentionMatrix = [
        [0.15, 0.10, 0.05, 0.60, 0.10], // The
        [0.08, 0.30, 0.35, 0.07, 0.20], // cat
        [0.05, 0.35, 0.15, 0.05, 0.40], // chased
        [0.55, 0.05, 0.05, 0.20, 0.15], // the
        [0.05, 0.30, 0.40, 0.05, 0.20], // mouse
    ];

    const wrapper = _el('div', { style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '30px', padding: '20px', width: '100%', height: '100%',
        justifyContent: 'center', position: 'relative',
    }});

    const title = _el('div', { style: {
        color: VIZ_COLORS.textDim, fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase',
    }}, 'Click a word to see attention weights');
    wrapper.appendChild(title);

    const svgH = 120;
    const svgWrap = _el('div', { style: { width: '100%', height: svgH + 'px', position: 'relative' }});
    const svg = _svgEl('svg', { width: '100%', height: svgH, style: 'position:absolute;top:0;left:0;pointer-events:none;' });
    _glowFilter(svg, 'att-glow', VIZ_COLORS.accent, 4);
    svgWrap.appendChild(svg);
    wrapper.appendChild(svgWrap);

    const wordsRow = _el('div', { style: {
        display: 'flex', gap: '24px', justifyContent: 'center', flexWrap: 'wrap',
    }});

    const wordEls = [];
    words.forEach((word, i) => {
        const btn = _el('button', { style: {
            background: VIZ_COLORS.glassBg, border: `1px solid ${VIZ_COLORS.glassBorder}`,
            borderRadius: '12px', padding: '12px 22px', color: '#fff',
            fontSize: '18px', fontWeight: '600', cursor: 'pointer',
            transition: 'all 0.3s ease', backdropFilter: 'blur(8px)',
            fontFamily: 'inherit',
        }}, word);
        btn.addEventListener('mouseenter', () => {
            btn.style.borderColor = VIZ_COLORS.accent;
            btn.style.boxShadow = `0 0 20px ${VIZ_COLORS.accent}44`;
        });
        btn.addEventListener('mouseleave', () => {
            if (!btn.classList.contains('att-active')) {
                btn.style.borderColor = VIZ_COLORS.glassBorder;
                btn.style.boxShadow = 'none';
            }
        });
        btn.addEventListener('click', () => showAttention(i));
        wordsRow.appendChild(btn);
        wordEls.push(btn);
    });
    wrapper.appendChild(wordsRow);

    // weight labels row
    const weightsRow = _el('div', { style: {
        display: 'flex', gap: '24px', justifyContent: 'center', minHeight: '24px', flexWrap: 'wrap',
    }});
    wrapper.appendChild(weightsRow);

    container.appendChild(wrapper);

    function showAttention(queryIdx) {
        svg.innerHTML = '';
        _glowFilter(svg, 'att-glow', VIZ_COLORS.accent, 4);
        weightsRow.innerHTML = '';

        wordEls.forEach((el, i) => {
            el.classList.remove('att-active');
            el.style.borderColor = VIZ_COLORS.glassBorder;
            el.style.boxShadow = 'none';
            if (i === queryIdx) {
                el.classList.add('att-active');
                el.style.borderColor = VIZ_COLORS.primary;
                el.style.boxShadow = `0 0 24px ${VIZ_COLORS.primary}66`;
            }
        });

        const weights = attentionMatrix[queryIdx];
        const wrapRect = svgWrap.getBoundingClientRect();
        const srcRect = wordEls[queryIdx].getBoundingClientRect();
        const srcX = srcRect.left + srcRect.width / 2 - wrapRect.left;
        const srcY = svgH;

        words.forEach((_, ki) => {
            const w = weights[ki];
            const dstRect = wordEls[ki].getBoundingClientRect();
            const dstX = dstRect.left + dstRect.width / 2 - wrapRect.left;
            const dstY = svgH;

            // curved beam
            const midY = svgH - 30 - w * 70;
            const path = _svgEl('path', {
                d: `M${srcX},${srcY} Q${(srcX + dstX) / 2},${midY} ${dstX},${dstY}`,
                stroke: VIZ_COLORS.accent, 'stroke-width': (w * 8 + 1).toFixed(1),
                fill: 'none', 'stroke-opacity': (w * 0.8 + 0.15).toFixed(2),
                'stroke-linecap': 'round', filter: 'url(#att-glow)',
            });
            path.style.animation = `att-fade-in 0.5s ease ${ki * 0.08}s both`;
            svg.appendChild(path);

            // weight label
            const lbl = _el('span', { style: {
                color: VIZ_COLORS.accent, fontSize: '13px', fontWeight: '600',
                minWidth: wordEls[ki].offsetWidth + 'px', textAlign: 'center',
                opacity: '0', animation: `att-fade-in 0.4s ease ${ki * 0.08 + 0.2}s forwards`,
            }}, (w * 100).toFixed(0) + '%');
            weightsRow.appendChild(lbl);
        });
    }

    // inject keyframes
    if (!document.getElementById('att-keyframes')) {
        const style = document.createElement('style');
        style.id = 'att-keyframes';
        style.textContent = `@keyframes att-fade-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`;
        document.head.appendChild(style);
    }
}

/* ═══════════════════════════════════════════════════════════════════════════
   3. createTransformerDiagram
   ═══════════════════════════════════════════════════════════════════════════ */
function createTransformerDiagram(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 700;
    const H = container.clientHeight || 500;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'tf-glow', VIZ_COLORS.primary, 5);
    _glowFilter(svg, 'tf-pkt', VIZ_COLORS.accent, 8);

    const components = [
        { label: 'Input\nEmbedding', x: 60, y: H / 2, w: 90, h: 50, color: VIZ_COLORS.accent },
        { label: 'Positional\nEncoding', x: 175, y: H / 2, w: 90, h: 50, color: VIZ_COLORS.accent },
        { label: 'Multi-Head\nAttention', x: 300, y: H / 2 - 55, w: 100, h: 50, color: VIZ_COLORS.primary },
        { label: 'Add &\nNorm', x: 300, y: H / 2, w: 100, h: 40, color: VIZ_COLORS.secondary },
        { label: 'Feed\nForward', x: 300, y: H / 2 + 55, w: 100, h: 50, color: VIZ_COLORS.primary },
        { label: 'Add &\nNorm', x: 300, y: H / 2 + 110, w: 100, h: 40, color: VIZ_COLORS.secondary },
        { label: 'Decoder\nBlock', x: 450, y: H / 2, w: 100, h: 60, color: VIZ_COLORS.pink },
        { label: 'Linear &\nSoftmax', x: 570, y: H / 2, w: 90, h: 50, color: VIZ_COLORS.success },
        { label: 'Output', x: W - 55, y: H / 2, w: 70, h: 40, color: VIZ_COLORS.warning },
    ];

    // Encoder brace
    const encRect = _svgEl('rect', {
        x: 270, y: H / 2 - 90, width: 160, height: 240, rx: 16,
        fill: 'none', stroke: VIZ_COLORS.primary, 'stroke-opacity': '0.2',
        'stroke-width': '1', 'stroke-dasharray': '6,4',
    });
    svg.appendChild(encRect);
    const encLbl = _svgEl('text', {
        x: 350, y: H / 2 - 96, fill: VIZ_COLORS.primary, 'font-size': '11',
        'text-anchor': 'middle', 'font-family': 'inherit', 'fill-opacity': '0.6',
    });
    encLbl.textContent = 'Encoder ×N';
    svg.appendChild(encLbl);

    // arrows
    const arrowPairs = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]];
    arrowPairs.forEach(([ai, bi]) => {
        const a = components[ai], b = components[bi];
        const x1 = a.x + a.w / 2, y1 = a.y;
        const x2 = b.x - b.w / 2, y2 = b.y;
        // for vertical pairs use y coords
        let sx, sy, ex, ey;
        if (Math.abs(ai - bi) === 1 && a.x === b.x) {
            sx = a.x; sy = a.y + a.h / 2;
            ex = b.x; ey = b.y - b.h / 2;
        } else {
            sx = a.x + a.w / 2; sy = a.y;
            ex = b.x - b.w / 2; ey = b.y;
        }
        const line = _svgEl('line', {
            x1: sx, y1: sy, x2: ex, y2: ey,
            stroke: VIZ_COLORS.textDim, 'stroke-width': '1.5', 'stroke-opacity': '0.4',
            'marker-end': 'url(#tf-arrow)',
        });
        svg.appendChild(line);
    });

    // arrow marker
    const defs = svg.querySelector('defs');
    const marker = _svgEl('marker', { id: 'tf-arrow', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' });
    const mp = _svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: VIZ_COLORS.textDim, 'fill-opacity': '0.6' });
    marker.appendChild(mp);
    defs.appendChild(marker);

    // component boxes
    const tooltip = _el('div', { style: {
        position: 'absolute', background: 'rgba(0,0,0,0.85)', color: '#fff',
        padding: '8px 14px', borderRadius: '8px', fontSize: '12px',
        pointerEvents: 'none', opacity: '0', transition: 'opacity 0.2s', zIndex: '10',
        border: `1px solid ${VIZ_COLORS.glassBorder}`, maxWidth: '200px',
    }});
    container.style.position = 'relative';
    container.appendChild(tooltip);

    const tooltips = {
        'Input\nEmbedding': 'Converts tokens into dense vector representations',
        'Positional\nEncoding': 'Adds position information to embeddings',
        'Multi-Head\nAttention': 'Allows model to attend to different positions simultaneously',
        'Add &\nNorm': 'Residual connection + layer normalization',
        'Feed\nForward': 'Two-layer neural network applied to each position',
        'Decoder\nBlock': 'Masked attention + cross-attention + FFN',
        'Linear &\nSoftmax': 'Projects to vocabulary size and normalizes to probabilities',
        'Output': 'Predicted next token probabilities',
    };

    components.forEach(comp => {
        const g = _svgEl('g', { style: 'cursor:pointer' });
        const rect = _svgEl('rect', {
            x: comp.x - comp.w / 2, y: comp.y - comp.h / 2,
            width: comp.w, height: comp.h, rx: 10,
            fill: comp.color, 'fill-opacity': '0.2',
            stroke: comp.color, 'stroke-width': '1.5', 'stroke-opacity': '0.6',
            filter: 'url(#tf-glow)',
        });
        g.appendChild(rect);

        const lines = comp.label.split('\n');
        lines.forEach((line, li) => {
            const txt = _svgEl('text', {
                x: comp.x, y: comp.y + (li - (lines.length - 1) / 2) * 14,
                fill: '#fff', 'font-size': '11', 'text-anchor': 'middle',
                'dominant-baseline': 'central', 'font-family': 'inherit',
            });
            txt.textContent = line;
            g.appendChild(txt);
        });

        g.addEventListener('mouseenter', (e) => {
            rect.setAttribute('fill-opacity', '0.4');
            rect.setAttribute('stroke-opacity', '1');
            const tip = tooltips[comp.label];
            if (tip) {
                tooltip.textContent = tip;
                tooltip.style.opacity = '1';
                const cr = container.getBoundingClientRect();
                tooltip.style.left = (comp.x - cr.left + 10) + 'px';
                tooltip.style.top = (comp.y - comp.h / 2 - 45) + 'px';
            }
        });
        g.addEventListener('mouseleave', () => {
            rect.setAttribute('fill-opacity', '0.2');
            rect.setAttribute('stroke-opacity', '0.6');
            tooltip.style.opacity = '0';
        });

        svg.appendChild(g);
    });

    container.appendChild(svg);

    // animated packets
    const packets = [];
    const pathSeq = components.map(c => ({ x: c.x, y: c.y }));

    _animFrames(container, () => {
        if (packets.length < 4 && Math.random() < 0.02) {
            const dot = _svgEl('circle', {
                r: '4', fill: VIZ_COLORS.accent, filter: 'url(#tf-pkt)', opacity: '0',
            });
            svg.appendChild(dot);
            packets.push({ dot, seg: 0, t: 0, speed: _rand(0.006, 0.015) });
        }
        for (let i = packets.length - 1; i >= 0; i--) {
            const p = packets[i];
            p.t += p.speed;
            if (p.t >= 1) {
                p.seg++;
                p.t = 0;
                if (p.seg >= pathSeq.length - 1) { p.dot.remove(); packets.splice(i, 1); continue; }
            }
            const from = pathSeq[p.seg], to = pathSeq[p.seg + 1];
            const x = _lerp(from.x, to.x, p.t);
            const y = _lerp(from.y, to.y, p.t);
            p.dot.setAttribute('cx', x);
            p.dot.setAttribute('cy', y);
            p.dot.setAttribute('opacity', Math.min(1, p.seg * 0.3 + 0.4));
        }
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   4. createTimelineHorizontal
   ═══════════════════════════════════════════════════════════════════════════ */
function createTimelineHorizontal(container, events = []) {
    container.innerHTML = '';

    if (!events.length) {
        events = [
            { year: 1950, title: 'Turing Test', desc: 'Alan Turing proposes the imitation game' },
            { year: 1956, title: 'AI Born', desc: 'Dartmouth Conference coins "Artificial Intelligence"' },
            { year: 1966, title: 'ELIZA', desc: 'First chatbot created at MIT' },
            { year: 1997, title: 'Deep Blue', desc: 'IBM defeats chess world champion' },
            { year: 2011, title: 'Watson', desc: 'IBM Watson wins Jeopardy!' },
            { year: 2012, title: 'AlexNet', desc: 'Deep learning revolution begins' },
            { year: 2017, title: 'Transformer', desc: '"Attention Is All You Need" paper published' },
            { year: 2022, title: 'ChatGPT', desc: 'Generative AI goes mainstream' },
            { year: 2024, title: 'Agentic AI', desc: 'Autonomous AI agents emerge' },
        ];
    }

    const wrapper = _el('div', { style: {
        overflowX: 'auto', overflowY: 'hidden', width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', padding: '20px 0',
        scrollbarWidth: 'thin', scrollbarColor: `${VIZ_COLORS.primary}44 transparent`,
    }});

    const track = _el('div', { style: {
        display: 'flex', alignItems: 'center', position: 'relative',
        minWidth: (events.length * 200 + 100) + 'px', padding: '0 40px', height: '100%',
    }});

    // centre line
    const line = _el('div', { style: {
        position: 'absolute', top: '50%', left: '20px', right: '20px', height: '2px',
        background: `linear-gradient(90deg, transparent, ${VIZ_COLORS.primary}, ${VIZ_COLORS.accent}, ${VIZ_COLORS.primary}, transparent)`,
        transform: 'translateY(-50%)',
    }});
    track.appendChild(line);

    events.forEach((ev, i) => {
        const above = i % 2 === 0;
        const card = _el('div', { style: {
            position: 'relative', flex: '0 0 180px', display: 'flex', flexDirection: 'column',
            alignItems: 'center', opacity: '0', transform: `translateY(${above ? 20 : -20}px)`,
            transition: `all 0.6s ease ${i * 0.12}s`,
        }});
        card.className = 'tl-card';

        const dot = _el('div', { style: {
            width: '14px', height: '14px', borderRadius: '50%', zIndex: '2',
            background: VIZ_COLORS.accent, boxShadow: `0 0 12px ${VIZ_COLORS.accent}88`,
            order: above ? '2' : '0',
        }});

        const stem = _el('div', { style: {
            width: '2px', height: '40px', background: VIZ_COLORS.primary + '44',
            order: '1',
        }});

        const info = _el('div', { style: {
            padding: '14px 16px', borderRadius: '14px', textAlign: 'center',
            background: VIZ_COLORS.glassBg, border: `1px solid ${VIZ_COLORS.glassBorder}`,
            backdropFilter: 'blur(8px)', maxWidth: '160px',
            order: above ? '0' : '2',
            transition: 'transform 0.3s, box-shadow 0.3s',
        }});
        info.addEventListener('mouseenter', () => {
            info.style.transform = 'scale(1.05)';
            info.style.boxShadow = `0 0 24px ${VIZ_COLORS.primary}44`;
        });
        info.addEventListener('mouseleave', () => {
            info.style.transform = 'scale(1)';
            info.style.boxShadow = 'none';
        });

        const yr = _el('div', { style: {
            color: VIZ_COLORS.accent, fontWeight: '800', fontSize: '20px', marginBottom: '4px',
        }}, String(ev.year));
        const ttl = _el('div', { style: {
            color: '#fff', fontWeight: '600', fontSize: '14px', marginBottom: '4px',
        }}, ev.title);
        const desc = _el('div', { style: {
            color: VIZ_COLORS.textDim, fontSize: '11px', lineHeight: '1.4',
        }}, ev.desc);
        info.append(yr, ttl, desc);
        card.append(dot, stem, info);
        track.appendChild(card);
    });

    wrapper.appendChild(track);
    container.appendChild(wrapper);

    // Animate in with IntersectionObserver or immediate
    requestAnimationFrame(() => {
        track.querySelectorAll('.tl-card').forEach(c => {
            c.style.opacity = '1';
            c.style.transform = 'translateY(0)';
        });
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   5. createAILandscape
   ═══════════════════════════════════════════════════════════════════════════ */
function createAILandscape(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 600;
    const H = container.clientHeight || 500;
    const cx = W / 2, cy = H / 2;

    const layers = [
        { label: 'AI', sub: 'Rule-based, Expert systems', r: Math.min(W, H) * 0.44, color: VIZ_COLORS.textDim },
        { label: 'Machine Learning', sub: 'SVM, Random Forest, kNN', r: Math.min(W, H) * 0.35, color: VIZ_COLORS.primary },
        { label: 'Deep Learning', sub: 'CNN, RNN, LSTM', r: Math.min(W, H) * 0.26, color: VIZ_COLORS.secondary },
        { label: 'Generative AI', sub: 'GPT, DALL·E, Stable Diffusion', r: Math.min(W, H) * 0.17, color: VIZ_COLORS.accent },
        { label: 'Agentic AI', sub: 'Autonomous agents, Tool use', r: Math.min(W, H) * 0.09, color: VIZ_COLORS.pink },
    ];

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'ai-glow', VIZ_COLORS.primary, 6);

    const tooltip = _el('div', { style: {
        position: 'absolute', background: 'rgba(0,0,0,0.9)', color: '#fff',
        padding: '10px 16px', borderRadius: '10px', fontSize: '13px',
        pointerEvents: 'none', opacity: '0', transition: 'opacity 0.25s', zIndex: '10',
        border: `1px solid ${VIZ_COLORS.glassBorder}`, textAlign: 'center',
    }});
    container.style.position = 'relative';
    container.appendChild(tooltip);

    layers.forEach((layer, i) => {
        const g = _svgEl('g', { style: 'cursor:pointer' });
        const circle = _svgEl('circle', {
            cx, cy, r: layer.r,
            fill: layer.color, 'fill-opacity': '0.08',
            stroke: layer.color, 'stroke-width': '2', 'stroke-opacity': '0.4',
            filter: 'url(#ai-glow)',
        });
        circle.style.transition = 'all 0.4s ease';
        g.appendChild(circle);

        const txt = _svgEl('text', {
            x: cx, y: cy - layer.r + 18, fill: layer.color, 'font-size': i === 0 ? '13' : '12',
            'text-anchor': 'middle', 'font-family': 'inherit', 'font-weight': '600',
        });
        txt.textContent = layer.label;
        g.appendChild(txt);

        g.addEventListener('mouseenter', () => {
            circle.setAttribute('fill-opacity', '0.2');
            circle.setAttribute('stroke-opacity', '0.8');
            circle.setAttribute('stroke-width', '3');
            tooltip.innerHTML = `<strong>${layer.label}</strong><br/><span style="color:${VIZ_COLORS.textDim}">${layer.sub}</span>`;
            tooltip.style.opacity = '1';
            const cr = container.getBoundingClientRect();
            tooltip.style.left = (cx - 80) + 'px';
            tooltip.style.top = (cy + layer.r + 10) + 'px';
        });
        g.addEventListener('mouseleave', () => {
            circle.setAttribute('fill-opacity', '0.08');
            circle.setAttribute('stroke-opacity', '0.4');
            circle.setAttribute('stroke-width', '2');
            tooltip.style.opacity = '0';
        });

        svg.appendChild(g);
    });

    container.appendChild(svg);

    // subtle pulse animation on innermost
    const innerCircle = svg.querySelectorAll('circle')[layers.length - 1];
    let phase = 0;
    _animFrames(container, () => {
        phase += 0.03;
        const scale = 1 + Math.sin(phase) * 0.05;
        innerCircle.setAttribute('r', layers[layers.length - 1].r * scale);
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   6. createTraditionalAIFlow
   ═══════════════════════════════════════════════════════════════════════════ */
function createTraditionalAIFlow(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 600;
    const H = container.clientHeight || 300;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'trad-glow', VIZ_COLORS.primary, 5);
    _glowFilter(svg, 'trad-pkt', VIZ_COLORS.accent, 8);

    const boxes = [
        { label: 'Input Data', x: W * 0.15, y: H / 2, w: 110, h: 55, color: VIZ_COLORS.accent, icon: '📥' },
        { label: 'Rules Engine', x: W * 0.5, y: H / 2, w: 130, h: 60, color: VIZ_COLORS.primary, icon: '⚙️' },
        { label: 'Output', x: W * 0.85, y: H / 2, w: 110, h: 55, color: VIZ_COLORS.success, icon: '📤' },
    ];

    // arrows
    const defs = svg.querySelector('defs') || svg.insertBefore(_svgEl('defs'), svg.firstChild);
    const marker = _svgEl('marker', { id: 'trad-arr', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' });
    marker.appendChild(_svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: VIZ_COLORS.textDim }));
    defs.appendChild(marker);

    for (let i = 0; i < boxes.length - 1; i++) {
        const a = boxes[i], b = boxes[i + 1];
        svg.appendChild(_svgEl('line', {
            x1: a.x + a.w / 2 + 5, y1: a.y, x2: b.x - b.w / 2 - 5, y2: b.y,
            stroke: VIZ_COLORS.textDim, 'stroke-width': '2', 'stroke-opacity': '0.5',
            'marker-end': 'url(#trad-arr)',
        }));
    }

    // sub-label for rules
    const rulesExamples = ['IF temp > 100 THEN alert', 'IF age < 18 THEN deny', 'IF score > 90 THEN pass'];
    const rulesTxt = _svgEl('text', {
        x: W * 0.5, y: H / 2 + 50, fill: VIZ_COLORS.textDim, 'font-size': '10',
        'text-anchor': 'middle', 'font-family': 'monospace',
    });
    rulesTxt.textContent = rulesExamples[0];
    svg.appendChild(rulesTxt);

    let ruleIdx = 0;
    setInterval(() => {
        ruleIdx = (ruleIdx + 1) % rulesExamples.length;
        rulesTxt.textContent = rulesExamples[ruleIdx];
    }, 2500);

    boxes.forEach(b => {
        const rect = _svgEl('rect', {
            x: b.x - b.w / 2, y: b.y - b.h / 2, width: b.w, height: b.h, rx: 14,
            fill: b.color, 'fill-opacity': '0.15', stroke: b.color, 'stroke-width': '1.5',
            'stroke-opacity': '0.5', filter: 'url(#trad-glow)',
        });
        svg.appendChild(rect);

        const icon = _svgEl('text', {
            x: b.x, y: b.y - 5, 'font-size': '22', 'text-anchor': 'middle', 'dominant-baseline': 'central',
        });
        icon.textContent = b.icon;
        svg.appendChild(icon);

        const lbl = _svgEl('text', {
            x: b.x, y: b.y + 18, fill: '#fff', 'font-size': '12', 'font-weight': '600',
            'text-anchor': 'middle', 'font-family': 'inherit',
        });
        lbl.textContent = b.label;
        svg.appendChild(lbl);
    });

    container.appendChild(svg);

    // packets
    const packets = [];
    _animFrames(container, () => {
        if (packets.length < 3 && Math.random() < 0.025) {
            const dot = _svgEl('circle', { r: '4', fill: VIZ_COLORS.accent, filter: 'url(#trad-pkt)' });
            svg.appendChild(dot);
            packets.push({ dot, seg: 0, t: 0, speed: _rand(0.008, 0.02) });
        }
        for (let i = packets.length - 1; i >= 0; i--) {
            const p = packets[i];
            p.t += p.speed;
            if (p.t >= 1) { p.seg++; p.t = 0; if (p.seg >= boxes.length - 1) { p.dot.remove(); packets.splice(i, 1); continue; } }
            const from = boxes[p.seg], to = boxes[p.seg + 1];
            p.dot.setAttribute('cx', _lerp(from.x, to.x, p.t));
            p.dot.setAttribute('cy', _lerp(from.y, to.y, p.t));
        }
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   7. createMLVisualization
   ═══════════════════════════════════════════════════════════════════════════ */
function createMLVisualization(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 600;
    const H = container.clientHeight || 400;

    const wrapper = _el('div', { style: { width: '100%', height: '100%', position: 'relative' } });

    // toolbar
    const toolbar = _el('div', { style: {
        position: 'absolute', top: '10px', left: '50%', transform: 'translateX(-50%)', zIndex: '5',
        display: 'flex', gap: '8px',
    }});
    const modes = ['Classification', 'Regression', 'Clustering'];
    let currentMode = 0;
    const btns = [];

    modes.forEach((mode, i) => {
        const b = _el('button', { style: {
            padding: '6px 18px', borderRadius: '20px', cursor: 'pointer',
            border: `1px solid ${VIZ_COLORS.glassBorder}`, fontSize: '12px',
            fontFamily: 'inherit', fontWeight: '600', transition: 'all 0.3s',
            background: i === 0 ? VIZ_COLORS.primary : VIZ_COLORS.glassBg,
            color: '#fff',
        }}, mode);
        b.addEventListener('click', () => { currentMode = i; generateData(); btns.forEach((bb, j) => bb.style.background = j === i ? VIZ_COLORS.primary : VIZ_COLORS.glassBg); });
        toolbar.appendChild(b);
        btns.push(b);
    });
    wrapper.appendChild(toolbar);

    const canvas = _el('canvas', { width: W, height: H });
    canvas.style.cssText = 'width:100%;height:100%;display:block;';
    wrapper.appendChild(canvas);
    container.appendChild(wrapper);

    const ctx = canvas.getContext('2d');
    let points = [];
    let boundary = { m: 1, b: H / 2, phase: 0 };

    function generateData() {
        points = [];
        const pad = 60;
        if (currentMode === 0) { // Classification
            for (let i = 0; i < 60; i++) {
                const cls = i < 30 ? 0 : 1;
                points.push({
                    x: cls === 0 ? _rand(pad, W * 0.45) : _rand(W * 0.55, W - pad),
                    y: cls === 0 ? _rand(pad + 40, H * 0.6) : _rand(H * 0.4, H - pad),
                    cls, targetX: 0, targetY: 0,
                });
                points[i].targetX = points[i].x;
                points[i].targetY = points[i].y;
            }
        } else if (currentMode === 1) { // Regression
            for (let i = 0; i < 40; i++) {
                const x = _rand(pad, W - pad);
                const y = H - pad - (x - pad) / (W - 2 * pad) * (H - 2 * pad - 40) + _rand(-40, 40);
                points.push({ x, y, cls: 2, targetX: x, targetY: y });
            }
        } else { // Clustering
            const centres = [
                { x: W * 0.25, y: H * 0.35 },
                { x: W * 0.7, y: H * 0.3 },
                { x: W * 0.5, y: H * 0.75 },
            ];
            centres.forEach((c, ci) => {
                for (let i = 0; i < 20; i++) {
                    const x = c.x + _rand(-60, 60);
                    const y = c.y + _rand(-50, 50);
                    points.push({ x, y, cls: ci + 3, targetX: x, targetY: y });
                }
            });
        }
    }

    generateData();

    const clsColors = [VIZ_COLORS.accent, VIZ_COLORS.pink, VIZ_COLORS.warning, VIZ_COLORS.primary, VIZ_COLORS.success, VIZ_COLORS.orange];

    _animFrames(container, (t) => {
        boundary.phase += 0.005;
        ctx.clearRect(0, 0, W, H);

        // grid
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

        // boundary
        if (currentMode === 0) {
            const bx = W / 2 + Math.sin(boundary.phase) * 30;
            ctx.beginPath();
            ctx.moveTo(bx, 40);
            ctx.lineTo(bx + Math.sin(boundary.phase * 1.3) * 40, H - 20);
            ctx.strokeStyle = VIZ_COLORS.warning + '66';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.stroke();
            ctx.setLineDash([]);
        } else if (currentMode === 1) {
            ctx.beginPath();
            const pad = 60;
            ctx.moveTo(pad, H - pad + Math.sin(boundary.phase) * 15);
            ctx.lineTo(W - pad, pad + 40 + Math.sin(boundary.phase + 1) * 15);
            ctx.strokeStyle = VIZ_COLORS.success + '88';
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

        // points
        points.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            const color = clsColors[p.cls] || VIZ_COLORS.accent;
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fill();
        });

        // labels
        ctx.fillStyle = VIZ_COLORS.textDim;
        ctx.font = '11px inherit';
        ctx.textAlign = 'center';
        ctx.fillText(modes[currentMode], W / 2, H - 8);
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   8. createLLMPipeline
   ═══════════════════════════════════════════════════════════════════════════ */
function createLLMPipeline(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 700;
    const H = container.clientHeight || 340;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'llm-glow', VIZ_COLORS.primary, 5);
    _glowFilter(svg, 'llm-pkt', VIZ_COLORS.accent, 8);

    const stages = [
        { label: 'Training Data', icon: '📚', desc: 'Books, Web, Code', x: W * 0.08, color: VIZ_COLORS.warning },
        { label: 'Tokenizer', icon: '🔤', desc: 'BPE / WordPiece', x: W * 0.26, color: VIZ_COLORS.orange },
        { label: 'Embeddings', icon: '🧮', desc: 'Dense vectors', x: W * 0.44, color: VIZ_COLORS.primary },
        { label: 'Transformer', icon: '🧠', desc: 'Self-attention ×N', x: W * 0.62, color: VIZ_COLORS.secondary },
        { label: 'Output', icon: '💬', desc: 'Token prediction', x: W * 0.80, color: VIZ_COLORS.success },
    ];

    const defs = svg.querySelector('defs') || svg.insertBefore(_svgEl('defs'), svg.firstChild);
    const marker = _svgEl('marker', { id: 'llm-arr', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
    marker.appendChild(_svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: VIZ_COLORS.textDim }));
    defs.appendChild(marker);

    const midY = H * 0.45;
    const boxW = 100, boxH = 55;

    // connection lines
    for (let i = 0; i < stages.length - 1; i++) {
        svg.appendChild(_svgEl('line', {
            x1: stages[i].x + boxW / 2, y1: midY,
            x2: stages[i + 1].x - boxW / 2 + 10, y2: midY,
            stroke: VIZ_COLORS.textDim, 'stroke-width': '1.5', 'stroke-opacity': '0.3',
            'marker-end': 'url(#llm-arr)',
        }));
    }

    stages.forEach(s => {
        const rect = _svgEl('rect', {
            x: s.x - boxW / 2, y: midY - boxH / 2, width: boxW, height: boxH, rx: 12,
            fill: s.color, 'fill-opacity': '0.12', stroke: s.color,
            'stroke-width': '1.5', 'stroke-opacity': '0.5', filter: 'url(#llm-glow)',
        });
        svg.appendChild(rect);

        const icon = _svgEl('text', {
            x: s.x, y: midY - 6, 'font-size': '20', 'text-anchor': 'middle', 'dominant-baseline': 'central',
        });
        icon.textContent = s.icon;
        svg.appendChild(icon);

        const lbl = _svgEl('text', {
            x: s.x, y: midY + 18, fill: '#fff', 'font-size': '11', 'font-weight': '600',
            'text-anchor': 'middle', 'font-family': 'inherit',
        });
        lbl.textContent = s.label;
        svg.appendChild(lbl);

        const sub = _svgEl('text', {
            x: s.x, y: midY + boxH / 2 + 18, fill: VIZ_COLORS.textDim, 'font-size': '10',
            'text-anchor': 'middle', 'font-family': 'inherit',
        });
        sub.textContent = s.desc;
        svg.appendChild(sub);
    });

    container.appendChild(svg);

    // Typewriter output
    const outDiv = _el('div', { style: {
        position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
        color: VIZ_COLORS.accent, fontSize: '14px', fontFamily: 'monospace',
        whiteSpace: 'nowrap', minHeight: '20px',
    }});
    container.style.position = 'relative';
    container.appendChild(outDiv);

    const outputText = 'The future of AI is incredibly promising...';
    let charIdx = 0;
    const typeInterval = setInterval(() => {
        if (charIdx <= outputText.length) {
            outDiv.textContent = outputText.slice(0, charIdx) + '█';
            charIdx++;
        } else {
            charIdx = 0;
            outDiv.textContent = '';
        }
    }, 100);

    // packets
    const packets = [];
    _animFrames(container, () => {
        if (packets.length < 4 && Math.random() < 0.03) {
            const dot = _svgEl('circle', { r: '3.5', fill: VIZ_COLORS.accent, filter: 'url(#llm-pkt)' });
            svg.appendChild(dot);
            packets.push({ dot, seg: 0, t: 0, speed: _rand(0.008, 0.018) });
        }
        for (let i = packets.length - 1; i >= 0; i--) {
            const p = packets[i];
            p.t += p.speed;
            if (p.t >= 1) { p.seg++; p.t = 0; if (p.seg >= stages.length - 1) { p.dot.remove(); packets.splice(i, 1); continue; } }
            p.dot.setAttribute('cx', _lerp(stages[p.seg].x, stages[p.seg + 1].x, p.t));
            p.dot.setAttribute('cy', midY + Math.sin(p.t * Math.PI * 3) * 6);
        }
    });

    container._vizCleanupExtra = () => clearInterval(typeInterval);
}

/* ═══════════════════════════════════════════════════════════════════════════
   9. createAgenticFlow
   ═══════════════════════════════════════════════════════════════════════════ */
function createAgenticFlow(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 700;
    const H = container.clientHeight || 420;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'af-glow', VIZ_COLORS.primary, 5);

    const nodes = [
        { label: '🎯 Goal', x: W * 0.08, y: H / 2, color: VIZ_COLORS.warning },
        { label: '📋 Planner', x: W * 0.22, y: H / 2, color: VIZ_COLORS.primary },
        { label: '🧠 Reasoning', x: W * 0.36, y: H / 2, color: VIZ_COLORS.secondary },
        { label: '💾 Memory', x: W * 0.50, y: H / 2, color: VIZ_COLORS.accent },
        { label: '🔧 Tools', x: W * 0.64, y: H / 2, color: VIZ_COLORS.orange },
        { label: '🔄 Reflection', x: W * 0.78, y: H / 2, color: VIZ_COLORS.pink },
        { label: '✅ Answer', x: W * 0.92, y: H / 2, color: VIZ_COLORS.success },
    ];

    const defs = svg.querySelector('defs') || svg.insertBefore(_svgEl('defs'), svg.firstChild);
    const marker = _svgEl('marker', { id: 'af-arr', viewBox: '0 0 10 10', refX: 10, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' });
    marker.appendChild(_svgEl('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: VIZ_COLORS.textDim }));
    defs.appendChild(marker);

    // connections
    for (let i = 0; i < nodes.length - 1; i++) {
        svg.appendChild(_svgEl('line', {
            x1: nodes[i].x + 35, y1: nodes[i].y,
            x2: nodes[i + 1].x - 35, y2: nodes[i + 1].y,
            stroke: VIZ_COLORS.textDim, 'stroke-width': '1.5', 'stroke-opacity': '0.3',
            'marker-end': 'url(#af-arr)',
        }));
    }

    // feedback loop from Reflection back to Reasoning
    const fbPath = _svgEl('path', {
        d: `M${nodes[5].x},${nodes[5].y - 32} Q${(nodes[5].x + nodes[2].x) / 2},${H * 0.15} ${nodes[2].x},${nodes[2].y - 32}`,
        stroke: VIZ_COLORS.pink, 'stroke-width': '1.5', 'stroke-opacity': '0.3',
        fill: 'none', 'stroke-dasharray': '6,4', 'marker-end': 'url(#af-arr)',
    });
    svg.appendChild(fbPath);
    const fbLabel = _svgEl('text', {
        x: (nodes[5].x + nodes[2].x) / 2, y: H * 0.13, fill: VIZ_COLORS.pink,
        'font-size': '10', 'text-anchor': 'middle', 'font-family': 'inherit', 'fill-opacity': '0.6',
    });
    fbLabel.textContent = 'Feedback Loop';
    svg.appendChild(fbLabel);

    const nodeEls = [];
    nodes.forEach((n, i) => {
        const g = _svgEl('g');
        const rect = _svgEl('rect', {
            x: n.x - 35, y: n.y - 30, width: 70, height: 60, rx: 14,
            fill: n.color, 'fill-opacity': '0.12', stroke: n.color,
            'stroke-width': '1.5', 'stroke-opacity': '0.4',
        });
        g.appendChild(rect);

        const txt = _svgEl('text', {
            x: n.x, y: n.y + 4, fill: '#fff', 'font-size': '12',
            'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'inherit',
        });
        txt.textContent = n.label;
        g.appendChild(txt);

        svg.appendChild(g);
        nodeEls.push({ g, rect, node: n });
    });

    container.appendChild(svg);

    // sequential activation
    let activeIdx = 0;
    let timer = 0;
    _animFrames(container, () => {
        timer++;
        if (timer % 60 === 0) {
            nodeEls.forEach((ne, i) => {
                const isActive = i === activeIdx;
                ne.rect.setAttribute('fill-opacity', isActive ? '0.35' : '0.12');
                ne.rect.setAttribute('stroke-opacity', isActive ? '1' : '0.4');
                if (isActive) ne.rect.setAttribute('filter', 'url(#af-glow)');
                else ne.rect.removeAttribute('filter');
            });
            activeIdx = (activeIdx + 1) % nodes.length;
        }
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   10. createReActLoop
   ═══════════════════════════════════════════════════════════════════════════ */
function createReActLoop(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 500;
    const H = container.clientHeight || 400;
    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.3;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'react-glow', VIZ_COLORS.primary, 6);
    _glowFilter(svg, 'react-orb', VIZ_COLORS.accent, 10);

    const steps = [
        { label: '🧠 Reason', color: VIZ_COLORS.primary },
        { label: '⚡ Act', color: VIZ_COLORS.accent },
        { label: '👁 Observe', color: VIZ_COLORS.success },
    ];

    const stepAngles = steps.map((_, i) => (i / steps.length) * Math.PI * 2 - Math.PI / 2);

    // circular track
    const track = _svgEl('circle', {
        cx, cy, r: R, fill: 'none',
        stroke: VIZ_COLORS.primary, 'stroke-width': '2', 'stroke-opacity': '0.15',
        'stroke-dasharray': '8,6',
    });
    svg.appendChild(track);

    // step nodes
    const stepEls = [];
    steps.forEach((step, i) => {
        const angle = stepAngles[i];
        const x = cx + Math.cos(angle) * R;
        const y = cy + Math.sin(angle) * R;

        const g = _svgEl('g');
        const circle = _svgEl('circle', {
            cx: x, cy: y, r: 36,
            fill: step.color, 'fill-opacity': '0.15',
            stroke: step.color, 'stroke-width': '2', 'stroke-opacity': '0.5',
        });
        g.appendChild(circle);

        const txt = _svgEl('text', {
            x, y: y + 2, fill: '#fff', 'font-size': '13', 'font-weight': '600',
            'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'inherit',
        });
        txt.textContent = step.label;
        g.appendChild(txt);

        svg.appendChild(g);
        stepEls.push({ g, circle, x, y, step });

        // draw arrow arcs between steps
        const nextAngle = stepAngles[(i + 1) % steps.length];
        const midAngle = (angle + nextAngle + (nextAngle < angle ? Math.PI * 2 : 0)) / 2;
        const arrowX = cx + Math.cos(midAngle) * (R + 20);
        const arrowY = cy + Math.sin(midAngle) * (R + 20);
        const arrTxt = _svgEl('text', {
            x: arrowX, y: arrowY, fill: VIZ_COLORS.textDim, 'font-size': '16',
            'text-anchor': 'middle', 'dominant-baseline': 'central',
        });
        arrTxt.textContent = '→';
        arrTxt.style.transform = `rotate(${midAngle * 180 / Math.PI + 90}deg)`;
        arrTxt.style.transformOrigin = `${arrowX}px ${arrowY}px`;
        svg.appendChild(arrTxt);
    });

    // centre label
    const centreLbl = _svgEl('text', {
        x: cx, y: cy - 8, fill: VIZ_COLORS.textDim, 'font-size': '12',
        'text-anchor': 'middle', 'font-family': 'inherit',
    });
    centreLbl.textContent = 'ReAct';
    svg.appendChild(centreLbl);
    const centreSub = _svgEl('text', {
        x: cx, y: cy + 10, fill: VIZ_COLORS.textDim, 'font-size': '10',
        'text-anchor': 'middle', 'font-family': 'inherit', 'fill-opacity': '0.6',
    });
    centreSub.textContent = 'Loop';
    svg.appendChild(centreSub);

    // orbiting dot
    const orb = _svgEl('circle', {
        r: '6', fill: VIZ_COLORS.accent, filter: 'url(#react-orb)',
    });
    svg.appendChild(orb);

    container.appendChild(svg);

    let angle = -Math.PI / 2;
    let activeStep = 0;
    _animFrames(container, () => {
        angle += 0.015;
        const ox = cx + Math.cos(angle) * R;
        const oy = cy + Math.sin(angle) * R;
        orb.setAttribute('cx', ox);
        orb.setAttribute('cy', oy);

        // determine closest step
        const normalizedAngle = ((angle + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const newActive = Math.floor(normalizedAngle / (Math.PI * 2) * 3) % 3;
        if (newActive !== activeStep) {
            activeStep = newActive;
            stepEls.forEach((se, i) => {
                const isActive = i === activeStep;
                se.circle.setAttribute('fill-opacity', isActive ? '0.35' : '0.15');
                se.circle.setAttribute('stroke-opacity', isActive ? '1' : '0.5');
                if (isActive) se.circle.setAttribute('filter', 'url(#react-glow)');
                else se.circle.removeAttribute('filter');
            });
        }
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   11. createReflectionViz
   ═══════════════════════════════════════════════════════════════════════════ */
function createReflectionViz(container) {
    container.innerHTML = '';

    const wrapper = _el('div', { style: {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '20px', padding: '20px', width: '100%', height: '100%', flexWrap: 'wrap',
    }});

    function makeCard(title, content, color, icon) {
        const card = _el('div', { style: {
            background: VIZ_COLORS.glassBg, border: `1px solid ${color}44`,
            borderRadius: '16px', padding: '20px', width: '180px',
            backdropFilter: 'blur(8px)', textAlign: 'center',
            transition: 'all 0.4s ease', flex: '0 0 auto',
        }});
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-4px)';
            card.style.boxShadow = `0 8px 30px ${color}33`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
            card.style.boxShadow = 'none';
        });

        const ic = _el('div', { style: { fontSize: '32px', marginBottom: '10px' } }, icon);
        const ttl = _el('div', { style: { color, fontWeight: '700', fontSize: '14px', marginBottom: '8px' } }, title);
        const txt = _el('div', { style: { color: VIZ_COLORS.text, fontSize: '13px', lineHeight: '1.5' } }, content);
        card.append(ic, ttl, txt);
        return card;
    }

    const wrongCard = makeCard('Initial Answer', '"Paris is in Germany"', VIZ_COLORS.danger, '❌');
    const reflectCard = makeCard('Reflection', '"Wait, that doesn\'t seem right. Let me verify..."', VIZ_COLORS.warning, '🤔');
    const correctCard = makeCard('Improved Answer', '"Paris is in France"', VIZ_COLORS.success, '✅');

    // arrows between
    function arrow() {
        const a = _el('div', { style: {
            fontSize: '28px', color: VIZ_COLORS.textDim, flex: '0 0 auto',
            animation: 'reflect-pulse 1.5s ease-in-out infinite',
        }}, '→');
        return a;
    }

    wrapper.append(wrongCard, arrow(), reflectCard, arrow(), correctCard);
    container.appendChild(wrapper);

    // progress bar
    const progressWrap = _el('div', { style: {
        position: 'absolute', bottom: '15px', left: '50%', transform: 'translateX(-50%)',
        width: '200px', height: '6px', background: 'rgba(255,255,255,0.08)',
        borderRadius: '3px', overflow: 'hidden',
    }});
    const progressBar = _el('div', { style: {
        height: '100%', borderRadius: '3px', width: '0%',
        background: `linear-gradient(90deg, ${VIZ_COLORS.danger}, ${VIZ_COLORS.warning}, ${VIZ_COLORS.success})`,
        transition: 'width 2s ease',
    }});
    progressWrap.appendChild(progressBar);
    container.style.position = 'relative';
    container.appendChild(progressWrap);

    // Animate cards in sequence
    [wrongCard, reflectCard, correctCard].forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, i * 600 + 200);
    });

    setTimeout(() => { progressBar.style.width = '100%'; }, 400);

    if (!document.getElementById('reflect-keyframes')) {
        const style = document.createElement('style');
        style.id = 'reflect-keyframes';
        style.textContent = `@keyframes reflect-pulse{0%,100%{opacity:0.4;transform:translateX(0)}50%{opacity:1;transform:translateX(4px)}}`;
        document.head.appendChild(style);
    }
}

/* ═══════════════════════════════════════════════════════════════════════════
   12. createChainOfThought
   ═══════════════════════════════════════════════════════════════════════════ */
function createChainOfThought(container) {
    container.innerHTML = '';

    const steps = [
        { label: 'Problem', text: 'If a train travels 120km in 2 hours, what is its speed?', icon: '❓', color: VIZ_COLORS.warning },
        { label: 'Step 1', text: 'Speed = Distance ÷ Time', icon: '📐', color: VIZ_COLORS.primary },
        { label: 'Step 2', text: '= 120 km ÷ 2 hours', icon: '🔢', color: VIZ_COLORS.secondary },
        { label: 'Step 3', text: '= 60 km/h', icon: '🧮', color: VIZ_COLORS.accent },
        { label: 'Answer', text: 'The train\'s speed is 60 km/h', icon: '✅', color: VIZ_COLORS.success },
    ];

    const wrapper = _el('div', { style: {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '12px', padding: '20px', width: '100%', height: '100%',
        flexWrap: 'wrap', overflow: 'auto',
    }});

    steps.forEach((step, i) => {
        // Card
        const card = _el('div', { style: {
            background: VIZ_COLORS.glassBg, border: `1px solid ${step.color}44`,
            borderRadius: '14px', padding: '16px', minWidth: '110px', maxWidth: '140px',
            textAlign: 'center', opacity: '0', transform: 'translateY(15px) scale(0.95)',
            transition: `all 0.5s ease ${i * 0.3}s`,
            backdropFilter: 'blur(8px)',
        }});

        const ic = _el('div', { style: { fontSize: '26px', marginBottom: '6px' }}, step.icon);
        const lbl = _el('div', { style: { color: step.color, fontWeight: '700', fontSize: '12px', marginBottom: '4px' }}, step.label);
        const txt = _el('div', { style: { color: VIZ_COLORS.text, fontSize: '11px', lineHeight: '1.4' }}, step.text);
        card.append(ic, lbl, txt);
        wrapper.appendChild(card);

        // arrow
        if (i < steps.length - 1) {
            const arr = _el('div', { style: {
                color: VIZ_COLORS.textDim, fontSize: '20px', opacity: '0',
                transition: `opacity 0.4s ease ${i * 0.3 + 0.15}s`,
            }}, '→');
            wrapper.appendChild(arr);
            setTimeout(() => arr.style.opacity = '0.6', 100);
        }

        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
        }, 100);
    });

    // breadcrumb trail
    const trail = _el('div', { style: {
        position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: '8px',
    }});
    steps.forEach((step, i) => {
        const dot = _el('div', { style: {
            width: '8px', height: '8px', borderRadius: '50%',
            background: step.color, opacity: '0.3',
            transition: `opacity 0.4s ease ${i * 0.3}s`,
        }});
        trail.appendChild(dot);
        setTimeout(() => dot.style.opacity = '1', i * 300 + 200);
    });
    container.style.position = 'relative';
    container.appendChild(trail);
    container.appendChild(wrapper);
}

/* ═══════════════════════════════════════════════════════════════════════════
   13. createAgentOrbit
   ═══════════════════════════════════════════════════════════════════════════ */
function createAgentOrbit(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 600;
    const H = container.clientHeight || 500;
    const cx = W / 2, cy = H / 2;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'orb-glow', VIZ_COLORS.primary, 6);
    _glowFilter(svg, 'orb-center', VIZ_COLORS.accent, 12);

    const tools = [
        { label: 'Calendar', icon: '📅', color: VIZ_COLORS.primary },
        { label: 'Email', icon: '📧', color: VIZ_COLORS.accent },
        { label: 'Browser', icon: '🌐', color: VIZ_COLORS.success },
        { label: 'GitHub', icon: '💻', color: VIZ_COLORS.secondary },
        { label: 'Database', icon: '🗄️', color: VIZ_COLORS.warning },
        { label: 'API', icon: '🔌', color: VIZ_COLORS.orange },
        { label: 'Memory', icon: '🧠', color: VIZ_COLORS.pink },
    ];

    const orbitR = Math.min(W, H) * 0.33;

    // orbit track
    svg.appendChild(_svgEl('circle', {
        cx, cy, r: orbitR, fill: 'none',
        stroke: VIZ_COLORS.primary, 'stroke-width': '1', 'stroke-opacity': '0.12',
        'stroke-dasharray': '4,6',
    }));

    // centre AI icon
    const centreCirc = _svgEl('circle', {
        cx, cy, r: 35, fill: VIZ_COLORS.primary, 'fill-opacity': '0.2',
        stroke: VIZ_COLORS.primary, 'stroke-width': '2', filter: 'url(#orb-center)',
    });
    svg.appendChild(centreCirc);
    const centreIcon = _svgEl('text', {
        x: cx, y: cy + 2, 'font-size': '30', 'text-anchor': 'middle', 'dominant-baseline': 'central',
    });
    centreIcon.textContent = '🤖';
    svg.appendChild(centreIcon);
    const centreLbl = _svgEl('text', {
        x: cx, y: cy + 50, fill: '#fff', 'font-size': '12', 'font-weight': '600',
        'text-anchor': 'middle', 'font-family': 'inherit',
    });
    centreLbl.textContent = 'AI Agent';
    svg.appendChild(centreLbl);

    // tool nodes (will be positioned in animation)
    const toolEls = [];
    tools.forEach((tool, i) => {
        const g = _svgEl('g', { style: 'cursor:pointer' });

        const bg = _svgEl('circle', {
            r: 26, fill: tool.color, 'fill-opacity': '0.15',
            stroke: tool.color, 'stroke-width': '1.5', 'stroke-opacity': '0.4',
        });
        g.appendChild(bg);

        const icon = _svgEl('text', {
            x: 0, y: -2, 'font-size': '20', 'text-anchor': 'middle', 'dominant-baseline': 'central',
        });
        icon.textContent = tool.icon;
        g.appendChild(icon);

        const lbl = _svgEl('text', {
            x: 0, y: 38, fill: VIZ_COLORS.textDim, 'font-size': '10',
            'text-anchor': 'middle', 'font-family': 'inherit',
        });
        lbl.textContent = tool.label;
        g.appendChild(lbl);

        // connection line (will be updated in anim)
        const line = _svgEl('line', {
            stroke: tool.color, 'stroke-width': '1', 'stroke-opacity': '0.15',
        });
        svg.insertBefore(line, svg.firstChild.nextSibling);

        svg.appendChild(g);

        // click highlight
        g.addEventListener('click', () => {
            toolEls.forEach(te => {
                te.line.setAttribute('stroke-opacity', '0.15');
                te.line.setAttribute('stroke-width', '1');
                te.bg.setAttribute('fill-opacity', '0.15');
            });
            line.setAttribute('stroke-opacity', '0.6');
            line.setAttribute('stroke-width', '2.5');
            bg.setAttribute('fill-opacity', '0.35');
            setTimeout(() => {
                line.setAttribute('stroke-opacity', '0.15');
                line.setAttribute('stroke-width', '1');
                bg.setAttribute('fill-opacity', '0.15');
            }, 1500);
        });

        toolEls.push({ g, bg, line, tool, idx: i });
    });

    container.appendChild(svg);

    let baseAngle = 0;
    _animFrames(container, () => {
        baseAngle += 0.004;
        toolEls.forEach((te, i) => {
            const angle = baseAngle + (i / tools.length) * Math.PI * 2;
            const x = cx + Math.cos(angle) * orbitR;
            const y = cy + Math.sin(angle) * orbitR;
            te.g.setAttribute('transform', `translate(${x}, ${y})`);
            te.line.setAttribute('x1', cx);
            te.line.setAttribute('y1', cy);
            te.line.setAttribute('x2', x);
            te.line.setAttribute('y2', y);
        });
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   14. createMultiAgentViz
   ═══════════════════════════════════════════════════════════════════════════ */
function createMultiAgentViz(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 700;
    const H = container.clientHeight || 420;

    const svg = _svgEl('svg', { width: '100%', height: '100%', viewBox: `0 0 ${W} ${H}` });
    svg.style.display = 'block';
    _glowFilter(svg, 'ma-glow', VIZ_COLORS.primary, 5);
    _glowFilter(svg, 'ma-pkt', VIZ_COLORS.accent, 8);

    const agents = [
        { label: '📋 Planner', x: W * 0.15, y: H * 0.3, color: VIZ_COLORS.primary },
        { label: '🔍 Research', x: W * 0.4, y: H * 0.18, color: VIZ_COLORS.accent },
        { label: '💻 Coding', x: W * 0.65, y: H * 0.18, color: VIZ_COLORS.success },
        { label: '🧪 Testing', x: W * 0.8, y: H * 0.4, color: VIZ_COLORS.warning },
        { label: '📝 Review', x: W * 0.65, y: H * 0.7, color: VIZ_COLORS.secondary },
        { label: '📤 Output', x: W * 0.35, y: H * 0.75, color: VIZ_COLORS.pink },
    ];

    // all-to-relevant connections
    const connections = [
        [0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [4, 0], [1, 3],
    ];

    connections.forEach(([ai, bi]) => {
        const a = agents[ai], b = agents[bi];
        svg.appendChild(_svgEl('line', {
            x1: a.x, y1: a.y, x2: b.x, y2: b.y,
            stroke: VIZ_COLORS.textDim, 'stroke-width': '1', 'stroke-opacity': '0.15',
            'stroke-dasharray': '4,4',
        }));
    });

    agents.forEach(agent => {
        const g = _svgEl('g');
        const rect = _svgEl('rect', {
            x: agent.x - 45, y: agent.y - 25, width: 90, height: 50, rx: 14,
            fill: agent.color, 'fill-opacity': '0.15',
            stroke: agent.color, 'stroke-width': '1.5', 'stroke-opacity': '0.5',
            filter: 'url(#ma-glow)',
        });
        g.appendChild(rect);

        const txt = _svgEl('text', {
            x: agent.x, y: agent.y + 3, fill: '#fff', 'font-size': '12',
            'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'inherit',
        });
        txt.textContent = agent.label;
        g.appendChild(txt);

        svg.appendChild(g);
    });

    container.appendChild(svg);

    // message particles
    const particles = [];
    _animFrames(container, () => {
        if (particles.length < 6 && Math.random() < 0.04) {
            const [ai, bi] = connections[Math.floor(Math.random() * connections.length)];
            const a = agents[ai], b = agents[bi];
            const dot = _svgEl('circle', { r: '3', fill: VIZ_COLORS.accent, filter: 'url(#ma-pkt)' });
            svg.appendChild(dot);
            particles.push({ dot, sx: a.x, sy: a.y, ex: b.x, ey: b.y, t: 0, speed: _rand(0.01, 0.025) });
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.t += p.speed;
            if (p.t >= 1) { p.dot.remove(); particles.splice(i, 1); continue; }
            p.dot.setAttribute('cx', _lerp(p.sx, p.ex, p.t));
            p.dot.setAttribute('cy', _lerp(p.sy, p.ey, p.t));
            p.dot.setAttribute('opacity', p.t < 0.1 ? p.t * 10 : p.t > 0.85 ? (1 - p.t) / 0.15 : 0.85);

            // trail
            if (Math.random() < 0.3) {
                const trail = _svgEl('circle', {
                    cx: p.dot.getAttribute('cx'), cy: p.dot.getAttribute('cy'),
                    r: '1.5', fill: VIZ_COLORS.accent, opacity: '0.4',
                });
                svg.insertBefore(trail, svg.firstChild.nextSibling);
                setTimeout(() => trail.remove(), 400);
            }
        }
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   15. createTechStackLayers
   ═══════════════════════════════════════════════════════════════════════════ */
function createTechStackLayers(container) {
    container.innerHTML = '';

    const layers = [
        { label: 'Applications', color: VIZ_COLORS.success, items: ['ChatGPT', 'Copilot', 'Midjourney', 'Cursor'] },
        { label: 'Orchestration', color: VIZ_COLORS.accent, items: ['LangChain', 'LlamaIndex', 'CrewAI', 'AutoGen'] },
        { label: 'Models', color: VIZ_COLORS.secondary, items: ['GPT-4', 'Claude', 'Gemini', 'Llama', 'Mistral'] },
        { label: 'Infrastructure', color: VIZ_COLORS.primary, items: ['GPU Clusters', 'Cloud', 'CUDA', 'vLLM'] },
    ];

    const wrapper = _el('div', { style: {
        display: 'flex', flexDirection: 'column', gap: '8px', padding: '20px',
        width: '100%', height: '100%', justifyContent: 'center',
    }});

    layers.forEach((layer, i) => {
        const row = _el('div', { style: {
            background: VIZ_COLORS.glassBg, border: `1px solid ${layer.color}33`,
            borderRadius: '14px', padding: '14px 20px', cursor: 'pointer',
            transition: 'all 0.4s ease', backdropFilter: 'blur(8px)',
            opacity: '0', transform: 'translateX(-20px)',
        }});

        setTimeout(() => {
            row.style.opacity = '1';
            row.style.transform = 'translateX(0)';
        }, i * 150 + 100);

        const header = _el('div', { style: {
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }});
        const lbl = _el('div', { style: {
            color: layer.color, fontWeight: '700', fontSize: '15px',
        }}, layer.label);
        const chevron = _el('span', { style: {
            color: VIZ_COLORS.textDim, fontSize: '14px', transition: 'transform 0.3s',
        }}, '▼');
        header.append(lbl, chevron);

        const details = _el('div', { style: {
            display: 'flex', gap: '8px', marginTop: '0px', maxHeight: '0',
            overflow: 'hidden', transition: 'all 0.4s ease', flexWrap: 'wrap',
        }});
        layer.items.forEach(item => {
            const chip = _el('span', { style: {
                padding: '4px 12px', borderRadius: '20px', fontSize: '12px',
                background: layer.color + '22', color: layer.color,
                border: `1px solid ${layer.color}33`,
            }}, item);
            details.appendChild(chip);
        });

        let open = false;
        row.addEventListener('click', () => {
            open = !open;
            details.style.maxHeight = open ? '80px' : '0';
            details.style.marginTop = open ? '10px' : '0';
            chevron.style.transform = open ? 'rotate(180deg)' : 'rotate(0)';
            row.style.borderColor = open ? layer.color + '66' : layer.color + '33';
        });

        row.addEventListener('mouseenter', () => {
            row.style.boxShadow = `0 4px 20px ${layer.color}22`;
        });
        row.addEventListener('mouseleave', () => {
            row.style.boxShadow = 'none';
        });

        row.append(header, details);
        wrapper.appendChild(row);
    });

    container.appendChild(wrapper);
}

/* ═══════════════════════════════════════════════════════════════════════════
   16. createContextSwitch
   ═══════════════════════════════════════════════════════════════════════════ */
function createContextSwitch(container) {
    container.innerHTML = '';

    const examples = [
        { sentence: 'The apple was juicy and delicious', highlight: 'apple', icon: '🍎', meaning: 'Fruit', color: VIZ_COLORS.success },
        { sentence: 'Apple stock increased by 5% today', highlight: 'Apple', icon: '🍏', meaning: 'Company', color: VIZ_COLORS.accent },
    ];

    const wrapper = _el('div', { style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '30px', padding: '20px', width: '100%', height: '100%',
        justifyContent: 'center',
    }});

    const title = _el('div', { style: {
        color: VIZ_COLORS.textDim, fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase',
    }}, 'Context-Dependent Meaning');
    wrapper.appendChild(title);

    let currentIdx = 0;

    const sentenceDiv = _el('div', { style: {
        fontSize: '22px', color: '#fff', textAlign: 'center',
        transition: 'opacity 0.5s', lineHeight: '1.6',
    }});

    const iconDiv = _el('div', { style: {
        fontSize: '64px', transition: 'all 0.6s ease', textAlign: 'center',
    }});

    const meaningDiv = _el('div', { style: {
        fontSize: '16px', fontWeight: '700', transition: 'all 0.5s ease', textAlign: 'center',
    }});

    function render(idx) {
        const ex = examples[idx];
        sentenceDiv.style.opacity = '0';
        iconDiv.style.transform = 'scale(0.5) rotate(-10deg)';
        iconDiv.style.opacity = '0';

        setTimeout(() => {
            sentenceDiv.innerHTML = ex.sentence.replace(
                ex.highlight,
                `<span style="color:${ex.color};text-decoration:underline;text-underline-offset:4px;font-weight:700">${ex.highlight}</span>`
            );
            sentenceDiv.style.opacity = '1';
            iconDiv.textContent = ex.icon;
            iconDiv.style.transform = 'scale(1) rotate(0deg)';
            iconDiv.style.opacity = '1';
            meaningDiv.textContent = `Meaning: ${ex.meaning}`;
            meaningDiv.style.color = ex.color;
        }, 400);
    }

    const switchBtn = _el('button', { style: {
        padding: '10px 24px', borderRadius: '24px', cursor: 'pointer',
        background: VIZ_COLORS.glassBg, border: `1px solid ${VIZ_COLORS.glassBorder}`,
        color: '#fff', fontSize: '13px', fontFamily: 'inherit', fontWeight: '600',
        transition: 'all 0.3s',
    }}, '🔄 Switch Context');
    switchBtn.addEventListener('click', () => {
        currentIdx = (currentIdx + 1) % examples.length;
        render(currentIdx);
    });
    switchBtn.addEventListener('mouseenter', () => {
        switchBtn.style.borderColor = VIZ_COLORS.accent;
        switchBtn.style.boxShadow = `0 0 16px ${VIZ_COLORS.accent}44`;
    });
    switchBtn.addEventListener('mouseleave', () => {
        switchBtn.style.borderColor = VIZ_COLORS.glassBorder;
        switchBtn.style.boxShadow = 'none';
    });

    wrapper.append(iconDiv, sentenceDiv, meaningDiv, switchBtn);
    container.appendChild(wrapper);
    render(0);

    // auto-switch
    setInterval(() => {
        currentIdx = (currentIdx + 1) % examples.length;
        render(currentIdx);
    }, 4000);
}

/* ═══════════════════════════════════════════════════════════════════════════
   17. createQuiz
   ═══════════════════════════════════════════════════════════════════════════ */
function createQuiz(container, questions = []) {
    container.innerHTML = '';

    if (!questions.length) {
        questions = [
            { q: 'What does "GPT" stand for?', options: ['General Processing Tool', 'Generative Pre-trained Transformer', 'Global Pattern Technology', 'Guided Prompt Training'], correct: 1, explanation: 'GPT = Generative Pre-trained Transformer, the architecture behind ChatGPT.' },
            { q: 'Which technique allows LLMs to use external tools?', options: ['Fine-tuning', 'Prompt Engineering', 'Function Calling', 'Distillation'], correct: 2, explanation: 'Function calling enables LLMs to invoke external APIs and tools.' },
            { q: 'What is the key innovation of the Transformer architecture?', options: ['Recurrence', 'Convolution', 'Self-Attention', 'Pooling'], correct: 2, explanation: 'Self-attention allows transformers to weigh the importance of all tokens simultaneously.' },
        ];
    }

    let currentQ = 0;
    let score = 0;
    let answered = false;

    const wrapper = _el('div', { style: {
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '20px', width: '100%', height: '100%',
        gap: '16px',
    }});

    const scoreDiv = _el('div', { style: {
        color: VIZ_COLORS.accent, fontSize: '14px', fontWeight: '600',
    }});

    const questionDiv = _el('div', { style: {
        color: '#fff', fontSize: '18px', fontWeight: '700', textAlign: 'center',
        maxWidth: '500px', lineHeight: '1.5',
    }});

    const optionsDiv = _el('div', { style: {
        display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', maxWidth: '400px',
    }});

    const feedbackDiv = _el('div', { style: {
        fontSize: '13px', textAlign: 'center', maxWidth: '400px', lineHeight: '1.5',
        minHeight: '40px',
    }});

    const nextBtn = _el('button', { style: {
        padding: '10px 28px', borderRadius: '24px', cursor: 'pointer',
        background: VIZ_COLORS.primary, border: 'none', color: '#fff',
        fontSize: '13px', fontFamily: 'inherit', fontWeight: '600',
        display: 'none', transition: 'all 0.3s',
    }}, 'Next Question →');

    function renderQ() {
        answered = false;
        const q = questions[currentQ];
        scoreDiv.textContent = `Score: ${score} / ${questions.length}  •  Question ${currentQ + 1}/${questions.length}`;
        questionDiv.textContent = q.q;
        optionsDiv.innerHTML = '';
        feedbackDiv.textContent = '';
        feedbackDiv.style.color = VIZ_COLORS.textDim;
        nextBtn.style.display = 'none';

        q.options.forEach((opt, i) => {
            const btn = _el('button', { style: {
                padding: '12px 20px', borderRadius: '12px', cursor: 'pointer',
                background: VIZ_COLORS.glassBg, border: `1px solid ${VIZ_COLORS.glassBorder}`,
                color: '#fff', fontSize: '14px', fontFamily: 'inherit', textAlign: 'left',
                transition: 'all 0.3s',
            }}, opt);
            btn.addEventListener('mouseenter', () => {
                if (!answered) btn.style.borderColor = VIZ_COLORS.accent;
            });
            btn.addEventListener('mouseleave', () => {
                if (!answered) btn.style.borderColor = VIZ_COLORS.glassBorder;
            });
            btn.addEventListener('click', () => {
                if (answered) return;
                answered = true;
                const isCorrect = i === q.correct;

                if (isCorrect) {
                    score++;
                    btn.style.background = VIZ_COLORS.success + '33';
                    btn.style.borderColor = VIZ_COLORS.success;
                    feedbackDiv.textContent = '✅ Correct!';
                    feedbackDiv.style.color = VIZ_COLORS.success;
                    launchConfetti(container);
                } else {
                    btn.style.background = VIZ_COLORS.danger + '33';
                    btn.style.borderColor = VIZ_COLORS.danger;
                    // highlight correct
                    optionsDiv.children[q.correct].style.background = VIZ_COLORS.success + '33';
                    optionsDiv.children[q.correct].style.borderColor = VIZ_COLORS.success;
                    feedbackDiv.innerHTML = `❌ ${q.explanation}`;
                    feedbackDiv.style.color = VIZ_COLORS.warning;
                }

                scoreDiv.textContent = `Score: ${score} / ${questions.length}  •  Question ${currentQ + 1}/${questions.length}`;

                if (currentQ < questions.length - 1) {
                    nextBtn.style.display = 'block';
                } else {
                    setTimeout(() => {
                        feedbackDiv.innerHTML += `<br><strong>Final Score: ${score}/${questions.length}</strong>`;
                    }, 600);
                }
            });
            optionsDiv.appendChild(btn);
        });
    }

    nextBtn.addEventListener('click', () => { currentQ++; renderQ(); });

    wrapper.append(scoreDiv, questionDiv, optionsDiv, feedbackDiv, nextBtn);
    container.appendChild(wrapper);
    renderQ();
}

function launchConfetti(parent) {
    const canvas = _el('canvas');
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:20;';
    parent.style.position = 'relative';
    parent.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    const confetti = [];
    const colors = [VIZ_COLORS.primary, VIZ_COLORS.accent, VIZ_COLORS.success, VIZ_COLORS.warning, VIZ_COLORS.pink, '#fff'];
    for (let i = 0; i < 60; i++) {
        confetti.push({
            x: canvas.width / 2 + _rand(-100, 100),
            y: canvas.height / 2,
            vx: _rand(-6, 6),
            vy: _rand(-12, -3),
            r: _rand(3, 7),
            color: colors[Math.floor(Math.random() * colors.length)],
            rot: _rand(0, Math.PI * 2),
            rotV: _rand(-0.15, 0.15),
            gravity: 0.15,
        });
    }

    let frames = 0;
    const animate = () => {
        frames++;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confetti.forEach(c => {
            c.vy += c.gravity;
            c.x += c.vx;
            c.y += c.vy;
            c.rot += c.rotV;
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.fillStyle = c.color;
            ctx.globalAlpha = Math.max(0, 1 - frames / 80);
            ctx.fillRect(-c.r / 2, -c.r / 2, c.r, c.r * 0.6);
            ctx.restore();
        });
        if (frames < 80) requestAnimationFrame(animate);
        else canvas.remove();
    };
    requestAnimationFrame(animate);
}

/* ═══════════════════════════════════════════════════════════════════════════
   18. createGenAICards
   ═══════════════════════════════════════════════════════════════════════════ */
function createGenAICards(container) {
    container.innerHTML = '';

    const cards = [
        { title: 'Text', icon: '📝', desc: 'ChatGPT, Claude, Gemini', color: VIZ_COLORS.primary, example: '"Write me a poem about AI..."' },
        { title: 'Images', icon: '🎨', desc: 'DALL·E, Midjourney, Stable Diffusion', color: VIZ_COLORS.accent, example: '"A robot painting the Mona Lisa"' },
        { title: 'Video', icon: '🎬', desc: 'Sora, Runway, Kling', color: VIZ_COLORS.secondary, example: '"A timelapse of a city growing"' },
        { title: 'Music', icon: '🎵', desc: 'Suno, Udio, MusicGen', color: VIZ_COLORS.pink, example: '"Jazz fusion in the style of Herbie Hancock"' },
        { title: 'Code', icon: '💻', desc: 'Copilot, Cursor, Codex', color: VIZ_COLORS.success, example: '"Build a REST API in Python"' },
    ];

    const wrapper = _el('div', { style: {
        display: 'flex', gap: '14px', padding: '20px', width: '100%', height: '100%',
        alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap',
    }});

    cards.forEach((card, i) => {
        const el = _el('div', { style: {
            width: '130px', minHeight: '180px', borderRadius: '16px', padding: '18px 14px',
            background: VIZ_COLORS.glassBg, border: `1px solid ${card.color}33`,
            backdropFilter: 'blur(8px)', textAlign: 'center',
            cursor: 'pointer', transition: 'all 0.4s ease',
            opacity: '0', transform: `translateY(30px)`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
        }});

        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, i * 120 + 100);

        const ic = _el('div', { style: { fontSize: '36px' }}, card.icon);
        const ttl = _el('div', { style: { color: card.color, fontWeight: '700', fontSize: '15px' }}, card.title);
        const desc = _el('div', { style: { color: VIZ_COLORS.textDim, fontSize: '11px' }}, card.desc);
        const example = _el('div', { style: {
            color: VIZ_COLORS.text, fontSize: '10px', fontStyle: 'italic',
            marginTop: '6px', opacity: '0', maxHeight: '0', overflow: 'hidden',
            transition: 'all 0.4s ease', lineHeight: '1.4',
        }}, card.example);

        el.addEventListener('mouseenter', () => {
            el.style.transform = 'translateY(-8px) scale(1.03)';
            el.style.boxShadow = `0 12px 40px ${card.color}33`;
            el.style.borderColor = card.color + '66';
            example.style.opacity = '1';
            example.style.maxHeight = '60px';
        });
        el.addEventListener('mouseleave', () => {
            el.style.transform = 'translateY(0) scale(1)';
            el.style.boxShadow = 'none';
            el.style.borderColor = card.color + '33';
            example.style.opacity = '0';
            example.style.maxHeight = '0';
        });

        el.append(ic, ttl, desc, example);
        wrapper.appendChild(el);
    });

    container.appendChild(wrapper);
}

/* ═══════════════════════════════════════════════════════════════════════════
   19. createSingleVsMultiAgent
   ═══════════════════════════════════════════════════════════════════════════ */
function createSingleVsMultiAgent(container) {
    container.innerHTML = '';

    const wrapper = _el('div', { style: {
        display: 'flex', gap: '24px', padding: '20px', width: '100%', height: '100%',
        alignItems: 'stretch', justifyContent: 'center',
    }});

    // --- Single Agent Side ---
    const singleSide = _el('div', { style: {
        flex: '1', maxWidth: '300px', background: VIZ_COLORS.glassBg,
        border: `1px solid ${VIZ_COLORS.glassBorder}`, borderRadius: '18px',
        padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center',
        backdropFilter: 'blur(8px)', gap: '12px',
    }});
    const sTitle = _el('div', { style: { color: VIZ_COLORS.warning, fontWeight: '700', fontSize: '16px' }}, 'Single Agent');
    singleSide.appendChild(sTitle);

    const sSvg = _svgEl('svg', { width: '100%', height: '200', viewBox: '0 0 260 200' });
    _glowFilter(sSvg, 'sa-glow', VIZ_COLORS.warning, 5);

    // central overloaded node
    sSvg.appendChild(_svgEl('circle', {
        cx: 130, cy: 100, r: 40, fill: VIZ_COLORS.warning, 'fill-opacity': '0.2',
        stroke: VIZ_COLORS.warning, 'stroke-width': '2', filter: 'url(#sa-glow)',
    }));
    const sIcon = _svgEl('text', { x: 130, y: 95, 'font-size': '28', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    sIcon.textContent = '🤖';
    sSvg.appendChild(sIcon);
    const sLbl = _svgEl('text', { x: 130, y: 125, fill: VIZ_COLORS.textDim, 'font-size': '9', 'text-anchor': 'middle', 'font-family': 'inherit' });
    sLbl.textContent = 'Does EVERYTHING';
    sSvg.appendChild(sLbl);

    // surrounding task labels
    const sTasks = ['Research', 'Code', 'Test', 'Review', 'Deploy', 'Monitor'];
    sTasks.forEach((task, i) => {
        const angle = (i / sTasks.length) * Math.PI * 2 - Math.PI / 2;
        const x = 130 + Math.cos(angle) * 80;
        const y = 100 + Math.sin(angle) * 75;
        sSvg.appendChild(_svgEl('line', {
            x1: 130, y1: 100, x2: x, y2: y,
            stroke: VIZ_COLORS.warning, 'stroke-width': '1', 'stroke-opacity': '0.25',
        }));
        const t = _svgEl('text', { x, y, fill: VIZ_COLORS.textDim, 'font-size': '10', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'inherit' });
        t.textContent = task;
        sSvg.appendChild(t);
    });
    singleSide.appendChild(sSvg);

    const sCon = _el('div', { style: { color: VIZ_COLORS.danger, fontSize: '11px', textAlign: 'center' }}, '⚠️ Bottleneck · Single point of failure');
    singleSide.appendChild(sCon);

    // --- Multi Agent Side ---
    const multiSide = _el('div', { style: {
        flex: '1', maxWidth: '300px', background: VIZ_COLORS.glassBg,
        border: `1px solid ${VIZ_COLORS.glassBorder}`, borderRadius: '18px',
        padding: '20px', display: 'flex', flexDirection: 'column', alignItems: 'center',
        backdropFilter: 'blur(8px)', gap: '12px',
    }});
    const mTitle = _el('div', { style: { color: VIZ_COLORS.success, fontWeight: '700', fontSize: '16px' }}, 'Multi-Agent');
    multiSide.appendChild(mTitle);

    const mSvg = _svgEl('svg', { width: '100%', height: '200', viewBox: '0 0 260 200' });
    _glowFilter(mSvg, 'ma2-glow', VIZ_COLORS.success, 5);

    const mAgents = [
        { label: '📋', x: 130, y: 40 },
        { label: '🔍', x: 50, y: 90 },
        { label: '💻', x: 210, y: 90 },
        { label: '🧪', x: 70, y: 160 },
        { label: '📝', x: 190, y: 160 },
    ];
    const mConns = [[0,1],[0,2],[1,3],[2,4],[1,2],[3,4]];
    mConns.forEach(([a, b]) => {
        mSvg.appendChild(_svgEl('line', {
            x1: mAgents[a].x, y1: mAgents[a].y,
            x2: mAgents[b].x, y2: mAgents[b].y,
            stroke: VIZ_COLORS.success, 'stroke-width': '1', 'stroke-opacity': '0.3',
        }));
    });
    mAgents.forEach(agent => {
        mSvg.appendChild(_svgEl('circle', {
            cx: agent.x, cy: agent.y, r: 22, fill: VIZ_COLORS.success, 'fill-opacity': '0.15',
            stroke: VIZ_COLORS.success, 'stroke-width': '1.5', 'stroke-opacity': '0.5',
            filter: 'url(#ma2-glow)',
        }));
        const t = _svgEl('text', { x: agent.x, y: agent.y + 2, 'font-size': '18', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        t.textContent = agent.label;
        mSvg.appendChild(t);
    });
    multiSide.appendChild(mSvg);

    const mCon = _el('div', { style: { color: VIZ_COLORS.success, fontSize: '11px', textAlign: 'center' }}, '✅ Parallel · Specialized · Resilient');
    multiSide.appendChild(mCon);

    // VS divider
    const vs = _el('div', { style: {
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: VIZ_COLORS.textDim, fontSize: '24px', fontWeight: '800', padding: '0 4px',
    }}, 'VS');

    wrapper.append(singleSide, vs, multiSide);
    container.appendChild(wrapper);
}

/* ═══════════════════════════════════════════════════════════════════════════
   20. createEarthVisualization
   ═══════════════════════════════════════════════════════════════════════════ */
function createEarthVisualization(container) {
    container.innerHTML = '';
    const W = container.clientWidth || 600;
    const H = container.clientHeight || 500;

    const canvas = _el('canvas', { width: W * 2, height: H * 2 });
    canvas.style.cssText = 'width:100%;height:100%;display:block;';
    container.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2); // retina

    const cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) * 0.35;

    // Generate wireframe sphere points
    const meridians = 18;
    const parallels = 12;

    // Neural network connection points
    const nnPoints = [];
    for (let i = 0; i < 30; i++) {
        const lat = _rand(-Math.PI / 2, Math.PI / 2);
        const lon = _rand(0, Math.PI * 2);
        nnPoints.push({ lat, lon, connections: [] });
    }
    // connect nearby points
    nnPoints.forEach((p, i) => {
        nnPoints.forEach((q, j) => {
            if (i >= j) return;
            const dist = Math.acos(
                Math.sin(p.lat) * Math.sin(q.lat) +
                Math.cos(p.lat) * Math.cos(q.lat) * Math.cos(p.lon - q.lon)
            );
            if (dist < 1.0) { p.connections.push(j); }
        });
    });

    // converging particles
    const particles = [];
    for (let i = 0; i < 40; i++) {
        particles.push({
            lat: _rand(-Math.PI / 2, Math.PI / 2),
            lon: _rand(0, Math.PI * 2),
            speed: _rand(0.003, 0.012),
            size: _rand(1.5, 3),
            alpha: _rand(0.3, 0.8),
        });
    }

    let rotation = 0;

    function project(lat, lon) {
        const x = Math.cos(lat) * Math.sin(lon + rotation);
        const y = Math.sin(lat);
        const z = Math.cos(lat) * Math.cos(lon + rotation);
        return {
            x: cx + x * R,
            y: cy - y * R,
            z,
            visible: z > -0.1,
        };
    }

    _animFrames(container, () => {
        rotation += 0.005;
        ctx.clearRect(0, 0, W, H);

        // Background glow
        const grd = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.5);
        grd.addColorStop(0, 'rgba(99,102,241,0.08)');
        grd.addColorStop(0.5, 'rgba(6,182,212,0.03)');
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, W, H);

        // Draw wireframe sphere
        ctx.strokeStyle = 'rgba(99,102,241,0.12)';
        ctx.lineWidth = 0.7;

        // Meridians
        for (let m = 0; m < meridians; m++) {
            const lon = (m / meridians) * Math.PI * 2;
            ctx.beginPath();
            let started = false;
            for (let p = 0; p <= 60; p++) {
                const lat = (p / 60) * Math.PI - Math.PI / 2;
                const proj = project(lat, lon);
                if (proj.visible) {
                    if (!started) { ctx.moveTo(proj.x, proj.y); started = true; }
                    else ctx.lineTo(proj.x, proj.y);
                } else { started = false; }
            }
            ctx.stroke();
        }

        // Parallels
        for (let p = 1; p < parallels; p++) {
            const lat = (p / parallels) * Math.PI - Math.PI / 2;
            ctx.beginPath();
            let started = false;
            for (let m = 0; m <= 72; m++) {
                const lon = (m / 72) * Math.PI * 2;
                const proj = project(lat, lon);
                if (proj.visible) {
                    if (!started) { ctx.moveTo(proj.x, proj.y); started = true; }
                    else ctx.lineTo(proj.x, proj.y);
                } else { started = false; }
            }
            ctx.stroke();
        }

        // NN connections
        nnPoints.forEach((p, i) => {
            const pp = project(p.lat, p.lon);
            if (!pp.visible) return;

            p.connections.forEach(j => {
                const q = nnPoints[j];
                const qp = project(q.lat, q.lon);
                if (!qp.visible) return;

                ctx.beginPath();
                ctx.moveTo(pp.x, pp.y);
                ctx.lineTo(qp.x, qp.y);
                ctx.strokeStyle = `rgba(6,182,212,${0.15 * (pp.z + 1) / 2})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            });

            // node
            ctx.beginPath();
            ctx.arc(pp.x, pp.y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(6,182,212,${0.6 * (pp.z + 1) / 2})`;
            ctx.shadowColor = VIZ_COLORS.accent;
            ctx.shadowBlur = 8;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Particles
        particles.forEach(p => {
            p.lon += p.speed;
            const pp = project(p.lat, p.lon);
            if (!pp.visible) return;

            ctx.beginPath();
            ctx.arc(pp.x, pp.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(139,92,246,${p.alpha * (pp.z + 1) / 2})`;
            ctx.shadowColor = VIZ_COLORS.secondary;
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        // Outer ring glow
        ctx.beginPath();
        ctx.arc(cx, cy, R + 3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(99,102,241,0.15)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
}

/* ═══════════════════════════════════════════════════════════════════════════
   EXPORTS — attach to window for global access
   ═══════════════════════════════════════════════════════════════════════════ */
window.createNeuralNetwork       = createNeuralNetwork;
window.createAttentionViz        = createAttentionViz;
window.createTransformerDiagram  = createTransformerDiagram;
window.createTimelineHorizontal  = createTimelineHorizontal;
window.createAILandscape         = createAILandscape;
window.createTraditionalAIFlow   = createTraditionalAIFlow;
window.createMLVisualization     = createMLVisualization;
window.createLLMPipeline         = createLLMPipeline;
window.createAgenticFlow         = createAgenticFlow;
window.createReActLoop           = createReActLoop;
window.createReflectionViz       = createReflectionViz;
window.createChainOfThought      = createChainOfThought;
window.createAgentOrbit          = createAgentOrbit;
window.createMultiAgentViz       = createMultiAgentViz;
window.createTechStackLayers     = createTechStackLayers;
window.createContextSwitch       = createContextSwitch;
window.createQuiz                = createQuiz;
window.createGenAICards          = createGenAICards;
window.createSingleVsMultiAgent  = createSingleVsMultiAgent;
window.createEarthVisualization  = createEarthVisualization;
