// 互动人物关系星图引擎（SVG 力导向微调 + 拖拽平移缩放 + 一跳关系圈聚焦）

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}, parent = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined) {
      node.setAttribute(k, String(v));
    }
  }
  if (parent) parent.appendChild(node);
  return node;
}

export class RelationshipGraph {
  constructor({
    svgEl,
    stageEl,
    tooltipEl,
    hintEl,
    characters,
    relationships,
    factions,
    relationTypes,
    onSelectCharacter
  }) {
    this.svg = svgEl;
    this.stage = stageEl;
    this.tooltip = tooltipEl;
    this.hintEl = hintEl;
    this.factions = factions;
    this.relationTypes = relationTypes;
    this.onSelectCharacter = onSelectCharacter;

    this.worldW = 1240;
    this.worldH = 720;

    // 复制节点并计算稳定不重叠的初始坐标
    this.nodes = characters.map((c) => ({
      ...c,
      anchorX: c.clusterPos?.x ?? 620,
      anchorY: c.clusterPos?.y ?? 360,
      x: c.clusterPos?.x ?? 620,
      y: c.clusterPos?.y ?? 360
    }));
    this.nodeMap = new Map(this.nodes.map((n) => [n.id, n]));

    this.edges = relationships
      .filter((r) => this.nodeMap.has(r.source) && this.nodeMap.has(r.target))
      .map((r, idx) => ({ ...r, id: `edge-${idx}` }));

    // 计算节点度数用于圆点半径分级
    this.degreeMap = new Map();
    for (const n of this.nodes) this.degreeMap.set(n.id, 0);
    for (const e of this.edges) {
      this.degreeMap.set(e.source, (this.degreeMap.get(e.source) || 0) + 1);
      this.degreeMap.set(e.target, (this.degreeMap.get(e.target) || 0) + 1);
    }

    this.runRelaxationLayout(90);

    // 交互与筛选状态
    this.activeFactions = new Set(Object.keys(factions));
    this.activeRelations = new Set(Object.keys(relationTypes));
    this.focusedId = null;
    this.hoveredId = null;
    this.egoOnly = false;

    // 视口变换状态
    this.tx = 0;
    this.ty = 0;
    this.scale = 1;
    this.isPanning = false;
    this.dragNode = null;
    this.pointerMoved = false;
    this.startClientX = 0;
    this.startClientY = 0;
    this.startTx = 0;
    this.startTy = 0;

    this.edgeEls = new Map();
    this.edgeLabelEls = new Map();
    this.nodeEls = new Map();

    this.buildSvgLayers();
    this.bindEvents();
    this.fitView();
    this.updateVisuals();
  }

  runRelaxationLayout(iterations) {
    const minDist = 76;
    const nodes = this.nodes;
    const edges = this.edges;

    for (let step = 0; step < iterations; step++) {
      // 1. 节点碰撞推斥
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let dist = Math.hypot(dx, dy);
          if (dist < 0.01) {
            dx = 1;
            dy = 0.5;
            dist = Math.hypot(dx, dy);
          }
          if (dist < minDist) {
            const push = (minDist - dist) * 0.42;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }

      // 2. 弱弹簧聚拢
      for (const e of edges) {
        const a = this.nodeMap.get(e.source);
        const b = this.nodeMap.get(e.target);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const target = 135;
        if (dist > target) {
          const pull = (dist - target) * 0.008;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x += nx * pull;
          a.y += ny * pull;
          b.x -= nx * pull;
          b.y -= ny * pull;
        }
      }

      // 3. 锚点回归，保持清晰阵营分区
      for (const n of nodes) {
        n.x += (n.anchorX - n.x) * 0.08;
        n.y += (n.anchorY - n.y) * 0.08;
        n.x = Math.max(58, Math.min(this.worldW - 58, n.x));
        n.y = Math.max(52, Math.min(this.worldH - 52, n.y));
      }
    }
  }

  getNodeRadius(id) {
    const deg = this.degreeMap.get(id) || 0;
    if (id === 'harry' || id === 'voldemort' || id === 'dumbledore') return 18;
    if (deg >= 8) return 14;
    if (deg >= 5) return 11.5;
    return 9.5;
  }

  getShortName(name) {
    const shortMap = {
      '小天狼星布莱克': '小天狼星',
      '伏地魔（汤姆·马沃罗·里德尔）': '伏地魔',
      '西弗勒斯·斯内普': '斯内普',
      '阿不思·邓布利多': '邓布利多',
      '米勒娃·麦格': '麦格',
      '贝拉特里克斯·莱斯特兰奇': '贝拉',
      '小巴蒂·克劳奇': '小巴蒂',
      '小矮星彼得（虫尾巴）': '虫尾巴',
      '雷古勒斯·阿克图勒斯·布莱克': '雷古勒斯',
      '盖勒特·格林德沃': '格林德沃',
      '阿拉斯托·“疯眼汉”·穆迪': '穆迪',
      '西比尔·特里劳妮': '特里劳妮',
      '霍拉斯·斯拉格霍恩': '斯拉格霍恩',
      '菲利乌斯·弗立维': '弗立维',
      '尼法朵拉·唐克斯': '唐克斯',
      '戈德里克·格兰芬多': '格兰芬多',
      '萨拉查·斯莱特林': '斯莱特林',
      '罗伊纳·拉文克劳': '拉文克劳',
      '赫尔加·赫奇帕奇': '赫奇帕奇',
      '莉莉·波特（伊万斯）': '莉莉',
      '纳西莎·马尔福': '纳西莎',
      '卢修斯·马尔福': '卢修斯',
      '德拉科·马尔福': '德拉科',
      '康奈利·福吉': '福吉',
      '多洛雷斯·乌姆里奇': '乌姆里奇'
    };
    if (shortMap[name]) return shortMap[name];
    return name.split('（')[0].split('·')[0];
  }

  getFactionColor(factionId) {
    const f = this.factions[factionId];
    if (!f) return '#9A7024';
    const isDark = document.documentElement.dataset.theme === 'candlelight';
    return isDark ? f.darkColor : f.color;
  }

  buildSvgLayers() {
    this.svg.innerHTML = '';
    this.svg.setAttribute('viewBox', `0 0 ${this.worldW} ${this.worldH}`);
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    this.viewport = el('g', { id: 'graph-viewport' }, this.svg);
    this.edgesLayer = el('g', { id: 'graph-edges-layer' }, this.viewport);
    this.edgeLabelsLayer = el('g', { id: 'graph-edge-labels-layer' }, this.viewport);
    this.nodesLayer = el('g', { id: 'graph-nodes-layer' }, this.viewport);

    // 渲染边
    for (const e of this.edges) {
      const a = this.nodeMap.get(e.source);
      const b = this.nodeMap.get(e.target);
      const rel = this.relationTypes[e.type];
      const line = el(
        'path',
        {
          class: 'graph-edge',
          d: this.getEdgePath(a, b),
          stroke: rel?.color || '#7A6B58',
          'stroke-width': 1.4,
          'stroke-dasharray': rel?.dash || '',
          'data-edge-id': e.id
        },
        this.edgesLayer
      );
      this.edgeEls.set(e.id, line);

      const mid = this.getEdgeMidpoint(a, b);
      const label = el(
        'text',
        {
          class: 'graph-edge-label',
          x: mid.x,
          y: mid.y,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          visibility: 'hidden'
        },
        this.edgeLabelsLayer
      );
      label.textContent = e.label;
      this.edgeLabelEls.set(e.id, label);
    }

    // 渲染节点
    for (const n of this.nodes) {
      const g = el(
        'g',
        {
          class: 'graph-node',
          transform: `translate(${n.x}, ${n.y})`,
          'data-char-id': n.id,
          role: 'button',
          tabindex: '0',
          'aria-label': `${n.name}（${this.factions[n.faction]?.name || ''}）`
        },
        this.nodesLayer
      );

      const r = this.getNodeRadius(n.id);
      const circle = el(
        'circle',
        {
          class: 'graph-node-circle',
          r,
          fill: this.getFactionColor(n.faction)
        },
        g
      );

      const text = el(
        'text',
        {
          class: 'graph-node-label',
          y: r + 13,
          'text-anchor': 'middle'
        },
        g
      );
      text.textContent = this.getShortName(n.name);

      g.addEventListener('pointerenter', (ev) => {
        if (this.dragNode || this.isPanning) return;
        this.hoveredId = n.id;
        this.showTooltip(n, ev);
        this.updateVisuals();
      });

      g.addEventListener('pointermove', (ev) => {
        if (!this.tooltip.hidden && this.hoveredId === n.id) {
          this.positionTooltip(ev);
        }
      });

      g.addEventListener('pointerleave', () => {
        if (this.hoveredId === n.id) {
          this.hoveredId = null;
          this.hideTooltip();
          this.updateVisuals();
        }
      });

      g.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        ev.stopPropagation();
        this.dragNode = n;
        this.pointerMoved = false;
        this.startClientX = ev.clientX;
        this.startClientY = ev.clientY;
        this.dragNodeStartX = n.x;
        this.dragNodeStartY = n.y;
        this.svg.setPointerCapture?.(ev.pointerId);
        this.hideTooltip();
      });

      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.focusCharacter(n.id, true);
        }
      });

      this.nodeEls.set(n.id, { g, circle, text });
    }
  }

  getEdgePath(a, b) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    // 轻微弧度让密集交叉边更可读
    const curve = Math.min(26, dist * 0.08);
    const nx = -dy / dist;
    const ny = dx / dist;
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${(mx + nx * curve).toFixed(1)} ${(my + ny * curve).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }

  getEdgeMidpoint(a, b) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const curve = Math.min(14, dist * 0.04);
    const nx = -dy / dist;
    const ny = dx / dist;
    return { x: mx + nx * curve, y: my + ny * curve };
  }

  getSvgScaleRatio() {
    const rect = this.svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return 1;
    const sx = this.worldW / rect.width;
    const sy = this.worldH / rect.height;
    return Math.max(sx, sy);
  }

  bindEvents() {
    this.svg.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      this.isPanning = true;
      this.pointerMoved = false;
      this.startClientX = ev.clientX;
      this.startClientY = ev.clientY;
      this.startTx = this.tx;
      this.startTy = this.ty;
      this.svg.classList.add('dragging');
      this.svg.setPointerCapture?.(ev.pointerId);
    });

    window.addEventListener('pointermove', (ev) => {
      if (this.dragNode) {
        const dxScreen = ev.clientX - this.startClientX;
        const dyScreen = ev.clientY - this.startClientY;
        if (Math.hypot(dxScreen, dyScreen) > 4) this.pointerMoved = true;
        const ratio = this.getSvgScaleRatio() / this.scale;
        this.dragNode.x = this.dragNodeStartX + dxScreen * ratio;
        this.dragNode.y = this.dragNodeStartY + dyScreen * ratio;
        this.syncNodePosition(this.dragNode);
        return;
      }

      if (this.isPanning) {
        const dxScreen = ev.clientX - this.startClientX;
        const dyScreen = ev.clientY - this.startClientY;
        if (Math.hypot(dxScreen, dyScreen) > 4) this.pointerMoved = true;
        const ratio = this.getSvgScaleRatio();
        this.tx = this.startTx + dxScreen * ratio;
        this.ty = this.startTy + dyScreen * ratio;
        this.applyTransform();
      }
    });

    window.addEventListener('pointerup', () => {
      if (this.dragNode) {
        const clicked = !this.pointerMoved;
        const nodeId = this.dragNode.id;
        this.dragNode = null;
        if (clicked) {
          this.focusCharacter(nodeId, true);
        }
        return;
      }

      if (this.isPanning) {
        this.isPanning = false;
        this.svg.classList.remove('dragging');
      }
    });

    this.svg.addEventListener(
      'wheel',
      (ev) => {
        ev.preventDefault();
        const factor = ev.deltaY < 0 ? 1.14 : 0.88;
        this.zoomBy(factor);
      },
      { passive: false }
    );
  }

  syncNodePosition(node) {
    const ref = this.nodeEls.get(node.id);
    if (ref) {
      ref.g.setAttribute('transform', `translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})`);
    }
    for (const e of this.edges) {
      if (e.source === node.id || e.target === node.id) {
        const a = this.nodeMap.get(e.source);
        const b = this.nodeMap.get(e.target);
        const line = this.edgeEls.get(e.id);
        if (line) line.setAttribute('d', this.getEdgePath(a, b));
        const label = this.edgeLabelEls.get(e.id);
        if (label) {
          const mid = this.getEdgeMidpoint(a, b);
          label.setAttribute('x', mid.x.toFixed(1));
          label.setAttribute('y', mid.y.toFixed(1));
        }
      }
    }
  }

  applyTransform() {
    this.viewport.setAttribute(
      'transform',
      `translate(${this.tx.toFixed(1)}, ${this.ty.toFixed(1)}) scale(${this.scale.toFixed(3)})`
    );
  }

  zoomBy(factor) {
    const next = Math.max(0.5, Math.min(2.6, this.scale * factor));
    const cx = this.worldW / 2;
    const cy = this.worldH / 2;
    this.tx = cx - (cx - this.tx) * (next / this.scale);
    this.ty = cy - (cy - this.ty) * (next / this.scale);
    this.scale = next;
    this.applyTransform();
  }

  fitView() {
    this.scale = 0.96;
    this.tx = this.worldW * 0.02;
    this.ty = this.worldH * 0.02;
    this.applyTransform();
  }

  refreshThemeColors() {
    for (const n of this.nodes) {
      const ref = this.nodeEls.get(n.id);
      if (ref) {
        ref.circle.setAttribute('fill', this.getFactionColor(n.faction));
      }
    }
  }

  setFilters({ activeFactions, activeRelations }) {
    if (activeFactions) this.activeFactions = activeFactions;
    if (activeRelations) this.activeRelations = activeRelations;
    this.updateVisuals();
  }

  setEgoOnly(enabled) {
    this.egoOnly = enabled;
    this.updateVisuals();
  }

  focusCharacter(charId, openDrawer = false) {
    this.focusedId = charId || null;
    if (charId && this.nodeMap.has(charId)) {
      const n = this.nodeMap.get(charId);
      const targetScale = Math.max(this.scale, 1.08);
      this.scale = targetScale;
      this.tx = this.worldW / 2 - n.x * targetScale;
      this.ty = this.worldH / 2 - n.y * targetScale;
      this.applyTransform();
      if (openDrawer && this.onSelectCharacter) {
        this.onSelectCharacter(charId);
      }
    }
    this.updateVisuals();
  }

  clearFocus() {
    this.focusedId = null;
    this.hoveredId = null;
    this.fitView();
    this.updateVisuals();
  }

  updateVisuals() {
    const activeId = this.hoveredId || this.focusedId;
    const neighborIds = new Set();
    if (activeId) neighborIds.add(activeId);

    // 收集与当前关注人物相连的可见边
    const highlightedEdgeIds = new Set();
    for (const e of this.edges) {
      const a = this.nodeMap.get(e.source);
      const b = this.nodeMap.get(e.target);
      const visibleBase =
        this.activeFactions.has(a.faction) &&
        this.activeFactions.has(b.faction) &&
        this.activeRelations.has(e.type);

      if (visibleBase && activeId && (e.source === activeId || e.target === activeId)) {
        highlightedEdgeIds.add(e.id);
        neighborIds.add(e.source);
        neighborIds.add(e.target);
      }
    }

    // 更新边与关系文字
    for (const e of this.edges) {
      const a = this.nodeMap.get(e.source);
      const b = this.nodeMap.get(e.target);
      const line = this.edgeEls.get(e.id);
      const label = this.edgeLabelEls.get(e.id);
      if (!line || !label) continue;

      const visibleBase =
        this.activeFactions.has(a.faction) &&
        this.activeFactions.has(b.faction) &&
        this.activeRelations.has(e.type);

      if (!visibleBase) {
        line.style.display = 'none';
        label.setAttribute('visibility', 'hidden');
        continue;
      }

      if (activeId) {
        const isHit = highlightedEdgeIds.has(e.id);
        if (this.egoOnly && !isHit) {
          line.style.display = 'none';
          label.setAttribute('visibility', 'hidden');
          continue;
        }
        line.style.display = '';
        line.style.opacity = isHit ? '0.95' : '0.07';
        line.setAttribute('stroke-width', isHit ? '2.6' : '1.1');
        label.setAttribute('visibility', isHit ? 'visible' : 'hidden');
      } else {
        line.style.display = '';
        line.style.opacity = '0.38';
        line.setAttribute('stroke-width', '1.35');
        label.setAttribute('visibility', 'hidden');
      }
    }

    // 更新节点
    let visibleNodeCount = 0;
    for (const n of this.nodes) {
      const ref = this.nodeEls.get(n.id);
      if (!ref) continue;

      const factionOn = this.activeFactions.has(n.faction);
      if (!factionOn) {
        ref.g.style.display = 'none';
        continue;
      }

      if (activeId && this.egoOnly && !neighborIds.has(n.id)) {
        ref.g.style.display = 'none';
        continue;
      }

      visibleNodeCount += 1;
      ref.g.style.display = '';
      ref.g.classList.toggle('selected', n.id === this.focusedId);

      if (activeId) {
        const isKeep = neighborIds.has(n.id);
        ref.g.style.opacity = isKeep ? '1' : '0.16';
      } else {
        ref.g.style.opacity = '1';
      }
    }

    // 更新提示文字
    if (this.hintEl) {
      if (this.focusedId && this.nodeMap.has(this.focusedId)) {
        const c = this.nodeMap.get(this.focusedId);
        const relCount = highlightedEdgeIds.size;
        this.hintEl.textContent = `当前聚焦：${c.name}（展示 ${relCount} 条可见关系）${this.egoOnly ? ' · 仅关系圈模式' : ''}`;
      } else {
        this.hintEl.textContent = `当前显示 ${visibleNodeCount} 位人物。点击任意节点聚焦关系圈并打开完整档案。`;
      }
    }
  }

  showTooltip(charNode, ev) {
    const fName = this.factions[charNode.faction]?.name || '';
    const deg = this.degreeMap.get(charNode.id) || 0;
    this.tooltip.innerHTML = `
      <div class="graph-tooltip-title">${this.escape(charNode.name)}</div>
      <div style="font-size:0.74rem;opacity:0.8;margin-bottom:4px;">${this.escape(charNode.house)} · ${this.escape(fName)}</div>
      <div>${this.escape(charNode.summary)}</div>
      <div style="margin-top:5px;font-size:0.72rem;color:var(--accent-gold);">关联羁绊：${deg} 条（点击查看详情）</div>
    `;
    this.tooltip.hidden = false;
    this.positionTooltip(ev);
  }

  positionTooltip(ev) {
    const rect = this.stage.getBoundingClientRect();
    let x = ev.clientX - rect.left + 16;
    let y = ev.clientY - rect.top + 16;
    if (x + 270 > rect.width) x = ev.clientX - rect.left - 270;
    if (y + 150 > rect.height) y = ev.clientY - rect.top - 140;
    this.tooltip.style.left = `${Math.max(10, x)}px`;
    this.tooltip.style.top = `${Math.max(10, y)}px`;
  }

  hideTooltip() {
    this.tooltip.hidden = true;
  }

  escape(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
