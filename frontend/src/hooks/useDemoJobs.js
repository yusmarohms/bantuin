import { DEMO_JOBS } from '../data/demoData'
import usePersistentDemoState from './usePersistentDemoState'

function useDemoJobs(addNotification, currentUser) {
  const [jobs, setJobs, storageError] = usePersistentDemoState(
    'bantuin.demo.jobs.v1',
    DEMO_JOBS,
  )

  function createJob(job) {
    const newJob = {
      ...job,
      ownerId: currentUser.id,
      status: 'open',
      createdAt: Date.now(),
      isDemo: true,
    }

    setJobs((currentJobs) => [newJob, ...currentJobs])
    addNotification(
      'Pekerjaan berhasil dipublikasikan',
      newJob.title,
      'jobUpdates',
    )
  }

  function updateJob(updatedJob) {
    const existingJob = jobs.find((job) => job.id === updatedJob.id)
    if (
      !existingJob ||
      existingJob.ownerId !== currentUser.id ||
      existingJob.status !== 'open'
    ) {
      return
    }

    setJobs((currentJobs) =>
      currentJobs.map((job) =>
        job.id === updatedJob.id ? { ...job, ...updatedJob } : job,
      ),
    )
    addNotification(
      'Pekerjaan berhasil diperbarui',
      updatedJob.title,
      'jobUpdates',
    )
  }

  return { jobs, setJobs, createJob, updateJob, storageError }
}

export default useDemoJobs
