import PostCard from '../PostCard'

function JobPostList({
  jobs,
  applications = [],
  currentUserId,
  onApply,
  isPublicPreview = false,
  emptyTitle = 'Belum ada pekerjaan',
  emptyDescription = 'Belum ada postingan dalam kategori ini.',
}) {
  if (!jobs.length) {
    return (
      <div className="empty-feed">
        <i className="bi bi-inbox"></i>
        <h4>{emptyTitle}</h4>
        <p>{emptyDescription}</p>
      </div>
    )
  }

  return jobs.map((job) => (
    <PostCard
      key={job.id}
      post={job}
      currentUserId={currentUserId}
      onApply={onApply}
      isOwner={!isPublicPreview && job.ownerId === currentUserId}
      isApplied={
        !isPublicPreview &&
        applications.some(
          (application) =>
            application.jobId === job.id &&
            application.applicantId === currentUserId,
        )
      }
      isPublicPreview={isPublicPreview}
    />
  ))
}

export default JobPostList
