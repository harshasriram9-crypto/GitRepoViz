import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { GitHubTreeItem, FileNode, TreeNode } from '../types';
import { formatBytes } from '../constants';

interface FileTreeMapProps {
  tree: GitHubTreeItem[];
  width?: number;
  height?: number;
}

const FileTreeMap: React.FC<FileTreeMapProps> = ({ tree, width = 800, height = 600 }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredNode, setHoveredNode] = useState<FileNode | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Transform flat GitHub tree to hierarchical data
  const rootNode = useMemo(() => {
    const root: FileNode = { name: 'root', path: '', size: 0, type: 'folder', children: [] };
    const map: Record<string, FileNode> = { '': root };

    tree.forEach((item) => {
      // Create node
      const parts = item.path.split('/');
      const name = parts[parts.length - 1];
      const node: FileNode = {
        name,
        path: item.path,
        size: item.size || (item.type === 'tree' ? 0 : 1000), // Fallback size for visualization if missing
        type: item.type === 'tree' ? 'folder' : 'file',
        extension: item.type === 'blob' ? name.split('.').pop() : undefined,
        children: item.type === 'tree' ? [] : undefined,
      };
      
      map[item.path] = node;

      // Attach to parent
      const parentPath = parts.slice(0, -1).join('/');
      if (map[parentPath]) {
        if (!map[parentPath].children) map[parentPath].children = [];
        map[parentPath].children!.push(node);
      } else {
          // If parent doesn't exist (e.g., partial tree fetch), attach to root or create intermediate paths
          // For simplicity in this visualizer, we attach top-level unknown parents to root
          if (parts.length === 1) {
              root.children!.push(node);
          }
      }
    });

    return root;
  }, [tree]);

  useEffect(() => {
    if (!svgRef.current || !rootNode) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Responsive dimensions
    const w = containerRef.current?.clientWidth || width;
    const h = height;

    const root = d3.hierarchy(rootNode)
      .sum((d) => d.size)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    const treemap = d3.treemap<FileNode>()
      .size([w, h])
      .paddingTop(24) // Header space
      .paddingRight(2)
      .paddingInner(2)
      .round(true);

    const hierarchy = treemap(root);

    // Color scale based on file extension or depth
    const color = d3.scaleOrdinal(d3.schemeTableau10);

    // Render Groups (Folders)
    const cell = svg
      .selectAll('g')
      .data(hierarchy.leaves())
      .join('g')
      .attr('transform', (d) => `translate(${d.x0},${d.y0})`);

    // Rectangles
    cell.append('rect')
      .attr('id', (d) => `rect-${d.data.path}`)
      .attr('width', (d) => Math.max(0, d.x1 - d.x0))
      .attr('height', (d) => Math.max(0, d.y1 - d.y0))
      .attr('fill', (d) => {
          const ext = d.data.extension || 'other';
          return color(ext);
      })
      .attr('opacity', 0.8)
      .attr('rx', 2)
      .attr('stroke', 'rgb(var(--c-surface))') // Add stroke to separate items
      .attr('stroke-width', 0.5)
      .on('mouseover', (event, d) => {
        d3.select(event.currentTarget).attr('opacity', 1).attr('stroke', 'rgb(var(--c-text-main))').attr('stroke-width', 2);
        setHoveredNode(d.data);
        setTooltipPos({ x: event.pageX, y: event.pageY });
      })
      .on('mousemove', (event) => {
         setTooltipPos({ x: event.pageX, y: event.pageY });
      })
      .on('mouseout', (event, d) => {
        d3.select(event.currentTarget).attr('opacity', 0.8).attr('stroke', 'rgb(var(--c-surface))').attr('stroke-width', 0.5);
        setHoveredNode(null);
      });

    // Text Labels (Clip if too small)
    cell.append('text')
      .attr('x', 4)
      .attr('y', 14)
      .text((d) => d.data.name)
      .attr('font-size', '10px')
      .attr('fill', 'rgb(var(--c-surface))') // Contrast text inside colored blocks
      .attr('pointer-events', 'none')
      .style('display', (d) => (d.x1 - d.x0 > 40 && d.y1 - d.y0 > 20) ? 'block' : 'none')
      .style('text-shadow', '0 1px 2px rgba(0,0,0,0.3)');

    // Folder Headers (Optional overlay logic could go here)

  }, [rootNode, width, height]);

  return (
    <div className="relative w-full h-full" ref={containerRef}>
      <svg 
        ref={svgRef} 
        width="100%" 
        height={height} 
        className="bg-surface rounded-xl overflow-hidden shadow-inner border border-border"
      />
      
      {hoveredNode && (
        <div 
          className="fixed z-50 pointer-events-none bg-surface border border-border text-text-main text-xs p-2 rounded shadow-xl"
          style={{ left: tooltipPos.x + 10, top: tooltipPos.y + 10 }}
        >
          <div className="font-bold mb-1">{hoveredNode.name}</div>
          <div className="text-text-muted">{hoveredNode.path}</div>
          <div className="text-primary mt-1">{formatBytes(hoveredNode.size)}</div>
        </div>
      )}
    </div>
  );
};

export default FileTreeMap;