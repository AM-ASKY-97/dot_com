import { EmptyState } from '../components/common/EmptyState'

/** Temporary page for sidebar links whose real page is built in a later phase. */
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <title>{`${title} | Task Manager`}</title>
      <h1 className="mb-8 text-2xl font-semibold">{title}</h1>
      <EmptyState title="This page is not ready yet" description="It will be added in a later update." />
    </>
  )
}
