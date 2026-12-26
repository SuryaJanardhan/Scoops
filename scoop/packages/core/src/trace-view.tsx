import { useMemo } from 'react'
import { Board } from './board'
import type { ComponentKind, Diagram } from './diagram'
import type { Example } from './course-data.mjs'

function componentFor(name: string): ComponentKind {
  if (/^tcp segment$/i.test(name)) return 'signal'
  if (/cpu|core|worker/i.test(name)) return 'processor'
  if (/queue|frontier|heap|stack|suffix|prefix/i.test(name)) return 'queue'
  if (/router|server|client|station|device|controller|trunk|next hop/i.test(name)) return 'endpoint'
  if (/page|frame|leaf|bucket|rows|blocks/i.test(name)) return 'page'
  return 'register'
}

export function Trace({ example }: { example: Example }) {
  const diagram = useMemo((): Diagram => ({
    kind: 'trace',
    title: example.caption,
    caption: '',
    nodes: example.columns.slice(1).map((name, index) => ({
      name, component: componentFor(name), color: (['ochre', 'sage', 'terracotta', 'sage'] as const)[index % 4],
    })),
    phases: example.rows.map(([title, ...readings], index) => ({
      state: title,
      title,
      detail: example.caption,
      end: (index + 1) / example.rows.length,
      active: index === 0 ? 0 : readings.findIndex((value, column) => value !== example.rows[index - 1][column + 1]),
      readings,
    })),
  }), [example])
  return <Board key={JSON.stringify(example)} diagram={diagram} />
}
