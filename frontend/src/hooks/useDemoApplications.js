import { useEffect } from 'react'
import { DEMO_APPLICATIONS } from '../data/demoData'
import usePersistentDemoState from './usePersistentDemoState'

function expirePriorityJob(job, setJobs, setApplications, addNotification) {
  if (
    job.status !== 'in_progress' ||
    job.priority?.status !== 'active' ||
    job.priority.deadlineAt >= Date.now()
  ) {
    return
  }

  const expiredAt = Date.now()
  setJobs((currentJobs) =>
    currentJobs.map((item) =>
      item.id === job.id
        ? {
            ...item,
            status: 'cancelled',
            payment: item.payment
              ? { ...item.payment, payoutStatus: 'refund_required' }
              : item.payment,
            priority: { ...item.priority, status: 'expired', expiredAt },
          }
        : item,
    ),
  )
  setApplications((currentApplications) =>
    currentApplications.map((item) =>
      item.jobId === job.id && item.status === 'accepted'
        ? { ...item, status: 'cancelled' }
        : item,
    ),
  )
  addNotification(
    'Tenggat prioritas terlewati',
    `Pekerjaan “${job.title}” dibatalkan dan bonus prioritas tidak berlaku.`,
    'applicationUpdates',
  )
}

function useDemoApplications({
  jobs,
  setJobs,
  addNotification,
  currentUser,
}) {
  const [applications, setApplications, storageError] =
    usePersistentDemoState(
      'bantuin.demo.applications.v1',
      DEMO_APPLICATIONS,
    )

  useEffect(() => {
    const activePriorityJobs = jobs.filter(
      (job) =>
        job.status === 'in_progress' &&
        job.priority?.status === 'active' &&
        Number.isFinite(job.priority.deadlineAt),
    )
    if (!activePriorityJobs.length) return undefined

    const earliestDeadline = Math.min(
      ...activePriorityJobs.map((job) => job.priority.deadlineAt),
    )
    const timeoutId = window.setTimeout(() => {
      const expiredJobs = activePriorityJobs.filter(
        (job) => job.priority.deadlineAt < Date.now(),
      )
      expiredJobs.forEach((job) =>
        expirePriorityJob(job, setJobs, setApplications, addNotification),
      )
    }, Math.max(earliestDeadline - Date.now() + 1, 0))

    return () => window.clearTimeout(timeoutId)
  }, [jobs, setJobs, setApplications, addNotification])

  function applyToJob(jobId) {
    const job = jobs.find((item) => item.id === jobId)
    const alreadyApplied = applications.some(
      (application) =>
        application.jobId === jobId &&
        application.applicantId === currentUser.id,
    )

    if (
      !job ||
      job.status !== 'open' ||
      job.ownerId === currentUser.id ||
      alreadyApplied
    ) {
      return
    }

    setApplications((currentApplications) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        jobId,
        applicantId: currentUser.id,
        applicantName: currentUser.name,
        applicantInitial: currentUser.initial,
        applicantMajor: currentUser.major,
        createdAt: Date.now(),
        status: 'pending',
        isDemo: false,
      },
      ...currentApplications,
    ])
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === jobId
          ? { ...item, applicants: item.applicants + 1 }
          : item,
      ),
    )
    addNotification(
      'Pengajuan bantuan terkirim',
      `Pengajuan untuk “${job.title}” berhasil dicatat.`,
      'applicationUpdates',
    )
  }

  function cancelApplication(applicationId) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    if (
      !application ||
      application.applicantId !== currentUser.id ||
      application.status !== 'pending' ||
      job?.status !== 'open'
    ) {
      return
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId ? { ...item, status: 'cancelled' } : item,
      ),
    )
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === job.id
          ? { ...item, applicants: Math.max(0, item.applicants - 1) }
          : item,
      ),
    )
    addNotification(
      'Pengajuan dibatalkan',
      `Pengajuan untuk “${job.title}” dibatalkan.`,
      'applicationUpdates',
    )
  }

  function acceptApplication(applicationId) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    if (
      !application ||
      !job ||
      job.ownerId !== currentUser.id ||
      job.status !== 'open' ||
      application.status !== 'pending'
    ) {
      return
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) => {
        if (item.jobId !== job.id || item.status !== 'pending') return item
        return {
          ...item,
          status: item.id === applicationId ? 'accepted' : 'rejected',
        }
      }),
    )
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === job.id
          ? {
              ...item,
              status: 'payment_pending',
              assignedApplicantId: application.applicantId,
              payment: {
                provider: 'demo',
                status: 'pending',
                amount: item.price + (item.priority?.bonus ?? 0),
                currency: 'IDR',
              },
            }
          : item,
      ),
    )
    addNotification(
      'Pelaksana dipilih',
      `Pembayaran untuk pekerjaan “${job.title}” menunggu konfirmasi pemilik.`,
      'applicationUpdates',
    )
  }

  function simulateJobPayment(jobId) {
    const job = jobs.find((item) => item.id === jobId)
    if (
      !job ||
      job.ownerId !== currentUser.id ||
      job.status !== 'payment_pending' ||
      job.payment?.status !== 'pending'
    ) {
      return
    }

    const paidAt = Date.now()
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === jobId
          ? {
              ...item,
              status: 'in_progress',
              payment: {
                ...item.payment,
                status: 'paid',
                paidAt,
                payoutStatus: 'held',
              },
              priority: item.priority
                ? {
                    ...item.priority,
                    status: 'active',
                    acceptedAt: paidAt,
                    deadlineAt:
                      paidAt + item.priority.durationHours * 60 * 60 * 1000,
                  }
                : null,
            }
          : item,
      ),
    )
    addNotification(
      'Simulasi pembayaran berhasil',
      `Pekerjaan “${job.title}” dimulai. Tidak ada transaksi Midtrans sungguhan.`,
      'applicationUpdates',
    )
  }

  function simulateJobPayout(jobId) {
    const job = jobs.find((item) => item.id === jobId)
    if (
      !job ||
      job.ownerId !== currentUser.id ||
      job.status !== 'completed' ||
      job.payment?.status !== 'paid' ||
      job.payment.payoutStatus !== 'ready'
    ) {
      return
    }

    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === jobId
          ? {
              ...item,
              payment: {
                ...item.payment,
                payoutStatus: 'paid',
                paidOutAt: Date.now(),
              },
            }
          : item,
      ),
    )
    addNotification(
      'Simulasi payout selesai',
      `Payout untuk pekerjaan “${job.title}” tercatat di demo. Tidak ada dana sungguhan yang dikirim.`,
      'applicationUpdates',
    )
  }

  function rateTransaction(applicationId, rating) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    const numericRating = Number(typeof rating === 'object' ? rating.rating : rating)
    const reviewText = typeof rating === 'object' ? (rating.review || '') : ''
    const ratingField =
      job?.ownerId === currentUser.id
        ? 'ownerRating'
        : application?.applicantId === currentUser.id
          ? 'workerRating'
          : null

    if (
      !application ||
      !job ||
      job.status !== 'completed' ||
      job.payment?.payoutStatus !== 'paid' ||
      !ratingField ||
      application[ratingField] != null ||
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId
          ? { ...item, [ratingField]: numericRating, [ratingField === 'ownerRating' ? 'ownerReview' : 'workerReview']: reviewText, [ratingField === 'ownerRating' ? 'ownerReviewedAt' : 'workerReviewedAt']: Date.now() }
          : item,
      ),
    )
    addNotification(
      'Ulasan tersimpan',
      `Ulasan untuk transaksi “${job.title}” berhasil dicatat di demo.`,
      'applicationUpdates',
    )
  }

  function rejectApplication(applicationId) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    if (
      !application ||
      !job ||
      job.ownerId !== currentUser.id ||
      job.status !== 'open' ||
      application.status !== 'pending'
    ) {
      return
    }

    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId ? { ...item, status: 'rejected' } : item,
      ),
    )
    addNotification(
      'Pengajuan ditolak',
      `Pengajuan untuk “${job.title}” telah ditolak.`,
      'applicationUpdates',
    )
  }

  function markJobComplete(applicationId) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    const isDemoOwnerSimulation =
      application?.isDemo && job?.ownerId === currentUser.id
    if (
      !application ||
      !job ||
      (application.applicantId !== currentUser.id &&
        !isDemoOwnerSimulation) ||
      application.status !== 'accepted' ||
      job.status !== 'in_progress'
    ) {
      return
    }

    if (
      job.priority?.status === 'active' &&
      job.priority.deadlineAt < Date.now()
    ) {
      expirePriorityJob(job, setJobs, setApplications, addNotification)
      return
    }

    const completedAt = Date.now()
    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId
          ? { ...item, status: 'awaiting_confirmation', completedAt }
          : item,
      ),
    )
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === job.id
          ? {
              ...item,
              status: 'awaiting_confirmation',
              priority:
                item.priority?.status === 'active'
                  ? {
                      ...item.priority,
                      status: 'awaiting_confirmation',
                      completedAt,
                    }
                  : item.priority,
            }
          : item,
      ),
    )
    addNotification(
      'Pekerjaan menunggu konfirmasi',
      `Pekerjaan “${job.title}” ditandai selesai oleh mahasiswa yang membantu.`,
      'applicationUpdates',
    )
  }

  function confirmCompletion(applicationId) {
    const application = applications.find((item) => item.id === applicationId)
    const job = jobs.find((item) => item.id === application?.jobId)
    if (
      !application ||
      !job ||
      job.ownerId !== currentUser.id ||
      application.status !== 'awaiting_confirmation' ||
      job.status !== 'awaiting_confirmation'
    ) {
      return
    }

    const completedAt = Date.now()
    setApplications((currentApplications) =>
      currentApplications.map((item) =>
        item.id === applicationId
          ? { ...item, status: 'completed', completedAt }
          : item,
      ),
    )
    setJobs((currentJobs) =>
      currentJobs.map((item) =>
        item.id === job.id
          ? {
              ...item,
              status: 'completed',
              payment: item.payment
                ? {
                    ...item.payment,
                    payoutStatus: 'paid',
                    completedAt,
                    paidOutAt: completedAt,
                  }
                : item.payment,
              priority:
                item.priority?.status === 'awaiting_confirmation'
                  ? {
                      ...item.priority,
                      status: 'earned',
                      earnedAt: completedAt,
                    }
                  : item.priority,
            }
          : item,
      ),
    )
    addNotification(
      'Pekerjaan selesai',
      `Pekerjaan “${job.title}” telah dikonfirmasi selesai. Dana demo diteruskan ke saldo pelaksana.`,
      'applicationUpdates',
    )
  }

  return {
    applications,
    setApplications,
    storageError,
    applyToJob,
    cancelApplication,
    acceptApplication,
    simulateJobPayment,
    simulateJobPayout,
    rateTransaction,
    rejectApplication,
    markJobComplete,
    confirmCompletion,
  }
}

export default useDemoApplications
