import { Pencil } from 'lucide-react'
import { DeleteButton } from '../../components/common/DeleteButton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorMessage } from '../../components/common/ErrorMessage'
import { ButtonLink } from '../../components/ui/ButtonLink'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useNotify } from '../../hooks/useNotify'
import type { Tag } from '../../types'
import { classNames } from '../../utils/classNames'
import { TagForm } from './TagForm'
import { createTag, deleteTag, fetchTags } from './tagsApi'
import type { TagFormValues } from './types'

const EMPTY_TAG: TagFormValues = { name: '' }

/** Tags are shared, so every logged in user can manage all of them. */
export function TagsPage() {
  const notify = useNotify()
  const { data: tags, error, isLoading, reload } = useApiQuery(fetchTags)

  const handleCreate = async (values: TagFormValues) => {
    await createTag(values)
    notify('Tag created.')
    reload()
  }

  const handleDelete = async (tag: Tag) => {
    await deleteTag(tag.id)
    notify('Tag deleted.')
    reload()
  }

  return (
    <>
      <title>Tags | Task Manager</title>
      <h1 className="text-2xl font-semibold">Tags</h1>
      <p className="mt-1 mb-8 text-muted">Everyone shares these tags to label tasks.</p>

      <div className="flex flex-col gap-6">
        <TagForm
          initialValues={EMPTY_TAG}
          label="New tag"
          submitLabel="Create tag"
          onSubmit={handleCreate}
          resetOnSuccess
        />

        {error && <ErrorMessage message={error.message} onRetry={reload} />}
        {!tags && isLoading && <Spinner label="Loading tags…" />}
        {tags?.length === 0 && (
          <EmptyState title="No tags yet" description="Create a tag to start labelling tasks." />
        )}
        {tags && tags.length > 0 && (
          <ul
            aria-label="All tags"
            aria-busy={isLoading}
            className={classNames(
              'max-w-2xl divide-y divide-line rounded-xl border border-line bg-surface',
              isLoading && 'opacity-60',
            )}
          >
            {tags.map((tag) => (
              <TagRow key={tag.id} tag={tag} onDelete={() => handleDelete(tag)} />
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function TagRow({ tag, onDelete }: { tag: Tag; onDelete: () => Promise<void> }) {
  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <p className="min-w-0 font-medium wrap-break-word">{tag.name}</p>
      <div className="flex shrink-0 gap-2">
        <ButtonLink to={`/tags/${tag.id}/edit`} variant="secondary" aria-label={`Edit ${tag.name}`}>
          <Pencil aria-hidden className="size-4" />
          Edit
        </ButtonLink>
        <DeleteButton
          resource="tag"
          itemName={tag.name}
          description={`“${tag.name}” will be deleted and removed from every task that uses it. The tasks are kept. This cannot be undone.`}
          onDelete={onDelete}
        />
      </div>
    </li>
  )
}
