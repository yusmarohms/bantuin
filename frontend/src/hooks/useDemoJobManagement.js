function useDemoJobManagement({
  jobs,
  applications,
  setJobs,
  setApplications,
  addNotification,
  currentUser,
}) {
  function cancelJob(jobId) {
    const job = jobs.find((item) => item.id === jobId)
    if (
      !job ||
      job.ownerId !== currentUser.id ||
      job.status !== 'open'
    ) {
      return
    }

    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === jobId ? { ...item, status: 'cancelled' } : item,
      ),
    )
    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.jobId === jobId && item.status === 'pending'
          ? { ...item, status: 'cancelled' }
          : item,
      ),
    )
    addNotification('Pekerjaan dibatalkan', job.title, 'jobUpdates')
  }

  function deleteJob(jobId) {
    const job = jobs.find((item) => item.id === jobId)

    if (
      !job ||
      job.ownerId !== currentUser.id ||
      !['open', 'cancelled'].includes(job.status) ||
      job.deletedAt
    ) {
      return
    }

    if (!window.confirm(`Hapus pekerjaan “${job.title}”?`)) return

    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === jobId
          ? { ...item, deletedAt: Date.now() }
          : item,
      ),
    )

    const recipientIds = new Set([
      job.ownerId,
      ...applications
        .filter((application) => application.jobId === jobId)
        .map((application) => application.applicantId),
    ])
    recipientIds.forEach((recipientId) => {
      addNotification(
        'Pekerjaan telah dihapus',
        `Pekerjaan “${job.title}” sudah dihapus dan tidak lagi tersedia.`,
        'jobUpdates',
        recipientId,
      )
    })
  }


  return { cancelJob, deleteJob }
}

export default useDemoJobManagement
