'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { callAIAgent, AIAgentResponse } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HiSparkles, HiPaintBrush, HiSwatch } from 'react-icons/hi2'
import { FiSend, FiChevronLeft, FiChevronRight, FiSearch, FiPlus, FiTrash2, FiClock, FiBookmark, FiX, FiMaximize2, FiMinimize2, FiMessageSquare, FiLayers, FiEye, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { BiPalette } from 'react-icons/bi'
import { RiLayoutGridLine } from 'react-icons/ri'
import { TbTypography, TbLayoutSidebar } from 'react-icons/tb'

// ============================================================
// TYPES
// ============================================================

interface Trend {
  trend_name: string
  description: string
  relevance: string
  example_applications: string[]
}

interface Concept {
  concept_name: string
  summary: string
  description: string
  key_visual_elements: string[]
  emotional_tone: string
  differentiation: string
}

interface ColorEntry {
  hex_code: string
  color_name: string
}

interface Typography {
  heading_font: string
  body_font: string
  pairing_rationale: string
}

interface VisualPrompt {
  concept_name: string
  color_palette: ColorEntry[]
  typography: Typography
  composition_guidelines: string[]
  textures_and_patterns: string[]
  mood_descriptors: string[]
}

interface IdeationResult {
  executive_summary: string
  trends: Trend[]
  concepts: Concept[]
  visual_prompts: VisualPrompt[]
}

interface ProjectBrief {
  projectType: string
  targetAudience: string
  stylePreferences: string[]
  keywords: string[]
  constraints: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  parsedResult?: IdeationResult | null
  timestamp: string
}

interface SavedSession {
  id: string
  title: string
  projectType: string
  brief: ProjectBrief
  result: IdeationResult | null
  chatMessages: ChatMessage[]
  createdAt: string
  conceptCount: number
}

// ============================================================
// CONSTANTS
// ============================================================

const MANAGER_AGENT_ID = '699bef06437dd16e089322a6'

const PROJECT_TYPES = [
  'Logo Design',
  'Poster Design',
  'Branding',
  'Web Design',
  'Packaging',
  'Social Media',
  'Editorial',
  'Other'
]

const STYLE_SUGGESTIONS = [
  'Modern', 'Vintage', 'Minimalist', 'Bold', 'Retro', 'Futuristic',
  'Organic', 'Geometric', 'Playful', 'Elegant', 'Industrial', 'Art Deco',
  'Brutalist', 'Whimsical', 'Corporate', 'Hand-drawn'
]

const KEYWORD_SUGGESTIONS = [
  'Clean', 'Dynamic', 'Warm', 'Cool', 'Energetic', 'Calm',
  'Sophisticated', 'Youthful', 'Premium', 'Accessible', 'Innovative', 'Timeless'
]

const AGENTS_INFO = [
  { id: '699bef06437dd16e089322a6', name: 'Creative Director Manager', role: 'Coordinator', desc: 'Routes brief and aggregates results' },
  { id: '699beef02efdce1c246e3688', name: 'Trend Analyst', role: 'Research', desc: 'Researches design trends' },
  { id: '699beef0fb62c45cbd3bea2f', name: 'Concept Generator', role: 'Ideation', desc: 'Creates concept directions' },
  { id: '699beef02cac6aad5e1e3fa5', name: 'Visual Prompt Agent', role: 'Visual', desc: 'Builds visual prompts' },
]

// ============================================================
// SAMPLE DATA
// ============================================================

const SAMPLE_BRIEF: ProjectBrief = {
  projectType: 'Branding',
  targetAudience: 'Eco-conscious millennials aged 25-35 who value sustainability and modern aesthetics',
  stylePreferences: ['Minimalist', 'Organic', 'Modern'],
  keywords: ['Sustainable', 'Fresh', 'Premium', 'Earthy'],
  constraints: 'Must work in both dark and light backgrounds. Avoid cliche leaf/tree symbols.'
}

const SAMPLE_RESULT: IdeationResult = {
  executive_summary: "Based on current design trends and the project brief targeting eco-conscious millennials, we've developed three distinct creative directions that balance sustainability messaging with premium, modern aesthetics. Each concept avoids conventional nature cliches while maintaining strong brand differentiation in the sustainable lifestyle market.",
  trends: [
    {
      trend_name: 'Neo-Naturalism',
      description: 'A design movement that reinterprets natural forms through digital precision, creating organic shapes with mathematical accuracy. This trend moves beyond literal nature imagery toward abstract interpretations.',
      relevance: 'Directly aligns with the eco-conscious target while avoiding cliche nature symbols. The abstract approach appeals to the sophisticated millennial aesthetic.',
      example_applications: ['Aesop packaging redesign', 'Patagonia digital campaigns', 'Allbirds brand system']
    },
    {
      trend_name: 'Tactile Digital',
      description: 'Bringing physical textures and handcrafted elements into digital-first brand systems. Grain textures, paper-like backgrounds, and imperfect edges create warmth in screen-based experiences.',
      relevance: 'Creates authentic, human feeling that resonates with audiences seeking genuine sustainability commitments rather than corporate greenwashing.',
      example_applications: ['Oatly packaging', 'Reformation brand identity', 'Who Gives a Crap visual system']
    },
    {
      trend_name: 'Chromatic Earth Tones',
      description: 'An evolution of earth-tone palettes that introduces unexpected chromatic accents - electric sage, warm terracotta with violet undertones, and deep ocean-meets-forest teals.',
      relevance: 'Provides the premium, modern feel while maintaining earthy groundedness. The unexpected color combinations create shelf differentiation.',
      example_applications: ['Glossier branding evolution', 'Seed supplement packaging', 'Everlane seasonal campaigns']
    }
  ],
  concepts: [
    {
      concept_name: 'Terra Flow',
      summary: 'Fluid topographical forms meet precise grid systems',
      description: 'Inspired by geological formations viewed from above, Terra Flow uses contour-like flowing lines within structured grid layouts. The visual language suggests the intersection of natural processes and human intention - perfectly capturing the mindful sustainability ethos.',
      key_visual_elements: ['Topographic contour lines', 'Asymmetric grid layouts', 'Gradient mesh backgrounds', 'Rounded sans-serif typography'],
      emotional_tone: 'Grounded yet progressive',
      differentiation: 'Unlike typical eco-brands that lean entirely into soft, organic forms, Terra Flow maintains structural precision that communicates professionalism and scale.'
    },
    {
      concept_name: 'Mineral Luxe',
      summary: 'Raw material textures elevated through refined composition',
      description: 'Drawing from the beauty of raw minerals, stone, and crystalline structures, Mineral Luxe creates a premium aesthetic that is inherently earthy without relying on plant-based imagery. Think polished concrete meets amethyst geode.',
      key_visual_elements: ['Crystalline geometric patterns', 'Stone/mineral photography', 'Metallic accent details', 'High-contrast type treatments'],
      emotional_tone: 'Premium and discovered',
      differentiation: 'Positions sustainability as a luxury rather than a sacrifice, appealing to consumers who want premium experiences that align with their values.'
    },
    {
      concept_name: 'Symbiosis',
      summary: 'Interconnected systems visualized through dynamic pattern networks',
      description: 'Visualizing the interconnectedness of ecosystems through abstract network patterns and nodal designs. The concept represents how individual sustainable choices create collective impact, using visual metaphors of connection and flow.',
      key_visual_elements: ['Network/node patterns', 'Flowing connection lines', 'Modular icon system', 'Variable-weight typography'],
      emotional_tone: 'Connected and hopeful',
      differentiation: 'Shifts the sustainability narrative from individual responsibility to collective power, creating an aspirational rather than guilt-driven brand personality.'
    }
  ],
  visual_prompts: [
    {
      concept_name: 'Terra Flow',
      color_palette: [
        { hex_code: '#2D3B2D', color_name: 'Deep Forest' },
        { hex_code: '#8B9D77', color_name: 'Sage Mist' },
        { hex_code: '#E8DDD3', color_name: 'Sandstone' },
        { hex_code: '#C4956A', color_name: 'Warm Clay' },
        { hex_code: '#1A1A2E', color_name: 'Night Soil' }
      ],
      typography: {
        heading_font: 'Space Grotesk',
        body_font: 'Inter',
        pairing_rationale: 'Space Grotesk geometric structure contrasts with the organic visual elements, while Inter provides excellent readability in body copy.'
      },
      composition_guidelines: [
        'Use asymmetric layouts with a dominant visual area occupying 60-70% of the composition',
        'Layer topographic line elements at 15-25% opacity as background texture',
        'Maintain generous whitespace (minimum 32px margins) for premium feel',
        'Anchor key information at grid intersection points'
      ],
      textures_and_patterns: ['Fine topographic contour lines', 'Subtle paper grain at 5-8% opacity', 'Gradient mesh with earth tones', 'Geological cross-section patterns'],
      mood_descriptors: ['Grounded', 'Intentional', 'Calm precision', 'Natural intelligence', 'Modern earth']
    },
    {
      concept_name: 'Mineral Luxe',
      color_palette: [
        { hex_code: '#1C1C2E', color_name: 'Deep Obsidian' },
        { hex_code: '#6B5B8D', color_name: 'Amethyst Dusk' },
        { hex_code: '#C9B8A0', color_name: 'Sandstone Gold' },
        { hex_code: '#F5F0EB', color_name: 'Quartz White' },
        { hex_code: '#3A6B5E', color_name: 'Malachite' }
      ],
      typography: {
        heading_font: 'Cormorant Garamond',
        body_font: 'Work Sans',
        pairing_rationale: 'Cormorant Garamond brings editorial elegance that elevates the mineral aesthetic, while Work Sans geometric clarity grounds the luxury feel.'
      },
      composition_guidelines: [
        'Center-weighted compositions with symmetrical balance for premium positioning',
        'Use dramatic scale contrasts between headline text and supporting elements',
        'Incorporate close-up mineral/texture photography as hero imagery',
        'Employ generous negative space to communicate luxury and exclusivity'
      ],
      textures_and_patterns: ['Polished stone surface textures', 'Crystalline facet patterns', 'Brushed metallic accents', 'Subtle marble veining'],
      mood_descriptors: ['Refined', 'Discovered treasure', 'Quiet luxury', 'Raw elegance', 'Earth precious']
    },
    {
      concept_name: 'Symbiosis',
      color_palette: [
        { hex_code: '#0A2F1F', color_name: 'Deep Canopy' },
        { hex_code: '#2EC4B6', color_name: 'Living Teal' },
        { hex_code: '#FF6B6B', color_name: 'Coral Pulse' },
        { hex_code: '#F7F7F2', color_name: 'Clean Linen' },
        { hex_code: '#264653', color_name: 'Ocean Depth' }
      ],
      typography: {
        heading_font: 'Outfit',
        body_font: 'DM Sans',
        pairing_rationale: 'Outfit variable weight range enables dynamic type hierarchies that mirror the interconnected concept, while DM Sans provides friendly, accessible body text.'
      },
      composition_guidelines: [
        'Use radial compositions emanating from central focal points to suggest connection',
        'Layer network patterns with varying line weights (1-3px) for depth',
        'Place content in modular blocks that visually connect through shared borders or alignment',
        'Animate connection lines in digital applications for engagement'
      ],
      textures_and_patterns: ['Network node patterns with organic spacing', 'Flowing connection lines with variable opacity', 'Cellular/biomorphic micro-patterns', 'Dot matrix grids suggesting digital nature'],
      mood_descriptors: ['Connected', 'Dynamic', 'Collective energy', 'Hopeful future', 'Living system']
    }
  ]
}

const SAMPLE_CHAT: ChatMessage[] = [
  {
    role: 'user',
    content: 'Can you make the Terra Flow concept feel more youthful and energetic?',
    timestamp: new Date(Date.now() - 120000).toISOString()
  },
  {
    role: 'assistant',
    content: 'Great direction! To make Terra Flow feel more youthful and energetic, I suggest:\n\n**Color Adjustments:**\n- Replace the muted sage with a brighter **Electric Sage (#7CFC00)** \n- Add an accent of **Sunset Coral (#FF6B6B)** for energy\n\n**Typography:**\n- Switch heading to **Clash Display** for a bolder, more contemporary feel\n- Increase weight to 700 for headings\n\n**Composition:**\n- Introduce more dynamic, diagonal grid alignments\n- Use larger, bolder topographic lines with higher opacity (30-40%)\n- Add motion-implied elements like gradient trails\n\nThis keeps the earthy foundation while injecting the energy that resonates with a younger demographic.',
    timestamp: new Date(Date.now() - 60000).toISOString()
  }
]

// ============================================================
// HELPERS
// ============================================================

function parseAgentResponse(result: AIAgentResponse): IdeationResult | null {
  if (!result.success || !result.response) return null

  const raw = result.response.result

  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const r = raw as Record<string, unknown>
    if (r.executive_summary || r.trends || r.concepts || r.visual_prompts) {
      return raw as unknown as IdeationResult
    }
    if (r.response && typeof r.response === 'object') {
      const nested = r.response as Record<string, unknown>
      if (nested.executive_summary || nested.trends || nested.concepts) {
        return nested as unknown as IdeationResult
      }
    }
    if (r.result && typeof r.result === 'object') {
      const nested = r.result as Record<string, unknown>
      if (nested.executive_summary || nested.trends || nested.concepts) {
        return nested as unknown as IdeationResult
      }
    }
  }

  if (typeof raw === 'string') {
    try { return JSON.parse(raw) } catch { /* noop */ }
    const match = raw.match(/```json\s*\n?([\s\S]*?)\n?```/)
    if (match?.[1]) {
      try { return JSON.parse(match[1]) } catch { /* noop */ }
    }
  }

  if (result.response.message && typeof result.response.message === 'string') {
    try { return JSON.parse(result.response.message) } catch { /* noop */ }
  }

  return null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
}

function getSessionTitle(brief: ProjectBrief): string {
  const kw = Array.isArray(brief.keywords) ? brief.keywords.slice(0, 2).join(', ') : ''
  return `${brief.projectType || 'Project'}${kw ? ' - ' + kw : ''}`
}

// ============================================================
// ERROR BOUNDARY
// ============================================================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ============================================================
// TAG INPUT COMPONENT
// ============================================================

function TagInput({ tags, setTags, suggestions, placeholder }: {
  tags: string[]
  setTags: (t: string[]) => void
  suggestions: string[]
  placeholder: string
}) {
  const [inputValue, setInputValue] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const safeT = Array.isArray(tags) ? tags : []

  const addTag = useCallback((tag: string) => {
    const trimmed = tag.trim()
    if (trimmed && !safeT.includes(trimmed)) {
      setTags([...safeT, trimmed])
    }
    setInputValue('')
    setShowSuggestions(false)
  }, [safeT, setTags])

  const removeTag = useCallback((index: number) => {
    setTags(safeT.filter((_, i) => i !== index))
  }, [safeT, setTags])

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (inputValue.trim()) addTag(inputValue)
    }
    if (e.key === 'Backspace' && !inputValue && safeT.length > 0) {
      removeTag(safeT.length - 1)
    }
  }, [inputValue, addTag, removeTag, safeT.length])

  const filteredSuggestions = suggestions.filter(
    s => !safeT.includes(s) && s.toLowerCase().includes(inputValue.toLowerCase())
  )

  return (
    <div className="relative">
      <div className="flex flex-wrap gap-1.5 p-2 min-h-[42px] bg-secondary/50 border border-border rounded-lg focus-within:ring-1 focus-within:ring-ring">
        {safeT.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-accent/20 text-accent-foreground border border-accent/30">
            {tag}
            <button type="button" onClick={() => removeTag(i)} className="hover:text-destructive-foreground">
              <FiX className="w-3 h-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); setShowSuggestions(true) }}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder={safeT.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
        />
      </div>
      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg max-h-32 overflow-y-auto">
          {filteredSuggestions.slice(0, 8).map((s, i) => (
            <button key={i} type="button" onMouseDown={(e) => { e.preventDefault(); addTag(s) }} className="w-full text-left px-3 py-1.5 text-sm text-popover-foreground hover:bg-accent/20 transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// LOADING SKELETONS
// ============================================================

function LoadingSkeletons() {
  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <HiSparkles className="w-5 h-5 text-accent animate-pulse" />
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">Your creative team is brainstorming...</p>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-4 w-3/4 bg-muted" />
        <Skeleton className="h-4 w-full bg-muted" />
        <Skeleton className="h-4 w-5/6 bg-muted" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-8 w-28 rounded-full bg-muted flex-shrink-0" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="bg-card border-border">
            <CardHeader className="pb-3">
              <Skeleton className="h-5 w-2/3 bg-muted" />
              <Skeleton className="h-3 w-full bg-muted mt-2" />
            </CardHeader>
            <CardContent>
              <div className="flex gap-1.5 mb-3">
                {[1, 2, 3].map(j => <Skeleton key={j} className="h-5 w-16 rounded-full bg-muted" />)}
              </div>
              <Skeleton className="h-6 w-20 rounded-full bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ============================================================
// TREND CHIPS
// ============================================================

function TrendChips({ trends }: { trends: Trend[] }) {
  const safeTrends = Array.isArray(trends) ? trends : []
  if (safeTrends.length === 0) return null

  return (
    <TooltipProvider delayDuration={200}>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <HiSparkles className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground tracking-wide uppercase">Trend Insights</h3>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {safeTrends.map((trend, i) => (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <button className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-accent/15 text-accent-foreground border border-accent/25 hover:bg-accent/25 transition-colors cursor-default">
                  {trend?.trend_name ?? `Trend ${i + 1}`}
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs p-3">
                <p className="font-semibold text-xs mb-1">{trend?.trend_name ?? ''}</p>
                <p className="text-xs text-popover-foreground/80 mb-2">{trend?.description ?? ''}</p>
                <p className="text-xs"><span className="font-medium">Relevance:</span> {trend?.relevance ?? ''}</p>
                {Array.isArray(trend?.example_applications) && trend.example_applications.length > 0 && (
                  <div className="mt-1.5">
                    <p className="text-xs font-medium mb-0.5">Examples:</p>
                    {trend.example_applications.map((ex, j) => (
                      <p key={j} className="text-xs text-popover-foreground/70">- {ex}</p>
                    ))}
                  </div>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </TooltipProvider>
  )
}

// ============================================================
// CONCEPT CARD WITH VISUAL PROMPTS
// ============================================================

function ConceptCardComponent({
  concept,
  visualPrompt,
  isExpanded,
  onToggle,
  index
}: {
  concept: Concept
  visualPrompt?: VisualPrompt
  isExpanded: boolean
  onToggle: () => void
  index: number
}) {
  const safeElements = Array.isArray(concept?.key_visual_elements) ? concept.key_visual_elements : []

  return (
    <Card className={`bg-card border-border transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 ${isExpanded ? 'md:col-span-2 ring-1 ring-accent/30' : ''}`}>
      <CardHeader className="pb-3 cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-base font-bold font-serif tracking-tight">{concept?.concept_name ?? `Concept ${index + 1}`}</CardTitle>
            <CardDescription className="mt-1 text-xs">{concept?.summary ?? ''}</CardDescription>
          </div>
          <button className="ml-2 p-1 text-muted-foreground hover:text-foreground transition-colors">
            {isExpanded ? <FiChevronUp className="w-4 h-4" /> : <FiChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {safeElements.map((el, i) => (
            <span key={i} className="px-2 py-0.5 text-[10px] font-medium rounded-md bg-secondary text-secondary-foreground">{el}</span>
          ))}
        </div>
        <Badge variant="outline" className="text-[10px] border-accent/40 text-accent-foreground">
          {concept?.emotional_tone ?? ''}
        </Badge>

        {isExpanded && (
          <div className="mt-4 space-y-4 pt-4 border-t border-border">
            {/* Full description */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Description</h4>
              <p className="text-sm leading-relaxed">{concept?.description ?? ''}</p>
            </div>

            {/* Differentiation */}
            {concept?.differentiation && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">Differentiation</h4>
                <p className="text-sm leading-relaxed">{concept.differentiation}</p>
              </div>
            )}

            {/* Visual Prompt Details */}
            {visualPrompt && (
              <div className="space-y-4 pt-3 border-t border-border/50">
                <h4 className="text-xs font-semibold text-accent uppercase tracking-wider flex items-center gap-1.5">
                  <BiPalette className="w-3.5 h-3.5" />
                  Visual Prompt
                </h4>

                {/* Color Palette */}
                {Array.isArray(visualPrompt?.color_palette) && visualPrompt.color_palette.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">Color Palette</p>
                    <div className="flex gap-3 items-start flex-wrap">
                      {visualPrompt.color_palette.map((color, i) => (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <div className="w-10 h-10 rounded-full border border-border shadow-sm" style={{ backgroundColor: color?.hex_code ?? '#888' }} />
                          <span className="text-[9px] text-muted-foreground font-mono">{color?.hex_code ?? ''}</span>
                          <span className="text-[9px] text-muted-foreground text-center max-w-[60px] leading-tight">{color?.color_name ?? ''}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Typography */}
                {visualPrompt?.typography && (
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <TbTypography className="w-3 h-3" /> Typography
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-2.5 bg-secondary/50 rounded-lg">
                        <p className="text-[10px] text-muted-foreground mb-0.5">Heading</p>
                        <p className="text-sm font-semibold font-serif">{visualPrompt.typography?.heading_font ?? ''}</p>
                      </div>
                      <div className="p-2.5 bg-secondary/50 rounded-lg">
                        <p className="text-[10px] text-muted-foreground mb-0.5">Body</p>
                        <p className="text-sm font-medium">{visualPrompt.typography?.body_font ?? ''}</p>
                      </div>
                    </div>
                    {visualPrompt.typography?.pairing_rationale && (
                      <p className="text-xs text-muted-foreground mt-2 italic">{visualPrompt.typography.pairing_rationale}</p>
                    )}
                  </div>
                )}

                {/* Composition Guidelines */}
                {Array.isArray(visualPrompt?.composition_guidelines) && visualPrompt.composition_guidelines.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <RiLayoutGridLine className="w-3 h-3" /> Composition
                    </p>
                    <ul className="space-y-1">
                      {visualPrompt.composition_guidelines.map((g, i) => (
                        <li key={i} className="text-xs text-foreground/80 flex items-start gap-2">
                          <span className="text-accent mt-0.5 text-[8px]">&#9679;</span>
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Textures */}
                {Array.isArray(visualPrompt?.textures_and_patterns) && visualPrompt.textures_and_patterns.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">Textures & Patterns</p>
                    <div className="flex flex-wrap gap-1.5">
                      {visualPrompt.textures_and_patterns.map((t, i) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] rounded-md bg-muted text-muted-foreground">{t}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mood Descriptors */}
                {Array.isArray(visualPrompt?.mood_descriptors) && visualPrompt.mood_descriptors.length > 0 && (
                  <div>
                    <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-2">Mood</p>
                    <div className="flex flex-wrap gap-1.5">
                      {visualPrompt.mood_descriptors.map((m, i) => (
                        <span key={i} className="px-2 py-0.5 text-[10px] rounded-full bg-accent/10 text-accent-foreground border border-accent/20">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================
// CHAT PANEL
// ============================================================

function ChatPanel({
  isOpen,
  onToggle,
  messages,
  chatInput,
  setChatInput,
  onSend,
  isSending
}: {
  isOpen: boolean
  onToggle: () => void
  messages: ChatMessage[]
  chatInput: string
  setChatInput: (v: string) => void
  onSend: () => void
  isSending: boolean
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const safeMessages = Array.isArray(messages) ? messages : []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [safeMessages.length])

  if (!isOpen) {
    return (
      <button onClick={onToggle} className="fixed right-4 bottom-20 z-40 p-3 bg-accent text-accent-foreground rounded-full shadow-lg shadow-accent/30 hover:shadow-accent/50 transition-all hover:scale-105">
        <FiMessageSquare className="w-5 h-5" />
      </button>
    )
  }

  return (
    <div className="w-full h-full flex flex-col bg-card border-l border-border">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <FiMessageSquare className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-semibold">Refinement Chat</h3>
        </div>
        <button onClick={onToggle} className="p-1 text-muted-foreground hover:text-foreground transition-colors">
          <FiChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {safeMessages.length === 0 && (
            <div className="text-center py-8">
              <FiMessageSquare className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">Refine your concepts here</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Ask for adjustments, explore variations, or dive deeper into any concept</p>
            </div>
          )}
          {safeMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${msg.role === 'user' ? 'bg-accent text-accent-foreground rounded-br-sm' : 'bg-secondary text-secondary-foreground rounded-bl-sm'}`}>
                {msg.role === 'assistant' ? (
                  <div className="text-sm">{renderMarkdown(msg.content ?? '')}</div>
                ) : (
                  <p className="text-sm">{msg.content}</p>
                )}
              </div>
            </div>
          ))}
          {isSending && (
            <div className="flex justify-start">
              <div className="bg-secondary rounded-xl rounded-bl-sm px-3.5 py-2.5">
                <div className="flex gap-1.5 items-center">
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" />
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend() } }}
            placeholder="Ask for refinements..."
            className="flex-1 bg-secondary/50 border-border text-sm"
            disabled={isSending}
          />
          <Button size="sm" onClick={onSend} disabled={isSending || !chatInput.trim()} className="bg-accent text-accent-foreground hover:bg-accent/90 px-3">
            <FiSend className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

// ============================================================
// SESSION HISTORY VIEW
// ============================================================

function SessionHistoryView({
  sessions,
  onLoadSession,
  onDeleteSession,
  onGoToWorkspace,
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType
}: {
  sessions: SavedSession[]
  onLoadSession: (s: SavedSession) => void
  onDeleteSession: (id: string) => void
  onGoToWorkspace: () => void
  searchQuery: string
  setSearchQuery: (v: string) => void
  filterType: string
  setFilterType: (v: string) => void
}) {
  const safeSessions = Array.isArray(sessions) ? sessions : []

  const filtered = useMemo(() => {
    return safeSessions.filter(s => {
      const matchesSearch = !searchQuery || (s.title ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      const matchesType = !filterType || filterType === 'all' || s.projectType === filterType
      return matchesSearch && matchesType
    })
  }, [safeSessions, searchQuery, filterType])

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold font-serif">Session History</h2>
        <Button variant="outline" size="sm" onClick={onGoToWorkspace} className="text-xs">
          <FiPlus className="w-3.5 h-3.5 mr-1.5" /> New Session
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search sessions..."
            className="pl-9 bg-secondary/50 border-border text-sm"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40 bg-secondary/50 border-border text-sm">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {PROJECT_TYPES.map(t => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sessions List */}
      {filtered.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="py-12 text-center">
            <FiBookmark className="w-10 h-10 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-base font-semibold mb-1">No sessions yet</h3>
            <p className="text-sm text-muted-foreground mb-4">Start your first brainstorm to see it here</p>
            <Button onClick={onGoToWorkspace} className="bg-accent text-accent-foreground hover:bg-accent/90 text-sm">
              <HiSparkles className="w-4 h-4 mr-1.5" /> Start Brainstorming
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(session => (
            <Card key={session.id} className="bg-card border-border hover:border-accent/30 transition-colors cursor-pointer group" onClick={() => onLoadSession(session)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-semibold truncate">{session.title}</h4>
                      <Badge variant="secondary" className="text-[10px] flex-shrink-0">{session.projectType}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{new Date(session.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><FiLayers className="w-3 h-3" />{session.conceptCount} concepts</span>
                    </div>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id) }} className="p-1.5 text-muted-foreground hover:text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// MAIN PAGE COMPONENT
// ============================================================

export default function Page() {
  // View state
  const [currentView, setCurrentView] = useState<'workspace' | 'history'>('workspace')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)

  // Brief state
  const [projectBrief, setProjectBrief] = useState<ProjectBrief>({
    projectType: '',
    targetAudience: '',
    stylePreferences: [],
    keywords: [],
    constraints: ''
  })

  // Result state
  const [ideationResult, setIdeationResult] = useState<IdeationResult | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generateError, setGenerateError] = useState<string | null>(null)
  const [expandedConcept, setExpandedConcept] = useState<number | null>(null)

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isChatSending, setIsChatSending] = useState(false)

  // Session state
  const [sessions, setSessions] = useState<SavedSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('all')

  // Agent state
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Stable IDs
  const [userId, setUserId] = useState('')
  const [sessionId, setSessionId] = useState('')

  // Init
  useEffect(() => {
    setUserId(generateId())
    setSessionId(generateId())
    setCurrentSessionId(generateId())
    // Load sessions from localStorage
    try {
      const saved = localStorage.getItem('designmuse_sessions')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) setSessions(parsed)
      }
    } catch { /* noop */ }
  }, [])

  // Save sessions to localStorage
  useEffect(() => {
    if (sessions.length > 0) {
      try {
        localStorage.setItem('designmuse_sessions', JSON.stringify(sessions))
      } catch { /* noop */ }
    }
  }, [sessions])

  // Sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setProjectBrief(SAMPLE_BRIEF)
      setIdeationResult(SAMPLE_RESULT)
      setChatMessages(SAMPLE_CHAT)
    } else {
      setProjectBrief({ projectType: '', targetAudience: '', stylePreferences: [], keywords: [], constraints: '' })
      setIdeationResult(null)
      setChatMessages([])
      setExpandedConcept(null)
    }
  }, [showSampleData])

  // Get display data
  const displayResult = ideationResult
  const displayMessages = chatMessages

  // Generate concepts
  const handleGenerate = useCallback(async () => {
    if (!projectBrief.projectType || !projectBrief.targetAudience) return

    setIsGenerating(true)
    setGenerateError(null)
    setIdeationResult(null)
    setExpandedConcept(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    const message = `Project Brief:
- Project Type: ${projectBrief.projectType}
- Target Audience: ${projectBrief.targetAudience}
- Style Preferences: ${Array.isArray(projectBrief.stylePreferences) ? projectBrief.stylePreferences.join(', ') : ''}
- Keywords/Mood: ${Array.isArray(projectBrief.keywords) ? projectBrief.keywords.join(', ') : ''}
${projectBrief.constraints ? `- Constraints: ${projectBrief.constraints}` : ''}

Please generate creative concepts with trend analysis and visual prompts for this project.`

    try {
      const result = await callAIAgent(message, MANAGER_AGENT_ID, {
        user_id: userId,
        session_id: sessionId,
      })

      const parsed = parseAgentResponse(result)
      if (parsed) {
        setIdeationResult(parsed)
      } else {
        // Fallback: try text response
        const rawText = result?.response?.result?.text ?? result?.response?.message ?? ''
        if (rawText) {
          setIdeationResult({ executive_summary: typeof rawText === 'string' ? rawText : JSON.stringify(rawText), trends: [], concepts: [], visual_prompts: [] })
        } else {
          setGenerateError('Could not parse agent response. Please try again.')
        }
      }
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'An error occurred. Please try again.')
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [projectBrief, userId, sessionId])

  // Chat send
  const handleChatSend = useCallback(async () => {
    if (!chatInput.trim()) return

    const userMsg: ChatMessage = {
      role: 'user',
      content: chatInput.trim(),
      timestamp: new Date().toISOString()
    }
    setChatMessages(prev => [...prev, userMsg])
    setChatInput('')
    setIsChatSending(true)
    setActiveAgentId(MANAGER_AGENT_ID)

    const chatMessage = `Based on the previous ideation session, the designer asks: "${userMsg.content}"

Please refine the concepts accordingly.`

    try {
      const result = await callAIAgent(chatMessage, MANAGER_AGENT_ID, {
        user_id: userId,
        session_id: sessionId,
      })

      const parsed = parseAgentResponse(result)
      const rawText = result?.response?.result?.text ?? result?.response?.message ?? ''

      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: parsed ? (parsed.executive_summary || 'Concepts updated.') : (typeof rawText === 'string' ? rawText : JSON.stringify(rawText)),
        parsedResult: parsed,
        timestamp: new Date().toISOString()
      }
      setChatMessages(prev => [...prev, assistantMsg])

      if (parsed) {
        setIdeationResult(parsed)
      }
    } catch (err) {
      const errMsg: ChatMessage = {
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : 'Something went wrong. Please try again.'}`,
        timestamp: new Date().toISOString()
      }
      setChatMessages(prev => [...prev, errMsg])
    } finally {
      setIsChatSending(false)
      setActiveAgentId(null)
    }
  }, [chatInput, userId, sessionId])

  // Session management
  const saveSession = useCallback(() => {
    if (!projectBrief.projectType) return
    const session: SavedSession = {
      id: currentSessionId,
      title: getSessionTitle(projectBrief),
      projectType: projectBrief.projectType,
      brief: projectBrief,
      result: ideationResult,
      chatMessages: chatMessages,
      createdAt: new Date().toISOString(),
      conceptCount: Array.isArray(ideationResult?.concepts) ? ideationResult.concepts.length : 0
    }
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== currentSessionId)
      return [session, ...filtered]
    })
  }, [currentSessionId, projectBrief, ideationResult, chatMessages])

  const loadSession = useCallback((session: SavedSession) => {
    setProjectBrief(session.brief)
    setIdeationResult(session.result)
    setChatMessages(Array.isArray(session.chatMessages) ? session.chatMessages : [])
    setCurrentSessionId(session.id)
    setExpandedConcept(null)
    setCurrentView('workspace')
    setShowSampleData(false)
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    try {
      const remaining = sessions.filter(s => s.id !== id)
      localStorage.setItem('designmuse_sessions', JSON.stringify(remaining))
    } catch { /* noop */ }
  }, [sessions])

  const startNewSession = useCallback(() => {
    setProjectBrief({ projectType: '', targetAudience: '', stylePreferences: [], keywords: [], constraints: '' })
    setIdeationResult(null)
    setChatMessages([])
    setCurrentSessionId(generateId())
    setSessionId(generateId())
    setExpandedConcept(null)
    setGenerateError(null)
    setShowSampleData(false)
    setCurrentView('workspace')
  }, [])

  // Find matching visual prompt for a concept
  const getVisualPromptForConcept = useCallback((conceptName: string): VisualPrompt | undefined => {
    if (!displayResult || !Array.isArray(displayResult.visual_prompts)) return undefined
    return displayResult.visual_prompts.find(vp => vp?.concept_name === conceptName)
  }, [displayResult])

  const safeConcepts = Array.isArray(displayResult?.concepts) ? displayResult.concepts : []
  const safeTrends = Array.isArray(displayResult?.trends) ? displayResult.trends : []

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* ============ SIDEBAR ============ */}
        <aside className={`${sidebarOpen ? 'w-56' : 'w-0'} flex-shrink-0 bg-card border-r border-border transition-all duration-300 overflow-hidden flex flex-col`}>
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                <HiPaintBrush className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h1 className="text-sm font-bold font-serif tracking-tight">DesignMuse</h1>
                <p className="text-[10px] text-muted-foreground">AI Ideation Assistant</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            <button onClick={() => setCurrentView('workspace')} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === 'workspace' ? 'bg-accent/15 text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
              <HiSparkles className="w-4 h-4" />
              Workspace
            </button>
            <button onClick={() => setCurrentView('history')} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentView === 'history' ? 'bg-accent/15 text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
              <FiClock className="w-4 h-4" />
              History
              {sessions.length > 0 && (
                <span className="ml-auto text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{sessions.length}</span>
              )}
            </button>
          </nav>

          {/* Agent Status */}
          <div className="p-3 border-t border-border">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Agents</p>
            <div className="space-y-1.5">
              {AGENTS_INFO.map(agent => (
                <div key={agent.id} className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <span className="text-[10px] text-muted-foreground truncate">{agent.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* ============ MAIN AREA ============ */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card/50">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-secondary/50">
                <TbLayoutSidebar className="w-4 h-4" />
              </button>
              <Separator orientation="vertical" className="h-5" />
              <h2 className="text-sm font-semibold">
                {currentView === 'workspace' ? 'Ideation Workspace' : 'Session History'}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {currentView === 'workspace' && ideationResult && (
                <Button variant="outline" size="sm" onClick={saveSession} className="text-xs border-border">
                  <FiBookmark className="w-3.5 h-3.5 mr-1.5" /> Save Session
                </Button>
              )}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} className="data-[state=checked]:bg-accent" />
              </div>
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 flex overflow-hidden">
            {currentView === 'history' ? (
              <div className="flex-1 overflow-y-auto">
                <SessionHistoryView
                  sessions={sessions}
                  onLoadSession={loadSession}
                  onDeleteSession={deleteSession}
                  onGoToWorkspace={startNewSession}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  filterType={filterType}
                  setFilterType={setFilterType}
                />
              </div>
            ) : (
              <>
                {/* Workspace Main Content */}
                <div className={`flex-1 overflow-y-auto transition-all duration-300 ${isChatOpen ? '' : ''}`}>
                  <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
                    {/* Project Brief Form */}
                    <Card className="bg-card border-border shadow-md">
                      <CardHeader className="pb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center">
                            <HiPaintBrush className="w-3.5 h-3.5 text-accent" />
                          </div>
                          <div>
                            <CardTitle className="text-base font-bold font-serif">Project Brief</CardTitle>
                            <CardDescription className="text-xs">Define your design project to generate creative concepts</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Project Type */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Project Type *</Label>
                          <Select value={projectBrief.projectType} onValueChange={(v) => setProjectBrief(prev => ({ ...prev, projectType: v }))}>
                            <SelectTrigger className="bg-secondary/50 border-border">
                              <SelectValue placeholder="Select project type..." />
                            </SelectTrigger>
                            <SelectContent>
                              {PROJECT_TYPES.map(t => (
                                <SelectItem key={t} value={t}>{t}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Target Audience */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Target Audience *</Label>
                          <Textarea
                            value={projectBrief.targetAudience}
                            onChange={(e) => setProjectBrief(prev => ({ ...prev, targetAudience: e.target.value }))}
                            placeholder="Describe your target audience, demographics, and psychographics..."
                            className="bg-secondary/50 border-border text-sm min-h-[60px] resize-none"
                          />
                        </div>

                        {/* Style Preferences */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Style Preferences</Label>
                          <TagInput
                            tags={projectBrief.stylePreferences}
                            setTags={(t) => setProjectBrief(prev => ({ ...prev, stylePreferences: t }))}
                            suggestions={STYLE_SUGGESTIONS}
                            placeholder="Type or select styles..."
                          />
                        </div>

                        {/* Keywords */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium">Keywords / Mood Words</Label>
                          <TagInput
                            tags={projectBrief.keywords}
                            setTags={(t) => setProjectBrief(prev => ({ ...prev, keywords: t }))}
                            suggestions={KEYWORD_SUGGESTIONS}
                            placeholder="Type or select mood words..."
                          />
                        </div>

                        {/* Constraints */}
                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-muted-foreground">Constraints (Optional)</Label>
                          <Input
                            value={projectBrief.constraints}
                            onChange={(e) => setProjectBrief(prev => ({ ...prev, constraints: e.target.value }))}
                            placeholder="Any specific constraints or requirements..."
                            className="bg-secondary/50 border-border text-sm"
                          />
                        </div>
                      </CardContent>
                      <CardFooter className="pt-0">
                        <Button
                          onClick={handleGenerate}
                          disabled={isGenerating || !projectBrief.projectType || !projectBrief.targetAudience}
                          className="bg-accent text-accent-foreground hover:bg-accent/90 w-full font-semibold text-sm shadow-lg shadow-accent/20"
                        >
                          {isGenerating ? (
                            <span className="flex items-center gap-2">
                              <HiSparkles className="w-4 h-4 animate-spin" />
                              Generating Concepts...
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <HiSparkles className="w-4 h-4" />
                              Generate Concepts
                            </span>
                          )}
                        </Button>
                      </CardFooter>
                    </Card>

                    {/* Error */}
                    {generateError && (
                      <Card className="bg-destructive/10 border-destructive/30">
                        <CardContent className="py-4 flex items-center justify-between">
                          <p className="text-sm text-destructive-foreground">{generateError}</p>
                          <Button variant="outline" size="sm" onClick={handleGenerate} className="text-xs border-destructive/30">
                            Retry
                          </Button>
                        </CardContent>
                      </Card>
                    )}

                    {/* Loading */}
                    {isGenerating && <LoadingSkeletons />}

                    {/* Results */}
                    {displayResult && !isGenerating && (
                      <div className="space-y-6">
                        {/* Executive Summary */}
                        {displayResult.executive_summary && (
                          <Card className="bg-card border-border shadow-md">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <FiEye className="w-4 h-4 text-accent" />
                                <CardTitle className="text-sm font-bold font-serif">Executive Summary</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="text-sm leading-relaxed text-foreground/90">
                                {renderMarkdown(displayResult.executive_summary)}
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Trend Chips */}
                        <TrendChips trends={safeTrends} />

                        {/* Concepts Grid */}
                        {safeConcepts.length > 0 && (
                          <div>
                            <div className="flex items-center gap-2 mb-4">
                              <HiSwatch className="w-4 h-4 text-accent" />
                              <h3 className="text-sm font-semibold text-foreground tracking-wide uppercase">Creative Concepts</h3>
                              <span className="text-xs text-muted-foreground ml-1">({safeConcepts.length})</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {safeConcepts.map((concept, i) => (
                                <ConceptCardComponent
                                  key={i}
                                  concept={concept}
                                  visualPrompt={getVisualPromptForConcept(concept?.concept_name ?? '')}
                                  isExpanded={expandedConcept === i}
                                  onToggle={() => setExpandedConcept(expandedConcept === i ? null : i)}
                                  index={i}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Visual Prompts Summary Tab */}
                        {Array.isArray(displayResult?.visual_prompts) && displayResult.visual_prompts.length > 0 && (
                          <Card className="bg-card border-border shadow-md">
                            <CardHeader className="pb-2">
                              <div className="flex items-center gap-2">
                                <BiPalette className="w-4 h-4 text-accent" />
                                <CardTitle className="text-sm font-bold font-serif">All Color Palettes</CardTitle>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-5">
                                {displayResult.visual_prompts.map((vp, i) => (
                                  <div key={i}>
                                    <p className="text-xs font-semibold mb-2">{vp?.concept_name ?? `Prompt ${i + 1}`}</p>
                                    <div className="flex gap-2 items-start">
                                      {Array.isArray(vp?.color_palette) && vp.color_palette.map((color, j) => (
                                        <div key={j} className="flex flex-col items-center gap-1">
                                          <div className="w-12 h-12 rounded-lg border border-border shadow-sm" style={{ backgroundColor: color?.hex_code ?? '#888' }} />
                                          <span className="text-[9px] text-muted-foreground font-mono">{color?.hex_code ?? ''}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    )}

                    {/* Empty state when no results and not loading */}
                    {!displayResult && !isGenerating && !showSampleData && (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                          <HiSparkles className="w-8 h-8 text-accent/50" />
                        </div>
                        <h3 className="text-base font-semibold mb-1">Ready to Brainstorm</h3>
                        <p className="text-sm text-muted-foreground max-w-sm mx-auto">Fill in the project brief above and generate creative concepts powered by AI trend analysis, concept generation, and visual prompt creation.</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat Panel */}
                {isChatOpen && (
                  <div className="w-80 lg:w-96 flex-shrink-0 hidden md:flex">
                    <ChatPanel
                      isOpen={isChatOpen}
                      onToggle={() => setIsChatOpen(!isChatOpen)}
                      messages={displayMessages}
                      chatInput={chatInput}
                      setChatInput={setChatInput}
                      onSend={handleChatSend}
                      isSending={isChatSending}
                    />
                  </div>
                )}

                {/* Mobile Chat overlay */}
                {isChatOpen && (
                  <div className="fixed inset-0 z-50 md:hidden bg-background">
                    <ChatPanel
                      isOpen={isChatOpen}
                      onToggle={() => setIsChatOpen(false)}
                      messages={displayMessages}
                      chatInput={chatInput}
                      setChatInput={setChatInput}
                      onSend={handleChatSend}
                      isSending={isChatSending}
                    />
                  </div>
                )}

                {/* Chat toggle FAB */}
                {!isChatOpen && (
                  <button onClick={() => setIsChatOpen(true)} className="fixed right-4 bottom-20 z-40 p-3 bg-accent text-accent-foreground rounded-full shadow-lg shadow-accent/30 hover:shadow-accent/50 transition-all hover:scale-105">
                    <FiMessageSquare className="w-5 h-5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
