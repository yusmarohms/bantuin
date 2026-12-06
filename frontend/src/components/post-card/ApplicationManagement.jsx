import { Link } from 'react-router-dom'
import { APPLICATION_STATUS_LABELS } from './statusLabels'
import TransactionRating, { RatingDisplay } from './TransactionRating'

function ApplicationManagement({
  application,
  jobStatus,
  payment,
  onCancelApplication,
  onMarkComplete,
  onRateApplication,
}) {
  return (
    <div className="job-management application-management">
      <div className="application-summary">
        <strong>
          Status pengajuan: {APPLICATION_STATUS_LABELS[application.status]}
        </strong>
        {application.isDemo && (
          <span className="demo-application-note">Contoh pengajuan demo</span>
        )}
      </div>
      {application.status === 'pending' && (
        <button
          type="button"
          className="secondary-action"
          onClick={() => onCancelApplication(application.id)}
        >
          Batalkan Pengajuan
        </button>
      )}
      {application.status === 'accepted' && jobStatus === 'in_progress' && (
        <>
          <Link className="message-action" to={`/pesan/${application.id}`}>
            <i className="bi bi-chat-dots"></i>
            Buka Chat
          </Link>
          <button
            type="button"
            className="primary-action"
            onClick={() => onMarkComplete(application.id)}
          >
            Tandai Pekerjaan Selesai
          </button>
        </>
      )}
      {application.status === 'accepted' && jobStatus === 'payment_pending' && (
        <>
          {payment && (
            <strong>
              Total yang disepakati: Rp{payment.amount.toLocaleString('id-ID')}
            </strong>
          )}
          <p className="management-hint">
            Pelaksana sudah dipilih. Pekerjaan baru dimulai setelah pemilik
            menyelesaikan pembayaran.
          </p>
          <Link className="message-action" to={`/pesan/${application.id}`}>
            <i className="bi bi-chat-dots"></i>
            Buka Chat
          </Link>
        </>
      )}
      {['awaiting_confirmation', 'completed'].includes(application.status) && (
        <Link className="message-action" to={`/pesan/${application.id}`}>
          <i className="bi bi-chat-dots"></i>
          Buka Chat
        </Link>
      )}
      {application.status === 'awaiting_confirmation' && (
        <p className="management-hint">
          Pekerjaanmu sudah menunggu konfirmasi dari pemilik.
        </p>
      )}
      {application.status === 'completed' &&
        payment?.payoutStatus === 'ready' && (
          <p className="management-hint">
            Pekerjaan selesai. Dana demo sudah diteruskan ke saldo Wallet pelaksana.
          </p>
        )}
      {application.status === 'accepted' &&
        payment?.payoutStatus === 'held' && (
          <p className="management-hint">
            Pembayaran demo tercatat dan ditahan sampai pekerjaan
            dikonfirmasi selesai.
          </p>
        )}
      {application.status === 'completed' &&
        payment?.payoutStatus === 'paid' && (
          <div className="transaction-ratings">
            <p className="management-hint">
              Payout demo tercatat. Tidak ada dana sungguhan yang dikirim.
            </p>
            <TransactionRating
              label="Nilai pemilik"
              rating={application.workerRating}
                review={application.workerReview}
              onSubmit={(rating) =>
                onRateApplication(application.id, rating)
              }
            />
            {application.ownerRating != null && (
              <RatingDisplay
                label="Nilai pelaksana"
                rating={application.ownerRating}
                        review={application.ownerReview}
              />
            )}
          </div>
        )}
    </div>
  )
}

export default ApplicationManagement
