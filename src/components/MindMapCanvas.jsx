import { useRef, useEffect, useState, useCallback } from 'react'

// Layout constants
const NODE_H = 32
const NODE_PAD_X = 16
const NODE_PAD_Y = 8
const LEVEL_GAP = 160
const SIBLING_GAP = 14

const COLORS = [
    '#C75050', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899',
]

function measureLabel(ctx, label, level) {
    ctx.font = level === 0 ? 'bold 14px Inter, sans-serif' : '12px Inter, sans-serif'
    const w = ctx.measureText(label).width
    return w + NODE_PAD_X * 2
}

// Recursively compute node positions
function layoutTree(ctx, node, x, y, level, branchIdx) {
    const w = measureLabel(ctx, node.label, level)
    const h = NODE_H
    const result = { ...node, x, y, w, h, level, branchIdx, children: [] }

    if (!node.children || node.children.length === 0) return result

    const childNodes = []
    let totalChildH = 0

    // First pass: compute child sizes
    for (const child of node.children) {
        const laid = layoutTree(ctx, child, 0, 0, level + 1, branchIdx)
        childNodes.push(laid)
        totalChildH += getSubtreeHeight(laid)
    }
    totalChildH += (childNodes.length - 1) * SIBLING_GAP

    // Second pass: place children
    let childY = y + h / 2 - totalChildH / 2
    const childX = x + w + LEVEL_GAP

    for (const child of childNodes) {
        const subH = getSubtreeHeight(child)
        const cy = childY + subH / 2 - child.h / 2
        repositionTree(child, childX, cy)
        childY += subH + SIBLING_GAP
    }

    result.children = childNodes
    return result
}

function repositionTree(node, x, y) {
    const dx = x - node.x
    const dy = y - node.y
    shiftTree(node, dx, dy)
}

function shiftTree(node, dx, dy) {
    node.x += dx
    node.y += dy
    for (const c of node.children) shiftTree(c, dx, dy)
}

function getSubtreeHeight(node) {
    if (!node.children || node.children.length === 0) return node.h
    let total = 0
    for (const c of node.children) total += getSubtreeHeight(c)
    total += (node.children.length - 1) * SIBLING_GAP
    return Math.max(node.h, total)
}

function getTreeBounds(node) {
    let minX = node.x, minY = node.y
    let maxX = node.x + node.w, maxY = node.y + node.h
    for (const c of (node.children || [])) {
        const b = getTreeBounds(c)
        if (b.minX < minX) minX = b.minX
        if (b.minY < minY) minY = b.minY
        if (b.maxX > maxX) maxX = b.maxX
        if (b.maxY > maxY) maxY = b.maxY
    }
    return { minX, minY, maxX, maxY }
}

// Distribute branches radially: top half go up, bottom half go down
function layoutRadial(ctx, data) {
    const rootW = measureLabel(ctx, data.label, 0)
    const rootH = NODE_H
    const root = { ...data, x: 0, y: 0, w: rootW, h: rootH, level: 0, branchIdx: 0, children: [] }

    if (!data.children || data.children.length === 0) return root

    const N = data.children.length
    const branches = []

    for (let i = 0; i < N; i++) {
        const branch = layoutTree(ctx, data.children[i], 0, 0, 1, i)
        branches.push(branch)
    }

    // Place branches vertically spaced around root center
    const totalH = branches.reduce((s, b) => s + getSubtreeHeight(b), 0) + (N - 1) * SIBLING_GAP
    let curY = -totalH / 2
    const bx = rootW + LEVEL_GAP

    for (const branch of branches) {
        const subH = getSubtreeHeight(branch)
        const by = curY + subH / 2 - branch.h / 2
        repositionTree(branch, bx, by)
        curY += subH + SIBLING_GAP
    }

    root.y = -rootH / 2
    root.children = branches
    return root
}

function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.quadraticCurveTo(x + w, y, x + w, y + r)
    ctx.lineTo(x + w, y + h - r)
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    ctx.lineTo(x + r, y + h)
    ctx.quadraticCurveTo(x, y + h, x, y + h - r)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.closePath()
    if (fill) { ctx.fillStyle = fill; ctx.fill() }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke() }
}

function drawNode(ctx, node, ox, oy, scale) {
    const x = node.x * scale + ox
    const y = node.y * scale + oy
    const w = node.w * scale
    const h = node.h * scale
    const r = 8 * scale

    const color = COLORS[node.branchIdx % COLORS.length]

    if (node.level === 0) {
        drawRoundedRect(ctx, x, y, w, h, r, '#C75050', null)
        ctx.fillStyle = '#fff'
        ctx.font = `bold ${14 * scale}px Inter, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.label, x + w / 2, y + h / 2)
    } else {
        const alpha = node.level === 1 ? 0.12 : 0.06
        const bg = hexToRgba(color, alpha)
        drawRoundedRect(ctx, x, y, w, h, r, bg, color)
        ctx.fillStyle = '#2a2218'
        ctx.font = `${node.level === 1 ? 'bold ' : ''}${12 * scale}px Inter, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(node.label, x + w / 2, y + h / 2)
    }
}

function drawEdge(ctx, parent, child, ox, oy, scale) {
    const color = COLORS[child.branchIdx % COLORS.length]
    const x1 = (parent.x + parent.w) * scale + ox
    const y1 = (parent.y + parent.h / 2) * scale + oy
    const x2 = child.x * scale + ox
    const y2 = (child.y + child.h / 2) * scale + oy

    const cpx = (x1 + x2) / 2

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.bezierCurveTo(cpx, y1, cpx, y2, x2, y2)
    ctx.strokeStyle = color
    ctx.lineWidth = 2 * scale
    ctx.globalAlpha = 0.35
    ctx.stroke()
    ctx.globalAlpha = 1
}

function drawTree(ctx, node, ox, oy, scale) {
    for (const c of (node.children || [])) {
        drawEdge(ctx, node, c, ox, oy, scale)
        drawTree(ctx, c, ox, oy, scale)
    }
    drawNode(ctx, node, ox, oy, scale)
}

function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return `rgba(${r},${g},${b},${alpha})`
}

export default function MindMapCanvas({ data }) {
    const canvasRef = useRef(null)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    const dragging = useRef(false)
    const lastMouse = useRef({ x: 0, y: 0 })

    const draw = useCallback(() => {
        const canvas = canvasRef.current
        if (!canvas || !data) return
        const ctx = canvas.getContext('2d')
        const dpr = window.devicePixelRatio || 1
        const rect = canvas.getBoundingClientRect()
        canvas.width = rect.width * dpr
        canvas.height = rect.height * dpr
        ctx.scale(dpr, dpr)

        ctx.clearRect(0, 0, rect.width, rect.height)

        // Layout
        const tree = layoutRadial(ctx, data)
        const bounds = getTreeBounds(tree)
        const treeW = bounds.maxX - bounds.minX
        const treeH = bounds.maxY - bounds.minY

        // Fit to canvas
        const fitScale = Math.min(
            (rect.width - 60) / treeW,
            (rect.height - 60) / treeH,
            1.5
        )
        const scale = fitScale * zoom

        const ox = (rect.width - treeW * scale) / 2 - bounds.minX * scale + pan.x
        const oy = (rect.height - treeH * scale) / 2 - bounds.minY * scale + pan.y

        drawTree(ctx, tree, ox, oy, scale)
    }, [data, pan, zoom])

    useEffect(() => {
        draw()
    }, [draw])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const observer = new ResizeObserver(() => draw())
        observer.observe(canvas)
        return () => observer.disconnect()
    }, [draw])

    const handleMouseDown = (e) => {
        dragging.current = true
        lastMouse.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseMove = (e) => {
        if (!dragging.current) return
        const dx = e.clientX - lastMouse.current.x
        const dy = e.clientY - lastMouse.current.y
        lastMouse.current = { x: e.clientX, y: e.clientY }
        setPan(prev => ({ x: prev.x + dx, y: prev.y + dy }))
    }

    const handleMouseUp = () => { dragging.current = false }

    const handleWheel = (e) => {
        e.preventDefault()
        const delta = e.deltaY > 0 ? 0.9 : 1.1
        setZoom(prev => Math.max(0.3, Math.min(3, prev * delta)))
    }

    const resetView = () => { setPan({ x: 0, y: 0 }); setZoom(1) }

    return (
        <div className="mindmap-canvas-wrap">
            <div className="mindmap-controls">
                <button onClick={() => setZoom(z => Math.min(3, z * 1.2))}>+</button>
                <button onClick={() => setZoom(z => Math.max(0.3, z * 0.8))}>−</button>
                <button onClick={resetView}>⟲</button>
            </div>
            <canvas
                ref={canvasRef}
                className="mindmap-canvas"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
            />
        </div>
    )
}
