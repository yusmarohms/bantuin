import { useState } from 'react'

export function RatingDisplay({ label, rating, review }) {
  return (
    <div
      className="transaction-rating-saved"
      role="img"
      aria-label={`${label}: ${rating} dari 5 bintang`}
    >
      <span>{label}</span>
      <span className="transaction-rating-stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <i
            key={value}
            className={`bi ${value <= rating ? 'bi-star-fill' : 'bi-star'}`}
          ></i>
        ))}
      </span>
      <strong>{rating}/5</strong>
      {review && <p className="transaction-review-text">{review}</p>}
    </div>
  )
}

function TransactionRating({ label, rating, review: savedReview, onSubmit }) {
  const [selectedRating, setSelectedRating] = useState(0)
  const [review, setReview] = useState('')

  if (rating != null) {
    return <RatingDisplay label={label} rating={rating} review={savedReview} />
  }

  function handleSubmit(event) {
    event.preventDefault()
    onSubmit({ rating: selectedRating, review: review.trim() })
  }

  return (
    <form className="transaction-rating" onSubmit={handleSubmit}>
      <fieldset className="transaction-rating-picker">
        <legend>{label}</legend>
        <div className="transaction-rating-stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className={`transaction-rating-star ${
                value <= selectedRating ? 'selected' : ''
              }`}
              aria-label={`${value} bintang`}
              aria-pressed={selectedRating === value}
              onClick={() => setSelectedRating(value)}
            >
              <i
                className={`bi ${value <= selectedRating ? 'bi-star-fill' : 'bi-star'}`}
                aria-hidden="true"
              ></i>
            </button>
          ))}
        </div>
        <span className="transaction-rating-selection" aria-live="polite">
          {selectedRating ? `${selectedRating}/5` : 'Pilih bintang'}
        </span>
      </fieldset>
      <label className="transaction-review-field">
        <span>Ulasan singkat (opsional)</span>
        <textarea value={review} onChange={(event) => setReview(event.target.value)} maxLength={300} rows={2} placeholder="Ceritakan pengalamanmu bekerja sama..." />
        <small className="transaction-review-public-note">Rating dan ulasan akan ditampilkan di profil publik bersama nama pemberi ulasan dan pekerjaan terkait.</small>
      </label>
      <button
        type="submit"
        className="secondary-action"
        disabled={!selectedRating}
      >
        Kirim ulasan
      </button>
    </form>
  )
}

export default TransactionRating
