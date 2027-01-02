// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docsSidebar: [
    {
      type: 'doc',
      id: 'index',
      label: 'Documentation Overview',
    },
    {
      type: 'category',
      label: 'Static Suite Manuals',
      collapsed: false,
      items: [
        { type: 'ref', id: 'eggs/index', label: "1. Penguins' Eggs (CLI Engine)" },
        { type: 'ref', id: 'chef/index', label: '2. Penguins Chef (YAML Recipes)' },
        { type: 'ref', id: 'eggs/wizard', label: '3. Penguins Wizard (Guided TUI)' },
        { type: 'ref', id: 'lab/index', label: '4. Penguins Lab (QEMU/KVM Orchestrator)' },
      ],
    },
    {
      type: 'category',
      label: 'Smoke & Philosophy (No Matter)',
      collapsed: false,
      items: [
        { type: 'ref', id: 'no-matter/no-matter', label: 'Preface: No Matter' },
        { type: 'ref', id: 'no-matter/1', label: 'Ch. 1: Anatomy of a Living Organism' },
        { type: 'ref', id: 'no-matter/2', label: 'Ch. 2: The Open Sea & Ecological Niches' },
        { type: 'ref', id: 'no-matter/3', label: 'Ch. 3: Starting Naked with Penguins Chef' },
        { type: 'ref', id: 'no-matter/4', label: 'Ch. 4: Specialized Organs' },
        { type: 'ref', id: 'no-matter/5', label: 'Ch. 5: Lifecycle & Workflows' },
      ],
    },
  ],

  noMatterSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Documentation Overview',
    },
    {
      type: 'doc',
      id: 'no-matter/no-matter',
      label: 'Preface: No Matter',
    },
    { type: 'doc', id: 'no-matter/1', label: 'Ch. 1: Anatomy of a Living Organism' },
    { type: 'doc', id: 'no-matter/2', label: 'Ch. 2: The Open Sea & Ecological Niches' },
    { type: 'doc', id: 'no-matter/3', label: 'Ch. 3: Starting Naked with Penguins Chef' },
    { type: 'doc', id: 'no-matter/4', label: 'Ch. 4: Specialized Organs' },
    { type: 'doc', id: 'no-matter/5', label: 'Ch. 5: Lifecycle & Workflows' },
  ],

  eggsSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Documentation Overview',
    },
    {
      type: 'doc',
      id: 'eggs/index',
      label: 'Introduction to Eggs',
    },
    {
      type: 'category',
      label: '1. Philosophy & Vision',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/manifestum', label: 'Manifestum: A Famous Dialogue' },
        { type: 'doc', id: 'eggs/1', label: 'Genesis & Philosophy of Eggs' },
        { type: 'doc', id: 'eggs/2', label: 'The Triad: Eggs, Chef & Wizard' },
      ],
    },
    {
      type: 'category',
      label: '2. User & Admin Guide',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/quickstart', label: 'Quickstart: 5 Steps to Live ISO' },
        { type: 'doc', id: 'eggs/wizard', label: 'Wizard: Guided TUI Dashboard' },
        { type: 'doc', id: 'eggs/reference', label: 'CLI Command Reference' },
        { type: 'doc', id: 'eggs/fixit', label: 'Chromebooks & FixIt!' },
      ],
    },
    {
      type: 'category',
      label: '3. Internal Architecture & Dev',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/architecture/1', label: '1. Overview: Pure-Go Static Suite' },
        { type: 'doc', id: 'eggs/architecture/2', label: '2. Capability Detection & Orthogonal Axes' },
        { type: 'doc', id: 'eggs/architecture/3', label: '3. Low-Level Engine, OverlayFS & Eternit' },
        { type: 'doc', id: 'eggs/architecture/4', label: '4. Remastering Pipeline (ovary)' },
        { type: 'doc', id: 'eggs/architecture/5', label: '5. Krill, Calamares & SELinux' },
        { type: 'doc', id: 'eggs/architecture/6', label: '6. MCP Server & Census Telemetry' },
        { type: 'doc', id: 'eggs/ci/1', label: '7. Continuous Integration (Furnace)' },
      ],
    },
  ],

  chefSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Documentation Overview',
    },
    {
      type: 'doc',
      id: 'chef/index',
      label: 'Introduction to Penguins Chef',
    },
    {
      type: 'doc',
      id: 'chef/quickstart-and-cli',
      label: 'Quickstart & CLI Reference',
    },
    {
      type: 'doc',
      id: 'chef/recipes-and-costumes',
      label: 'Recipes, Categories & Costumes',
    },
    {
      type: 'doc',
      id: 'chef/architecture-and-contract',
      label: 'Architecture & Execution Contract',
    },
  ],

  labSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Documentation Overview',
    },
    {
      type: 'doc',
      id: 'lab/index',
      label: 'Introduction to Penguins Lab',
    },
    {
      type: 'doc',
      id: 'lab/installation-and-quickstart',
      label: 'Installation, FHS Layout & Quickstart',
    },
    {
      type: 'doc',
      id: 'lab/cli-reference',
      label: 'Complete CLI Command Reference',
    },
    {
      type: 'doc',
      id: 'lab/architecture-web-and-qmp',
      label: 'Multi-Arch Architecture, Web UI, REST API & QMP',
    },
  ],

};

export default sidebars;
