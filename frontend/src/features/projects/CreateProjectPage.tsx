import { useNavigate } from 'react-router'
import { useNotify } from '../../hooks/useNotify'
import { ProjectForm } from './ProjectForm'
import { createProject } from './projectsApi'
import type { ProjectFormValues } from './types'

const EMPTY_PROJECT: ProjectFormValues = { name: '', description: '', deadline: '' }

export function CreateProjectPage() {
  const navigate = useNavigate()
  const notify = useNotify()

  const handleSubmit = async (values: ProjectFormValues) => {
    const project = await createProject(values)

    notify('Project created.')
    // Replaces the form in the history, so the back button does not return to it.
    void navigate(`/projects/${project.id}`, { replace: true })
  }

  return (
    <>
      <title>New project | Task Manager</title>
      <h1 className="mb-8 text-2xl font-semibold">New project</h1>
      <ProjectForm
        initialValues={EMPTY_PROJECT}
        submitLabel="Create project"
        cancelTo="/projects"
        onSubmit={handleSubmit}
      />
    </>
  )
}
