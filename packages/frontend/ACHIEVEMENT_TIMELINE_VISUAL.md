# Achievement Timeline Component - Visual Reference

## Component Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  Achievement Timeline                    [Platform ▼] [Game ▼]  │
│  20 achievements                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ●─┐                                                             │
│  │ │  ┌──────────────────────────────────────────────────┐     │
│  │ └──│ First Blood                        [Very Rare]   │     │
│  │    │ Elden Ring                                       │     │
│  │    │ steam                          Jan 20, 2025      │     │
│  │    └──────────────────────────────────────────────────┘     │
│  │                                                               │
│  ●─┐                                                             │
│  │ │  ┌──────────────────────────────────────────────────┐     │
│  │ └──│ Master Explorer                    [Rare]        │     │
│  │    │ The Witcher 3                                    │     │
│  │    │ steam                          Jan 19, 2025      │     │
│  │    └──────────────────────────────────────────────────┘     │
│  │                                                               │
│  ●─┐                                                             │
│  │ │  ┌──────────────────────────────────────────────────┐     │
│  │ └──│ Victory Royale                     [Uncommon]    │     │
│  │    │ Fortnite                                         │     │
│  │    │ epic                           Jan 18, 2025      │     │
│  │    └──────────────────────────────────────────────────┘     │
│  │                                                               │
│  ●─┐                                                             │
│    │  ┌──────────────────────────────────────────────────┐     │
│    └──│ Level 50                           [Common]      │     │
│       │ Destiny 2                                        │     │
│       │ steam                          Jan 17, 2025      │     │
│       └──────────────────────────────────────────────────┘     │
│                                                                   │
│  [Scroll for more...]                                           │
└─────────────────────────────────────────────────────────────────┘
```

## Color Scheme

### Rarity Badges

- **Very Rare** (< 5%): 🟡 Amber/Gold (`bg-amber-500`)
- **Rare** (5-20%): 🟣 Purple (`bg-purple-500`)
- **Uncommon** (20-50%): 🔵 Blue (`bg-blue-500`)
- **Common** (≥ 50%): 🟢 Green (`bg-green-500`)
- **Unknown**: ⚫ Gray (`bg-gray-500`)

### Timeline Elements

- Timeline dots: 🟣 Purple (`bg-purple-500`)
- Timeline line: White with 20% opacity (`border-white/20`)
- Card background: Translucent white with backdrop blur (Liquid Glass)
- Hover effect: Increased white opacity (`hover:bg-white/10`)

## Filter Dropdowns

### Platform Filter

```
┌─────────────────────┐
│ All Platforms    ▼  │
├─────────────────────┤
│ All Platforms       │
│ STEAM               │
│ PSN                 │
│ XBOX                │
│ RIOT                │
│ EPIC                │
│ UBISOFT             │
│ NINTENDO            │
└─────────────────────┘
```

### Game Filter

```
┌─────────────────────┐
│ All Games        ▼  │
├─────────────────────┤
│ All Games           │
│ Elden Ring          │
│ The Witcher 3       │
│ Fortnite            │
│ Destiny 2           │
│ ...                 │
└─────────────────────┘
```

## States

### Loading State

```
┌─────────────────────────────────────────┐
│  Achievement Timeline                   │
├─────────────────────────────────────────┤
│                                         │
│         Loading achievements...         │
│              (animated)                 │
│                                         │
└─────────────────────────────────────────┘
```

### Error State

```
┌─────────────────────────────────────────┐
│  Achievement Timeline                   │
├─────────────────────────────────────────┤
│                                         │
│      Failed to load achievements        │
│              (red text)                 │
│                                         │
└─────────────────────────────────────────┘
```

### Empty State (No Achievements)

```
┌─────────────────────────────────────────┐
│  Achievement Timeline                   │
├─────────────────────────────────────────┤
│                                         │
│      No achievements unlocked yet       │
│           (gray text)                   │
│                                         │
└─────────────────────────────────────────┘
```

### Empty State (Filtered)

```
┌─────────────────────────────────────────┐
│  Achievement Timeline  [PSN ▼] [All ▼] │
├─────────────────────────────────────────┤
│                                         │
│  No achievements found with current     │
│            filters                      │
│           (gray text)                   │
│                                         │
└─────────────────────────────────────────┘
```

## Responsive Behavior

### Desktop (≥ 1024px)

- Filters displayed horizontally in top-right
- Full timeline with all details visible
- Hover effects active

### Tablet (768px - 1023px)

- Filters may wrap to second row
- Timeline remains vertical
- Touch-friendly spacing

### Mobile (< 768px)

- Filters stack vertically
- Full-width layout
- Touch-optimized interactions
- Reduced padding for space efficiency

## Scrollbar Styling

Custom scrollbar for Liquid Glass theme:

- Width: 8px
- Track: Translucent white (5% opacity)
- Thumb: Translucent white (20% opacity)
- Thumb hover: Translucent white (30% opacity)
- Rounded corners (4px border-radius)

## Animation Details

### Timeline Dots

- Smooth appearance with fade-in
- Subtle pulse on hover (future enhancement)

### Achievement Cards

- Smooth hover transition (150ms)
- Background opacity increases on hover
- Maintains Liquid Glass aesthetic

### Loading State

- Pulsing animation on loading text
- Smooth fade-in when content loads

## Accessibility Features

- Semantic HTML structure
- Proper select elements for filters
- Readable text contrast (white on translucent backgrounds)
- Keyboard navigable dropdowns
- Screen reader friendly labels
- Focus indicators on interactive elements

## Integration in Dashboard

The component appears in the main dashboard in a 2-column grid:

```
┌─────────────────────────────────────────────────────────────┐
│                    Gaming Analytics Dashboard                │
├─────────────────────────────────────────────────────────────┤
│  [Stats Cards: Playtime | Games | Achievements]             │
├─────────────────────────────────────────────────────────────┤
│  [Your Platforms Section]                                    │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────┐  ┌──────────────────────┐        │
│  │  Playtime Pie Chart  │  │ Achievement Timeline │        │
│  │                      │  │                      │        │
│  │    [Chart Display]   │  │  [Timeline Display]  │        │
│  │                      │  │                      │        │
│  └──────────────────────┘  └──────────────────────┘        │
├─────────────────────────────────────────────────────────────┤
│  [More Charts Coming Soon]                                   │
└─────────────────────────────────────────────────────────────┘
```

## Technical Notes

- Component uses React hooks (useState, useEffect)
- API calls made via axios through custom api utility
- Filters trigger new API requests with query parameters
- Maximum 20 achievements displayed (backend limit)
- Chronological order maintained (most recent first)
- Efficient re-rendering with proper dependencies
