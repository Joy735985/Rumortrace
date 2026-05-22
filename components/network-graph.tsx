'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { 
  NetworkNode, 
  NetworkEdge, 
  D3NetworkNode, 
  D3NetworkEdge, 
  NODE_COLORS, 
  STATUS_LABELS,
  NodeStatus 
} from '@/types/network';
import { Card } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';

interface NetworkGraphProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  onNodeClick?: (node: NetworkNode) => void;
  width?: number;
  height?: number;
}

export function NetworkGraph({ 
  nodes, 
  edges, 
  onNodeClick,
  width = 800,
  height = 600 
}: NetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ 
    visible: boolean; 
    x: number; 
    y: number; 
    node: NetworkNode | null 
  }>({ visible: false, x: 0, y: 0, node: null });
  const [dimensions, setDimensions] = useState({ width, height });

  // Responsive sizing
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: rect.width,
          height: Math.max(rect.height, 500)
        });
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // D3 Force Simulation
  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width: w, height: h } = dimensions;

    // Create a map for quick node lookup
    const nodeMap = new Map<number, D3NetworkNode>();
    const d3Nodes: D3NetworkNode[] = nodes.map(n => {
      const node = { ...n, x: w / 2, y: h / 2 };
      nodeMap.set(n.id, node);
      return node;
    });

    // Create edges with actual node references
    const d3Edges: D3NetworkEdge[] = edges
      .filter(e => nodeMap.has(e.source) && nodeMap.has(e.target))
      .map(e => ({
        source: nodeMap.get(e.source)!,
        target: nodeMap.get(e.target)!
      }));

    // Create container group for zoom
    const g = svg.append('g');

    // Create zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Create force simulation
    const simulation = d3.forceSimulation<D3NetworkNode>(d3Nodes)
      .force('link', d3.forceLink<D3NetworkNode, D3NetworkEdge>(d3Edges)
        .id(d => d.id)
        .distance(100)
        .strength(0.5))
      .force('charge', d3.forceManyBody().strength(-50))
      .force('center', d3.forceCenter(w / 2, h / 2))
      .alphaDecay(0.1)
      .velocityDecay(0.7)
      .force('collision', d3.forceCollide().radius(35));

    // Create edges (links)
    const link = g.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(d3Edges)
      .enter()
      .append('line')
      .attr('stroke', '#94A3B8')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', 1.5);

    // Create node groups
    const nodeGroup = g.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(d3Nodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .call(d3.drag<SVGGElement, D3NetworkNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on('drag', (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          // Keep node fixed where user dropped it
        }));

    // Add circles to nodes
    nodeGroup.append('circle')
      .attr('r', 20)
      .attr('fill', d => NODE_COLORS[d.status])
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .transition()
      .duration(500)
      .attr('opacity', 1);

    // Add labels to nodes
    nodeGroup.append('text')
      .text(d => d.label.replace('User_', ''))
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#fff')
      .attr('font-size', '10px')
      .attr('font-weight', 'bold')
      .attr('pointer-events', 'none');

    // Node interactions
    nodeGroup
      .on('mouseenter', (event, d) => {
        const rect = svgRef.current?.getBoundingClientRect();
        if (rect) {
          setTooltip({
            visible: true,
            x: event.clientX - rect.left,
            y: event.clientY - rect.top - 10,
            node: d
          });
        }
        
        d3.select(event.currentTarget)
          .select('circle')
          .transition()
          .duration(200)
          .attr('r', 25)
          .attr('stroke-width', 3);
      })
      .on('mouseleave', (event) => {
        setTooltip({ visible: false, x: 0, y: 0, node: null });
        
        d3.select(event.currentTarget)
          .select('circle')
          .transition()
          .duration(200)
          .attr('r', 20)
          .attr('stroke-width', 2);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        if (onNodeClick) {
          onNodeClick(d);
        }
      });

    // Update positions on tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as D3NetworkNode).x!)
        .attr('y1', d => (d.source as D3NetworkNode).y!)
        .attr('x2', d => (d.target as D3NetworkNode).x!)
        .attr('y2', d => (d.target as D3NetworkNode).y!);

      nodeGroup.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [nodes, edges, dimensions, onNodeClick]);

  const formatTimestamp = (timestamp: string | null) => {
    if (!timestamp) return 'N/A';
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return timestamp;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[500px]">
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="bg-card rounded-lg border border-border"
      />
      
      {/* Tooltip */}
      {tooltip.visible && tooltip.node && (
        <div
          className="absolute z-50 pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <Card className="p-3 bg-popover text-popover-foreground shadow-lg border border-border">
            <div className="text-sm font-semibold">{tooltip.node.label}</div>
            <div className="text-xs text-muted-foreground mt-1">
              Status: <span className="font-medium" style={{ color: NODE_COLORS[tooltip.node.status] }}>
                {STATUS_LABELS[tooltip.node.status]}
              </span>
            </div>
            {tooltip.node.timestamp && (
              <div className="text-xs text-muted-foreground mt-1">
                Action: {formatTimestamp(tooltip.node.timestamp)}
              </div>
            )}
          </Card>
        </div>
      )}
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur p-3 rounded-lg border border-border shadow-sm">
        <div className="text-xs font-semibold text-foreground mb-2">Legend</div>
        <div className="space-y-1.5">
          {(Object.keys(NODE_COLORS) as NodeStatus[]).map((status) => (
            <div key={status} className="flex items-center gap-2 text-xs">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: NODE_COLORS[status] }}
              />
              <span className="text-muted-foreground">{STATUS_LABELS[status]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}