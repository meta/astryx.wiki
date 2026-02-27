# XDS Open Source Bug Bash

**Date:** Thursday, February 26, 2026 · 3:00 – 4:00 PM PT
**Attendees:** Cindy Zhang, Ruby Cheung, Andrey Goder, DJ Petersen

---

## Purpose

Pre-soft-launch quality audit of all XDS OSS components. As Andrey noted: first impressions matter a lot. We want to catch obvious bugs, inconsistencies, and gaps before external eyes see the library.

---

## Bug Bash Criteria

For each component, check the following:

### 1. Visual Correctness
- Does the component look as expected? (matches design spec)
- Are all visual states correct? (hover, focus, active, disabled, error)
- Does it look right in both light and dark themes?
- Is spacing/padding consistent with design system tokens?

### 2. Storybook Coverage
- Does the component have storybook examples?
- Do all props have reasonable examples/stories?
- Are edge cases demonstrated? (empty state, long text, overflow)
- Do interactive stories work correctly?

### 3. Prop API Consistency
- Are prop names consistent with other XDS components?
- Are prop types correct and well-typed?
- Do default values make sense?
- Are required vs optional props appropriate?

### 4. Accessibility
- Does the component have proper ARIA attributes?
- Is keyboard navigation working?
- Does it work with screen readers?
- Are focus states visible?

### 5. Responsive Behavior
- Does the component handle different container widths?
- Does text truncate/wrap appropriately?
- Are touch targets adequate on mobile viewports?

### 6. Documentation
- Is the component exported and discoverable via CLI?
- Are prop descriptions clear and accurate?
- Are there usage guidelines or notes where needed?

### 7. Edge Cases
- Empty/missing props — does it degrade gracefully?
- Very long content — does it handle overflow?
- Rapid interactions — no flickering or race conditions?
- SSR compatibility — no hydration mismatches?

---

## Component Checklist

All engineering reviews completed. Design reviews in progress.

| OS Component | WWW Component | Eng Review | Notes |
|---|---|---|---|
| AppShell | XDSPage | Cindy Zhang ✅ | Thoughts on the component name? |
| Avatar | XDSProfilePicture / XDSProfilePictureWithStatus | Andrey Goder ✅ | Name change, merge components, icon in status dot |
| Badge | XDSBadge | Ed Jamal ✅ | |
| Banner | XDSBanner / XDSPageBanner | Ed Jamal ✅ | |
| Button | XDSButton | Ed Jamal ✅ | Added 3rd size, text to medium+bold |
| Calendar | — | Cindy Zhang ✅ | |
| Dialog | XDSModal | Ed Jamal ✅ | Name change |
| DropdownMenu | XDSAIDropdownMenu.beta | Ed Jamal ✅ | |
| EmptyState | XDSEmptyState | Ed Jamal ✅ | |
| Icon | XDSIcon | Ed Jamal ✅ | |
| Link | XDSLink | Ed Jamal ✅ | |
| List | XDSList | Ed Jamal ✅ | |
| ProgressBar | XDSMeter | Andrey Goder ✅ | Name change |
| Skeleton | XDSGlimmer | Andrey Goder ✅ | Name change |
| Spinner | XDSSpinner | Andrey Goder ✅ | |
| StatusDot | XDSStatusDot | Andrey Goder ✅ | |
| Switch | XDSSwitch | Andrey Goder ✅ | |
| Table | XDSTable | Andrey Goder ✅ | |
| Token | XDSToken | Andrey Goder ✅ | |
| AspectRatio | XDSMedia | Cindy Zhang ✅ | |
| Card | XDSCard | Ed Jamal ✅ | Updated container padding to 16px |
| Center | — | Ed Jamal ✅ | |
| Divider | XDSHorizontalDivider / XDSVerticalDivider | Andrey Goder ✅ | Merged components |
| Grid | XDSCardGrid.beta / XDSPageGridContent | Cindy Zhang ✅ | Merged components |
| Layout | XDSPageLayout | Cindy Zhang ✅ | |
| Section | XDSSection / XDSPageSection | Cindy Zhang ✅ | Merged components |
| Stack (StackItem) | XDSPageSectionStack.alpha | Cindy Zhang ✅ | |
| Vstack | XDSVStack | Cindy Zhang ✅ | |
| Hstack | XDSHStack | Cindy Zhang ✅ | |
| CheckboxInput | XDSCheckboxInput | Cindy Zhang ✅ | |
| DateInput | XDSDatePicker / XDSDateRangePicker / XDSDateTimePicker / XDSDateTimeRangePicker | Cindy Zhang ✅ | Merged components |
| Field | — | Cindy Zhang ✅ | |
| NumberInput | XDSNumberInput | DJ Petersen ✅ | |
| RadioList | XDSRadioList | DJ Petersen ✅ | |
| Selector | XDSSelector | Cindy Zhang ✅ | |
| Slider | XDSSlider / XDSDoubleSlider | Cindy Zhang ✅ | Merged components |
| TextArea | XDSTextArea | Ed Jamal ✅ | |
| TextInput | XDSTextInput | Ed Jamal ✅ | |
| TimeInput | XDSTimeInput | Cindy Zhang ✅ | |
| Breadcrumbs | XDSBreadcrumbs | Cindy Zhang ✅ | |
| SideNav | XDSPageNav | Cindy Zhang ✅ | |
| TabList | XDSTabItem / XDSTabGroup | Cindy Zhang ✅ | Underline only spans the text |
| TopNav | XDSPageTopNav | Cindy Zhang ✅ | |
| Collapsible | XDSCollapsibleSection.alpha | Cindy Zhang ✅ | |
| Text | XDSText | Cindy Zhang ✅ | |

---

## Bug Log

Severity scale:
- **P0 - Broken:** Component doesn't render or crashes
- **P1 - Major:** Significant visual or functional bug
- **P2 - Minor:** Cosmetic issue or missing story
- **P3 - Nit:** Naming inconsistency, minor doc improvement

### P0 — Broken

| Component | Description | Found By |
|---|---|---|
| Text | Storybook controls for size don't seem to be working | Cindy Zhang |
| TabList | Size selector in storybook isn't working | Cindy Zhang |
| SideNav | title should have same visual interactive area as nav items (8px from edge instead of 4px) | Cindy Zhang |
| SideNav | Using inline `style={width: 16, …}` on icon when should be using `width={16}` etc. | Cindy Zhang |
| Breadcrumbs | Leaf node appears offset and not vertically centered with rest of the nodes | Cindy Zhang |
| TimeInput (Field) | `isLabelHidden` should also hide the description | Cindy Zhang |
| Form elements | Any elements in Form category need consistent props, especially if using Field. Some missing `description` like XDSSlider | Cindy Zhang |
| Field | Examples need to show visible inputs even as demo example inputs | Cindy Zhang |
| Field | Needs examples of status variants | Cindy Zhang |
| Spinner | Description in storybook is weird AI-generated stuff | Andrey Goder |
| Skeleton | Missing storybook description | Andrey Goder |
| Dialog | Scrolling content example does not scroll | Theodore Mcdonald |
| Grid | `minChildWidth` also affects actual width of children instead of just min width | Cindy Zhang |
| AppShell | `initialIsSideNavCollapsed` is missing controls | Cindy Zhang |
| AppShell | Top nav is missing controls | Cindy Zhang |
| AppShell | In AutoHeight example the sidenav is cut off | Cindy Zhang |

### P1 — Major

| Component | Description | Found By |
|---|---|---|
| ProgressBar | Does it need xstyle prop or should that be removed? | Andrey Goder |
| Breadcrumbs | Needs an example where `isCurrent` is not the last node | Cindy Zhang |
| Breadcrumb | Text not centered | Ruby Cheung |
| Breadcrumb | Missing chevron variant | Ruby Cheung |
| Badge | Height should be 20px. Currently off-centered 24.5px | Ernest Tien |
| Token | LR padding should be 8px not 12px | Ernest Tien |
| Card | Make boundaries always divider colored instead of trying to make it special on top of wash | Cindy Zhang |
| Card | Update examples to show on top of wash and surface sections | Cindy Zhang |
| DateInput | Disable auto complete? | Cindy Zhang |
| Calendar | On hover range preview also needs to work with keyboard/focus on grid items | Cindy Zhang |

### P2 — Minor

| Component | Description | Found By |
|---|---|---|
| Text | Issues with example code display parsing at the top | Cindy Zhang |
| Text | Form example should use actual inputs (or remove for now) | Cindy Zhang |
| Collapsible | Issues with example code display parsing at the top | Cindy Zhang |
| Collapsible | Arrows are in the wrong direction | Ruby Cheung |
| Collapsible | Extra 4px top/bottom padding around text and button | Ruby Cheung |
| TopNav | Code example at top of storybook has display parsing issue | Cindy Zhang |
| SideNav | Issues with example code display parsing at the top | Cindy Zhang |
| SideNav | Needs visual adjustment when icon not provided in header | Cindy Zhang |
| Avatar | Unclear purpose of `fallbackSrc` | Andrey Goder |
| Avatar | Large size much bigger than medium — nothing in between | Andrey Goder |
| Badge | Font weight + type different, height more in OOS version | Ed Jamal |
| Button | Hover state very difficult to see on primary | Theodore Mcdonald |
| Dialog | Changing width/isShown/purpose in storybook doesn't change component | Ed Jamal |
| Dialog | Custom position says top:100px right:20px but visually left:0px | Theodore Mcdonald |
| Banner | 'Set Object' buttons cause React error #31 | Ed Jamal |
| DropdownMenu | Item height higher than XDS version; storybook controls don't work | Ed Jamal |
| Switch | No example for `isLoading` prop | Andrey Goder |
| StatusDot | Description in storybook could be cleaned up | Andrey Goder |
| Spinner | Should there be a way to render label with spinner? | Andrey Goder |
| NumberInput | Controlled value doesn't appear to update while editing in storybook | DJ Petersen |
| CheckboxInput | Needs dark treatment when loading | DJ Petersen |
| TextArea | Can't set error/warning message when status is error/warning | Ed Jamal |
| TextInput | `onChange` vs `onChangeAction` naming confusing | Ed Jamal |
| Inputs | Labels should be medium, label and description should be secondary | Ruby Cheung |
| Slider | Dragging outside bounds and returning makes drag state persist | Theodore Mcdonald |
| Tab | Underline is different weights | Ruby Cheung |
| Section | Multiple story improvements needed (inside/outside containers, surface vs wash backgrounds) | Cindy Zhang |
| AspectRatio | Match example size variations from XDSMedia internally | Cindy Zhang |
| AppShell | Example code at top is malformed | Cindy Zhang |
| HStack/VStack | Props all the same (hAlign/vAlign) — maybe consolidate into just Stack | Cindy Zhang |

### P3 — Nits

| Component | Description | Found By |
|---|---|---|
| Collapsible | `onValueChange` vs `onChange` — review API standards | Cindy Zhang |
| Divider | Storybook description could be cleaned up | — |
| Divider | Does this want xstyle prop? | — |
| Avatar | 'No button no name' uses filled icon; guidance was outline | Theodore Mcdonald |
| Switch | Bunch of "labelFoo" props — should these be combined? | Andrey Goder |
| Field | Should `isRequired` + `isOptional` merge into single enum? | Andrey Goder |
| Table | Density version names too fancy — maybe sm/md/lg | Andrey Goder |
| Table | Very basic, missing most XDSTable features from www | Andrey Goder |
| Skeleton | Should `radius` be renamed `borderRadius`? | Andrey Goder |
| Dialog | Border under header/above footer doesn't exist in www; extra padding | Theodore Mcdonald |
| Dialog | Confirmation dialog 'delete' button is full width | Theodore Mcdonald |
| List | Radius on lists is 4px instead of 8px | Ernest Tien |
| List | Divider lists has extra bottom padding | Ernest Tien |
| LeftNav | Need 2px gap between page nav items | Ernest Tien |
| CheckboxInput | Should content be top-aligned when there's a description? | Cindy Zhang |
| StackItem | Don't need separate story page — merge into Stack story | Cindy Zhang |
| Layout | Component list in story includes Card/Section which aren't part of layout system | Cindy Zhang |

### TBD — Needs Decision

| Component | Description | Found By |
|---|---|---|
| All components | How to deal with xstyle? Maybe rename like `stylexOverrides`. Review all usages and convert common patterns (margin, width, height) to props | Cindy Zhang |
| Selector | Need multi selector and search. Make search default if >10 items. Try to combine into one component | Cindy Zhang |
| Time/Date inputs | Should we use Temporal (+ polyfill)? Decision: change all Date usages to Temporal with polyfill | Cindy Zhang |
| Switch | Color in dark mode doesn't look right (too faint) | Andrey Goder |
| StatusDot | Has xstyle prop — should we support that? | — |
| StatusDot | Examples with label require setting label in two places — needs better UX | — |
| ProgressBar | Weird junk in storybook description | Andrey Goder |

---

## Notes

- Focus on components most likely to be used first by early adopters.
- Prioritize Button, TextInput, Dialog, Table, Avatar, Card, Banner as high-traffic components.
- If a component is fundamentally broken, file a GitHub issue immediately.

---

_Source: [Google Doc](https://docs.google.com/document/d/1fUQSuVCmCKbWB079zf8Y3rCAEA8er2C8enx1AY4jG48/edit)_
