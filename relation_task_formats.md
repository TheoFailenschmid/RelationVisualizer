# Relation Task Formats for the Exam-Practice Tool

This file defines the **canonical JSON formats** for all supported task families and submodes.

Use these formats whenever you ask for a task to be created in chat.

---

## 1. Core idea

The app has **3 task families**:

- `closures`
- `composition`
- `structures`

Each family has **submodes**.

Top-level structure:

```json
{
  "family": "closures | composition | structures",
  "submode": "..."
}
```

---

## 2. Important rendering semantics

These rules are essential.

### 2.1 Closures
A closure task is always a relation on **one set**.
So every edge `(a,b)` must satisfy:

- `a ∈ set`
- `b ∈ set`

All answer options in closure multiple-choice are also relations on that **same set**.

---

### 2.2 Composition
A composition task has:

- `R ⊆ X × Y`
- `S ⊆ Y × Z`

The **answer relation** for `S ∘ R` is always a relation on:

- `X × Z`

That means:

- left potato = `X`
- right potato = `Z`
- every option edge must go **from X to Z**

### Critical validation rule for composition MC
If an answer option is rendered with arrows **inside one potato**, that is a renderer/model bug.

A composition MC option must always be drawn as:

- one left set container for `X`
- one right set container for `Z`
- arrows from the left container to the right container

### Note about surjectivity / non-surjectivity
It is completely normal that some elements in the target set have **no incoming arrow**.
That is **not a bug**.

What is a bug is:

- arrows inside the same set container
- options interpreted as relations on the wrong product
- rendering an `X × Z` option as if it were an internal relation on one set

---

### 2.3 Structures
A structures task is a relation on **one set**.
So every edge `(a,b)` must satisfy:

- `a ∈ set`
- `b ∈ set`

If the task also asks about `R ∘ R`, then `R ∘ R` is also on the **same set**.

---

## 3. Family: Closures

Supported submodes:

- `construct`
- `multiple-choice`
- `review` (optional/internal)

---

### 3.1 Closures / construct

Use this when the student should **build the closure manually**.

```json
{
  "family": "closures",
  "submode": "construct",
  "task": "reflexive",
  "set": ["1", "2", "3", "4"],
  "relation": [["1", "2"], ["2", "3"]],
  "layoutPreset": "irregular-exam",
  "seed": 12
}
```

#### Allowed values for `task`

- `reflexive`
- `symmetric`
- `transitive`

#### Meaning

- show only the original relation first
- student adds/removes candidate edges
- app checks against the mathematically correct closure

---

### 3.2 Closures / multiple-choice

Use this when the student should **choose the correct closure from several graph options**.

```json
{
  "family": "closures",
  "submode": "multiple-choice",
  "task": "transitive",
  "set": ["1", "2", "3", "4"],
  "relation": [["1", "2"], ["2", "3"]],
  "correctOptionId": "B",
  "options": [
    {
      "id": "A",
      "relation": [["1", "2"], ["2", "3"]]
    },
    {
      "id": "B",
      "relation": [["1", "2"], ["2", "3"], ["1", "3"]]
    },
    {
      "id": "C",
      "relation": [["1", "2"], ["2", "3"], ["3", "1"]]
    },
    {
      "id": "D",
      "relation": [["1", "2"], ["2", "3"], ["1", "4"]]
    }
  ],
  "layoutPreset": "irregular-exam",
  "seed": 12
}
```

#### Validation rule
Each option relation must also live on `set × set`.

#### Recommendation
Use `correctOptionId` instead of `isCorrect` on every option.
That keeps the truth in one place.

---

## 4. Family: Composition

Supported submodes:

- `construct`
- `multiple-choice`
- `review` (optional/internal)

---

### 4.1 Composition / construct

Use this when the student should **trace `S ∘ R` manually**.

```json
{
  "family": "composition",
  "submode": "construct",
  "X": ["1", "2", "3"],
  "Y": ["1", "2", "3"],
  "Z": ["1", "2", "3"],
  "R": [["1", "2"], ["2", "3"]],
  "S": [["2", "1"], ["3", "2"]],
  "allowTraceAssist": true
}
```

#### Meaning

- show given relation `R` as a mapping diagram from `X` to `Y`
- show given relation `S` as a mapping diagram from `Y` to `Z`
- show a blank answer workspace from `X` to `Z`
- student adds candidate edges for `S ∘ R`

---

### 4.2 Composition / multiple-choice

Use this when the student should **choose the correct composition relation**.

```json
{
  "family": "composition",
  "submode": "multiple-choice",
  "prompt": "Choose the correct composition S ∘ R",
  "X": ["1", "2", "3"],
  "Y": ["1", "2", "3"],
  "Z": ["1", "2", "3"],
  "R": [["1", "2"], ["2", "3"]],
  "S": [["2", "1"], ["3", "2"]],
  "correctOptionId": "C",
  "options": [
    {
      "id": "A",
      "relation": [["1", "2"]]
    },
    {
      "id": "B",
      "relation": [["2", "1"]]
    },
    {
      "id": "C",
      "relation": [["1", "1"], ["2", "2"]]
    },
    {
      "id": "D",
      "relation": [["1", "3"], ["3", "1"]]
    }
  ]
}
```

### Meaning of `options[*].relation`
Every option relation is a candidate relation on **`X × Z`**.

So each edge `(a,b)` must satisfy:

- `a ∈ X`
- `b ∈ Z`

### Required renderer behavior
Each answer option must be rendered as:

- left set = `X`
- right set = `Z`
- arrows from left to right

Never render MC composition options as arrows inside a single set container.

---

## 5. Family: Structures

Supported submodes:

- `true-false`
- `multiple-choice`
- `review` (optional/internal)

---

### 5.1 Structures / true-false

Use this when the student should answer property questions about `R` and optionally `R ∘ R`.

```json
{
  "family": "structures",
  "submode": "true-false",
  "set": ["1", "2", "3", "4", "5", "6", "7", "8"],
  "relation": [["1", "2"], ["2", "3"], ["3", "4"]],
  "askAboutSquaredRelation": true,
  "layoutPreset": "polygon",
  "seed": 7
}
```

#### Meaning

The app should ask T/F questions such as:

For `R`:
- reflexive?
- transitive?
- antisymmetric?
- antireflexive?
- symmetric? (optional)

For `R ∘ R`:
- reflexive?
- transitive?
- symmetric?
- antisymmetric?
- antireflexive?

---

### 5.2 Structures / multiple-choice

Use this when the student should choose the correct graph for a derived relation or property prompt.

```json
{
  "family": "structures",
  "submode": "multiple-choice",
  "prompt": "Choose the correct graph for R ∘ R",
  "set": ["1", "2", "3", "4"],
  "relation": [["1", "2"], ["2", "3"]],
  "derivedTask": "square-relation",
  "correctOptionId": "B",
  "options": [
    {
      "id": "A",
      "relation": [["1", "2"], ["2", "3"]]
    },
    {
      "id": "B",
      "relation": [["1", "3"]]
    },
    {
      "id": "C",
      "relation": [["3", "1"]]
    },
    {
      "id": "D",
      "relation": [["1", "1"], ["2", "2"]]
    }
  ]
}
```

#### Meaning
Each option is again a relation on the **same set**.

---

## 6. Allowed layout presets

### Closures
Recommended presets:

- `irregular-exam`
- `compact-exam`
- `quasi-circular`
- `asymmetric`
- `clustered`

### Structures
Recommended presets:

- `circle`
- `polygon`
- `distorted-circle`
- `ring-with-chords`
- `compact-exam`
- `irregular-exam`

### Composition
Composition should stay visually standardized.
It should use classic exam-style mapping diagrams, not free graph layouts.

---

## 7. Validation rules

The app should validate authoring data.

### 7.1 Closures
- `relation ⊆ set × set`
- each option relation in MC must also satisfy `option.relation ⊆ set × set`

### 7.2 Composition
- `R ⊆ X × Y`
- `S ⊆ Y × Z`
- each MC option relation must satisfy `option.relation ⊆ X × Z`

If not, show an authoring error.

### 7.3 Structures
- `relation ⊆ set × set`
- each MC option relation must also satisfy `option.relation ⊆ set × set`

---

## 8. Recommended prompt patterns for future task creation

When asking for a task in chat, use one of these templates.

### 8.1 Closure construct

> Create a closures/construct task for the transitive closure on the set {1,2,3,4} with relation {(1,2),(2,3)}.

### 8.2 Closure multiple-choice

> Create a closures/multiple-choice task for the symmetric closure. Include 4 options and mark the correct option ID.

### 8.3 Composition construct

> Create a composition/construct task with X={1,2,3}, Y={1,2,3}, Z={1,2,3}, R={(1,2),(2,3)}, S={(2,1),(3,2)}.

### 8.4 Composition multiple-choice

> Create a composition/multiple-choice task with 4 answer options on X×Z. Make sure the options are candidate relations for S∘R.

### 8.5 Structures true-false

> Create a structures/true-false task on the set {1,2,3,4,5,6} and also ask about R∘R.

### 8.6 Structures multiple-choice

> Create a structures/multiple-choice task asking for the correct graph of R∘R.

---

## 9. Minimal authoring checklist

Before using a task, check:

- Is the `family` correct?
- Is the `submode` correct?
- Are all relation pairs on the correct Cartesian product?
- For composition MC: are options really on `X × Z`?
- Does `correctOptionId` match exactly one option?
- If applicable: is the marked correct option mathematically valid?

---

## 10. Final recommendation

For stability and clarity:

- use **explicit options in JSON** for multiple-choice tasks
- use **internal computation** for construct and true-false tasks
- always validate the relation domain/codomain logic before rendering

This avoids most logical errors and keeps the tool exam-like and reliable.
