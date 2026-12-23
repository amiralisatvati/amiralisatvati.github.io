import { useState } from 'react';
import { SKILL_NODES, UI_COPY } from '../data/content';
import { Locale } from '../types';
import { Reveal } from './Reveal';

interface ToolboxSectionProps {
  locale: Locale;
}

export function ToolboxSection({ locale }: ToolboxSectionProps) {
  const [activeId, setActiveId] = useState<string>('stats');
  const activeNode = SKILL_NODES.find((n) => n.id === activeId) ?? SKILL_NODES[2];

  // Build unique undirected edges
  const edges: Array<{ from: (typeof SKILL_NODES)[0]; to: (typeof SKILL_NODES)[0] }> = [];
  const seen = new Set<string>();
  for (const node of SKILL_NODES) {
    for (const targetId of node.connections) {
      const key = [node.id, targetId].sort().join('::');
      if (seen.has(key)) continue;
      const target = SKILL_NODES.find((n) => n.id === targetId);
      if (target) {
        seen.add(key);
        edges.push({ from: node, to: target });
      }
    }
  }

  return (
    <section
      id="toolbox"
      className="relative border-t border-[#111318]/10 bg-[#EAE5D9] py-24 text-[#111318] md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="mb-4 text-xs font-medium tracking-[0.04em] text-[#0F766E]">
                {UI_COPY.toolbox.kicker[locale]}
              </p>
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#111318]">
                {UI_COPY.toolbox.heading[locale]}
              </h2>
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-[#111318]/70">
              {UI_COPY.toolbox.sub[locale]}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Interactive connected constellation ecosystem */}
          <div className="relative overflow-hidden rounded-sm border border-[#111318]/12 bg-[#F3F0E8] lg:col-span-7">
            <div className="texture-grid-light relative aspect-[4/3] w-full min-h-[340px]">
              {/* Connection lines SVG */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {edges.map(({ from, to }) => {
                  const isConnected =
                    from.id === activeId || to.id === activeId;
                  return (
                    <line
                      key={`${from.id}-${to.id}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={isConnected ? activeNode.color : '#111318'}
                      strokeOpacity={isConnected ? 0.65 : 0.14}
                      strokeWidth={isConnected ? 0.5 : 0.25}
                      strokeDasharray={isConnected ? undefined : '1.2 1.2'}
                      style={{
                        transition: 'stroke-opacity 220ms ease, stroke 220ms ease',
                      }}
                    />
                  );
                })}
              </svg>

              {/* Clickable nodes */}
              {SKILL_NODES.map((node) => {
                const isSelected = node.id === activeId;
                const isNeighbor = activeNode.connections.includes(node.id);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveId(node.id)}
                    onMouseEnter={() => setActiveId(node.id)}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    className={`group absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center gap-1.5 transition-transform duration-200 focus-visible:outline-offset-4 ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full border font-mono text-xs font-medium transition-colors md:h-14 md:w-14 md:text-sm ${
                        isSelected
                          ? 'border-transparent bg-[#111318] text-[#F3F0E8]'
                          : isNeighbor
                          ? 'border-[#111318]/40 bg-[#F3F0E8] text-[#111318]'
                          : 'border-[#111318]/18 bg-[#F3F0E8]/90 text-[#111318]/75'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: node.color }
                          : undefined
                      }
                    >
                      {node.symbol}
                    </span>
                    <span
                      className={`whitespace-nowrap rounded-sm bg-[#F3F0E8]/90 px-1.5 py-0.5 text-[11px] font-medium transition-colors md:text-xs ${
                        isSelected ? 'text-[#111318]' : 'text-[#111318]/65'
                      }`}
                    >
                      {node.label[locale]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right detail editorial column */}
          <div className="flex flex-col justify-between border-y border-[#111318]/14 py-8 lg:col-span-5 lg:py-10">
            <div>
              <div className="flex items-center gap-3 text-xs font-medium text-[#111318]/55">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: activeNode.color }}
                  aria-hidden="true"
                />
                <span>{activeNode.kind[locale]}</span>
              </div>

              <h3 className="font-display mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#111318] md:text-4xl">
                {activeNode.label[locale]}
              </h3>

              <p className="mt-5 text-[15px] leading-[1.75] text-[#111318]/78">
                {activeNode.description[locale]}
              </p>

              <div className="mt-8">
                <p className="mb-3 text-xs font-medium text-[#111318]/50">
                  {UI_COPY.toolbox.connectedLabel[locale]}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {activeNode.connections.map((cid) => {
                    const target = SKILL_NODES.find((n) => n.id === cid);
                    if (!target) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => setActiveId(cid)}
                        className="cursor-pointer border-b border-[#111318]/25 pb-0.5 text-sm font-medium text-[#111318]/80 transition-colors hover:border-[#0F766E] hover:text-[#0F766E]"
                      >
                        {target.label[locale]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quiet selector index */}
            <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#111318]/10 pt-5 text-xs">
              {SKILL_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  className={`cursor-pointer whitespace-nowrap transition-colors ${
                    node.id === activeId
                      ? 'font-semibold text-[#111318] underline underline-offset-4'
                      : 'text-[#111318]/55 hover:text-[#111318]'
                  }`}
                >
                  {node.label[locale]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
