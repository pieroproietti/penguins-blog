// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docsSidebar: [
    {
      type: 'doc',
      id: 'index',
      label: 'Indice generale',
    },
    {
      type: 'category',
      label: 'Manuali della suite statica',
      collapsed: false,
      items: [
        { type: 'ref', id: 'eggs/index', label: '1. Penguins\' Eggs (motore CLI)' },
        { type: 'ref', id: 'chef/index', label: '2. Penguins Chef (ricette YAML)' },
        { type: 'ref', id: 'eggs/wizard', label: '3. Penguins Wizard (cruscotto TUI)' },
        { type: 'ref', id: 'lab/index', label: '4. Penguins Lab (orchestratore QEMU/KVM)' },
      ],
    },
    {
      type: 'category',
      label: 'Fumo e filosofia',
      collapsed: false,
      items: [
        { type: 'ref', id: 'no-matter/no-matter', label: 'Premessa: No Matter' },
        { type: 'ref', id: 'no-matter/1', label: 'Cap. 1: l\'anatomia di un organismo vivente' },
        { type: 'ref', id: 'no-matter/2', label: 'Cap. 2: il mare magnum e le nicchie ecologiche' },
        { type: 'ref', id: 'no-matter/3', label: 'Cap. 3: la naked e Penguins Chef' },
        { type: 'ref', id: 'no-matter/4', label: 'Cap. 4: gli organi specializzati' },
        { type: 'ref', id: 'no-matter/5', label: 'Cap. 5: il ciclo vitale e i flussi' },
      ],
    },
    {
      type: 'doc',
      id: 'eggs-users-guide',
      label: 'Eggs users\' guide (legacy)',
    },
  ],

  noMatterSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Indice generale',
    },
    {
      type: 'doc',
      id: 'no-matter/no-matter',
      label: 'Premessa: No Matter',
    },
    { type: 'doc', id: 'no-matter/1', label: 'Cap. 1: l\'anatomia di un organismo vivente' },
    { type: 'doc', id: 'no-matter/2', label: 'Cap. 2: il mare magnum e le nicchie ecologiche' },
    { type: 'doc', id: 'no-matter/3', label: 'Cap. 3: la naked e Penguins Chef' },
    { type: 'doc', id: 'no-matter/4', label: 'Cap. 4: gli organi specializzati' },
    { type: 'doc', id: 'no-matter/5', label: 'Cap. 5: il ciclo vitale e i flussi' },
  ],

  eggsSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Indice generale',
    },
    {
      type: 'doc',
      id: 'eggs/index',
      label: 'Introduzione a Eggs',
    },
    {
      type: 'category',
      label: '1. Filosofia e visione',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/manifestum', label: 'Manifestum: un famoso dialogo' },
        { type: 'doc', id: 'eggs/1', label: 'Genesi e filosofia di Eggs' },
        { type: 'doc', id: 'eggs/2', label: 'La triade: Eggs, Chef e Wizard' },
      ],
    },
    {
      type: 'category',
      label: '2. Manuale utente e amministratore',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/quickstart', label: 'Guida rapida: in 5 passi' },
        { type: 'doc', id: 'eggs/wizard', label: 'Wizard: il cruscotto TUI' },
        { type: 'doc', id: 'eggs/reference', label: 'Riferimento dei comandi (CLI)' },
        { type: 'doc', id: 'eggs/fixit', label: 'Chromebook e FixIt!' },
      ],
    },
    {
      type: 'category',
      label: '3. Architettura interna e sviluppo',
      collapsed: false,
      items: [
        { type: 'doc', id: 'eggs/architecture/1', label: '1. Panoramica: la suite in Go puro' },
        { type: 'doc', id: 'eggs/architecture/2', label: '2. Rilevamento e assi ortogonali' },
        { type: 'doc', id: 'eggs/architecture/3', label: '3. Motore sys, OverlayFS ed Eternit' },
        { type: 'doc', id: 'eggs/architecture/4', label: '4. Pipeline di rimasterizzazione' },
        { type: 'doc', id: 'eggs/architecture/5', label: '5. Krill, Calamares e SELinux' },
        { type: 'doc', id: 'eggs/architecture/6', label: '6. Server MCP e telemetria Census' },
        { type: 'doc', id: 'eggs/ci/1', label: '7. Integrazione continua (Furnace)' },
      ],
    },
    {
      type: 'ref',
      id: 'eggs-users-guide',
      label: 'Eggs users\' guide (legacy)',
    },
  ],

  chefSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Indice generale',
    },
    {
      type: 'doc',
      id: 'chef/index',
      label: 'Introduzione a Penguins Chef',
    },
    {
      type: 'doc',
      id: 'chef/quickstart-e-cli',
      label: 'Guida rapida e riferimento CLI',
    },
    {
      type: 'doc',
      id: 'chef/ricette-e-costumi',
      label: 'Ricette, categorie e costumi',
    },
    {
      type: 'doc',
      id: 'chef/architettura-e-contratto',
      label: 'Architettura e contratto',
    },
  ],

  labSidebar: [
    {
      type: 'ref',
      id: 'index',
      label: 'Indice generale',
    },
    {
      type: 'doc',
      id: 'lab/index',
      label: 'Introduzione a Penguins Lab',
    },
    {
      type: 'doc',
      id: 'lab/installazione-e-quickstart',
      label: 'Installazione, layout FHS e guida rapida',
    },
    {
      type: 'doc',
      id: 'lab/riferimento-cli',
      label: 'Riferimento completo dei comandi CLI',
    },
    {
      type: 'doc',
      id: 'lab/architettura-web-e-qmp',
      label: 'Architettura multi-arch, Web UI, API REST e QMP',
    },
  ],

};

export default sidebars;
