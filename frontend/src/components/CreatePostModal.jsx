
import { useState } from 'react'
import { PRIORITY_PACKAGES } from '../data/demoData'
import '../styles/create-post-modal.css'

function getScheduleInputValues(schedule = '') {
  const timeMatch = schedule.match(/(\d{1,2})[.:](\d{2})/)

  if (!timeMatch) {
    return { description: schedule, time: '' }
  }

  const description = schedule
    .replace(/,?\s*(?:pukul\s*)?\d{1,2}[.:]\d{2}\s*(?:WIB)?/i, '')
    .replace(/,\s*$/, '')
    .trim()

  return {
    description,
    time: `${timeMatch[1].padStart(2, '0')}:${timeMatch[2]}`,
  }
}

function CreatePostModal({ job, currentUser, onClose, onSubmit }) {
  const [basePrice, setBasePrice] = useState(job?.price ?? '')
  const [step, setStep] = useState(1)
  const [priorityPackageId, setPriorityPackageId] = useState(
    job?.priority?.id ?? 'standard',
  )

  function validateCurrentStep(event) {
    const section = event.currentTarget.form.querySelector(`[data-form-step="${step}"]`)
    const fields = section?.querySelectorAll('input, select, textarea') ?? []
    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity()
        return false
      }
    }
    return true
  }

  function goNext(event) {
    if (validateCurrentStep(event)) setStep((current) => Math.min(4, current + 1))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const formData = new FormData(event.target)
    const scheduleDescription = formData.get('scheduleDescription').trim()
    const scheduleTime = formData.get('scheduleTime')
    const selectedPriority = PRIORITY_PACKAGES.find(
      (priority) => priority.id === formData.get('priorityPackage'),
    )

    const updatedJob = {
      ...job,
      id: job?.id ?? Date.now(),
      ownerId: job?.ownerId ?? currentUser.id,
      initial: job?.initial ?? currentUser.initial,
      name: job?.name ?? currentUser.name,
      major: job?.major ?? currentUser.major,
      time: job ? 'Baru saja diperbarui' : 'Baru saja',
      createdAt: job?.createdAt ?? Date.now(),
      category: formData.get('category'),
      title: formData.get('title'),
      description: formData.get('description'),
      urgency: formData.get('urgency') || 'normal',
      location: formData.get('location').trim(),
      schedule: scheduleTime
        ? `${scheduleDescription}, ${scheduleTime.replace(':', '.')} WIB`
        : scheduleDescription,
      price: Number(formData.get('price')),
      priority: selectedPriority?.durationHours
        ? {
            id: selectedPriority.id,
            durationHours: selectedPriority.durationHours,
            bonus: selectedPriority.bonus,
            status: 'pending',
          }
        : null,
      applicants: job?.applicants ?? 0,
      status: job?.status ?? 'open',
      rating: job?.rating ?? null,
      reviewCount: job?.reviewCount ?? 0,
      completedJobs: job?.completedJobs ?? 0,
      isDemo: true,
    }

    delete updatedJob.locationCoordinates
    onSubmit(updatedJob)
    onClose()
  }

  const scheduleInputValues = getScheduleInputValues(job?.schedule)
  const selectedPriority = PRIORITY_PACKAGES.find(
    (priority) => priority.id === priorityPackageId,
  )
  const totalPayment = Number(basePrice || 0) + (selectedPriority?.bonus ?? 0)

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div
        className="create-modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-post-modal-title"
      >
        <div className="create-modal-header">
          <h5 id="create-post-modal-title">
            {job ? 'Edit Pekerjaan' : 'Minta Bantuan'}
          </h5>
          <button type="button" onClick={onClose} aria-label="Tutup formulir">
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="create-modal-body">
            <div className="create-step-indicator">
              <span>Langkah {step} dari 4</span>
              <div className="create-step-bars">
                {[1, 2, 3, 4].map((item) => <span key={item} className={item <= step ? 'active' : ''}></span>)}
              </div>
            </div>
            <section data-form-step="1" hidden={step !== 1} className="create-form-step">
              <h6>Informasi pekerjaan</h6>
              <p>Jelaskan bantuan yang kamu butuhkan.</p>
            <label>Judul Pekerjaan</label>
            <input
              type="text"
              name="title"
              placeholder="Contoh: Titip Beli Makan Siang"
              defaultValue={job?.title ?? ''}
              required={step === 1}
            />

            <label>Kategori</label>
            <select name="category" required={step === 1} defaultValue={job?.category ?? ''}>
              <option value="" disabled>Pilih kategori</option>
              <option>Jastip Makanan</option>
              <option>Antar Barang</option>
              <option>Print & Fotokopi</option>
              <option>Jasa Kampus</option>
              <option>Lainnya</option>
            </select>

            <label>Deskripsi</label>
            <textarea
              name="description"
              placeholder="Jelaskan bantuan yang kamu butuhkan..."
              rows="3"
              defaultValue={job?.description ?? ''}
              required={step === 1}
            />

            </section>
            <section data-form-step="2" hidden={step !== 2} className="create-form-step">
              <h6>Lokasi dan jadwal</h6>
              <p>Tentukan tempat dan waktu pekerjaan.</p>
            <label htmlFor="job-urgency">Tingkat urgensi</label>
            <select
              id="job-urgency"
              name="urgency"
              defaultValue={job?.urgency ?? 'normal'}
              required={step === 2}
            >
              <option value="normal">Normal</option>
              <option value="urgent">Mendesak</option>
              <option value="very_urgent">Sangat mendesak</option>
            </select>

            <label>Lokasi</label>
            <input
              type="text"
              name="location"
              placeholder="Contoh: Ketintang · Fakultas Teknik"
              defaultValue={job?.location ?? ''}
              required={step === 2}
            />

            <label htmlFor="schedule-description">Hari / keterangan jadwal</label>
            <input
              type="text"
              id="schedule-description"
              name="scheduleDescription"
              placeholder="Contoh: Hari ini atau Besok pagi"
              defaultValue={scheduleInputValues.description}
              required={step === 2}
            />

            <label htmlFor="schedule-time">Jam (opsional)</label>
            <input
              type="time"
              id="schedule-time"
              name="scheduleTime"
              step="60"
              defaultValue={scheduleInputValues.time}
            />

            </section>
            <section data-form-step="3" hidden={step !== 3} className="create-form-step">
              <h6>Upah dan prioritas</h6>
              <p>Tentukan upah dan paket prioritas pekerjaan.</p>
            <label>Upah (Rp)</label>
            <input
              type="number"
              name="price"
              min="0"
              placeholder="Contoh: 5000"
              value={basePrice}
              onChange={(event) => setBasePrice(event.target.value)}
              required={step === 3}
            />

            <label htmlFor="priority-package">Prioritas dan bonus waktu</label>
            <select
              id="priority-package"
              name="priorityPackage"
              value={priorityPackageId}
              onChange={(event) => setPriorityPackageId(event.target.value)}
              required={step === 3}
            >
              {PRIORITY_PACKAGES.map((priority) => (
                <option key={priority.id} value={priority.id}>
                  {priority.label}
                </option>
              ))}
            </select>
            <div className="payment-total-preview" aria-live="polite">
              <span>
                Upah dasar <strong>Rp{Number(basePrice || 0).toLocaleString('id-ID')}</strong>
              </span>
              {selectedPriority?.bonus > 0 && (
                <span>
                  Bonus jika selesai tepat waktu{' '}
                  <strong>
                    Rp{selectedPriority.bonus.toLocaleString('id-ID')}
                  </strong>
                </span>
              )}
              <span className="payment-total">
                Total pembayaran{' '}
                <strong>Rp{totalPayment.toLocaleString('id-ID')}</strong>
              </span>
            </div>
            <p className="priority-form-note">
              Pembayaran dilakukan setelah pelaksana dipilih. Total mencakup
              upah dasar dan bonus prioritas; bonus diberikan jika pekerjaan
              selesai tepat waktu. Tenggat prioritas dimulai setelah pembayaran
              dikonfirmasi.
            </p>
            </section>

            <section data-form-step="4" hidden={step !== 4} className="create-form-step create-review-step">
              <h6>Periksa sebelum dipublikasikan</h6>
              <p>Pastikan informasi pekerjaan sudah benar. Kamu masih bisa kembali untuk mengubahnya.</p>
              <div className="create-review-note">
                <i className="bi bi-check-circle" aria-hidden="true"></i>
                Setelah dipublikasikan, pekerjaan akan muncul di daftar pekerjaan yang tersedia.
              </div>
            </section>
          </div>
          <div className="create-modal-footer">
            {step === 1 ? (
              <button type="button" className="cancel-button" onClick={onClose}>Batal</button>
            ) : (
              <button type="button" className="cancel-button" onClick={() => setStep((current) => Math.max(1, current - 1))}>Kembali</button>
            )}
            {step < 4 ? (
              <button type="button" className="publish-button" onClick={goNext}>Lanjut</button>
            ) : (
              <button type="submit" className="publish-button">{job ? 'Simpan Perubahan' : 'Publikasikan'}</button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreatePostModal
