function ProfileSectionContent({ title, description, children }) {
  return (
    <div className="profile-settings-content">
      <div className="profile-settings-heading">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {children}
    </div>
  )
}

export default ProfileSectionContent
