# Codecurrent Modular Components (new-frontend branch)

This branch introduces a modular component architecture for Codecurrent's frontend.

## Directory Structure

```
components/
├── landing.js       # LandingPageComponent - Standalone landing page
├── router.js        # AppRouter - Navigation between landing and main app
└── README.md        # This file
```

## Components

### LandingPageComponent (`landing.js`)

The landing page as a reusable React component. Can be used independently or integrated with the main app.

**Props:**
- `onStartAnalysis(repo, token, authMethod, privateKey)` - Callback when user starts analysis
- `Icon` - Icon component for rendering icons
- `steps` - Array of workflow steps `[[iconName, title, description], ...]`
- `features` - Array of features `[[iconName, title, description], ...]`
- `sampleReports` - Array of sample reports
- `useCases` - Array of use cases

**Example:**
```javascript
React.createElement(LandingPageComponent, {
  onStartAnalysis: (repo, token, authMethod) => { /* ... */ },
  Icon: IconComponent,
  steps: stepsArray,
  features: featuresArray,
})
```

### AppRouter (`router.js`)

Router component that manages navigation between landing page and main app.

**Props:**
- `landingComponent` - LandingPageComponent or replacement
- `mainAppComponent` - Main App component
- `Icon`, `steps`, `features`, `sampleReports`, `useCases` - Props to pass to landing page

**Features:**
- Conditional rendering based on app state
- Passes initial repo/token to main app
- Allows "Back to Landing" navigation from main app

## Integration with index.html

The components are loaded as separate scripts in `index.html`:

```html
<div id="root"></div>
<!-- Modular Components (new-frontend branch) -->
<script src="components/landing.js"></script>
<script src="components/router.js"></script>
<script type="text/babel">
  // Main app code...
</script>
```

The root component is now `AppRouter` instead of `App`:

```javascript
ReactDOM.createRoot(document.getElementById('root')).render(
  React.createElement(ErrorBoundary, null,
    React.createElement(AppRouter, {
      landingComponent: LandingPageComponent,
      mainAppComponent: App,
      Icon: Icon,
      // ... props
    })
  )
);
```

## Benefits

✅ **Modularity**: Landing page is now independent and reusable
✅ **Clean Separation**: UI concerns separated from business logic
✅ **Testability**: Components can be tested independently
✅ **Maintainability**: Easier to update and extend
✅ **A/B Testing**: Can easily swap landing components
✅ **Future-Ready**: Foundation for further modularization

## Future Improvements

- [ ] Extract more components (Analyzer, Graph Visualization, etc.)
- [ ] Move to separate build system for component bundling
- [ ] Add component prop validation (TypeScript or PropTypes)
- [ ] Create component library documentation site
- [ ] Add E2E tests for routing
- [ ] Performance optimization with code splitting

## Migration Path

**Current (exclusive-features):**
```
index.html (7195 lines, monolithic)
```

**New (new-frontend):**
```
index.html (imports components)
├── components/landing.js
└── components/router.js
```

**Future (next phase):**
```
Vite/React build system
├── src/components/Landing.jsx
├── src/components/App.jsx
├── src/components/Graph.jsx
└── src/index.jsx
```

## Notes

- Components use plain React without JSX syntax (for inline compatibility)
- No external dependencies required beyond React
- Components follow the existing Codecurrent styling and design system
- All state management remains centralized in router component
