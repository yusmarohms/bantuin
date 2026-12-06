import { Link } from 'react-router-dom'
import { APPLICATION_STATUS_LABELS } from './statusLabels'
import TransactionRating, { RatingDisplay } from './TransactionRating'

function OwnerManagement({
  post,
  status,
  applications,
  onEditJob,
  onCancelJob,
  onDeleteJob,
  onAcceptApplication,
  onSimulateJobPayment,
  onSimulateJobPayout,
  onRateApplication,
  onRejectApplication,
  onMarkComplete,
  onConfirmCompletion,
}) {
  return (
    <div className="job-management">
      {!post.deletedAt && status === 'open' && (
        <div className="job-management-actions">
          <button
            type="button"
            className="secondary-action"
            onClick={() => onEditJob(post)}
          >
            Edit
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={() => onCancelJob(post.id)}
          >
            Batalkan Pekerjaan
          </button>
        </div>
      )}

      {!post.deletedAt &&
        (status === 'open' || status === 'cancelled') && (
          <button
            type="button"
            className="danger-action"
            onClick={() => onDeleteJob(post.id)}
          >
            Hapus Pekerjaan
          </button>
      )}

      {post.payment && (
        <section className="payment-management">
          <strong>Ringkasan pembayaran</strong>
          <span>
            Upah dasar Rp{post.price.toLocaleString('id-ID')}
            {post.priority?.bonus
              ? ` + bonus Rp${post.priority.bonus.toLocaleString('id-ID')}`
              : ''}
          </span>
          <strong>
            Total Rp{post.payment.amount.toLocaleString('id-ID')}
          </strong>
          {status === 'payment_pending' && (
            <>
              <p className="management-hint">
                Simulasi lokal saja. Belum terhubung ke Midtrans dan tidak
                memproses uang sungguhan.
              </p>
              <button
                type="button"
                className="primary-action"
                onClick={() => onSimulateJobPayment(post.id)}
              >
                Simulasikan pembayaran (demo)
              </button>
            </>
          )}
          {status === 'cancelled' &&
            post.payment.payoutStatus === 'refund_required' && (
              <p className="management-hint">
                Pekerjaan dibatalkan. Refund belum tersedia sebelum integrasi
                backend pembayaran.
              </p>
            )}
          {post.payment.status === 'paid' && status !== 'completed' && (
            <p className="management-hint">
              Pembayaran demo tercatat; dana ditahan sampai pekerjaan
              dikonfirmasi selesai.
            </p>
          )}
          {status === 'completed' && (
            <p className="management-hint">
              Simulasi lokal saja. Payout Midtrans sungguhan belum tersedia.
            </p>
          )}
          {status === 'completed' &&
            post.payment.payoutStatus === 'ready' && (
              <button
                type="button"
                className="primary-action"
                onClick={() => onSimulateJobPayout(post.id)}
              >
                Payout demo
              </button>
            )}
          {post.payment.payoutStatus === 'paid' && (
            <p className="management-hint">
              Payout demo tercatat. Tidak ada dana sungguhan yang dikirim.
            </p>
          )}
        </section>
      )}

      <div className="owner-applications">
        <strong>Pengajuan masuk</strong>
        {applications.length ? (
          applications.map((application) => (
            <div className="owner-application" key={application.id}>
              <div className="applicant-details">
                <span className="post-avatar applicant-avatar">
                  {application.applicantInitial}
                </span>
                <span>
                  <strong>{application.applicantName}</strong>
                  <small>{application.applicantMajor}</small>
                  {application.isDemo && (
                    <small className="demo-application-note">
                      Contoh pengajuan untuk simulasi
                    </small>
                  )}
                </span>
              </div>
              <div className="owner-application-actions">
                <span
                  className={`application-status application-status-${application.status}`}
                >
                  {APPLICATION_STATUS_LABELS[application.status]}
                </span>
                {application.status === 'pending' && status === 'open' && (
                  <>
                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => onAcceptApplication(application.id)}
                    >
                      Terima
                    </button>
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() => onRejectApplication(application.id)}
                    >
                      Tolak
                    </button>
                  </>
                )}
                {application.status === 'accepted' &&
                  status === 'in_progress' && (
                    <>
                      <Link
                        className="message-action"
                        to={`/pesan/${application.id}`}
                      >
                        <i className="bi bi-chat-dots"></i>
                        Chat
                      </Link>
                      <button
                        type="button"
                        className="secondary-action"
                        onClick={() => onMarkComplete(application.id)}
                      >
                        Simulasikan Selesai
                      </button>
                    </>
                  )}
                {application.status === 'awaiting_confirmation' &&
                  status === 'awaiting_confirmation' && (
                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => onConfirmCompletion(application.id)}
                    >
                      Konfirmasi Selesai
                    </button>
                  )}
                {['awaiting_confirmation', 'completed'].includes(
                  application.status,
                ) && (
                  <Link
                    className="message-action"
                    to={`/pesan/${application.id}`}
                  >
                    <i className="bi bi-chat-dots"></i>
                    Chat
                  </Link>
                )}
                {application.status === 'completed' &&
                  post.payment?.payoutStatus === 'paid' && (
                    <div className="transaction-ratings">
                      <TransactionRating
                        label="Nilai pelaksana"
                        rating={application.ownerRating}
                        review={application.ownerReview}
                        onSubmit={(rating) =>
                          onRateApplication(application.id, rating)
                        }
                      />
                      {application.workerRating != null && (
                        <RatingDisplay
                          label="Nilai pemilik"
                          rating={application.workerRating}
                review={application.workerReview}
                        />
                      )}
                    </div>
                  )}
              </div>
            </div>
          ))
        ) : (
          <p className="management-hint">Belum ada pengajuan masuk.</p>
        )}
      </div>
    </div>
  )
}

export default OwnerManagement
