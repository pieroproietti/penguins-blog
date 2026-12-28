import React from 'react';
import Giscus from '@giscus/react';
import { useColorMode } from '@docusaurus/theme-common';

export default function GiscusComponent() {
  const { colorMode } = useColorMode();

  return (
    <section style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--ifm-color-emphasis-300)' }}>
      <h3 style={{ marginBottom: '0.4rem' }}>Comments & Discussion</h3>
      <p style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '1.2rem' }}>
        Sign in with GitHub below to leave a comment or react to this post. Found a bug or need help?{' '}
        <a href="https://github.com/pieroproietti/penguins-eggs/issues" target="_blank" rel="noopener noreferrer">
          Open an issue on GitHub
        </a>
        .
      </p>
      <Giscus
        id="comments"
        repo="pieroproietti/penguins-blog"
        repoId="R_kgDOJOjGXA"
        category="General"
        categoryId="DIC_kwDOJOjGXM4CWX2M"
        mapping="pathname"
        strict="0"
        reactionsEnabled="1"
        emitMetadata="0"
        inputPosition="top"
        theme={colorMode}
        lang="en"
        loading="lazy"
      />
    </section>
  );
}