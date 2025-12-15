import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { GitHubTreeItem, FileNode } from '../types';

interface FileRouteMapProps {
  tree: GitHubTreeItem[];
  height?: number;
}

const FileRouteMap: React.FC<FileRouteMapProps> = ({ tree, height = 600 }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Transform flat GitHub tree to hierarchical data
  const rootNode = useMemo(() => {
    const root: FileNode = { name: 'root', path: '', size: 0, type: 'folder', children: [] };
    const map: Record<string, FileNode> = { '': root };

    tree.forEach((item) => {
      const parts = item.path.split('/');
      const name = parts[parts.length - 1];
      const node: FileNode = {
        name,
        path: item.path,
        size: item.size || 0,
        type: item.type === 'tree' ? 'folder' : 'file',
        extension: item.type === 'blob' ? name.split('.').pop() : undefined,
        children: item.type === 'tree' ? [] : undefined,
      };
      
      map[item.path] = node;

      const parentPath = parts.slice(0, -1).join('/');
      if (map[parentPath]) {
        if (!map[parentPath].children) map[parentPath].children = [];
        map[parentPath].children!.push(node);
      } else if (parts.length === 1) {
         root.children!.push(node);
      }
    });

    return root;
  }, [tree]);

  useEffect(() => {
    if (!svgRef.current || !rootNode || !wrapperRef.current) return;

    const width = wrapperRef.current.clientWidth;
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Zoom container
    const g = svg.append('g');

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Compute layout
    const hierarchy = d3.hierarchy<FileNode>(rootNode);
    
    const nodeWidth = 180;
    const nodeHeight = 20;
    
    const treeLayout = d3.tree<FileNode>()
        .nodeSize([nodeHeight, nodeWidth]);

    const root = treeLayout(hierarchy);

    const initialTransform = d3.zoomIdentity.translate(50, height / 2).scale(0.8);
    svg.call(zoom.transform, initialTransform);

    // Links
    g.append('g')
      .attr('fill', 'none')
      .attr('stroke', 'rgb(var(--c-text-muted))')
      .attr('stroke-opacity', 0.4)
      .attr('stroke-width', 1.5)
      .selectAll('path')
      .data(root.links())
      .join('path')
      .attr('d', d3.linkHorizontal<d3.HierarchyPointLink<FileNode>, d3.HierarchyPointNode<FileNode>>()
          .x(d => d.y)
          .y(d => d.x)
      );

    // Nodes
    const node = g.append('g')
      .attr('stroke-linejoin', 'round')
      .attr('stroke-width', 3)
      .selectAll('g')
      .data(root.descendants())
      .join('g')
      .attr('transform', d => `translate(${d.y},${d.x})`);

    // Circle for node
    node.append('circle')
      .attr('fill', d => d.data.type === 'folder' ? 'rgb(var(--c-primary))' : (d.children ? 'rgb(var(--c-text-muted))' : 'rgb(var(--c-text-muted))'))
      .attr('r', 4)
      .attr('stroke', 'rgb(var(--c-surface))') 
      .attr('stroke-width', 1);

    // Text labels
    node.append('text')
      .attr('dy', '0.31em')
      .attr('x', d => d.children ? -6 : 6)
      .attr('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.name)
      .clone(true).lower()
      .attr('stroke', 'rgb(var(--c-surface))')
      .attr('stroke-width', 3);
      
    // Re-apply fill to text after clone
    node.select('text').attr('fill', d => d.data.type === 'folder' ? 'rgb(var(--c-text-main))' : 'rgb(var(--c-text-muted))');

  }, [rootNode, height]);

  return (
    <div ref={wrapperRef} className="w-full h-full bg-surface rounded-xl overflow-hidden border border-border relative shadow-sm">
      <svg 
        ref={svgRef}
        width="100%"
        height={height}
        className="cursor-grab active:cursor-grabbing"
      />
      <div className="absolute top-4 left-4 pointer-events-none bg-surface/80 backdrop-blur p-2 rounded text-xs text-text-muted border border-border shadow">
        Scroll to zoom • Drag to pan
      </div>
    </div>
  );
};

export default FileRouteMap;