import { JOB_CATEGORIES } from '../../data/demoData'

function CategoryFilter({
  activeCategory,
  onCategoryChange,
  categories = JOB_CATEGORIES,
  title = 'Jelajahi Kategori',
  description = 'Pilih sesuai kebutuhanmu',
}) {
  return (
    <section className="category-section">
      <div className="category-heading">
        <strong>{title}</strong>
        {description && <span>{description}</span>}
      </div>
      <div className="category-list">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`category-chip${activeCategory === category ? ' selected' : ''}`}
            onClick={() => onCategoryChange(category)}
            aria-pressed={activeCategory === category}
          >
            {category}
          </button>
        ))}
      </div>
    </section>
  )
}

export default CategoryFilter
