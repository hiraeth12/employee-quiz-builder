# UI Animation Enhancement: Language & Difficulty Selectors

## Objective

Implement smooth, modern, and playful selection transition animations for the **Language** and **Difficulty** segmented controls using the existing Motion library (Framer Motion).

The animation should communicate the transition between selected options through a fluid sliding indicator rather than simply switching background colors instantly.

## Required Skills

Read and apply the following installed skills before implementation:

**Primary:**

- `animate-ui` — Motion-based UI animations and interaction patterns.
- `impeccable` — Frontend polish and animation refinement.
- `antislop-ui` — Avoid generic or excessive animation patterns.
- `ui-ux-pro-max` — Interaction design and motion guidelines.

**Supporting:**

- `design-system` — Preserve existing design tokens.
- `web-design-guidelines` — Accessibility and usability.
- `playwright-cli` — Browser-based animation verification.

Use the project-level skills whenever available. Read their actual instructions before making changes.

## 1. Language Selector Animation

Target component: Language fieldset.

Available options:

- English (EN)
- Bahasa (ID)

### Required Animation

Implement a shared animated active background using Motion's `layoutId` or an equivalent layout animation technique.

Expected behavior:

1. When English is selected, a white active indicator sits behind the English option.
2. When Bahasa is clicked, the active indicator smoothly slides horizontally to Bahasa.
3. When English is selected again, the indicator slides back.
4. The movement should feel fluid and continuous, not like a sudden background replacement.

### Visual Treatment

- Keep the existing white active background.
- Preserve the subtle border and shadow.
- Use a spring-based transition with controlled bounce.
- Maintain the existing rounded corners.
- Keep text and badge colors synchronized with the active selection.
- Avoid animating the entire fieldset unnecessarily.

## 2. Difficulty Selector Animation

Target component: Difficulty fieldset.

Available options:

- Beginner
- Intermediate
- Advanced

### Required Animation

Apply the same shared animated active indicator pattern as the Language selector.

Expected behavior:

1. Selecting Beginner moves the indicator to the first segment.
2. Selecting Intermediate smoothly moves it to the middle segment.
3. Selecting Advanced moves it to the last segment.
4. Moving between any two options should produce a smooth horizontal transition.

### Visual Treatment

- Use the same animation language as the Language selector.
- Preserve the existing white active background, subtle shadow, and border.
- Keep all three options equally sized.
- Ensure the indicator adapts to the width of each segment.
- Avoid independent entrance animations for each button.

## 3. Motion Specifications

Use Motion's shared layout animation approach.

Preferred implementation:

- `motion.button` for interactive options.
- A shared `layoutId` for the active background within each segmented control.
- `layout` animation where necessary.
- Spring-based transitions.

Suggested spring configuration:

```tsx
transition={{
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.7,
}}
```

Animation characteristics:

- Smooth horizontal movement.
- Subtle spring response.
- Minimal overshoot.
- No excessive bouncing.
- No flashing or flickering.
- No layout shifts.

Use separate `layoutId` values for Language and Difficulty to prevent animation interference between the two fieldsets.

## 4. Typography & Badge Transitions

Animate the text and badge state subtly when the selection changes.

- Active text should transition to `text-blue-800`.
- Inactive text should remain `text-slate-700`.
- Language badges should transition between their existing active and inactive backgrounds.
- Use short color transitions around 150–200ms.
- Do not animate font size or font weight in a way that causes layout shifts.

## 5. Technical Constraints

- Reuse the existing Motion dependency if already installed.
- Do not install additional animation libraries.
- Preserve `LANGUAGE_OPTIONS` and `DIFFICULTIES`.
- Preserve existing `input.language` and `input.difficulty` state management.
- Preserve `onChange` behavior.
- Preserve `aria-pressed`.
- Preserve disabled behavior through `isLoading`.
- Preserve keyboard accessibility and visible focus indicators.
- Keep the existing responsive Tailwind classes.
- Do not modify unrelated components or business logic.

## 6. Accessibility & Performance

- Respect `prefers-reduced-motion`.
- Disable or simplify spring animations when reduced motion is enabled.
- Ensure the active indicator does not intercept pointer events.
- Avoid unnecessary component remounting.
- Keep animation GPU-friendly.
- Ensure focus indicators remain visible above the animated background.

## 7. Implementation Workflow

1. Inspect the existing Motion dependency and project conventions.
2. Read the relevant installed skill instructions.
3. Identify the Language and Difficulty components.
4. Implement the shared active indicator using Motion.
5. Apply independent layout IDs to both selectors.
6. Preserve all existing interactions and styling.
7. Run the application.
8. Use Playwright to inspect transitions between every available option.
9. Verify responsive behavior and reduced-motion support.

## 8. Acceptance Criteria

- [ ] Language selection has a smooth sliding active indicator.
- [ ] Difficulty selection has a smooth sliding active indicator.
- [ ] Both selectors animate independently.
- [ ] Indicator dimensions adapt to each segment.
- [ ] Text and badge colors transition smoothly.
- [ ] Existing UI appearance is preserved.
- [ ] No flickering, jumping, or layout shifts.
- [ ] Reduced-motion preferences are respected.
- [ ] Keyboard interaction and accessibility remain intact.
- [ ] No unrelated components or business logic are modified.

## Final Instruction

The desired result should feel like a polished modern segmented control: fluid, responsive, slightly playful, and satisfying to interact with.

Prioritize the quality of the transition itself. Do not introduce unnecessary decorative animations, exaggerated bounce effects, or a complete redesign.

Implement the changes directly in the existing components and provide a concise summary of modified files and verification results.
