import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { LoadError } from '../../components/common/LoadError'
import { Spinner } from '../../components/ui/Spinner'
import { useApiQuery } from '../../hooks/useApiQuery'
import { useNotify } from '../../hooks/useNotify'
import { TagForm } from './TagForm'
import { fetchTag, updateTag } from './tagsApi'
import type { TagFormValues } from './types'

export function EditTagPage() {
  const { tagId = '' } = useParams()
  const navigate = useNavigate()
  const notify = useNotify()
  const request = useCallback((signal: AbortSignal) => fetchTag(tagId, signal), [tagId])
  const { data: tag, error, isLoading, reload } = useApiQuery(request)

  const handleSubmit = async (values: TagFormValues) => {
    await updateTag(Number(tagId), values)
    notify('Tag updated.')
    void navigate('/tags', { replace: true })
  }

  return (
    <>
      <title>Edit tag | Task Manager</title>
      <h1 className="mb-8 text-2xl font-semibold">Edit tag</h1>
      {error && (
        <LoadError error={error} onRetry={reload} resource="tag" backTo="/tags" backLabel="Go to tags" />
      )}
      {isLoading && <Spinner label="Loading tag…" />}
      {tag && !isLoading && (
        <TagForm
          initialValues={{ name: tag.name }}
          label="Name"
          submitLabel="Save changes"
          cancelTo="/tags"
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}
