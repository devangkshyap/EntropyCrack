import React from 'react';

const ToolPageHeader = ({ title, icon: Icon, description, kicker, status = 'READY' }) => (
  <header className="tool-page-header flex flex-wrap items-center gap-4 border-b border-dark-border pb-6">
    <div className="tool-page-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
      <Icon size={22} strokeWidth={1.8} />
    </div>
    <div className="min-w-0 flex-1">
      <p className="tool-page-kicker text-[10px] font-semibold uppercase tracking-[0.18em]">{kicker}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-100 sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-gray-400">{description}</p>
    </div>
    <span className="ml-auto inline-flex shrink-0 items-center gap-2 rounded-full border border-dark-border bg-dark-bg/50 px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">
      <span className="h-1.5 w-1.5 rounded-full bg-neon-green" />
      {status}
    </span>
  </header>
);

export default ToolPageHeader;
